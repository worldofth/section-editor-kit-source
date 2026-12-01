# Session 010 — skt-3-1: Documentation

**Task**: Add the render-mode filter, the classic templatePath->PHP resolver, and traversal hardening

**Status**: Passed

**Session Type**: Documentation

## Summary

The generator shipped two pure static predicates to `SEK\SectionRenderer` following the existing style of `isAllowedPath()` and `isPreviewContext()`, with comprehensive PHPUnit coverage. The evaluator ran the full free and premium PHP test suites, both passing, confirmed all nine traversal-rejection vectors are tested individually, and verified scope containment (only `SectionRenderer.php` and `SectionRendererTest.php` changed). No deviations from the pinned default design occurred.

## Deviations from Plan

No deviations. The implementation follows the pinned default in full: same method names/signatures, same normalisation rule for `renderMode()`, and all five hardening checks applied in the prescribed order with none dropped or merged. The generator did correctly identify and fix a test-isolation fragility (moving cleanup into unconditional `tearDown()` rather than in-test statements) before finalizing the changeset.

## Lessons Applied

The task's `lessons` array is empty — no prescribed lessons were applied. The implementation's test-isolation discipline (fixture cleanup in unconditional `tearDown()` to survive mid-test assertion failures) aligns with the spirit of `fixture-isolation-for-round-trip-tests`, but that lesson was not prescribed for this task.

## Assumption Validation Log Audit

This task is the first evidence toward **A1** ("render-mode is selected by an explicit theme-registered filter without regressing the Sage path") and **A2** ("a `realpath()`-under-theme-base gate is sufficient traversal hardening"). Both assumptions remain at **Pending** status, recorded as **partially advanced**:

- **A1 partial evidence**: `SectionRenderer::renderMode()` exists, reads `apply_filters('sek/render_mode', 'sage')` defensively, and unit tests confirm default-to-sage and classic-override behaviours. The "without regressing the Sage path" half is proven only when skt-3-2 and skt-3-3 land their branches (the Sage path is exercised live for the first time).
- **A2 partial evidence**: `SectionRenderer::resolveTemplateFile()` and its `containsDangerousToken()` helper implement all five prescribed hardening checks, each tested individually via the rejection matrix (disallowed prefix, parent traversal, leading-slash absolute, null-byte injection, non-`.php` symlink target, non-existent file, directory-not-file). The `realpath()`-under-theme-base assertion's *containment* (pass) branch is exercised by the happy-path resolves. **Correction (phase-3-review, review-fix):** an earlier version of this bullet claimed the boundary was "tested both for containment (correct base) and escape rejection (sibling traversal)" — that over-claimed. As shipped by skt-3-1, no dedicated test reached step 3's `str_starts_with($resolved, $base . DIRECTORY_SEPARATOR)` *escape* branch: the `..` traversal test short-circuits at step 2 (`containsDangerousToken`), and the non-existent/directory tests hit step 3's `realpath() === false` / `is_file` branches, not the escape branch. The phase-3-review review-fix added `test_resolveTemplateFile_rejects_symlink_escaping_theme_base` (an in-theme symlink resolving to a real `.php` file in a `{themeDir}-evil` sibling → asserts `null`), which now exercises the separator-boundary escape rejection directly. Full sufficiency is still exercised only under live load in Phase 6 when the classic theme uses the resolver in production mode.

No row status changed this phase; both A1 and A2 stay Pending pending downstream consumption and live exercise.

## Diagrams

The task's diagram array names two diagrams: `architecture/wordpress-integration-bridge.md` and `preview/initial-load-sequence.md`. Both paths do not exist in the repo yet (no diagrams are present in the starterkit-themes spec directory). Since the branches are not wired yet and the runtime flow is unchanged, the diagrams' content at creation time will incorporate the render-mode discriminator and classic resolver as part of the overall architecture. No impact assessment is possible at documentation time; diagrams should be created as part of Phase 3 review or subsequent architectural documentation.

## Coordination Notes

**COORDINATION-NOTE (closed: phase-3-review): [skt-3-1] SectionRenderer static methods — `renderMode()` and `resolveTemplateFile()` ship with contract surface defined; both consuming tasks (skt-3-2 and skt-3-3) must add their own overridable protected seams delegating to these static methods (deferred: adding seams to downstream classes is outside this task's edit scope)**

> Dispositioned by skt-3-review (phase-3-review): CLOSED. skt-3-2 consumed both primitives — `SectionRenderService::renderMode()` delegates to `SectionRenderer::renderMode()` and `includeClassicTemplate()` calls `SectionRenderer::resolveTemplateFile()`. skt-3-3 consumed the render-mode primitive — `PreviewController::renderMode()` delegates to `SectionRenderer::renderMode()` (it deliberately uses WP-native `locate_template()` for full-page resolution rather than `resolveTemplateFile()`, which is the per-section resolver, as documented in skt-3-3's handoff). Both seams verified present in the phase-3 diff.

Both skt-3-2 (SectionRenderService) and skt-3-3 (PreviewController) are consumers named in the generator's handoff. Per the contract documented in the handoff, these tasks will add overridable protected seams (e.g., `protected function renderMode()`) to enable testability via subclass force-override without wiring the WordPress filter. This seam-addition task is explicitly scoped to skt-3-2/skt-3-3, not to skt-3-1.

## Validation Summary

- Generator trace: manual line-by-line walk of all 13 added tests (4 `renderMode()`, 9 `resolveTemplateFile()`) confirmed each hits the intended code branch.
- Evaluator: Full PHP test suite (`make test`) passed both free (504 tests, 1582 assertions) and premium (257 tests, 1342 assertions) suites; `--testdox` named-test verification confirmed all rejection vectors present and passing; source-primitive grep confirmed filter read and absence of `function_exists('view')` sniffing in code (one docblock mention is a false-positive, noted in evaluator handoff).
- Scope containment: Only `SectionRenderer.php` and `SectionRendererTest.php` changed; no edits to `SectionRenderService`, `PreviewController`, or other downstream files.

## Process Notes

The deviation documentation template was followed in full. No deviations surfaced during tracing, so the task was recorded cleanly as a standard passed status with partial AVL advancement. The task's placement as skt-3-1 establishes it as the foundational piece for the Phase 3 branching work; skt-3-2 and skt-3-3 directly depend on its delivered contracts.
