<?php

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

class PreviewController
{
    private const REWRITE_PATTERN = 'sekeditor-preview/(\d+)/(full|fragments|popup)';
    private const REWRITE_REDIRECT = 'index.php?sekeditor_preview_post_id=$matches[1]&sekeditor_preview_mode=$matches[2]';

    public function __construct(private ?SectionRenderService $sectionRenderService = null)
    {
    }

    public function registerRewriteRule(): void
    {
        add_rewrite_rule(
            self::REWRITE_PATTERN,
            self::REWRITE_REDIRECT,
            'top'
        );
    }

    public static function onActivation(): void
    {
        add_rewrite_rule(
            self::REWRITE_PATTERN,
            self::REWRITE_REDIRECT,
            'top'
        );
        flush_rewrite_rules();
        ClipboardTable::install();
    }

    public function registerQueryVars(array $vars): array
    {
        $vars[] = 'sekeditor_preview_post_id';
        $vars[] = 'sekeditor_preview_mode';
        return $vars;
    }

    public function handleTemplateRedirect(): void
    {
        $postId = get_query_var('sekeditor_preview_post_id');

        if ($postId === '' || $postId === false) {
            return;
        }

        $postId = (int) $postId;

        SectionRenderer::clearOverride();

        if (!is_user_logged_in()) {
            $this->sendHeader('Content-Type: application/json; charset=utf-8');
            status_header(401);
            echo wp_json_encode(['error' => 'Authentication required']);
            $this->terminate();
        }

        $nonce = $this->getNonceHeader();
        if (!wp_verify_nonce($nonce, 'wp_rest')) {
            $this->sendHeader('Content-Type: application/json; charset=utf-8');
            status_header(403);
            echo wp_json_encode(['error' => 'Invalid nonce']);
            $this->terminate();
        }

        if (!current_user_can('edit_post', $postId)) {
            $this->sendHeader('Content-Type: application/json; charset=utf-8');
            status_header(403);
            echo wp_json_encode(['error' => 'Insufficient permissions']);
            $this->terminate();
        }

        $body = $this->readInput();
        $data = json_decode($body, true);

        if (!is_array($data)) {
            $this->sendHeader('Content-Type: application/json; charset=utf-8');
            status_header(400);
            echo wp_json_encode(['error' => 'Invalid request body']);
            $this->terminate();
        }

        $mode = get_query_var('sekeditor_preview_mode', 'full');

        if ($mode === 'popup') {
            // Popup mode (ifm-7.6-6): full Sage template render scoped to one section,
            // no preview-reload script. Accepts { sectionId, templatePath, values }.
            $sectionId = $data['sectionId'] ?? null;
            $templatePath = $data['templatePath'] ?? null;
            $values = $data['values'] ?? [];

            if (empty($sectionId) || empty($templatePath)) {
                $this->sendHeader('Content-Type: application/json; charset=utf-8');
                status_header(400);
                echo wp_json_encode(['error' => 'Invalid request body: sectionId and templatePath required']);
                $this->terminate();
            }

            if (!is_array($values)) {
                $values = [];
            }

            $this->renderPopupPage($postId, (string) $sectionId, (string) $templatePath, $values);
        } elseif ($mode === 'fragments') {
            if (!array_key_exists('sections', $data)) {
                $this->sendHeader('Content-Type: application/json; charset=utf-8');
                status_header(400);
                echo wp_json_encode(['error' => 'Invalid request body: sections array required']);
                $this->terminate();
            }
            $this->renderFragments($postId, $data['sections']);
        } else {
            $valuesRecord = $data['values'] ?? null;
            if (!is_array($valuesRecord)) {
                $this->sendHeader('Content-Type: application/json; charset=utf-8');
                status_header(400);
                echo wp_json_encode(['error' => 'Invalid request body: values record required']);
                $this->terminate();
            }
            $this->renderFullPage($postId, $valuesRecord);
        }

        $this->terminate();
    }

