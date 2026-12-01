# Session 022 — ifm-7-2 Documentation (Deviation Type)

**Task:** ifm-7-2 — Preview popup via existing fragment endpoint + iframe-in-dialog rendering  
**Phase:** 7 (Per-change interactive surface)  
**Date:** 2026-05-18  
**Iterations:** 3  
**Final Verdict:** pass  
**Failure Count:** 2

---

## Summary

**Implemented:** React Dialog component (MassMigrationPreviewDialog) wiring the Preview button to the existing fragment endpoint at `/wce-preview/{postId}/fragments`, with srcdoc iframe rendering and theme stylesheet injection for visual fidelity. Server-side PendingChange extension surfacing `sectionId`, `templatePath`, `proposedValues` fields. PHPUnit coverage for move-rule and delete-rule preview computation. Playwright tests (Test 7 happy-path + Test 8 error-fragment) covering Layer 1 (dialog opens, iframe visible) and Layer 2 (fragment endpoint response contract).

**Status:** Passed iteration 3 with all mechanical checks (type-check, lint, test, php-test, build, browser: 17/17 Playwright tests) and qualitative audits (portal-container-radix threading, PendingChange extension mutation-safety, iframe sandbox security, error-fragment UX, delete-rule banner).

**Load-bearing deviations:** Iframe strategy (srcdoc chosen per prompt decision point) and delete-rule UX (Option A banner chosen per prompt decision point). Raw `fetch` required for `/wce-preview/` routing (custom WordPress rewrite, not under `/wp-json/`). `portalContainer` prop threading discovered during iteration 1 as a runtime requirement for Radix Dialog portal context. Blade template fixture gap (F4) required creation in iteration 3 to unblock fragment endpoint Layer 2 test assertions.

---

## Files Changed

### New Files
- `src/admin/mass-migration/MassMigrationPreviewDialog.tsx` — Radix Dialog component with srcdoc iframe + error banner + delete-rule banner
- `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` — Vitest test suite (8 test cases)
- `site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php` — Fixture Blade template (iteration 3 F4 fix)

