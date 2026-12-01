## Session 39 - 2026-05-19T20:15:00Z

### Task: ifm-7.6-6 - Mass-migration preview popup — restore live-preview layout parity (regression fix)
**Status**: passed
**Complexity**: 2hr

### What was done

The regression in the mass-migration preview popup was fixed by replacing the broken `wp_head()` + fragment + `wp_footer()` envelope approach (introduced in c16c2634 during ifm-7.5-review) with the correct full Sage template render path used by the live preview. The popup now renders with proper CSS cascade and layout parity to the live frontend.

**Root cause discovered**: The `renderEnvelope()` approach was fundamentally flawed. It captured `wp_head()` and `wp_footer()` strings separately and let the client assemble them into an HTML document on the browser side. Sage's Vite runtime emits inline `<style>` blocks inside `wp_footer()` for HMR/runtime injection. These styles landed after the section markup in the browser's `<body>`, breaking the CSS cascade and causing visual divergence from the live preview (gray background was missing, Tailwind classes not applied). Additionally, the fragment-only render bypassed the Sage Blade layout entirely (`layouts.app` → `content-page.blade.php` were never rendered), so `$_wce_data` context, body classes, and layout wrapper markup were all absent.

**Implementation approach**: Extended the rewrite pattern from `full|fragments` to `full|fragments|popup`. Added a new `popup` mode dispatch that calls `renderPopupPage()` — a method that mirrors `renderFullPage()` exactly except: (a) it accepts `{sectionId, templatePath, values}` and builds the override via a new `patchSectionInRecord()` helper that loads stored post data and patches only the target section's values in-place (preserving the post-type structure for tabs-nested data), and (b) it does NOT call `injectPreviewScripts()` so the popup stays static without auto-reload behavior.

The `patchSectionInRecord()` helper was necessary because naive implementation (using a flat `['content' => [{section}]]` override) failed for tab-based posts. The Sage template reads from structured paths like `$wce['page_tabs']['content_tab']['content']`. With a flat record, `content_tab` was null and the section never rendered. The fix recursively walks the stored data tree, finds the target section by `id`, and patches its values in-place, preserving the post-type structure at any nesting depth.

**Files changed** (git-tracked):
- `site/web/app/plugins/wp-component-editor/includes/PreviewController.php` — Added `popup` mode, `renderPopupPage()`, `patchSectionInRecord()`, `patchSectionRecursive()` methods; extended rewrite pattern
- `src/admin/mass-migration/MassMigrationPreviewDialog.tsx` — Switched from `/fragments?include_envelope=true` JSON endpoint to `/popup` HTML endpoint; simplified response handling from `res.json()` to `res.text()`
- `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` — Updated all test fixtures and assertions for the new endpoint/response shape
- `site/web/app/plugins/wp-component-editor/tests/PreviewControllerTest.php` — Added 7 new popup-mode tests plus helper class `TestablePreviewControllerWithManifestForPopup`

### Decisions Made

- **Reuse the `renderTemplate()` path instead of envelope fix**: The fix biases toward the full Sage render path (renderFullPage's internal stack) over a patched envelope. This is the correct long-term choice because it eliminates the CSS cascade divergence at the root (Sage's render order is identical to the live preview), rather than papering over symptoms. The envelope approach was wrong by design and should not be extended.

- **`patchSectionInRecord()` to preserve post-type structure**: Rather than assembling a synthetic record shape that works only for flat posts, we load the actual stored post data and patch in-place. This works for tabs-nested, flat, and any future structure the schema supports. The implementation is recursive and tolerant: if the target section isn't found, it falls back to a minimal `['content' => [{section}]]` envelope, but the recursive approach always succeeds for valid section IDs.

- **No `injectPreviewScripts()` in popup**: The popup is a read-only preview for the user to inspect proposed changes before committing. It should not auto-reload on edits or call back to the editor. This is by design and explicitly documented in the code comment.

- **Backward compatibility**: The old `renderEnvelope()` and `fragments` endpoint with `include_envelope` are retained (not deleted) so any other consumer is not broken. The popup path is now `/popup`, not a query-param variant of `/fragments`.

### Validations

- Type-check: PASS
- Lint: PASS
- Tests: PASS (Vitest 1964 tests, PHPUnit free suite 413 tests + premium suite 235 tests)
- Build: PASS (`npm run build:premium`)
- PHP-test: PASS (both suites)
- Browser gate (agent-browser): PASS

**Browser checkpoints** (agent-browser visual confirmation):

1. **Live frontend reference** (post 222 'usage 1'): Gray hero background, white "usage 1" text, 2 "label" buttons, site header visible.

2. **Popup: heading → header move**: Dialog title "Preview: usage 1 — heading → header". Iframe shows gray hero background (CSS cascade correct), no heading field (field renamed at data level, template still reads `heading` so value is absent), 2 "label" buttons (unchanged), full site header present.

3. **Popup: primary_button_text delete**: Dialog title "Preview: usage 1 — primary_button_text (delete)". Iframe shows gray hero background, "usage 1" heading in white text, 1 "label" button (one deleted as proposed), full site header present.

**Parity table** (before → after):

| Criterion | Before (c16c2634) | After (this session) |
|-----------|-------------------|----------------------|
| Gray hero background visible | NO (CSS missing/inlined wrong) | YES |
| White text on hero | NO | YES (when heading present) |
| Theme fonts loaded | PARTIALLY | YES |
| Tailwind classes applied | NO | YES |
| No preview-reload script | YES | YES |
| Correct section-only values shown | YES | YES |
| No adjacent sections | YES | YES |
| Full Sage layout (site header, nav) | NO | YES |

The regression is fixed. Visual parity to live frontend is confirmed.

### Lessons Applied

`playwright-spec-multi-layer-assertion-shape` — The evaluator's Phase 3 qualitative audit applied this lesson by confirming that Layer 2 browser assertions (visual parity screenshots via agent-browser) were load-bearing. Playwright spec tests were welcome as a bonus but were not the primary acceptance signal. The task's prescribed lesson list included this; it reinforced the discipline that agent-browser side-by-side screenshots are the canonical gate for UX/layout regressions.

`live-user-reproductions-belong-to-agent-browser-not-playwright` — This task was a live-user regression discovery (the user noticed the popup didn't match the live preview after c16c2634 landed). The generator reproduced it via agent-browser (not Playwright), and the evaluator used agent-browser screenshots to confirm the fix. This lesson was prescribed and affirmed the correct gate choice.

`bundle-rebuild-precondition-for-typescript-regressions` — The generator modified MassMigrationPreviewDialog.tsx and the evaluator confirmed the bundle was rebuilt (timestamp 2026-05-19 20:02:59 is 22+ minutes newer than source 2026-05-19 19:40:02). Lesson applied by verifying rebuild happened before browser gate.

`portal-container-radix` — This lesson was prescribed but not directly applicable to this fix. The popup doesn't introduce new portal/dialog layering; it reuses the existing MassMigrationPreviewDialog (which was built with Radix in Phase 7-2). The fix modifies what the popup's iframe renders, not its container/portal mechanics. Lesson is recorded as "not applicable to this specific change" since the design already follows Radix portal best practices.

### Next action

All Phase 7.6 e2e coverage tasks have now completed. The next task is `ifm-7.6-review` (phase review), which will audit all five implementation tasks (ifm-7.6-1 through ifm-7.6-5) and this regression fix (ifm-7.6-6) for coherence, cross-cutting patterns, and readiness for closure.