    protected function renderFullPage(int $postId, array $valuesRecord): void
    {
        $post = get_post($postId);
        if (!$post) {
            $this->sendHeader('Content-Type: application/json; charset=utf-8');
            status_header(404);
            echo wp_json_encode(['error' => 'Post not found']);
            return;
        }

        $this->sendHeader('Content-Type: text/html; charset=utf-8');

        $this->setupPostContext($post);

        SectionRenderer::setOverride($postId, $valuesRecord);

        try {
            $html = $this->renderTemplate($post);
            $html = $this->injectDetectionWarnings($html, $valuesRecord);
            $html = $this->injectPreviewScripts($html, $postId);
            // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- a complete HTML document rendered by the active theme's page template (renderTemplate()), plus tags injected before </body> whose dynamic parts go through esc_url()/wp_json_encode(); escaping it would print the page as text
            echo $html;
        } finally {
            SectionRenderer::clearOverride($postId);
            wp_reset_postdata();
        }
    }

    /**
     * Render a complete HTML page for the mass-migration preview popup (ifm-7.6-6).
     *
     * Uses the same full Sage template render path as renderFullPage() so the
     * popup iframe gets parity with the live preview surface — theme stylesheets,
     * Vite-emitted asset tags, body classes, Sage layout markup, and fonts are all
     * present exactly as they are in the live preview.
     *
     * Differences from renderFullPage():
     *   - The valuesRecord is synthesised from a SINGLE section (sectionId +
     *     templatePath + values) so no adjacent sections appear in the output.
     *   - injectPreviewScripts() is NOT called — the popup is a static preview and
     *     must not include the preview-reload script.
     *
     * Why this beats the old envelope-capture approach (dead code, removed — see
     * git history):
     *   - The old approach captured wp_head()/wp_footer() strings and assembled them
     *     client-side. Sage's Blade layout can emit inline <style> blocks inside
     *     wp_footer() (Vite runtime injection), which the client placed at the end
     *     of <body> — after the section markup — causing cascade divergence.
     *   - This method uses view($template)->render() which processes the full Blade
     *     layout in the correct order: <head> → <body> → section → footer scripts.
     *
     * The path: setupPostContext → SectionRenderer::setOverride (single section) →
     *   renderTemplate → send HTML → SectionRenderer::clearOverride.
     *
     * @param int    $postId       The post whose context (styles, body classes) to use.
     * @param string $sectionId    The section instance id (used as the override key).
     * @param string $templatePath The section's Blade template path (e.g. "blocks.hero").
     * @param array  $values       The proposed field values for the section.
     */
    protected function renderPopupPage(int $postId, string $sectionId, string $templatePath, array $values): void
    {
        $post = get_post($postId);
        if (!$post) {
            $this->sendHeader('Content-Type: application/json; charset=utf-8');
            status_header(404);
            echo wp_json_encode(['error' => 'Post not found']);
            return;
        }

        $this->sendHeader('Content-Type: text/html; charset=utf-8');

        $this->setupPostContext($post);

        // Build the valuesRecord from the post's stored data, patching only the target section.
        //
        // The Sage template reads from $sekeditor_data using the post-type's field structure
        // (e.g., page_tabs.content_tab.content[] for tab-based post types, or a flat
        // content[] key for non-tab post types). We must preserve that structure when
        // building the override, or the template will not find the section data.
        //
        // Strategy: load the actual stored data, replace the target section's values in-place
        // to show the proposed (post-migration) state, then pass the whole record as the override.
        // This ensures the correct nesting shape (tabs, non-tabs, etc.) is always preserved.
        $renderer = new SectionRenderer();
        $storedRecord = $renderer->getData($postId);

        $valuesRecord = $this->patchSectionInRecord($storedRecord, $sectionId, $templatePath, $values);

        SectionRenderer::setOverride($postId, $valuesRecord);

        try {
            $html = $this->renderTemplate($post);
            // Do NOT call injectPreviewScripts() — the popup must not auto-reload on edits.
            // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- a complete HTML document rendered by the active theme's page template (renderTemplate()); escaping it would print the page as text
            echo $html;
        } finally {
            SectionRenderer::clearOverride($postId);
            wp_reset_postdata();
        }
    }

