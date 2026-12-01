## Session 014 - 2026-09-01T10:30:00Z

### Task: skt-3-review - Phase 3 review (Theme-agnostic live preview)
**Status**: passed
**Complexity**: 1hr

### What was done

The Phase 3 review examined the three theme-agnostic live preview tasks (skt-3-1, skt-3-2, skt-3-3) and their implementation of the render-mode filter, classic template resolver, and path-traversal hardening. The review returned REQUEST_CHANGES (0 Critical, 0 High, 1 Medium, 1 Low); the human approved "fix all"; and the review-fix step remediated both findings (M1 and L1) with test and documentation-only changes, leaving production code intact. Both PHPUnit suites passed (free 514, premium 257).

### Review findings

**M1 (Medium, test-coverage)** — `resolveTemplateFile`'s realpath-under-theme-base *escape* vector had no dedicated rejection test. The existing `..` traversal test short-circuits at step 2 (`containsDangerousToken`) and never reaches the step-3 `str_starts_with($resolved, $base . DIRECTORY_SEPARATOR)` boundary, so the spec's load-bearing escape-path refinement remained untested. Session-010's Assumption Validation Log audit over-claimed this test existed. Fixed: added `test_resolveTemplateFile_rejects_symlink_escaping_theme_base` (symlink escape path → assert `null`), mutation-verified that dropping `. DIRECTORY_SEPARATOR` turns the test red, and corrected session-010's A2 audit wording to reflect reality (no escape-branch test shipped with skt-3-1; review-fix added it).

**L1 (Low, spec bookkeeping)** — Spec.md AVL rows A1/A2 remained marked `Pending` with empty `Validation Method`/`Outcome` cells despite Phase 3 landing + unit-testing both render-mode and resolver primitives. The empty cells under-recorded the partial advancement session-010 had captured narratively. Fixed: annotated A1/A2 cells with the Phase-3 partial advancement (primitives landed, unit-tested, Sage-path byte-identical proven, resolver hardening per-vector rejection matrix complete incl. the new escape test), keeping `Current Status: Pending` because live closure genuinely defers to Phase 6's classic-theme conformance crucible.

### Human decisions

- **Code findings (M1 + L1)**: Approved "fix all" — both findings are test/doc-only, no production-logic change required.
- **Lessons**: Approved "None" — the review recommended no new lessons, weight adjustments, or merges.
- **Template catalogue**: Approved "None" — the review recommended no template-catalogue changes.

### Remediation applied

**M1 (test)**: Site plugin `SectionRendererTest.php` gained `test_resolveTemplateFile_rejects_symlink_escaping_theme_base`, a fixture-backed test that plants an in-theme symlink `{themeDir}/blocks/hero.php` resolving to a real `.php` file in a sibling `{themeDir}-evil` directory outside the registered base, then asserts `resolveTemplateFile('blocks.hero')` returns `null`. The test forces the rejection onto step 3's separator boundary (step 2 short-circuits the `..` case; steps 4/5 would pass the escape target); dropping `. DIRECTORY_SEPARATOR` from production turns the test red, proving it genuinely exercises the escape-detection refinement.

**M1 (doc)**: Progress/session-010.md corrected the "Assumption Validation Log Audit" section's A2 bullet, replacing the false claim ("tested both for containment ... and escape rejection") with an honest note that skt-3-1 shipped no escape-branch test and that this review-fix added it.

**L1 (spec)**: `.context/praxis/specs/starterkit-themes/spec.md` AVL rows A1 and A2 were annotated in their `Validated When`, `Validation Method`, and `Outcome` cells to record the partial advancement: both primitives (`SectionRenderer::renderMode()` and `resolveTemplateFile()`) landed in Phase 3; both are unit-tested with complete per-vector rejection matrices; Sage-path byte-parity is proven structurally (byte-identical branches + namespace oracles); the resolver's five-part gate is mutation-verified. `Current Status` remains `Pending` because the spec's "How We'll Learn" section correctly defers full sufficiency validation to Phase 6's live classic-theme conformance test.

### Coordination notes

**Skt-3-1 → skt-3-2/3-3 primitive-contract note (session-010)**: Closed. Both skt-3-2 and skt-3-3 added the consuming seams (skt-3-2 branched `SectionRenderService::callView()`, skt-3-3 branched `PreviewController::renderTemplate()` full-page path); the contract is consumed in-phase. Token flipped to `(closed: phase-3-review)` in session-010.

**Skt-3-3 → skt-6-1 classic `page.php` obligations note (session-012)**: Carried forward open. The target task skt-6-1 (Phase 6, "Scaffold the classic theme + plain-PHP render loop + helpers; live preview conformance test") has not run yet. The note records that the classic theme must emit `wp_footer()` before a literal `</body>` and render sections via the plugin render primitive reading the override filter. Remains `(open)` for Phase 6 to address.

### Assumption Validation Log disposition

Both A1 and A2 are recorded as **advanced, pending Phase 6 closure**:

- **A1** ("Render-mode is selected by an explicit theme-registered filter without regressing the Sage path"): Both consuming seams branch on `sek/render_mode` with Sage-path byte-parity proven structurally. True validation is deferred to Phase 6's live classic-theme test, where the filter is exercised against a real non-Blade theme.
- **A2** (`realpath()`-under-theme-base traversal hardening): The five-part gate is complete with per-vector rejection tests, including the new escape-boundary test added by review-fix. True sufficiency is deferred to Phase 6's live load test.

### Phase completion

This phase review passes with REQUEST_CHANGES remediation — Phase 3 is now clean. The phase boundary is crossed: `current_phase` advances to 4, and `next_task` is set to `skt-4-1` (Phase 4, "Formalize the twelve-section vocabulary + demo content"), the first Phase 4 task with satisfied dependencies. The "After Phase 3" review trigger has fired and is satisfied — Phase 3 is now complete.

### Validation

- `make test` (free suite): **514 tests / 1604 assertions / 1 skipped** (the new escape-vector test is included)
- `make test` (premium suite): **257 tests / 1342 assertions**
- Both suites: exit 0 (green)
- Type-check / lint / build: N/A (no TS/JS/config/bundle surface touched)

### Lessons applied

None. The review recommended no new lessons and no weight adjustments.

### Next action

Phase 3 is complete. Advance to Phase 4 and dispatch `skt-4-1` (Formalize the twelve-section vocabulary + demo content), the next pending task with satisfied dependencies.

---
