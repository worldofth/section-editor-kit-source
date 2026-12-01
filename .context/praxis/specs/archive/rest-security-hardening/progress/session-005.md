# Session 5 — Phase 2 Review-Fix — 2026-09-25

## Task: rsh-2-review - Phase 2 review-fix (save-time XSS sanitizer)

**Status**: passed
**Review Type**: review-fix

## Summary

The Phase 2 review recommended APPROVE with three Low findings (future-proofing / DRY / defense-in-depth completeness). The human-decision gate directed "code fix all" (REQUEST_CHANGES scoped to all three Lows), approved the lesson sharpening (Decision 2), and approved both template-catalogue recommendations (Decision 3, Rec 1 + Rec 2). The review-fix step executed all of it inline: L1 parity comment, L2 `conservativeSanitize()` consolidation, L3 `lostValues` conservative pass (plus a new pinning test), the `section-callsites-must-mirror-reconciliations-recursive-descent` detail-file sharpening, and both template edits. Both PHPUnit suites are green (free 643/3267, premium 299/1581 — one new test).

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1: sanitizer/render-walker don't descend scalar-string `sections:` refs | Low | Fixed | Added an 8-line parity comment at `SectionDataSanitizer.php` `sections`/`children` branch pinning the array-only handling as deliberate parity with `SectionRenderService::descendFields` (post-`resolveHandles`), naming the "both walkers must change together" drift risk. Comment only — no behaviour change. |
| L2: `conservativeSanitize()` duplicated verbatim (free + pro) | Low | Fixed | Exposed `public static SEK\SectionDataSanitizer::conservativeSanitize()` (natural home in the free plugin) and deleted BOTH verbatim copies — free `PostMeta::conservativeSanitize` and pro `RestController::conservativeSanitize`. All 4 A1-fallback callsites now call the shared method (`PostMeta.php` ×1; `RestController.php` ×3). Byte-identical logic relocated, not rewritten. Pro callsites already sit behind `class_exists(\SEK\SectionDataSanitizer::class)` guards. |
| L3: `sanitizeDataToWrite()` left wrapper `lostValues` unsanitized | Low | Fixed | Added a conservative pass over `$dataToWrite['lostValues']` in the wrapper branch of `RestController::sanitizeDataToWrite()`, with an inline rationale (lostValues can be reapplied to a real field by `reconcileFields` Step 2). Added a pinning test `test_writePostData_non_admin_neutralizes_lost_values`. |

## Deferred Findings

None. All three Low findings were fixed per the "fix all" decision.

## Files Changed (code)

- `section-editor-kit/includes/SectionDataSanitizer.php` — L1 comment; new `public static conservativeSanitize()` (shared home).
- `section-editor-kit/includes/PostMeta.php` — deleted the private `conservativeSanitize` copy; A1 fallback now calls `SectionDataSanitizer::conservativeSanitize()`.
- `section-editor-kit-pro/includes/RestController.php` — deleted the private `conservativeSanitize` copy; 3 callsites repointed to `\SEK\SectionDataSanitizer::conservativeSanitize()`; added L3 `lostValues` conservative pass.
- `section-editor-kit-pro/tests/SanitizationWiringTest.php` — new `test_writePostData_non_admin_neutralizes_lost_values` (L3 regression pin).

## Lesson Changes Applied (Decision 2)

- `section-callsites-must-mirror-reconciliations-recursive-descent.md` (detail file only; index summary unchanged per the decision) — added a "Choose-the-right-reference-walker" sub-discipline: for a save-time sanitizer / render-path protector, the load-bearing parity target is the server-side render walker (`SectionRenderService::descendFields`), which may be a subset of the editor's `reconcileFields` (which resolves scalar-string named-list refs PHP never renders). The rule: "mirror the walker that produces the output you are protecting." Right-sizes both under- and over-scoping and re-anchors rsh-2's `repeater` documented-additive-superset over the render walker. No weight change; no index summary change; no new lesson.

## Template Catalogue Changes Applied (Decision 3)

- **Rec 1 (medium)** — `templates/generator/general.md`: added a "Callsite-map static context targeting `_sek_data` / section-data writes MUST carry a 'Data shapes' note" paragraph (in the static-context authoring guidance, sibling to the surface-map recon note). Names the wrapper (`{values, lostValues}` / `$sekWrapper`) vs flat (values-map keyed by field handle) shapes, the `extractValuesAndLostValues()` discriminator, and where the values-map lives per callsite. Cites rsh-2-2.
- **Rec 2 (low)** — `templates/evaluator/prompt.md`: added a "Multi-Statement Docker-Side PHP Readback — Prefer `eval-file` Over Inline `wp eval`" subsection after the Docker Pre-Check, pointing at `wp-eval-bootstrap-globals.prefer-eval-file` for ALL multi-statement docker-side PHP readback (not only service re-instantiation). Cites rsh-2-2.
- **Composition diagram sync**: reviewed, no change needed. Both edits modify existing template files in place; no template file was added, renamed, or removed, so `templates/composition-diagram.md` (which catalogues template file existence) required no update.

## Validation

- `make test` (both suites, `WP_TESTS_LOAD_SEK_PRO=1` in Makefile): exit 0.
  - Free: **643 tests / 3267 assertions, 1 skip** (pre-existing, unrelated).
  - Premium: **299 tests / 1581 assertions, 0 failures** (+1 test / +4 assertions from the new L3 test; only pre-existing WP-core `strpos`/`str_replace` null-deprecation notices).
- New L3 test confirmed discovered and passing by name via `--testdox` (`WritePostData non admin neutralizes lost values`).
- Free A1-fallback path still pinned end-to-end through `PostMeta::save()` by `test_a1_fallback_neutralizes_when_config_unresolvable` — confirms the L2 relocation preserved behaviour.

## Browser Reality-Test Gate Disposition

No live agent-browser re-run performed; PHPUnit coverage suffices. Rationale, per the mandatory-reality-test checkpoints CP1–CP5 (named explicitly, not silently skipped):

- The primary live non-admin surface — `PostMeta::save()` → `SectionDataSanitizer::sanitize()` (config-resolved path) — is **byte-unchanged** by all three fixes. The only edits to `SectionDataSanitizer.php` are an L1 comment and a NEW `conservativeSanitize()` method; `sanitize()` itself is untouched.
- **CP1** (top-level `<script>` neutralized), **CP2** (nested depth), **CP3** (legitimate rich content preserved), **CP4** (admin bypass round-trip), **CP5** (CF7 shortcode renders) all exercise the `sanitize()` / gate-bypass paths — none touch `conservativeSanitize` (A1 fallback, config-unresolvable, not expected live) or `lostValues`. Their outcomes are therefore fully preserved.
- **L2** relocates verbatim A1-fallback logic (covered live-equivalent by the free `test_a1_fallback_...` through `save()`); **L3** touches a `manage_options`-only defense-in-depth path whose gate always bypasses for live callers (not non-admin browser-reachable) and is now PHPUnit-pinned.
- Residual delegated gate: none required. A belt-and-suspenders live re-run of CP1–CP5 would exercise nothing these fixes altered; if the re-review wishes to re-confirm, CP1–CP5 are the named set (unchanged from Phase 2's reality-test).

## Next Steps

Recommend a Phase 2 re-review to verify the remediation, then advance the spec to Phase 3.
