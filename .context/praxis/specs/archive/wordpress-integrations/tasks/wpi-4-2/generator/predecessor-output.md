# Predecessor Output — wpi-4-2

## Dependencies (this task's declared dependency in tasks/index.yaml)

- `wpi-4-1` — Yoast integration scaffold (Vite entry + AssetLoader gate + skeleton module + wp-component-editor.php wiring)

`wpi-4-1` is the direct predecessor. Read its handoff at runtime before drafting any code.

## Runtime-read protocol

This task MODIFIES `src/integrations/yoast/index.ts` — a file created by `wpi-4-1`. The line numbers and exact content of the skeleton are NOT in this briefing; they are whatever `wpi-4-1` actually shipped. Read these files at runtime before issuing edits:

1. **`.context/praxis/specs/wordpress-integrations/tasks/wpi-4-1/handoffs/generator-result-{latest}.md`** — the canonical record of what wpi-4-1 actually built. The handoff names:
   - The exact handle name chosen for the new script (suggested: `wce-yoast-integration`; the wpi-4-1 generator may have chosen differently — read the handoff to confirm).
   - The exact method name in `AssetLoader.php` (suggested: `enqueueYoastIntegration`; same caveat).
   - The exact shape of the TypeScript skeleton (the IIFE structure, the `YoastSEO:ready` listener placement, any custom imports or type declarations).
   - Any landed deviations from the wpi-4-1 plan.

2. **`src/integrations/yoast/index.ts`** — the live skeleton. Confirm structural markers (IIFE wrapping, feature-detect logic, `YoastSEO:ready` event listener). Your edits expand the skeleton; do not rewrite it from scratch.

3. **`site/web/app/plugins/wp-component-editor/includes/AssetLoader.php`** — informational. The wpi-4-1 enqueue method is consumed unchanged. Do NOT modify this file.

4. **`site/web/app/plugins/wp-component-editor/wp-component-editor.php`** — informational. The wpi-4-1 wiring is consumed unchanged. Do NOT modify this file.

5. **`site/web/app/plugins/wp-component-editor/includes/RestController.php`** — informational. The `/wce/v1/render-content/{postId}` route is consumed as-is. Do NOT modify this file.

## Verified runtime state from earlier phases

### From wpi-2-1 (Phase 2)

`SectionRenderService::render(int $postId, array $valuesRecord): string` is the entry point this task indirectly consumes (via the REST route). Returns concatenated section-body HTML (no theme wrap). Falls back to stored `_wce_data` meta when `$valuesRecord` is empty. Never throws — error decoration via inline `<div class="wce-preview-error">` blocks.

### From wpi-2-2 (Phase 2)

REST route shape this task consumes directly:

- **Method + path**: `POST /wce/v1/render-content/(?P<postId>\d+)`
- **Body**: `{ "values": object }` (required; 400 on missing or non-object)
- **Returns**: HTTP 200 with `{ "html": string }`
- **Auth**: `current_user_can('edit_post', $postId)`
- **Error responses**: 401/403 unauthenticated/incapable, 400 invalid body, 500 render failure (error code `rest_render_content_render_failed`)

Per lesson `wp-apifetch-parse-false-rejects` (weight 2): if your fetch uses `wp.apiFetch({ parse: false })`, the call REJECTS with the raw `Response` on any non-2xx status. The Vitest mocks MUST use `mockRejectedValueOnce(new Response(JSON.stringify(body), { status }))` rather than `mockResolvedValueOnce({ status, ... })`. The production catch branch MUST discriminate via `err instanceof Response` before parsing.

If your fetch uses `wp.apiFetch()` with default `parse: true`, the call resolves with the parsed body on 2xx and throws a `WP_Error`-shaped object on non-2xx. The discrimination is different; the lesson still applies (different shape, same principle: handle both branches).

### From wpi-1-1 + wpi-1-2 (Phase 1)

CF7 and Yoast SEO are permanently installed via Bedrock composer on both docker sites. Yoast 27.6 is the active version on both sites. The wpi-4-1 AssetLoader gate uses `defined('WPSEO_VERSION')` to detect Yoast presence; the dual-path browser test in this task exercises both states (Yoast active + Yoast deactivated).

### From wpi-4-1 (direct predecessor)

The integration scaffold:

- New Vite entry `yoastIntegration: 'src/integrations/yoast/index.ts'` in `rollupOptions.input` (unconditional placement).
- New TypeScript skeleton at `src/integrations/yoast/index.ts` with feature-detect + no-op `YoastSEO:ready` listener.
- New `AssetLoader::enqueueYoastIntegration` method (Yoast-active gate + version-≥24.6 admin notice + ESM-discipline enqueue).
- wp-component-editor.php wiring: enqueue method called on `$screen->base === 'post'` screens; `script_loader_tag` filter extended to the new handle.

The handle name and method name chosen by the wpi-4-1 generator are recorded in their handoff. Read at runtime.

## What this task does

- Expand `src/integrations/yoast/index.ts` from the wpi-4-1 skeleton to the full Yoast bridge: registerPlugin + registerModification (synchronous callback reading module-level cachedHtml) + debounced subscriber that fetches `/wce/v1/render-content/{postId}` and updates cachedHtml + calls `YoastSEO.app.refresh()`.
- Optional: split into multiple files (`yoastBridge.ts`, `renderContentClient.ts`) per the architectural-decision-context's "Option B" split. Decision at the generator's discretion.
- Write Vitest tests for: feature-detection, sync-callback discipline, debounce trigger, refresh trigger, apiFetch rejection-shape path.
- Validate via dual-path agent-browser browser test on the FREE docker site: Path A (Yoast active, analysis updates within debounce window), Path B (Yoast deactivated, zero JS errors + full functionality).

## What this task does NOT do

- Does NOT modify any wpi-4-1 deliverable (AssetLoader, wp-component-editor.php wiring, Vite entry, script_loader_tag filter, the skeleton's outer IIFE).
- Does NOT modify the REST route from wpi-2-2.
- Does NOT add npm packages (no @tanstack/react-query, no @wordpress/api-fetch — Phase 5 owns those).
- Does NOT author a Playwright spec. Per lesson `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4), agent-browser is the browser-gate for live-docker-site validation. A synthetic-fixture Playwright spec would be a separate carved-out downstream task.
- Does NOT modify the premium plugin source (the premium AssetLoader's dequeue-and-rebind pattern may need a wpi-4-2 update if the premium build behaves differently; assess at task-execution time and surface as a deviation if needed).
- Does NOT modify any Sage theme template (the integration is JS-only; Blade templates are unrelated).