### Modified Files
- `src/admin/mass-migration/MassMigrationPendingChangeList.tsx` — Preview button wired; `portalContainer` prop added; dialog rendered at bottom with PortalContainerProvider
- `src/admin/mass-migration/MassMigrationPendingChangeList.test.tsx` — PendingChange fixtures updated with three new fields; dialog and context mocked
- `src/admin/mass-migration/MassMigrationPage.tsx` — PendingChange interface extended (sectionId, templatePath, proposedValues); portalContainer threaded
- `src/admin/mass-migration/MassMigrationPage.test.tsx` — PREVIEW_RESPONSE fixture updated with three new fields
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — buildPendingChange extended with three new fields + proposedValues computation
- `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php` — themeStylesheetUrl added to wcpMassMigration global (F1 fix: corrected method call)
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` — Two new PHPUnit methods for PendingChange extension
- `tests/e2e/premium/mass-migration-admin.spec.ts` — Test 7 (placeholder → real dialog test) replaced; Test 8 (error-fragment) added

---

## Deviations from Plan

### Iteration 1: Three Findings (F1, F2, F3)

**F1 (Critical):** AdminPages.php line 886 — `wp_get_theme()->get_stylesheet_uri()` does not exist as a method on WP_Theme. Fatal PHP error causing HTTP 500 on Mass Migration admin page. **Fixed:** Changed to `get_stylesheet_uri()` (standalone WordPress function).

**F2 (High):** MassMigrationPreviewDialog.test.tsx line 218 — delete-rule banner test matched two `<code>` elements (dialog title + banner). `screen.getByText` collision. **Fixed:** Used class-scoped DOM query (`document.querySelector('.wce-mass-migration-preview-dialog__delete-banner')`).

**F3 (Medium):** MassMigrationPreviewDialog.tsx — `react-hooks/set-state-in-effect` lint error. Synchronous `setState` calls in effect body. **Fixed:** Restructured state model to `FetchResult | null` keyed by changeKey; derived `isFetching` and `preflightError` in render; effect only calls `setFetchResult` in async callbacks.

### Iteration 2: One Finding (F4)

**F4 (Critical):** Missing Blade template for `blocks.mass-migration-test`. Playwright Test 7 Layer 2 assertion POSTs to fragment endpoint with `templatePath: 'blocks.mass-migration-test'`, but no template file existed. PreviewController returned wce-preview-error div instead of rendering section. **Fixed iteration 3:** Created `site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php` using correct `$data` variable (confirmed by reading PreviewController line 252, not evaluator's suggested `$values`).

### Deviations (Pre-Planned + Runtime Discoveries)

**1. Iframe rendering strategy: srcdoc (Approach 1)**  
Pre-approved, budget_counted: false. Fragment HTML set as iframe.srcdoc with `<link rel="stylesheet" href="{themeStylesheetUrl}">` injected. Simple, encapsulated, no blob URL cleanup.

**2. Delete-rule preview UX: Option A banner**  
Pre-approved, budget_counted: false. Blue info banner above iframe; Preview button always enabled for delete rules.

**3. wp.apiFetch vs raw fetch: raw fetch**  
Pre-approved, budget_counted: false. Fragment endpoint at `/wce-preview/` (custom rewrite, not /wp-json/). wp.apiFetch cannot route. Raw fetch with X-WP-Nonce header required.

**4. Theme stylesheet URL: added to wcpMassMigration global**  
Pre-approved, budget_counted: false. One line in AdminPages.php. srcdoc strategy requires URL for visual fidelity.

**5. portalContainer prop threading: added to MassMigrationPendingChangeList**  
Pre-approved: false (runtime discovery). Budget_counted: true. ifm-7-1 did not thread portalContainer; Preview dialog (Radix) requires portal context. Added to props interface; wrapped in PortalContainerProvider at list level.

**6. PHPUnit test split: two separate methods**  
Pre-approved, budget_counted: false. Move-rule and delete-rule cases have different assertions on proposedValues shape.

**7. Playwright Test 8 Layer 1 skip: documented**  
Pre-approved, budget_counted: false. Layer 1 (error banner) requires fixture section with disallowed templatePath; intractable without modifying fixture. Layer 2 (POST with bad templatePath → HTTP 200 + wce-preview-error) unconditional.

**8. Blade template creation: fixture companion for blocks.mass-migration-test**  
Pre-approved: false (fixture gap). Budget_counted: false (not code-logic iteration). Fixture YAML + Blade pair; template renders `$data['heading']` / `$data['title']` and `$data['body']`.

---

## Disposition Shifts

### Reinforced Patterns
- **portal-container-radix (weight 2):** Proved load-bearing again. New Radix Dialog required PortalContainerProvider at list level.
- **bundle-rebuild-precondition-for-typescript-regressions (weight 5):** TypeScript interface changes require build before browser tests.
- **playwright-spec-multi-layer-assertion-shape (weight 4):** Test 7 and Test 8 both apply multi-layer assertions; Test 8 Layer 1 skip documented with rationale.
- **wp-cross-plugin-hook-contract (weight 3):** Fragment endpoint (free) called by dialog component (premium). Free-build leak audit passed.

### Challenged Patterns
None. All patterns applied smoothly.

### New Patterns
**Blade template as test fixture companion:** Committed YAML fixtures require companion Blade templates if tests exercise fragment rendering. Fixture gap would warrant a template-catalogue entry.

---

## Lessons Applied

### Prescribed
**bundle-rebuild-precondition-for-typescript-regressions (weight 5):** TypeScript PendingChange interface gained three required fields. Phase ordering: mechanics (type-check, lint, test, php-test, build) before browser. Documented in component file header.

### Universal
**test-failures-never-out-of-scope (weight 5):** All four findings (F1-F4) addressed before handoff. No findings deferred. Evidence: evaluator-result-1/2/3 verdict sequence: iterate → iterate → pass.

**out-of-scope-validation (weight 5):** No changes outside eight deliverable areas. PHP helpers reused. No new utility classes. Blade template is fixture companion.

**handoff-runtime-read (weight 5):** RestController method locations verified by reading file directly (Grep). Evaluator's Blade suggestion used `$values`; reading PreviewController.php confirmed correct variable is `$data` (line 252).

**agent-git-discipline (weight 3):** No git commands run. Source-file edits only. Prompt verification (mechanical deviations check) is read-only.

### Load-Bearing Additional
**portal-container-radix (weight 2):** PortalContainerProvider wraps MassMigrationPreviewDialog in list. DialogPortal reads from context via usePortalContainer(). No explicit container prop needed on Dialog.

**playwright-spec-multi-layer-assertion-shape (weight 4):** Test 7 Layer 1 + Layer 2. Test 8 Layer 2 only (Layer 1 skip documented). No if (count > 0) fallthrough.

**wp-cross-plugin-hook-contract (weight 3):** Fragment endpoint (free) called by dialog (premium) via raw fetch. Free-build leak audit passed.

---

## Assumption Validation Log

**A5 Status: Confirmed**

Combined evidence from ifm-7-1 (Manually Edit action) + ifm-7-2 (Preview action):
- Manually Edit test exercises meaningful value-override (move + edit destination).
- Preview Layer 2 confirms fragment endpoint renders proposed change correctly.
- Both dialogs open reliably (iter-3: 17/17 Playwright tests pass).
- Four-action row is coherent (accept, delete-value, manually-edit, preview; all enabled).
- No real-world usage friction surfaced (fixture gaps were infrastructure/test maintenance, not UX defects).

Validation method: Multi-layer Playwright assertions (Layer 1 UI + Layer 2 contract) confirm both actions functional and integrated. Assumption confirmed.

---

## Iteration Timeline

| Iteration | Verdict | Key Finding | Fix |
|-----------|---------|-------------|-----|
| 1 | iterate | F1: PHP fatal error; F2: test collision; F3: lint error | One-line PHP fix; class-scoped test query; state restructure |
| 2 | iterate | F4: missing Blade template blocks Layer 2 assertion | (deferred to iter 3) |
| 3 | pass | (none) | Blade template created; all 17 Playwright tests pass |

---

## Process Notes

**Tool-call friction:** Minimal. Four findings (F1-F4) straightforward:
- F1: typo in method name
- F2: test fixture collision (class-scoped query fix)
- F3: state architecture refactor (keyed FetchResult)
- F4: fixture companion (Blade template)

**Prompt clarity:** Decision points (iframe strategy, delete-rule UX, wp.apiFetch vs raw fetch, portalContainer threading) clear and well-reasoned. Fixture gap discovered at documentation step via handoff-runtime-read discipline (reading PreviewController.php to verify variable name).

**Lesson application:** Straightforward. portal-container-radix, playwright-spec-multi-layer-assertion-shape, wp-cross-plugin-hook-contract, bundle-rebuild-precondition, test-failures-never-out-of-scope, out-of-scope-validation, handoff-runtime-read, agent-git-discipline all applied with clear evidence.

---

## Final Status

- **Status:** passed
- **Failure count:** 2 (iter 1 and 2: iterate; iter 3: pass)
- **Test results:** All mechanical checks pass; 17/17 Playwright tests pass; 24/24 PHPUnit tests pass
- **Next task:** ifm-7-review (dependencies [ifm-7-1, ifm-7-2] both satisfied)
- **Re-review:** No. All checks passed; qualitative audits complete. Phase review will assess combined A5 evidence.