    /**
     * Patch a single section's values inside a stored valuesRecord.
     *
     * Recursively walks the record looking for a section entry whose `id` matches
     * $sectionId. When found, replaces its `values` and `templatePath` with the
     * proposed post-migration values. All other sections remain unchanged.
     *
     * If no matching section is found (e.g., the section was added in a pending
     * migration that hasn't been applied yet), falls back to a minimal record
     * containing only the target section so the template renders something sensible.
     *
     * @param array  $record       The stored data record (possibly nested tabs/fields).
     * @param string $sectionId    The section instance id to patch.
     * @param string $templatePath The proposed template path.
     * @param array  $values       The proposed field values for the section.
     * @return array The patched record.
     */
    protected function patchSectionInRecord(array $record, string $sectionId, string $templatePath, array $values): array
    {
        $patched = false;
        $result = $this->patchSectionRecursive($record, $sectionId, $templatePath, $values, $patched);

        if (!$patched) {
            // Section not found in stored data (might be new / orphaned).
            // Wrap in a minimal record so the template renders the section.
            return [
                'content' => [
                    [
                        'id'           => $sectionId,
                        'handle'       => $sectionId,
                        'templatePath' => $templatePath,
                        'values'       => $values,
                        'order'        => 0,
                    ],
                ],
            ];
        }

        return $result;
    }

    /**
     * Recursively walk a record array, patching the target section in-place.
     *
     * A "section entry" is any array element that has both an `id` key and a
     * `templatePath` key — this matches the shape stored by the React editor.
     * All other keys are traversed recursively.
     */
    private function patchSectionRecursive(array $node, string $sectionId, string $templatePath, array $values, bool &$patched): array
    {
        // If this node looks like a section entry array (has id + templatePath), check it.
        if (isset($node['id']) && isset($node['templatePath'])) {
            if ($node['id'] === $sectionId) {
                $node['templatePath'] = $templatePath;
                $node['values']       = $values;
                $patched = true;
            }
            return $node;
        }

        // Otherwise traverse each value recursively.
        foreach ($node as $key => $value) {
            if (is_array($value)) {
                $node[$key] = $this->patchSectionRecursive($value, $sectionId, $templatePath, $values, $patched);
            }
        }

        return $node;
    }

    protected function injectPreviewScripts(string $html, int $postId): string
    {
        $assetLoader = $this->createAssetLoader();
        $scriptUrl = $assetLoader->getPreviewScriptUrl();

        if ($scriptUrl === null) {
            return $html;
        }

        $parsed = wp_parse_url(admin_url());
        $adminOrigin = $parsed['scheme'] . '://' . $parsed['host'];
        if (!empty($parsed['port'])) {
            $adminOrigin .= ':' . $parsed['port'];
        }

        $config = [
            'fragmentUrl' => home_url('/sekeditor-preview/' . $postId . '/fragments'),
            'postId' => $postId,
            'nonce' => wp_create_nonce('wp_rest'),
            'adminOrigin' => $adminOrigin,
        ];

        $configJson = wp_json_encode($config);
        $configTag = '<script type="application/json" data-sek-preview>' . $configJson . '</script>';
        // phpcs:ignore WordPress.WP.EnqueuedResources.NonEnqueuedScript -- injected into the already-rendered preview HTML string after wp_footer() has run, so the enqueue API cannot place it; the URL is esc_url()'d
        $scriptTag = '<script type="module" src="' . esc_url($scriptUrl) . '"></script>';

        return str_replace('</body>', $configTag . "\n" . $scriptTag . "\n" . '</body>', $html);
    }

    protected function createAssetLoader(): AssetLoader
    {
        return new AssetLoader();
    }

