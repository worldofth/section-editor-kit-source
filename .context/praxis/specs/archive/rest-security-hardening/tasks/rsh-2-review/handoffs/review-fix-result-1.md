# Review-Fix Handoff — rsh-2-review: Phase 2 (Save-time XSS sanitizer)

## Outcome

**All scoped remediation applied inline; both PHPUnit suites green. Recommend re-review.**

Executed the human-decision handoff verbatim (no re-scoping with the human): fixed all three code findings (L1, L2, L3), applied the approved lesson sharpening (Decision 2), and applied both approved template-catalogue recommendations (Decision 3, Rec 1 + Rec 2). All three findings were Low; the phase surfaced no Critical/High/Medium.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1 — array-only `sections:` descent parity not pinned | Low | Fixed | 8-line parity comment at the `sections`/`children` branch of `SectionDataSanitizer::sanitize()` pinning array-only handling as deliberate parity with `SectionRenderService::descendFields` (post-`ConfigLoader::resolveHandles`), naming the "both walkers must change together if a scalar-string ref is ever adopted" drift risk. Comment only — zero behaviour change. |
| L2 — `conservativeSanitize()` duplicated verbatim | Low | Fixed | Exposed `public static SEK\SectionDataSanitizer::conservativeSanitize()` and deleted BOTH verbatim copies (free `PostMeta`, pro `RestController`). The one free callsite and three pro callsites now call the shared method. Byte-identical logic relocated (not rewritten); pro callsites already sit behind `class_exists(\SEK\SectionDataSanitizer::class)` guards. |
| L3 — wrapper `lostValues` left unsanitized | Low | Fixed | Added a conservative `SectionDataSanitizer::conservativeSanitize()` pass over `$dataToWrite['lostValues']` in the wrapper branch of `RestController::sanitizeDataToWrite()`, with an inline rationale (a `<script>` parked in `lostValues` can be reapplied to a real field by `reconcileFields` Step 2). Added a pinning test. |

No findings deferred.

## Code Files Changed

- `site/web/app/plugins/section-editor-kit/includes/SectionDataSanitizer.php` — L1 comment; new `public static conservativeSanitize()` (the shared home).
- `site/web/app/plugins/section-editor-kit/includes/PostMeta.php` — deleted the private `conservativeSanitize` copy; A1 fallback repointed to `SectionDataSanitizer::conservativeSanitize()`.
- `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — deleted the private `conservativeSanitize` copy; 3 A1-fallback callsites repointed to `\SEK\SectionDataSanitizer::conservativeSanitize()`; added the L3 `lostValues` pass.
- `site/web/app/plugins/section-editor-kit-pro/tests/SanitizationWiringTest.php` — new `test_writePostData_non_admin_neutralizes_lost_values` (L3 regression pin).

## Complexity Assessment (Step 3)

Inline fix: 3 Low findings, 4 code files (≤5), no architectural change (L2 is a same-behaviour consolidation; L3 is a one-branch additive pass), one small additive test. Well within inline-path thresholds. Executed inline per the human decision.

## Lesson Changes Applied (Decision 2 — Approve)

- `lessons/section-callsites-must-mirror-reconciliations-recursive-descent.md` — detail file only (index summary unchanged, as the decision directed). Added a **Choose-the-right-reference-walker** sub-discipline: when a consumer protects the render path (save-time sanitizer / escaping pass / security boundary), the load-bearing parity target is the server-side render walker (`SectionRenderService::descendFields`), which may be a subset of the editor's `reconcileFields` (which resolves scalar-string named-list refs via `sectionLists` that PHP never renders). Rule: "mirror the walker that produces the output you are protecting." Prevents both under- and over-scoping, and re-anchors rsh-2's `repeater` documented-additive-superset over the render walker rather than `reconcileFields`. No weight change, no new lesson, no index edit.

## Template Catalogue Changes Applied (Decision 3 — Approve both)

- **Rec 1 (medium)** — `templates/generator/general.md`: added "Callsite-map static context targeting `_sek_data` / section-data writes MUST carry a 'Data shapes' note" (sibling to the surface-map recon note in the static-context authoring guidance). Names the wrapper (`{values, lostValues}` / `$sekWrapper`) vs flat (values-map keyed by field handle) shapes, the `extractValuesAndLostValues()` discriminator, and where the values-map lives per callsite. Cites rsh-2-2.
- **Rec 2 (low)** — `templates/evaluator/prompt.md`: added "Multi-Statement Docker-Side PHP Readback — Prefer `eval-file` Over Inline `wp eval`" after the Docker Pre-Check (the section that points at `config/commands.json` docker helpers), pointing at `wp-eval-bootstrap-globals.prefer-eval-file` for ALL multi-statement docker-side PHP readback (not only service re-instantiation). Cites rsh-2-2.
- **Composition-diagram sync**: reviewed, no change needed. Both edits modify existing template files in place; no template file was added, renamed, or removed, so `templates/composition-diagram.md` (which catalogues template-file existence/selection) required no update.

## Validation

`make test` (both suites; `WP_TESTS_LOAD_SEK_PRO=1` set by the Makefile) — exit 0:

- Free: **643 tests / 3267 assertions, 1 skip** (pre-existing, unrelated).
- Premium: **299 tests / 1581 assertions, 0 failures** (+1 test / +4 assertions vs the Phase 2 review baseline of 298/1577 — the new L3 test; only pre-existing WP-core `strpos`/`str_replace` null-deprecation notices remain).

New L3 test confirmed discovered + passing by name via `--testdox` (`WritePostData non admin neutralizes lost values`). The free A1-fallback path stays pinned end-to-end through `PostMeta::save()` by `test_a1_fallback_neutralizes_when_config_unresolvable`, confirming the L2 relocation preserved behaviour.

## Post-Closure-Audit / Browser Reality-Test Gate

Source under plugin `includes/` trees changed after the Phase 2 review's gate set ran. Per the review-fix post-closure-audit clause I re-ran the PHP test gate (both suites, above) and hand off the browser gate with an explicit named list rather than silently skipping it:

- **Re-run here**: both PHPUnit suites (free + premium), green.
- **Delegated / not re-run live**: the mandatory reality-test checkpoints CP1–CP5. **No live re-run performed — PHPUnit suffices.** The primary live non-admin surface (`PostMeta::save()` → `SectionDataSanitizer::sanitize()`, config-resolved) is **byte-unchanged**: the only edits to `SectionDataSanitizer.php` are an L1 comment and a new `conservativeSanitize()` method; `sanitize()` itself is untouched.
  - **CP1** (top-level `<script>` neutralized), **CP2** (nested depth), **CP3** (legitimate rich content preserved), **CP4** (admin bypass round-trip), **CP5** (CF7 shortcode renders) all exercise the unchanged `sanitize()` / gate-bypass paths — none exercise `conservativeSanitize` (A1 fallback, config-unresolvable, not expected live) or `lostValues`.
  - **L2** relocates verbatim A1-fallback logic (covered live-equivalent by the free `test_a1_fallback_...` through `save()`); **L3** touches a `manage_options`-only defense-in-depth path whose gate always bypasses for live callers (not non-admin browser-reachable) and is now PHPUnit-pinned.
  - If the re-review wants a belt-and-suspenders live re-confirmation, CP1–CP5 are the named set (unchanged from Phase 2's reality-test); it would exercise nothing these fixes altered.

## Recommendation

Run a Phase 2 re-review to verify the remediation, then advance the spec to Phase 3. The task passes after these fixes land (no task marked `failed`, consistent with the human decision).
