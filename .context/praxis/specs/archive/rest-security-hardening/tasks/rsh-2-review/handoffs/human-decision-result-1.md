# Human Decision Result — rsh-2-review: Phase 2 (Save-time XSS sanitizer)

Recorded from the main-thread human-decision gate on 2026-09-25T10:08:03Z.

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES — fix all.**

The human directed "code fix all" — every code finding is in scope. The review surfaced no Critical/High/Medium; the three findings to fix are all Low:

- **L1** — Add a one-line parity comment at `SectionDataSanitizer.php:134` noting the array-only handling of the `sections`/`children` branch is deliberate parity with `SectionRenderService::descendFields` (post-`resolveHandles`), not an oversight.
- **L2** — Consolidate the duplicated `conservativeSanitize()`: expose a `public static SectionDataSanitizer::conservativeSanitize()` (natural home in the free plugin, already `class_exists`-guarded at the pro callsites) and delete both verbatim copies (free `PostMeta.php:113-131`, pro `RestController.php:2451-2470`).
- **L3** — In `RestController::sanitizeDataToWrite()` (`RestController.php:2400-2406`), handle `lostValues` in the `{values, lostValues}` wrapper shape — either run a conservative `conservativeSanitize($dataToWrite['lostValues'])` pass or add a one-line comment documenting why lost values are intentionally not descended. (Prefer the conservative pass for defense-in-depth completeness given "fix all".)

Routing: → review-fix (code) → documentation.

## Decision 2: Lessons

**Verdict: Approve.**

Apply the low-priority sharpening to `section-callsites-must-mirror-reconciliations-recursive-descent`: add a clause that for a **save-time sanitizer protecting the render path**, the load-bearing parity target is the server-side render walker (`SectionRenderService::descendFields`), which may be a subset of the editor's `reconcileFields` (the latter resolves scalar-string named-list refs via `sectionLists` that PHP never renders). The rule: "mirror the walker that produces the output you are protecting." review-fix applies the lesson-detail edit inline (index summary already captures the core discipline; edit the detail file).

## Decision 3: Template Catalogue

**Verdict: Approve both.**

- **Recommendation 1 (medium):** Add a "Data shapes" note to the callsite-map static-context pattern under `templates/generator/general.md` § Mode-B — naming the wrapper (`{values, lostValues}`) vs flat (values-map keyed by field handle) shapes and the `extractValuesAndLostValues()` discriminator, plus where the values-map lives per callsite.
- **Recommendation 2 (low):** Add a pointer to `wp-eval-bootstrap-globals.prefer-eval-file` for ALL multi-statement docker-side PHP readback (not only service re-instantiation) in `templates/evaluator/prompt.md` § the docker/PHP-introspection guidance.

review-fix applies both template-catalogue edits inline.

## Routing summary for review-fix + documentation

- **Code:** fix L1, L2, L3 (all Low). Re-run `make test` (both suites) after — must stay green (lesson `test-failures-never-out-of-scope`).
- **Lessons:** apply the `section-callsites-must-mirror-reconciliations-recursive-descent` detail-file sharpening.
- **Templates:** apply Recommendation 1 and Recommendation 2.
- Documentation records the pass (task passes after fixes land) and advances the spec to Phase 3.
