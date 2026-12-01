# Integration Sites: ifm-7.6-6

## Code locations

### PHP — `site/web/app/plugins/wp-component-editor/includes/PreviewController.php`

- `handleTemplateRedirect()` (around lines 37-104) — dispatcher for `/wce-preview/` rewrite. Branches on `mode` query var: `fragments` → `renderFragments()`; otherwise full page.
- `renderFullPage()` (around lines 106-130) — the **live preview** path. Does `setupPostContext()` → `renderTemplate()` (full Sage `view($template)->render()`) → `injectPreviewScripts()` → echo. This is the structural reference.
- `renderTemplate()` (around line 123) — the actual template-render call. Uses Laravel/Blade `view()` helper.
- `injectPreviewScripts()` (around lines 132-159) — the preview-reload script injection. Strip this from the popup path.
- `renderFragments()` (around lines 209-261) — the **popup** path (the one to repair). Currently renders only the section markup and returns it as a fragment plus the optional envelope.
- `renderEnvelope()` (around lines 279-307) — added by c16c2634. Captures `wp_head()` + `wp_footer()` output. May be removed or replaced if the fix uses the full-template-render path instead.
- `setupPostContext()` — used by both paths. Sets the global `$post` and queried-object context. Reusable.

### React — `site/web/app/plugins/wp-component-editor-pro/src/admin/mass-migration/MassMigrationPreviewDialog.tsx`

- Around lines 209-216 — `srcdoc` assembly. Currently composes `<!DOCTYPE html><html><head><meta charset="utf-8">${headHtml}</head><body>${fragmentHtml ?? ''}${bodyEndHtml}</body></html>`. If the PHP side starts returning a complete HTML document (the live-preview shape), this assembly simplifies to `srcdoc = response.html` (no client-side wrapping needed) — the iframe just renders the document the server produced.

### JS global injection — `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php`

- `wcpMassMigration.themeStylesheetUrl` was added by ifm-7-2 and is no longer needed if the popup consumes a complete server-rendered document. The generator may remove it as a cleanup. `wcpMassMigration.nonce` and `wcpMassMigration.restRoot` are still needed.

### PHPUnit — `site/web/app/plugins/wp-component-editor*/tests/`

- Add a test method per new code path. If a new `renderPopupFragment()` (or whatever the new method is called) is added, add a test that calls it with a real post fixture and asserts the response shape and the absence of the reload-script markers.

### Tests — Playwright (optional)

- A Playwright spot-check spec is welcome but optional. The browser gate is agent-browser. If authored, place under `tests/e2e/premium/` with the canonical `--project=spot-check-premium` and `--output=test-results/<name>` shape.

## Browser-gate path

Per `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson (weight 5):

1. `agent-browser navigate <premium-site-url>/admin/mass-migration` (after login).
2. Find a pending change row that targets a section the popup can preview. Click Preview.
3. Screenshot the popup at the visible viewport. Save under `/run/user/1000/agent-browser/tmp/screenshots/`.
4. Open a new tab. Navigate to the live preview of the same post. Screenshot.
5. Compare side-by-side. If the section renders look visually equivalent (modulo the documented strips), the parity claim holds.
6. Attach both screenshots' file paths to the generator handoff result.

The evaluator will independently rerun this comparison via agent-browser as part of the Phase 2 (browser) gate.

## Bundle rebuild precondition

If `MassMigrationPreviewDialog.tsx` is touched (likely), the generator MUST run `npm run build:premium` AFTER the source edit and BEFORE any agent-browser confirmation, otherwise the docker site serves the stale bundle and the test will report stale behaviour. Lesson `bundle-rebuild-precondition-for-typescript-regressions` (weight 5).

## Cross-plugin contract preservation

`PreviewController` is part of the FREE plugin (`wp-component-editor`). The popup that consumes it is part of the PREMIUM plugin (`wp-component-editor-pro`). The contract is one-way: premium imports free, never the reverse. Any new method added to `PreviewController` becomes part of the public surface premium consumes — name it with intent. The lesson `wp-cross-plugin-hook-contract` applies if the fix involves any hook-based wiring.
