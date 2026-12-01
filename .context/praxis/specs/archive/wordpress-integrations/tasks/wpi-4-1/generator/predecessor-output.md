# Predecessor Output — wpi-4-1

## Dependencies (this task's declared dependencies in tasks/index.yaml)

- `wpi-2-2` — REST route `POST /wce/v1/render-content/{postId}`
- `wpi-1-2` — docker/README.md update documenting Bedrock plugin install + WP-CLI activation flow

Both predecessors landed cleanly (PASS verdicts, no remediation cycles).

## Verified runtime state at task-creation time

### From wpi-1-1 + wpi-1-2 (Phase 1)

Both Contact Form 7 (`^6.1`, resolved to 6.1.6) and Yoast SEO (`^27.6`, resolved to 27.6) are permanently installed via Bedrock composer and activated on BOTH docker sites (free and premium). The activation flow is documented in `docker/README.md` (see the "Permanent Plugin Installs (Composer + WP-CLI)" section).

This means: at task-execution time, `WPSEO_VERSION` IS defined on both docker sites by default. The `wpi-4-1` integration's feature-detect MUST still work when Yoast is later deactivated (the dual-path browser test in `wpi-4-2` requires this); your AssetLoader gate handles that case.

### From wpi-2-2 (Phase 2)

The REST route exists and is wired into `RestController::register()` (which is called on `rest_api_init`). The route shape is:

- **Method + path**: `POST /wce/v1/render-content/(?P<postId>\d+)`
- **Body**: `{ "values": object }` (required; 400 on missing or non-object)
- **Returns**: HTTP 200 with `{ "html": string }`
- **Auth**: `current_user_can('edit_post', $postId)` (per-post edit capability)
- **Error responses**: 401/403 unauthenticated/incapable, 400 invalid body, 500 render failure (error code `rest_render_content_render_failed`)

**wpi-4-1 does NOT consume this route.** The skeleton's only behaviour is feature-detect + no-op ready listener. wpi-4-2 consumes the route via `wp.apiFetch` and applies the `wp-apifetch-parse-false-rejects` lesson on the rejection-shape contract.

The route shape is documented here so the wpi-4-1 generator can confirm at runtime that the REST route is present before drafting any text in the handoff that mentions it. To verify: run `Grep` for `render-content/(?P<postId>` in `site/web/app/plugins/wp-component-editor/includes/RestController.php`.

### `RestController::__construct` signature

Per `wpi-2-2`'s landed deviation, the constructor is:

```php
public function __construct(ClipboardRepository $repository, ?SectionRenderService $sectionRenderService = null)
```

The `?SectionRenderService = null` is the budget-counted-as-pre-approved deviation from `wpi-2-2`. The null guard in `handleRenderContent` throws `\LogicException` if reached without a service; in production `Bootstrap` always provides one. This is informational for wpi-4-1 (you do not modify the constructor); the wpi-4-2 generator may reference it when wiring its REST client.

### `SectionRenderService::render` signature

Per `wpi-2-1` (predecessor of `wpi-2-2`):

```php
public function render(int $postId, array $valuesRecord): string
```

When `$valuesRecord` is empty, falls back to stored `_wce_data` post meta. Returns concatenated section-body HTML, no theme wrap. Error decoration via inline `<div class="wce-preview-error">` blocks; never throws to the caller.

## Runtime-read protocol

Before making edits, read the LIVE state of these files (NOT the snapshots in this briefing):

1. `vite.config.ts` (lines 82–109 region: the `rollupOptions.input` block)
2. `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` (current `enqueue()` shape for the version-null + ESM-handle pattern)
3. `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (lines ~115–162: `admin_enqueue_scripts` hook + `script_loader_tag` filter)
4. `site/web/app/plugins/wp-component-editor-pro/includes/AssetLoader.php` (the screen-gate pattern at lines 38–50 for reference — wpi-4-1's AssetLoader gate is structurally similar but scoped to Yoast-active)

If any of these has drifted from the line numbers above, re-locate via the structural markers (`rollupOptions.input`, `enqueue()` method, `add_action('admin_enqueue_scripts'`, `script_loader_tag`). The orchestrator's `handoff-runtime-read` discipline applies.

## What this task does NOT do

- Does NOT register a Yoast plugin handle (deferred to `wpi-4-2`).
- Does NOT call `registerModification('content', ...)` (deferred to `wpi-4-2`).
- Does NOT implement debounce or fetch from `/wce/v1/render-content/{postId}` (deferred to `wpi-4-2`).
- Does NOT modify the REST route from `wpi-2-2` (out of scope; the route is verified-present and consumed unchanged).
- Does NOT add `@tanstack/react-query` or `@wordpress/api-fetch` npm packages (those are Phase 5 territory; the wpi-4-2 generator will use the existing `window.wp.apiFetch` global per the spec's defensive-posture requirements).