    protected function setupPostContext(\WP_Post $post): void
    {
        global $wp_query;

        $wp_query->post = $post;
        $wp_query->posts = [$post];
        $wp_query->post_count = 1;
        $wp_query->current_post = -1;
        $wp_query->is_singular = true;

        // Reset loop state so have_posts()/the_post() cycle works correctly
        $wp_query->in_the_loop = false;

        // Clear flags that would cause wrong template/content rendering
        $wp_query->is_home = false;
        $wp_query->is_archive = false;
        $wp_query->is_search = false;
        $wp_query->is_404 = false;

        if ($post->post_type === 'page') {
            $wp_query->is_page = true;
            $wp_query->is_single = false;
        } else {
            $wp_query->is_page = false;
            $wp_query->is_single = true;
        }

        // Set the global $post so get_the_ID() works immediately,
        // even before the_post() is called inside the template loop
        $GLOBALS['post'] = $post;
        setup_postdata($post);
    }

    /**
     * Render-mode discriminator seam. Delegates to SectionRenderer::renderMode()
     * (the shared static primitive shipped by skt-3-1), which defaults to
     * 'classic' and returns 'sage' only when a Sage/Acorn theme opts in through
     * the `sekeditor/render_mode` filter. Protected so test subclasses can override
     * it to force a mode without registering that WordPress filter — mirrors
     * the overridable-seam pattern SectionRenderService::renderMode() already
     * uses (skt-3-2) and PreviewController::createAssetLoader() uses for the
     * same reason.
     *
     * @return string 'sage' or 'classic'.
     */
    protected function renderMode(): string
    {
        return SectionRenderer::renderMode();
    }

    /**
     * Render the full-page preview document for $post through the active
     * theme: the classic branch delegates to renderClassicTemplate(); the
     * Sage branch shares `_sekeditor_data` with every Blade view and renders the
     * first view of the WordPress template hierarchy the theme actually has
     * — page → singular → index for a `page`, single → singular → index for
     * any other post type (locateSageView()) — the same candidate order the
     * classic branch hands locate_template(), and the same fallback Sage's
     * own template loader applies on a live request.
     *
     * Why the hierarchy and not a fixed 'single': a Sage theme without
     * single.blade.php (the `starterkit` theme ships only page/index) renders
     * a live single post through index.blade.php, but a hardcoded
     * view('single') fell through Acorn's view() helper to Factory::file()
     * and fatalled with "Unrecognized extension in file: single" on every
     * non-page preview. Returns '' (no fatal) when the theme has none of the
     * candidates, mirroring renderClassicTemplate()'s not-found return.
     */
    protected function renderTemplate(\WP_Post $post): string
    {
        if ($this->renderMode() === 'classic') {
            return $this->renderClassicTemplate($post);
        }

        $template = $this->locateSageView(
            $post->post_type === 'page'
                ? ['page', 'singular', 'index']
                : ['single', 'singular', 'index']
        );
        if ($template === '') {
            return '';
        }

        $renderer = new SectionRenderer();
        view()->share('_sekeditor_data', $renderer->getData($post->ID));

        return view($template)->render();
    }

    /**
     * Return the first candidate Blade view name the active Sage theme has,
     * in the order given, or '' when it has none.
     *
     * @param array<int, string> $views Candidate view names, in WP
     *                                   template-hierarchy order.
     */
    protected function locateSageView(array $views): string
    {
        foreach ($views as $view) {
            if ($this->sageViewExists($view)) {
                return $view;
            }
        }

        return '';
    }

    /**
     * Thin seam around Acorn's view()->exists(). Protected so test subclasses
     * can declare which views exist without Sage/Acorn loaded under PHPUnit
     * — the same reason locateClassicTemplateFile() wraps locate_template().
     * view()->exists() asks the view finder only; it never falls through to
     * the Factory::file() path that a bare view('missing') call takes.
     */
    protected function sageViewExists(string $view): bool
    {
        return (bool) view()->exists($view);
    }

