<?php

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * REST API controller for the sekeditor/v1 namespace.
 *
 * Registers five endpoints on the rest_api_init action:
 *   GET    /sekeditor/v1/clipboard
 *   POST   /sekeditor/v1/clipboard
 *   DELETE /sekeditor/v1/clipboard/(?P<id>\d+)
 *   POST   /sekeditor/v1/render-content/(?P<postId>\d+)
 *   GET    /sekeditor/v1/shortcodes/registered
 *
 * Clipboard data access is delegated to the injected ClipboardRepository.
 * Section rendering is delegated to the injected SectionRenderService.
 * Registered-shortcodes reads $GLOBALS['shortcode_tags'] directly (no
 * repository dependency) — ported from the premium plugin (skt-1-3) so the
 * ShortcodeField tag-picker's typeahead populates on free-only installs.
 * Permission callbacks enforce appropriate capabilities for every route;
 * WordPress REST core handles nonce verification automatically.
 */
class RestController
{
    private const NAMESPACE = 'sekeditor/v1';

    private ClipboardRepository $repository;
    private ?SectionRenderService $sectionRenderService;

    /**
     * @param ClipboardRepository       $repository            Data-access repository injected by the caller.
     * @param SectionRenderService|null $sectionRenderService  Section render service injected by the caller.
     *
     * The $sectionRenderService parameter is nullable only for test-compatibility: the
     * existing RestControllerTest.php constructs RestController($repository) with one
     * argument (tests that exercise only clipboard routes do not need the service). In
     * production, Bootstrap always passes a non-null service instance; any production
     * code path that reaches handleRenderContent without a service will throw a
     * LogicException rather than silently bypassing the service.
     */
    public function __construct(ClipboardRepository $repository, ?SectionRenderService $sectionRenderService = null)
    {
        $this->repository = $repository;
        $this->sectionRenderService = $sectionRenderService;
    }

    /**
     * Registers all sekeditor/v1 REST routes.
     *
     * Called from the rest_api_init hook registered in section-editor-kit.php.
     * All clipboard routes and the render-content route are registered here.
     * Future resource groups (global sections, rebuild) can be added as
     * additional register_rest_route calls in this method.
     */
    public function register(): void
    {
        register_rest_route(self::NAMESPACE, '/clipboard', [
            'methods'             => \WP_REST_Server::READABLE,
            'callback'            => [$this, 'handleGet'],
            'permission_callback' => function (\WP_REST_Request $request): bool {
                return current_user_can('edit_posts');
            },
        ]);

        register_rest_route(self::NAMESPACE, '/clipboard', [
            'methods'             => \WP_REST_Server::CREATABLE,
            'callback'            => [$this, 'handlePost'],
            'permission_callback' => function (\WP_REST_Request $request): bool {
                return current_user_can('edit_posts');
            },
            'args' => [
                'section_handle' => [
                    'required'          => true,
                    'type'              => 'string',
                    'minLength'         => 1,
                    'maxLength'         => 64,
                    // A custom sanitize_callback stops WordPress applying the schema keywords above on its own;
                    // rest_validate_request_arg enforces them, so an over-long handle is a 400, not a failed
                    // insert into the VARCHAR(64) column (pds-4-review L2).
                    'validate_callback' => 'rest_validate_request_arg',
                    'sanitize_callback' => 'sanitize_text_field',
                ],
                'section_data' => [
                    'required'          => true,
                    'type'              => 'object',
                    'validate_callback' => function ($value, \WP_REST_Request $request, string $param): bool|\WP_Error {
                        if (!is_array($value)) {
                            return new \WP_Error(
                                'rest_invalid_param',
                                'section_data must be an object',
                                ['status' => 400]
                            );
                        }
                        return true;
                    },
                ],
            ],
        ]);

        register_rest_route(self::NAMESPACE, '/clipboard/(?P<id>\d+)', [
            'methods'             => \WP_REST_Server::DELETABLE,
            'callback'            => [$this, 'handleDelete'],
            'permission_callback' => function (\WP_REST_Request $request): bool {
                return current_user_can('edit_posts');
            },
            'args' => [
                'id' => [
                    'required'          => true,
                    'type'              => 'integer',
                    'sanitize_callback' => 'absint',
                ],
            ],
        ]);

        register_rest_route(self::NAMESPACE, '/render-content/(?P<postId>\d+)', [
            'methods'             => \WP_REST_Server::CREATABLE,
            'callback'            => [$this, 'handleRenderContent'],
            'permission_callback' => function (\WP_REST_Request $request): bool {
                // Per-post edit capability: the requester must be allowed to edit the specific
                // post whose sections they're requesting rendered. Broader edit_posts would
                // leak content for posts the user has no edit access to.
                $postId = (int) $request->get_param('postId');
                return current_user_can('edit_post', $postId);
            },
            'args' => [
                'postId' => [
                    'required'          => true,
                    'type'              => 'integer',
                    'sanitize_callback' => 'absint',
                ],
                'values' => [
                    'required'          => true,
                    'type'              => 'object',
                    'validate_callback' => function ($value, \WP_REST_Request $request, string $param): bool|\WP_Error {
                        if (!is_array($value)) {
                            return new \WP_Error(
                                'rest_invalid_param',
                                'values must be an object',
                                ['status' => 400]
                            );
                        }
                        return true;
                    },
                ],
            ],
        ]);

        // -----------------------------------------------------------------------
        // Registered Shortcodes — GET /sekeditor/v1/shortcodes/registered (skt-1-3)
        //
        // Returns the list of registered shortcode tags from $GLOBALS['shortcode_tags']
        // for consumption by the ShortcodeField's tag-picker typeahead. Sorted ASC by
        // tag name for deterministic ordering (browser-test snapshots rely on stable
        // ordering).
        //
        // Ported from the premium plugin (originally wpi-6-2) so the route is
        // available on free-only installs, where the ShortcodeField's tag-picker
        // would otherwise 404 against a route that only pro registered. The pro
        // plugin's copy of this route was removed as part of the same port to avoid
        // a duplicate `register_rest_route` (_doing_it_wrong) on premium installs
        // where both plugins are active.
        // -----------------------------------------------------------------------
        register_rest_route(self::NAMESPACE, '/shortcodes/registered', [
            'methods'             => \WP_REST_Server::READABLE,
            'callback'            => [$this, 'handleGetRegisteredShortcodes'],
            'permission_callback' => function (\WP_REST_Request $request): bool {
                return current_user_can('edit_posts');
            },
        ]);
    }

