# Predecessor Output: ifm-7.6-6

Origin tasks for this regression-fix:

## ifm-7-2 — Preview popup via existing fragment endpoint + iframe-in-dialog rendering (passed, two iterations, no styling regression detected at the time)

Introduced:
- `MassMigrationPreviewDialog.tsx` — Radix Dialog containing an iframe whose `srcdoc` is built client-side from a fragment endpoint response.
- Original `srcdoc` strategy (the form that landed in ifm-7-2): `<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${themeStylesheetUrl}"></head><body>${fragmentHtml}</body></html>` — a single stylesheet link injected from `wcpMassMigration.themeStylesheetUrl` (= `get_stylesheet_uri()`).
- Limitation that ifm-7-2 did NOT catch: a single `<link>` to the theme's primary stylesheet only covers a fraction of the modern Sage/Vite asset graph. Tailwind, fonts, JIT layers, custom CSS variables, and bundle splits are all missed. The result was a fragment that mostly inherited unstyled or default-browser styling.

## c16c2634 — review-fix landed during ifm-7.5-review (NEW-1 finding)

Attempted fix:
- Added `include_envelope: true` parameter to `/wce-preview/` fragments endpoint.
- Added `renderEnvelope()` method to `PreviewController.php` (around lines 279-307) that captures `wp_head()` and `wp_footer()` output via output buffering against the target post's context.
- Response shape extended: `{ html, head, bodyEnd }` instead of just `{ html }`.
- Updated `MassMigrationPreviewDialog.tsx` to build `srcdoc` as: `<!DOCTYPE html><html><head><meta charset="utf-8">${headHtml}</head><body>${fragmentHtml ?? ''}${bodyEndHtml}</body></html>`.

What the c16c2634 fix did right:
- Replaced the single-stylesheet-link approach with the full asset graph emitted by `wp_head()` (Vite manifest tags, all enqueued styles, fonts, etc.) and `wp_footer()` (scripts).
- Structurally closer to live-frontend parity than ifm-7-2's approach.

What the c16c2634 fix did NOT do (and what this task fixes):
- It does not match the live preview surface — the live preview uses `PreviewController::renderFullPage()` which does a full Sage template render via `view($template)->render()`, NOT a `wp_head()` + fragment + `wp_footer()` envelope.
- A full template render gives you the Sage layout's wrapper markup (the `app.blade.php` or equivalent shell), CSS scoping context, body classes, and any theme-specific markup that the live preview relies on for proper rendering. The envelope approach omits all of this.
- The user is now reporting: styles are inlined in the footer in some weird way (likely Sage's `wp_footer()` emitting inline `<style>` blocks via Vite's HMR/runtime hooks or similar), and the popup still looks distinctly different from the live frontend.
- review-fix has NO evaluator step — that is why this regression slipped: no independent verification was made that the fix delivered live-preview parity. The assumption was made and not tested.

## Live preview reference path (the target to mirror)

`PreviewController::renderFullPage()` (lines ~106-130):
1. Sets up post context via `setupPostContext()`.
2. Calls `renderTemplate()` (line 123) which invokes `view($template)->render()` — a **full Sage template render**.
3. Injects preview-script metadata via `injectPreviewScripts()` (lines 132-159) — this is what we want to **strip** for the popup.
4. Outputs the complete HTML directly.

The popup wants exactly this, minus:
- The preview-reload script (otherwise the iframe would try to auto-reload).
- Adjacent sections from the same post (otherwise the popup shows the whole page, not just the section being previewed).

This points at adding a "fragments-style scoped render" to `PreviewController` that reuses the full template path but isolates the rendered output to the target section, then strips the reload-script injection.

## Files in the blast radius

PHP:
- `site/web/app/plugins/wp-component-editor/includes/PreviewController.php`

TS/React:
- `site/web/app/plugins/wp-component-editor-pro/src/admin/mass-migration/MassMigrationPreviewDialog.tsx`

PHP plumbing if a new global value or route is needed:
- `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php` (`wp_localize_script` for `wcpMassMigration` — may not need touching)

Tests:
- `site/web/app/plugins/wp-component-editor*/tests/Preview*Test.php` (if any) — add coverage for any new PreviewController code path
- `tests/e2e/premium/*preview*.spec.ts` (if any exists from ifm-7-2; otherwise a new spec may be authored, optionally)