    /**
     * Classic (non-Blade) full-page render branch: resolve the WP-native
     * page/single template for the active classic theme and buffer its
     * output, letting the theme's own page.php/single.php emit the <html>
     * envelope through wp_head()/wp_footer() and its own loop — already
     * primed by setupPostContext(), which both callers (renderFullPage(),
     * renderPopupPage()) invoke before renderTemplate() runs.
     *
     * A page with an assigned page template (get_page_template_slug())
     * tries that template first: the candidates become
     * [$slug, 'page.php', 'singular.php', 'index.php'], so the preview shows
     * the same template the live page uses. A slug the theme does not have
     * falls through to page.php (locate_template() returns the first
     * candidate that exists). A slug that is not a relative `.php` filename
     * (absolute, containing '..', or failing validate_file(), the check
     * WordPress's get_page_template() applies) is ignored. Non-page post
     * types keep single.php → singular.php → index.php.
     *
     * Unlike SectionRenderer::resolveTemplateFile() (skt-3-1's per-section
     * resolver, resolved against the 'sekeditor/theme_directory' filter for the
     * classic section-include branch), this uses WordPress's own
     * template-hierarchy primitives (locate_template()/load_template())
     * against the REAL active theme — the classic full-page envelope is the
     * active theme's own responsibility, not a section-scoped file the
     * plugin resolves itself.
     *
     * How the classic theme's page.php/single.php surfaces `_sekeditor_data` is a
     * theme concern, not this method's: the section override is already set
     * by the caller (SectionRenderer::setOverride()) before renderTemplate()
     * runs, so classic section templates read it through the render
     * primitive (sekeditor()->getData() / SectionRenderService) exactly as the
     * live-page path does — no Blade-only view()->share() equivalent is
     * threaded here.
     *
     * load_template($file, false) — not require_once — so a second preview
     * of the same post within one PHP request (e.g. a second /full or
     * /popup call) still re-renders instead of silently producing empty
     * output on the require_once no-op.
     *
     * Returns '' (never a raw fatal) when no candidate template
     * exists in the active theme, the same not-found return the Sage branch
     * gives when the theme has none of its candidate views (renderTemplate()
     * → locateSageView()). Neither branch is wrapped in a try/catch by the
     * callers; an empty return renders an empty page.
     */
    protected function renderClassicTemplate(\WP_Post $post): string
    {
        if ($post->post_type === 'page') {
            $templates = ['page.php', 'singular.php', 'index.php'];
            $slug = get_page_template_slug($post);
            if (is_string($slug) && $this->isSafePageTemplateSlug($slug)) {
                array_unshift($templates, $slug);
            }
        } else {
            $templates = ['single.php', 'singular.php', 'index.php'];
        }

        $file = $this->locateClassicTemplateFile($templates);
        if ($file === '') {
            return '';
        }

        ob_start();
        load_template($file, false);
        return (string) ob_get_clean();
    }

    /**
     * Thin seam around the global locate_template() call. Protected so test
     * subclasses can force a specific resolved path (or '' for the
     * not-found branch) without needing a real registered WordPress theme
     * with page.php/singular.php/index.php on disk in the PHPUnit
     * environment — mirrors the createAssetLoader() overridable-seam
     * pattern used for the same reason (a hard-to-fixture WordPress global
     * call).
     *
     * @param array<int, string> $templates Candidate template file names, in
     *                                       WP template-hierarchy order.
     * @return string Absolute resolved file path, or '' if none matched.
     */
    protected function locateClassicTemplateFile(array $templates): string
    {
        return (string) locate_template($templates);
    }

    /**
     * True when an assigned page-template slug is a relative `.php` filename
     * that is safe to hand to locate_template(): non-empty, ending in `.php`,
     * no '..', no leading slash or backslash, no null byte, and accepted by
     * WordPress's own validate_file() (as get_page_template() requires).
     */
    private function isSafePageTemplateSlug(string $slug): bool
    {
        return $slug !== ''
            && str_ends_with(strtolower($slug), '.php')
            && !str_contains($slug, '..')
            && !str_starts_with($slug, '/')
            && !str_starts_with($slug, '\\')
            && !str_contains($slug, "\0")
            && validate_file($slug) === 0;
    }