    /**
     * Handles GET /sekeditor/v1/clipboard.
     *
     * Returns all clipboard entries for the current user, ordered newest-first.
     * The section_data field in each row is already decoded to a PHP array by
     * the repository; WordPress REST core JSON-encodes it for the response body.
     *
     * @param \WP_REST_Request $request  Incoming REST request.
     * @return \WP_REST_Response|\WP_Error  200 with array of row objects.
     */
    public function handleGet(\WP_REST_Request $request): \WP_REST_Response|\WP_Error
    {
        $user_id = get_current_user_id();

        $rows = $this->repository->list_for_user($user_id);

        return new \WP_REST_Response($rows, 200);
    }

    /**
     * Handles POST /sekeditor/v1/clipboard.
     *
     * Inserts a new clipboard entry for the current user. On success returns 201
     * with the full newly inserted row (fetched fresh after insert via list_for_user
     * so the response is a single authoritative round-trip for the client).
     *
     * @param \WP_REST_Request $request  Incoming REST request with section_handle and section_data params.
     * @return \WP_REST_Response|\WP_Error  201 with full row on success; 500 on repository failure.
     */
    public function handlePost(\WP_REST_Request $request): \WP_REST_Response|\WP_Error
    {
        $user_id        = get_current_user_id();
        $section_handle = (string) $request->get_param('section_handle');
        $section_data   = (array) $request->get_param('section_data');

        try {
            $new_id = $this->repository->add_for_user($user_id, $section_handle, $section_data);
        } catch (\RuntimeException $e) {
            return new \WP_Error(
                'rest_clipboard_internal_error',
                'Failed to save clipboard entry',
                ['status' => 500]
            );
        }

        // Fetch the full row fresh from the repository for a single-round-trip
        // response. The client receives the authoritative persisted state.
        $rows = $this->repository->list_for_user($user_id);
        $new_row = null;
        foreach ($rows as $row) {
            if ($row['id'] === $new_id) {
                $new_row = $row;
                break;
            }
        }

        if ($new_row === null) {
            // Row was inserted (we have $new_id) but is not in the list — very
            // unlikely but translate to a 500 rather than returning a null body.
            return new \WP_Error(
                'rest_clipboard_internal_error',
                'Clipboard entry saved but could not be retrieved',
                ['status' => 500]
            );
        }

        return new \WP_REST_Response($new_row, 201);
    }