    protected function renderFragments(int $postId, array $sections): void
    {
        $this->sendHeader('Content-Type: application/json; charset=utf-8');

        $fragments = [];
        $warnings = [];

        foreach ($sections as $section) {
            $id = $section['id'] ?? null;
            $templatePath = $section['templatePath'] ?? '';
            $values = $section['values'] ?? [];

            if (empty($id) || empty($templatePath)) {
                continue;
            }

            if (!SectionRenderer::isAllowedPath($templatePath)) {
                $fragments[$id] = '<div data-section-id="' . htmlspecialchars($id) . '" class="sek-preview-error"'
                    . ' style="padding: 1rem; margin: 0.5rem 0; border: 2px dashed #e53e3e; color: #e53e3e; font-family: monospace; font-size: 0.875rem;">'
                    . 'Disallowed template path "' . htmlspecialchars($templatePath) . '"'
                    . '</div>';
                continue;
            }

            try {
                // Both the marker and the detection needle are built from the SAME
                // escaped-id expression so they are provably identical — a raw-$id
                // needle would mismatch any id containing an escaped character and
                // trigger a spurious fallback + warning (cross-source-schema-parity).
                $escapedId = esc_attr($id);
                $sekAttr = ' data-section-id="' . $escapedId . '"';
                $needle = 'data-section-id="' . $escapedId . '"';

                $html = $this->renderFragmentView($templatePath, $values, $sekAttr);

                if (!str_contains($html, $needle)) {
                    // Detection miss: the template did not self-emit its marker
                    // (unmigrated template). Apply the legacy wrapper fallback so
                    // the preview keeps working, and record a warning naming the
                    // template and the fix.
                    $warnings[] = [
                        'sectionId'    => $id,
                        'templatePath' => $templatePath,
                        'message'      => 'Section template "' . $templatePath . '" does not emit its data-section-id anchor'
                            . ' — add {!! $sekAttr !!} to its top-level element. Falling back to a legacy wrapper div'
                            . ' (preview fidelity degraded for this section).',
                    ];
                    $html = '<div data-section-id="' . htmlspecialchars($id) . '">' . $html . '</div>';
                }

                $fragments[$id] = $html;
            } catch (\Throwable $e) {
                $fragments[$id] = '<div data-section-id="' . htmlspecialchars($id) . '" class="sek-preview-error"'
                    . ' style="padding: 1rem; margin: 0.5rem 0; border: 2px dashed #e53e3e; color: #e53e3e; font-family: monospace; font-size: 0.875rem;">'
                    . 'Template render failed'
                    . '</div>';
            }
        }

        $payload = ['fragments' => $fragments];

        // Warning channel (fragments), pre-pinned design decision: append to an
        // optional top-level `warnings` array, emitted only when non-empty. A
        // <script> tag inside fragment HTML would NOT execute (the client inserts
        // fragments via innerHTML/outerHTML, which never runs scripts), so the
        // JSON payload is the only viable fragments warning channel.
        if (!empty($warnings)) {
            $payload['warnings'] = $warnings;
        }

        echo wp_json_encode($payload);
    }

    /**
     * Per-section render primitive — delegates to SectionRenderService::renderSection().
     *
     * This method is a thin protected hook so that test subclasses can override it
     * without needing a real SectionRenderService or Blade environment. The view()
     * call lives exclusively in the service (single source of truth); this controller
     * method contains no direct view() call.
     *
     * Marked protected (not private) to preserve the existing test-subclass override
     * pattern in PreviewControllerTest.php, where TestablePreviewController overrides
     * this method to return stub HTML for fragment tests.
     *
     * The null-service guard exists because tests that call new PreviewController()
     * directly (e.g., test_register_query_vars_adds_expected_vars) do not inject a
     * service — but those tests never call renderFragments() or renderFragmentView(),
     * so the guard is a never-reached defensive boundary. In production the Bootstrap
     * always injects a SectionRenderService.
     */
    protected function renderFragmentView(string $templatePath, array $values, string $sekAttr): string
    {
        if ($this->sectionRenderService === null) {
            // Should never occur in production (Bootstrap always injects the service).
            // This guard exists only to prevent a fatal error if the method is somehow
            // called without a service being injected (e.g., in a misconfigured test).
            throw new \LogicException('SectionRenderService must be injected before renderFragmentView() is called.');
        }

        return $this->sectionRenderService->renderSection($templatePath, $values, $sekAttr);
    }