    /**
     * Handles DELETE /sekeditor/v1/clipboard/{id}.
     *
     * Deletes the clipboard entry identified by {id}, enforcing per-user ownership
     * through the repository's WHERE id = %d AND user_id = %d clause. Returns 404
     * when the row does not exist or belongs to a different user — the same response
     * prevents enumeration of other users' entry ids.
     *
     * @param \WP_REST_Request $request  Incoming REST request with id path parameter.
     * @return \WP_REST_Response|\WP_Error  204 No Content on success; 404 if not found.
     */
    public function handleDelete(\WP_REST_Request $request): \WP_REST_Response|\WP_Error
    {
        $user_id = get_current_user_id();
        $id      = (int) $request->get_param('id');

        try {
            $deleted = $this->repository->delete($id, $user_id);
        } catch (\RuntimeException $e) {
            return new \WP_Error(
                'rest_clipboard_internal_error',
                'Failed to delete clipboard entry',
                ['status' => 500]
            );
        }

        if (!$deleted) {
            return new \WP_Error(
                'rest_clipboard_not_found',
                'Clipboard entry not found',
                ['status' => 404]
            );
        }

        return new \WP_REST_Response(null, 204);
    }

    /**
     * Handles POST /sekeditor/v1/render-content/{postId}.
     *
     * Renders the post's section-body HTML by delegating to SectionRenderService. The
     * returned HTML is the same per-section content the iframe preview shows for the
     * fragment-render path, concatenated for the whole post, with no theme wrap.
     *
     * Used by Yoast SEO's content modification callback (Phase 4) and may be used
     * by other non-preview consumers needing the post's rendered section content.
     *
     * @param \WP_REST_Request $request  Incoming REST request with postId path param and values body.
     * @return \WP_REST_Response|\WP_Error  200 with {html: string} on success.
     */
    public function handleRenderContent(\WP_REST_Request $request): \WP_REST_Response|\WP_Error
    {
        if ($this->sectionRenderService === null) {
            // Guard: service must be injected at construction. If null, the Bootstrap
            // wiring is broken — fail loudly rather than silently producing wrong output.
            throw new \LogicException('SectionRenderService is required for handleRenderContent but was not injected.');
        }

        $postId = (int) $request->get_param('postId');
        $values = (array) $request->get_param('values');

        try {
            $html = $this->sectionRenderService->render($postId, $values);
        } catch (\Throwable $e) {
            return new \WP_Error(
                'rest_render_content_render_failed',
                'Section render failed',
                ['status' => 500]
            );
        }

        return new \WP_REST_Response(['html' => $html], 200);
    }

    /**
     * Handles GET /sekeditor/v1/shortcodes/registered.
     *
     * Returns the list of shortcode tags currently registered in WordPress via
     * $GLOBALS['shortcode_tags'], sorted alphabetically for deterministic ordering.
     * Consumed by the premium ShortcodeField's tag-picker typeahead.
     *
     * Ported verbatim from the premium plugin (originally wpi-6-2, skt-1-3 port) —
     * this handler is WP-core-backed with no pro-plugin dependencies, so the free
     * RestController now serves this route on both free-only and premium installs.
     *
     * Response shape: { "shortcodes": [{ "tag": string }, ...] }
     *
     * No failure modes — an empty $GLOBALS['shortcode_tags'] returns
     * { "shortcodes": [] }, not a WP_Error.
     *
     * @param \WP_REST_Request $_request  Incoming REST request (no params used).
     * @return \WP_REST_Response
     */
    public function handleGetRegisteredShortcodes(\WP_REST_Request $_request): \WP_REST_Response
    {
        // $GLOBALS['shortcode_tags'] is the canonical WP global keyed by tag name.
        // Sorted ASC for deterministic ordering — browser-test snapshots rely on
        // stable iteration order in the ShortcodeField's tag-picker dropdown.
        $tags = array_keys($GLOBALS['shortcode_tags'] ?? []);
        sort($tags);

        $shortcodes = array_map(
            static fn(string $tag): array => ['tag' => $tag],
            $tags
        );

        return new \WP_REST_Response(['shortcodes' => $shortcodes], 200);
    }
}