    /**
     * Full-page detection (FR5): for every expected top-level section id (derived
     * from the values record), verify its `data-section-id` marker actually appears
     * in the rendered HTML. Unmarked (unmigrated) sections get a `console.warn(...)`
     * script tag injected before `</body>` naming the template and the fix — no
     * wrapping on full pages, warnings only. Live pages never call this method.
     */
    protected function injectDetectionWarnings(string $html, array $valuesRecord): string
    {
        $expected = $this->collectTopLevelSectionIds($valuesRecord);
        if (empty($expected)) {
            return $html;
        }

        $scripts = '';
        foreach ($expected as $id => $templatePath) {
            $needle = 'data-section-id="' . esc_attr($id) . '"';
            if (str_contains($html, $needle)) {
                continue;
            }

            $message = 'Section template "' . $templatePath . '" does not emit its data-section-id anchor'
                . ' — add {!! $sekAttr !!} to its top-level element. Falling back to a legacy wrapper div'
                . ' (preview fidelity degraded for this section).';
            $scripts .= '<script>console.warn(' . wp_json_encode($message) . ');</script>' . "\n";
        }

        if ($scripts === '') {
            return $html;
        }

        return str_replace('</body>', $scripts . '</body>', $html);
    }

    /**
     * Collect top-level section ids (id => templatePath) from a values record,
     * mirroring `walkSectionArrays`' granularity (src/lib/valuesRecord.ts:29-46):
     * recurse into plain associative arrays; on a list whose entries look like
     * section instances (arrays carrying a 'handle' key — the same duck-typing
     * `isSectionArray` uses), collect each entry's id and templatePath and do NOT
     * descend into the entries' own 'values'. This is the named intentional
     * exception (lesson section-callsites-must-mirror-reconciliations-recursive-descent):
     * no hardcoded paths like "page_tabs.content_tab.content[]", no find-paths-then-loop
     * walker — just the same stop-at-section-array granularity the client rides.
     *
     * Excludes instances whose `handle` is '__global_wrapper__' — they render
     * through the premium resolution action with no template of their own and
     * their children deliberately carry '', so no element ever bears their id; an
     * unexceptioned scan would emit a false warning on every page using globals.
     *
     * @return array<string, string> id => templatePath
     */
    private function collectTopLevelSectionIds(array $record): array
    {
        $result = [];

        foreach ($record as $key => $value) {
            if ($key === '__kind' || !is_array($value)) {
                continue;
            }

            if (array_is_list($value)) {
                if ($this->looksLikeSectionArray($value)) {
                    foreach ($value as $entry) {
                        if (!is_array($entry) || empty($entry['id'])) {
                            continue;
                        }
                        if (($entry['handle'] ?? null) === '__global_wrapper__') {
                            continue;
                        }
                        $result[(string) $entry['id']] = (string) ($entry['templatePath'] ?? '');
                    }
                }
                // Non-section lists (e.g. block-padding entries) don't contain
                // sections and are not descended into — mirrors walkSectionArrays.
                continue;
            }

            // Plain associative array (tabs/compound wrapper) — recurse.
            $result += $this->collectTopLevelSectionIds($value);
        }

        return $result;
    }

    /**
     * Duck-types a "section array": a non-empty list whose first element is an
     * array carrying a 'handle' key. Mirrors src/lib/valuesRecord.ts isSectionArray().
     */
    private function looksLikeSectionArray(array $value): bool
    {
        if (empty($value)) {
            return false;
        }
        $first = $value[array_key_first($value)];
        return is_array($first) && array_key_exists('handle', $first);
    }

    protected function sendHeader(string $header): void
    {
        header($header);
    }

    protected function readInput(): string
    {
        return file_get_contents('php://input') ?: '';
    }

    protected function terminate(): void
    {
        exit;
    }

    protected function getNonceHeader(): string
    {
        return isset($_SERVER['HTTP_X_WP_NONCE']) ? sanitize_text_field(wp_unslash($_SERVER['HTTP_X_WP_NONCE'])) : '';
    }
}
