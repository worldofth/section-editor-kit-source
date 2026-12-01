# Code Review: wordpress-integrations — Phase 2: SectionRenderService extraction

## Summary

Phase 2 lands the spec's only cross-cutting architectural primitive — the `WCE\SectionRenderService` class — and exposes it through a new `POST /wce/v1/render-content/(?P<postId>\d+)` REST route. The two tasks delivered a clean extraction of the per-section render primitive out of `PreviewController::renderFragments` into a service with a config-driven recursive-descent walker that mirrors the premium plugin's `WCEPro\Migrations\SectionDescent` visited-set contract without inverting the free→premium dependency direction. Both tasks ran in a single iteration each; the full PHPUnit suite (432 free + 239 premium = 671 tests, 2,679 assertions) passes byte-identical with the existing `PreviewControllerTest.php` and `RestControllerTest.php` unmodified. Two pre-approved deviations were recorded (nullable constructor defaults on `PreviewController` and `RestController`) driven by an explicit test-no-modify constraint; both throw `\LogicException` in production if the service is missing, so the deviations are safe-by-construction. The phase satisfies the spec's "Section render service (Phase 2)" requirements and the `refactors-replace` + `section-callsites-must-mirror-reconciliations-recursive-descent` lessons in full.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| includes/SectionRenderService.php | new file: config-driven section render service | PASS |
| includes/PreviewController.php | refactor: nullable-injected service; `renderFragmentView` retained as thin delegate; no `view($templatePath, ...)` call remains | PASS (with documented LOW retained delegate; see C-Notes) |
| includes/RestController.php | new POST `/wce/v1/render-content` route + `handleRenderContent` handler; constructor extended to `(ClipboardRepository, ?SectionRenderService = null)` | PASS |
| wp-component-editor.php | Bootstrap: `$sectionRenderService` instantiated after `$sectionRenderer`; injected into `PreviewController` and `RestController` | PASS |
| tests/SectionRenderServiceTest.php | new file: 10 test methods covering top-level / tabs / children / orphan / disallowed-path / empty-record / meta-fallback / no-theme-wrap / null-config | PASS |
| tests/RenderContentRouteTest.php | new file: 6 test methods covering auth-rejection (unauthenticated + subscriber) + happy-path + 3 body-validation edge cases | PASS |
| tests/PreviewControllerTest.php | byte-identical (parity check) | PASS |
| tests/RestControllerTest.php | byte-identical (parity check; the nullable constructor preserved backward compat) | PASS |
| spec.md (Assumption Validation Log row A1) | row updated to Confirmed with Phase 2 (wpi-2-1) attribution and grep-evidence outcome | PASS |
| diagrams/preview/initial-load-sequence.md | unchanged (correctly — full-page render path not refactored) | PASS |
| diagrams/preview/live-update-cycle.md | unchanged (documentation step's evaluation: implementation-detail delegation is not depicted at this diagram's level of abstraction) | PASS (documented; see L1 below) |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | no TypeScript change in Phase 2 |
| Lint | N/A | no source-code change in TS/JS |
| Tests (Vitest) | N/A | no TS source change |
| Build | N/A | no JS source change |
| PHP-test | PASS | Free: 432 tests, 1,385 assertions OK. Premium: 239 tests, 1,294 assertions OK. See Appendix B. |
| SectionRenderService extraction verification | PASS | All grep-based checks return zero forbidden hits; walker shape is config-driven; cross-source walker symmetry confirmed. See Appendix A. |
| REST route verification | PASS | Route registered at `(?P<postId>\d+)`; per-post permission; precise `rest_render_content_render_failed` error code; constructor extension is additive and ordered. See Appendix B. |
| `--testdox` discovery | PASS | Both new test classes appear under `WCE\Tests\SectionRenderService` and `WCE\Tests\RenderContentRoute` with all 10 + 6 test methods enumerated. |
| Assumption A1 audit | PASS | A1 row updated to `Confirmed` with `Phase 2 (wpi-2-1)` validated-when and grep-evidence outcome. |
| Cross-plugin import direction | PASS | `rg -F "use WCEPro" site/web/app/plugins/wp-component-editor/` → zero hits. |
| PreviewControllerTest parity | PASS | `git diff a0a4d91f..HEAD -- tests/PreviewControllerTest.php` → empty. |
| RestControllerTest parity | PASS | `git diff a0a4d91f..HEAD -- tests/RestControllerTest.php` → empty. |

## What's Good

- **Refactors-replace discipline executed cleanly at the load-bearing site.** Zero hits for `view($templatePath` inside `PreviewController.php`; the inline render primitive lives exclusively in `SectionRenderService::renderSection()` and `renderSectionInstance()`. The retained `renderFragmentView` method is a one-line delegate — `return $this->sectionRenderService->renderSection($templatePath, $values);` — not a dual-path; the old approach (direct `view($templatePath, ...)->render()` in the controller) is removed from production code.
- **Recursive-descent walker is purely config-driven.** `SectionRenderService::descendFields()` reads `$field['type']` at every level and branches on `'sections' | 'children' | 'tabs'`; there are no string-literal path enumerations, no `findPathsToHandle`-style helpers, and no pre-computed path lists. The walker visits the same set of section instances as the premium `SectionDescent::descendFields` given the same `(config, valuesRecord)` tuple (parity table in Appendix A).
- **Cross-plugin import direction preserved.** Zero `use WCEPro` hits anywhere in the free plugin. The two walkers are independent implementations sharing only a visited-set contract — the architectural intent (free does not depend on premium) is intact.
- **Per-post permission_callback strictness.** The new route uses `current_user_can('edit_post', $postId)` (per-post) rather than the broader `edit_posts`. The inline comment in `RestController.php` (lines 111-113) makes the rationale explicit. No security leak.
- **Constructor extension is purely additive and order-preserved.** `RestController::__construct(ClipboardRepository $repository, ?SectionRenderService $sectionRenderService = null)` keeps the existing parameter first and unchanged; the Bootstrap call site `new \WCE\RestController($clipboardRepository, $sectionRenderService)` matches.
- **PHPUnit suite is byte-identical with new tests added on top.** The 426→432 transition (free) is exactly +6 (RenderContentRouteTest) after wpi-2-2; the 426→436→432 progression through Phase 2 shows the 10 new `SectionRenderServiceTest` methods + 6 new `RenderContentRouteTest` methods landed without disturbing the 416 pre-Phase-2 tests. `PreviewControllerTest.php` and `RestControllerTest.php` diffs are empty.
- **Two deviations are pre-approved test-compat seams, not architectural drift.** Both nullable-constructor deviations are forced by the existing-test no-modify constraint and guarded by `\LogicException` throws in production paths. `budget_counted: false` is correct for both — they do not reflect design freedom taken at the generator's discretion.
- **Assumption A1 was audited and updated with grep evidence.** The documentation step recorded `Phase 2 (wpi-2-1)` validation with the specific codebase-grep method and outcome. A2–A7 correctly remain `Pending` (they are downstream-phase surfaces).

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — Live-update-cycle diagram not refreshed to depict `SectionRenderService` as a participant.**

The documentation step for `wpi-2-1` evaluated `preview/live-update-cycle.md` and concluded: "The diagram shows 'Ctrl: Render each section's Blade template' — this still happens, but now via `PreviewController::renderFragmentView()` → `SectionRenderService::renderSection()` instead of inline view() in the controller. The sequence and flow are unchanged. ... Impact: No impact (diagram remains accurate at the sequence level; implementation-detail delegation is not shown at this diagram's level of abstraction). Action: None."

The reasoning is defensible — the diagram operates at the postMessage / iframe / controller level and does not depict service-internal delegation. But there is a small downstream cost: Phase 4 (Yoast) and any future diagram extension that DOES want to depict the rendered-HTML-source (e.g., a new sequence diagram for the Yoast feed) will need to add `SectionRenderService` as a participant from scratch rather than extending an already-current participant. Not a blocker for Phase 2; flagging for awareness so when Phase 4's diagram work begins, the live-update-cycle diagram becomes a candidate for a minor refresh at the same time. Severity LOW.

**L2 — `renderFragmentView` method name survives in `PreviewController` despite the inline render moving to the service.**

`rg -Fn "renderFragmentView" site/web/app/plugins/wp-component-editor/` returns:

- `includes/PreviewController.php:397` — call from `renderFragments()` (unchanged caller)
- `includes/PreviewController.php:441,445,451` — the retained thin-delegate method (PHPDoc, declaration, LogicException message)
- `includes/SectionRenderService.php:15,27,55` — three docblock references citing the historical call shape
- `tests/PreviewControllerTest.php:1229,1300` — test-subclass overrides (cannot be modified)

The method's body is one line (`return $this->sectionRenderService->renderSection($templatePath, $values);` plus a null guard). The generator's Deviation 1 + evaluator's 2.1 review both flagged this as a LOW observation. The Phase 2 review concurs: the surviving method name is cosmetic — there is no dual-path for the render primitive. A future refactor could rename `renderFragmentView` to something like `renderSectionForFragment` or eliminate it entirely once `PreviewControllerTest.php` is restructured to use the service as a test seam rather than the controller method, but that is a multi-task refactor outside Phase 2's scope. Severity LOW. **Pre-approved deviation `retained-renderFragmentView-delegate` covers this; no budget increment.**

### Process Observations

#### Common Friction Points

- **Constructor arity collision discovered at first test run (wpi-2-2 generator).** The wpi-2-2 generator briefing prescribed a required `SectionRenderService` parameter; the first `make test` produced 14 `ArgumentCountError` failures because `RestControllerTest.php` instantiates `new RestController($repository)` with one argument. Resolution required a second Edit to make the parameter nullable. wpi-2-1 had already established the precedent (its briefing similarly prescribed required and the generator discovered the same constraint by reading `PreviewControllerTest.php` upfront). The wpi-2-2 generator's reflection (process-reflection-generator.md, lines 7-11) names this verbatim: "Adding a note in the prompt's 'Constructor Signature Change' section — similar to the note about PreviewControllerTest.php in wpi-2-1's prompt — would prevent the first-run failure and the two-Edit pattern."
- **`rg -Fn "->renderFragmentView"` triggers a flag-collision error (wpi-2-1 evaluator).** ripgrep parsed the leading `->` as a flag and exited with an error. The evaluator had to work around with `rg -F "->renderFragmentView"` (no `-n`) or search for `renderFragmentView` directly. Same flag-collision pattern was hit by both wpi-2-1's evaluator and would have been hit by any agent following the prompt-verbatim command.
- **`docker exec wce_free_php_cli vendor/bin/phpunit --testdox` requires explicit working-directory cd (both evaluators).** Both wpi-2-1 and wpi-2-2 evaluators discovered the bare invocation fails with "no such file or directory" because the container's WORKDIR is not the plugin directory. Both worked around by invoking `bash -c 'cd /var/www/html/web/app/plugins/wp-component-editor && vendor/bin/phpunit --testdox 2>&1'`. The `make test` Makefile target handles this internally; the `--testdox` raw exec does not.
- **`make up` permission-denied during wpi-2-1 evaluator.** The mandatory Docker preflight `make up` was denied by the permission system; the evaluator fell back to `make isAccessible` plus `make ps SITE=free` as a liveness signal. No correctness impact.

#### Effective Patterns

- **Test-file read upfront prevented a third generator iteration for wpi-2-1.** The wpi-2-1 generator read `PreviewControllerTest.php` BEFORE attempting any constructor edit, discovered the five `new PreviewController()` callsites + the `TestablePreviewController::renderFragmentView` override, and pivoted to nullable-constructor + retained-delegate in a single editing pass. Both pre-approved deviations were recorded with full rationale in the generator handoff, then carried through the evaluator and documentation steps without re-litigation. The wpi-2-2 generator missed this pattern initially (read the test file only after the first test-run failure) and burned one extra Edit cycle.
- **Single-iteration completion across both tasks.** Both wpi-2-1 and wpi-2-2 passed in one iteration each. The static-context briefing files (`generator/current-state.md` for wpi-2-1; `generator/predecessor-output.md` for wpi-2-2) carried the verbatim relevant code shapes and contracts, removing the need for stale line-number reasoning. The wpi-2-2 generator's "Predecessor reality check" section confirmed `wpi-2-1`'s landed surface matched the prospective contract exactly — the runtime-read discipline (lesson `handoff-runtime-read`, weight 5) was applied as intended.
- **Three-layer defence on the refactors-replace check.** Generator self-reports (`view($templatePath` grep at handoff time), evaluator independent grep (Phase 2 dimension 2.1), and this phase review's independent grep all confirmed zero hits in `PreviewController.php`. No layer caught a discrepancy because there was none — the discipline was applied at authoring time, not retro-verified.
- **Cross-source walker symmetry was named as a discipline AND verified mechanically.** The wpi-2-1 generator's handoff cited the parity-by-shape claim explicitly; the evaluator's 2.2 dimension verified by reading the walker's branches; this review's Appendix A reverifies via a parity table. No silent drift.

#### Prompt Improvement Recommendations

1. **Add an `existing-test-constructor-arity-collision` advisory to `templates/generator/rest-endpoint-php.md`** (or to a shared section in `templates/generator/refactor.md`). The advisory: "When the task extends a constructor on a class with an existing PHPUnit test file that constructs the class directly, read the test file's `setUp()` or test-method instantiations BEFORE drafting the constructor signature change. If the existing tests pass fewer arguments than the new signature requires, the constructor parameter must be nullable with a default — and the deviation must be recorded as `nullable-constructor-default` with `pre_approved: true, budget_counted: false`." This would pre-empt the two-Edit pattern wpi-2-2's generator hit.
2. **Update `templates/evaluator/php-evaluator.md`'s `--testdox` example to use the full `bash -c 'cd ... && vendor/bin/phpunit --testdox'` invocation.** The current bare form fails for both evaluators; the correct form is well-known but the template still prescribes the broken shape.
3. **Update `templates/evaluator/php-evaluator.md`'s example `rg -Fn` commands to avoid leading `->` patterns.** Either prefix with `--` (`rg -Fn -- "->renderFragmentView"`) or drop the `-n` and use `rg -F`. The current example's command literally fails when invoked verbatim.
4. **Add a `make up` permission-smoothing note to the evaluator prompt's preflight section.** If `make up` is denied (e.g., shared-infra restriction), the evaluator should fall back to `make isAccessible` + `make ps SITE=free` and proceed. wpi-2-1's evaluator had to invent this workaround on the spot; codifying it would save the next evaluator the same discovery loop.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**`wpi-2-1` prescribed lessons:** `refactors-replace` (weight 4) and `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5). Both are load-bearing for Phase 2 — the first governs the cleanup of the old inline render path, the second governs the new walker's architectural shape.

- **`refactors-replace` applied correctly.** The generator handoff's "Lessons applied" section enumerates the lesson by id verbatim and grounds the application in two concrete artefacts: (1) the deletion of the inline `view($templatePath, ['data' => $values])->render()` call from `PreviewController::renderFragmentView()` (now lives exclusively in `SectionRenderService::renderSection()`); (2) the verification grep `rg -Fn 'view(\$templatePath' site/web/app/plugins/wp-component-editor/includes/PreviewController.php` returning zero hits. The retained `renderFragmentView` thin delegate (Deviation 2) is explicitly framed as a test-compatibility seam, NOT a dual-path; the lesson's "the old approach is removed" central discipline is satisfied because no live production code path goes through a non-service `view($templatePath, ...)` call. Independent re-verification in Appendix A confirms zero hits.
- **`section-callsites-must-mirror-reconciliations-recursive-descent` applied correctly.** The generator handoff enumerates the lesson by id and grounds the application in the new `descendFields()` walker: discriminator-driven branches on `'sections' | 'children' | 'tabs'` at every level; no hardcoded path enumeration; orphan-skip pattern at line 241 mirrors `SectionDescent`'s identical pattern; the walker is an independent PHP implementation in the `WCE\` namespace (no `use WCEPro` imports). The cross-source walker symmetry sub-discipline (L-Rec-1 from `ifm-7.5-review`) is verified by parity table in Appendix A across all five descent shapes. Tests 3 (tabs), 4 (children + nested recursion), and 5 (orphan-skip) exercise the descent shapes directly.

**`wpi-2-2` prescribed lessons:** Empty array (no formal lessons). Implicit lesson `handoff-runtime-read` (weight 5) applies — the task depends on `wpi-2-1`'s actual landed contract.

- **`handoff-runtime-read` applied correctly.** The generator handoff includes a "Predecessor reality check" section confirming the runtime read of `wpi-2-1`'s `generator-result-1.md` (iteration 1; cited explicitly) and verifying the landed `SectionRenderService::render()` signature matched the prospective contract exactly. The handoff also notes adoption of the nullable-constructor deviation precedent from wpi-2-1's Deviation 2 — direct evidence that the predecessor handoff informed wpi-2-2's design.

No misapplications detected.

### Suggested Actions

**No new lessons recommended for Phase 2.** Both prescribed lessons are at their canonical weight (4 and 5 respectively) and both were applied correctly without surfacing new sub-disciplines.

Candidate patterns observed but not yet warranting promotion:

- **The per-task static-context briefing pattern (current-state.md / predecessor-output.md).** Both wpi-2-1 and wpi-2-2 placed a single substantive static-context briefing file in the generator folder carrying verbatim current code shapes (wpi-2-1) or the prospective contract + runtime-read directive (wpi-2-2). Both files turned out to be load-bearing — they prevented stale-line-number reasoning and (for wpi-2-2) made the predecessor reality check mechanical rather than archaeological. The pattern is already implicitly codified in `templates/generator/refactor.md` and `templates/generator/rest-endpoint-php.md`'s "Context to Read First" sections, but Phase 4 (Yoast integration) has handoff-runtime-read concerns of its own per the spec's review triggers. If the pattern recurs successfully through Phases 3 and 4, the briefing-file shape may warrant codifying as a default for any task with non-trivial predecessor handoffs (e.g., adding a "static-context briefing checklist" section to `templates/generator/general.md`). Not yet — one phase's worth of evidence is below the promotion threshold; revisit at `wpi-review-full`.
- **Pre-approved nullable-constructor-for-test-compat as a recurring deviation shape.** Both wpi-2-1 (PreviewController) and wpi-2-2 (RestController) recorded a `nullable-constructor-default` deviation with identical structure (`pre_approved: true, budget_counted: false`, reason citing test-no-modify constraint, `\LogicException` guard in production). If a third task in this spec or another spec records the same shape, the pattern may warrant a lesson (the deviation IS the right answer; the prompt that prescribes a required constructor is the wrong default for refactor tasks touching test-couponed classes). Below the promotion threshold for now; revisit at `wpi-review-full`.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**wpi-2-1 (adapted `templates/generator/refactor.md`).** The choice of `refactor.md` was correct — the task is a service extraction with explicit "remove the old approach" semantics. Adaptations beyond the base template included an embedded recursive-descent contract section (lesson-driven), an explicit cross-plugin-import-direction prohibition, three current render paths enumerated with scope classification (`renderFullPage` and `renderPopupPage` stay; `renderFragments` is in scope), design latitude on the per-section primitive surface, an existing-test-parity boundary, and an acceptance-criteria audit test (`test_render_returns_sections_body_html_only_with_no_theme_wrap`). All adaptations turned out to be load-bearing. The generator's single iteration suggests the prompt was well-calibrated. **Prompt effectiveness: high.** **Prompt issue: the delete-renderFragmentView directive collided with the test-subclass override constraint, requiring design judgment to resolve via Deviation 2.** The generator's process reflection (suggestions, lines 53-58) names the exact remediation: qualify the delete instruction with "UNLESS existing test subclasses override it and the test-no-modify constraint applies — in that case retain it as a thin protected delegate and document the deviation." Recommend adopting this in the next refactor.md adaptation.

**wpi-2-2 (adapted `templates/generator/rest-endpoint-php.md`).** The choice of `rest-endpoint-php.md` (over the plan's suggested `generator/general.md`) was correct — the task is a single new REST route on the central `RestController` with auth + args + handler + test methods, exactly the rest-endpoint-php template's seven structural sections. The `advisory_template` field in `tasks/index.yaml` was updated post-authoring (per the Phase 2 prompt review's P2 finding #2) to keep the index entry's metadata in sync. The adaptation embedded a per-post permission callback (Shape C), a constructor extension prescription, a predecessor-runtime-read directive, an iteration-discovery rule for the predecessor handoff (per P3 finding #2), and six PHPUnit test methods explicitly enumerated. All adaptations were load-bearing. **Prompt effectiveness: high.** **Prompt issue: the constructor signature change directive did not name the existing-test arity constraint, causing the generator to make the parameter required initially and then re-edit to nullable after the first test failure.** Same pattern as wpi-2-1; the prompt-improvement recommendation in Section 1's Process Observations covers this.

Both evaluators used `templates/evaluator/php-evaluator.md` — the right choice for both (PHP-only, `[php-test]` validations, pre-filled PHP/WP dimensions match the domain). Both adaptations added Phase 2-specific dimensions that mapped cleanly onto the task's load-bearing failure modes.

Both documentation steps used `templates/documentation/standard.md`. wpi-2-1's documentation step had non-trivial work (A1 audit + diagram evaluation + two deviations to record); wpi-2-2's documentation step had minimal work (no A1 owner, no diagrams, one deviation). The standard template absorbed both shapes without strain. `deviation.md` was correctly NOT chosen — neither task had a budget-counted deviation; both deviations were pre-approved test-compat seams.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| wpi-2-1 | standard-pipeline.yaml | N | Generator adapts `refactor.md` with embedded recursive-descent contract + cross-plugin-import prohibition + 3-render-paths enumeration + per-section primitive design latitude + existing-test-parity boundary + acceptance-criteria audit test. Evaluator adapts `php-evaluator.md` with Phase 2 dimensions tuned to refactors-replace + recursive-descent + existing-test parity. Documentation adapts `standard.md` with A1 audit + 2-diagram evaluation. |
| wpi-2-2 | standard-pipeline.yaml | N | Generator adapts `rest-endpoint-php.md` with per-post permission Shape C + constructor-extension + predecessor-runtime-read + iteration-discovery rule + 6 enumerated test methods. Evaluator adapts `php-evaluator.md` with REST-route-shape Phase 2 dimensions. Documentation adapts `standard.md` (no A1 owner, no diagrams). |
| wpi-2-review | review-pipeline.yaml | N | Adapts `templates/review/phase-review.md` with the three-section spine + Phase 2-specific Appendix A (extraction verification) + Appendix B (REST route verification). |

### Pattern Observations

- **The per-task generator-folder static-context briefing pattern recurred across both Phase 2 tasks.** wpi-2-1 placed `generator/current-state.md` (verbatim shapes of `PreviewController.php`, `SectionRenderer.php`, `ConfigLoader.php`, `SectionDescent.php`). wpi-2-2 placed `generator/predecessor-output.md` (prospective `SectionRenderService` contract + runtime-read directive). Both were load-bearing and reduced iteration count to 1 for each task. The pattern is described in the Section 2 candidate-patterns subsection above; not yet ripe for a lesson but worth tracking.
- **Both Phase 2 tasks adapted their generator templates with task-specific load-bearing contract sections** (recursive-descent contract for wpi-2-1; per-post permission callback shape + constructor extension shape for wpi-2-2). These adaptations were not in the base templates — they emerged from the prompt review (P1/P2/P3 findings) and from the task creation reasoning. The pattern suggests Phase 2's task creation was thorough; whether to lift those adaptations into the base templates or keep them as per-task adaptations depends on recurrence.
- **The `templates/evaluator/php-evaluator.md` template's `docker exec ... vendor/bin/phpunit --testdox` invocation needs an update.** Both Phase 2 evaluators hit the "no such file or directory" failure mode independently and worked around with the same `bash -c 'cd ... && vendor/bin/phpunit --testdox 2>&1'` pattern. This is a small but recurring papercut.

### Specific Recommendations

- **Template:** `templates/generator/refactor.md`
- **Change:** Add a "Test-subclass override collision advisory" subsection to the "Delete the old code" step. The advisory: "Before deleting a method on the class under refactor, grep the corresponding `*Test.php` file for `TestableClassName::methodName` or `class TestableClassName extends`. If a test subclass overrides the method as a test-double seam, retaining the method as a thin protected delegate to the new service is the correct shape — delete-then-route-around will break the test-double pattern. Record the retention as a `retained-method-as-delegate` deviation with `pre_approved: true, budget_counted: false`."
- **Evidence:** wpi-2-1's Deviation 1 + the generator's process-reflection-generator.md suggestions section (lines 53-58).
- **Rationale:** Pre-empts the design-judgment-required collision that wpi-2-1's generator resolved correctly but could have resolved less cleanly. The qualifying clause turns the delete directive into a conditional, removing the irreconcilable-conflict appearance.
- **Priority:** Medium (low recurrence cost; high comprehension benefit for future refactor tasks).

- **Template:** `templates/generator/rest-endpoint-php.md` (and `templates/generator/refactor.md` if the section is shared)
- **Change:** Add an "Existing-test constructor-arity collision advisory" subsection to the "Constructor Signature Change" section. The advisory: "When the task extends a constructor on a class with an existing PHPUnit test file that constructs the class directly, read the test file's `setUp()` or test-method instantiations BEFORE drafting the constructor signature change. If the existing tests pass fewer arguments than the new signature requires, the constructor parameter must be nullable with a default — and the deviation must be recorded as `nullable-constructor-default` with `pre_approved: true, budget_counted: false`. The null guard at the new-parameter consumer site MUST throw `\LogicException` rather than silently falling back, so any unexpected production path that reaches it fails loudly."
- **Evidence:** wpi-2-2's Deviation 1 + the generator's process-reflection-generator.md suggestions section.
- **Rationale:** Pre-empts the constructor-arity-mismatch first-test-run failure that wpi-2-2's generator hit. wpi-2-1's generator avoided it by reading the test file upfront — but the avoidance was generator-discretion, not template-prescribed.
- **Priority:** Medium (same as previous; the two recommendations are companion changes).

- **Template:** `templates/evaluator/php-evaluator.md`
- **Change:** (a) Replace the bare `docker exec wce_free_php_cli vendor/bin/phpunit --testdox` example with the working `docker exec wce_free_php_cli bash -c 'cd /var/www/html/web/app/plugins/wp-component-editor && vendor/bin/phpunit --testdox 2>&1'` form. (b) Replace any `rg -Fn "->methodName"` example with `rg -F "->methodName"` (drop `-n`) or `rg -Fn -- "->methodName"` (use `--` to separate flags from pattern). (c) Add a Docker preflight permission-smoothing note: "If `make up` is denied by the permission system, fall back to `make isAccessible` + `make ps SITE=free` as a liveness signal."
- **Evidence:** Both wpi-2-1 and wpi-2-2 evaluator process reflections.
- **Rationale:** Eliminate three recurring papercuts that every PHP-evaluator dispatch currently absorbs as discovery loops.
- **Priority:** Medium (low effort; high recurrence).

---

## Phase 2-Specific Analyses

### Appendix A — SectionRenderService Extraction Verification

**1. Refactors-replace zero-inline-render-call grep (lesson `refactors-replace`, weight 4):**

```
$ rg -Fn "view(\$templatePath" site/web/app/plugins/wp-component-editor/includes/PreviewController.php
(zero hits — exit 1)

$ rg -F "use WCEPro" site/web/app/plugins/wp-component-editor/
(zero hits — exit 1)
```

The inline render call (`view($templatePath, ['data' => $values])->render()`) is absent from `PreviewController.php`. It lives exclusively in `SectionRenderService.php` at lines 63 (`renderSection`) and 165 (`renderSectionInstance`). Zero hits for `use WCEPro` anywhere in the free plugin.

`rg -Fn "renderFragmentView" site/web/app/plugins/wp-component-editor/` returns hits in three locations as expected:
- `PreviewController.php:397` (the retained caller from `renderFragments`)
- `PreviewController.php:441,445,451` (the retained thin-delegate method + PHPDoc + null-guard message)
- `SectionRenderService.php:15,27,55` (docblock references — non-load-bearing, three citations)
- `PreviewControllerTest.php:1229,1300` (test-subclass overrides, file is byte-identical to pre-Phase-2)

Per Deviation 2 (`retained-renderFragmentView-delegate`), the method-name survival is a test-compatibility seam and the lesson's central discipline is satisfied (no dual-path for the render primitive — the view() call lives only in the service).

**Verdict: PASS.**

**2. Service surface contract verification:**

```
$ rg -Fn "public function " site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php
39:    public function __construct(
61:    public function renderSection(string $templatePath, array $values): string
101:    public function render(int $postId, array $valuesRecord): string
```

Three public methods: `__construct(ConfigLoader $configLoader, SectionRenderer $sectionRenderer)`, `renderSection(string $templatePath, array $values): string`, `render(int $postId, array $valuesRecord): string`. The `renderSectionInstance` and `descendFields` helpers are `protected` and `private` respectively (per the generator's "Service API surface" documentation). The `renderSection` method is an additional public method beyond the prompt's prescribed `render()` — explicitly documented in the generator handoff (Service API surface section) as design latitude. It is consumed by `PreviewController::renderFragmentView()` via the test-seam delegation, so it is load-bearing. No undocumented public methods.

**Verdict: PASS.**

**3. Recursive-descent walker shape audit (lesson `section-callsites-must-mirror-reconciliations-recursive-descent`, weight 5):**

The private `descendFields()` walker at `SectionRenderService.php:198-304` was read in full. Verification:

- **Reads `$field['type']` at the top of the function body.** Line 205: `$type = $field['type'] ?? null;`. The discriminator is the loop's first action; all branching follows.
- **Branches on the discriminator (`'sections'`, `'children'`, `'tabs'`).** Lines 212 (`sections` and `children` share a branch), 261 (`tabs`). Each branch recurses into the appropriate sub-tree:
  - `sections`/`children` (lines 213-260): iterates `$instancesData = $data[$handle] ?? null`; for each instance, looks up the matching `$sectionConfig` by handle (line 234-239); silently skips orphans where `$sectionConfig === null` (line 241); renders the instance via `renderSectionInstance` (line 251); recurses into `$nestedFields = $sectionConfig['fields'] ?? []` using `$instanceValues` as the new data context (lines 256-259).
  - `tabs` (lines 261-300): iterates `$tabFields = $field['fields'] ?? []`; for each tab config, validates `$tabConfig['type'] === 'tab'` (line 285); resolves `$tabData = $tabsValue[$tabHandle] ?? null` (line 289); recurses into `$tabConfig['fields']` using `$tabData` as the new data context (line 299).
- **Does NOT contain a string-literal path enumeration.** No occurrences of `'page_tabs.content_tab.content'`, `'children[]'`, `'sub_sections[]'`, or any other dotted/bracketed path string in the walker. The descent is purely structural.
- **Does NOT contain a `findPathsTo`-style helper that pre-computes paths.** The walker's only recursion call is `$this->descendFields($nestedFields, $instanceValues, $accumulator)` (line 258) and `$this->descendFields($innerFields, $tabData, $accumulator)` (line 299). Both recurse with a fresh `$fields` array and a fresh `$data` context at the current level — no precomputed list.

**Verdict: PASS.**

**4. Cross-source walker symmetry parity table (lesson L-Rec-1, ifm-7.5-review):**

The free `SectionRenderService::descendFields()` walker was read at `includes/SectionRenderService.php:198-304`. The premium `WCEPro\Migrations\SectionDescent::descendFields()` walker was read at `wp-component-editor-pro/includes/Migrations/SectionDescent.php:110-242`. Both walkers were compared structurally; given the same `(configFields, data)` tuple, the visited set is identical across all five descent shapes:

| Descent shape | Free SectionRenderService walker | Premium SectionDescent walker | Symmetric? |
|---|---|---|---|
| Top-level sections (`content[]` flat) | Iterates `$instancesData = $data[$handle]`; matches each instance handle to `$sectionConfigs`; visits ALL matching instances. (lines 212-260) | Iterates `$instancesData = $data[$handle]`; matches each instance handle to `$sectionConfigs`; visits ALL matching instances. (lines 129-197) | YES |
| children-wrapped sections (`section.children[].sub_sections[]`) | The `'children'` branch shares code with `'sections'` (line 212: `if ($type === 'sections' \|\| $type === 'children')`); visits ALL nested instances when the parent section's `fields` array contains a `children` field. | The `'children'` branch shares code with `'sections'` (line 129: identical disjunction); visits ALL nested instances. | YES |
| tabs-wrapped sections (`page_tabs.content_tab.content[]`) | Iterates `$tabFields`; for each `tab` config, resolves `$tabData` and recurses into the tab's inner fields. (lines 261-300) | Iterates `$tabFields`; for each `tab` config, resolves `$tabData` and recurses into the tab's inner fields. (lines 198-238) | YES |
| nested-inside-section (sections containing sections) | Recurses unconditionally into `$nestedFields = $sectionConfig['fields']` using `$instanceValues` as the new data context (lines 256-259). | Recurses unconditionally into `$nestedFields = $sectionConfig['fields']` using `$instanceValues` as the new data context (lines 187-196). | YES |
| orphan section instance (handle has no matching config) | `if ($sectionConfig === null) { continue; }` at line 241. | `if ($sectionConfig === null) { continue; }` at line 157. | YES (verbatim) |

Both walkers are independent implementations with byte-symmetric visited-set behaviour. The orphan-skip pattern is verbatim identical across both files. The recursive-descent direction is identical: at each `sections`/`children` instance, render-then-recurse into the instance's own `fields` using its `values` as the new data context. The `tabs` branch in both walkers resolves the tab data by `tabHandle` lookup and recurses into the tab's inner fields without rendering at the tab level.

**Verdict: PASS.** Cross-source walker symmetry confirmed across all five descent shapes.

**5. Cross-plugin import direction check:**

```
$ rg -F "use WCEPro" site/web/app/plugins/wp-component-editor/
(zero hits — exit 1)
```

The free plugin contains no `use WCEPro` statements. The two walkers' similarity is structural (independent implementations sharing a contract), not dependency-driven.

**Verdict: PASS.**

**6. Existing PreviewControllerTest parity check:**

```
$ git diff a0a4d91f..HEAD -- site/web/app/plugins/wp-component-editor/tests/PreviewControllerTest.php
(empty diff)

$ git diff a0a4d91f..HEAD -- site/web/app/plugins/wp-component-editor/tests/RestControllerTest.php
(empty diff)
```

Both existing test files are byte-identical to their pre-Phase-2 state. The spec's acceptance criterion ("Existing PHPUnit preview-controller suite continues to pass without modification") is met for `PreviewControllerTest.php`. `RestControllerTest.php` parity is verified for completeness (Phase 2 also touched `RestController.php`).

**Verdict: PASS.**

**7. Bootstrap instantiation order check:**

`wp-component-editor.php` lines 24-35:

```php
$configLoader = new \WCE\ConfigLoader(apply_filters('wpce/theme_directory', get_template_directory())); // line 24
$postMeta = new \WCE\PostMeta();                                                                          // line 25
$metaBox = new \WCE\MetaBox($configLoader, $postMeta);                                                    // line 26
$assetLoader = new \WCE\AssetLoader();                                                                    // line 27
$sectionRenderer = new \WCE\SectionRenderer();                                                            // line 28
$sectionRenderService = new \WCE\SectionRenderService($configLoader, $sectionRenderer);                   // line 29 (new, wpi-2-1)
$previewController = new \WCE\PreviewController($sectionRenderService);                                   // line 30 (modified, wpi-2-1)
$configFileManager = new \WCE\ConfigFileManager(...);                                                     // line 31
$adminPages = new \WCE\AdminPages($configFileManager, null, $configLoader);                               // line 32
$configFormHandler = new \WCE\ConfigFormHandler($configFileManager);                                      // line 33
$clipboardRepository = new \WCE\ClipboardRepository();                                                    // line 34
$restController = new \WCE\RestController($clipboardRepository, $sectionRenderService);                   // line 35 (modified, wpi-2-2)
```

All dependencies precede their consumers. `$configLoader` (24) and `$sectionRenderer` (28) precede `$sectionRenderService` (29). `$sectionRenderService` (29) precedes both `$previewController` (30) and `$restController` (35). `$clipboardRepository` (34) precedes `$restController` (35). Order is correct.

**Verdict: PASS.**

### Appendix B — REST Route Verification

**1. Route registration mechanical audit:**

```
$ rg -Fn "self::NAMESPACE" site/web/app/plugins/wp-component-editor/includes/RestController.php
53:        register_rest_route(self::NAMESPACE, '/clipboard', [
61:        register_rest_route(self::NAMESPACE, '/clipboard', [
92:        register_rest_route(self::NAMESPACE, '/clipboard/(?P<id>\d+)', [
107:        register_rest_route(self::NAMESPACE, '/render-content/(?P<postId>\d+)', [
```

`self::NAMESPACE` appears at exactly 4 sites: three clipboard routes (GET/POST/DELETE) + one render-content POST. The new route's URL pattern `/render-content/(?P<postId>\d+)` is correct.

```
$ rg -Fn "WP_REST_Server::CREATABLE" site/web/app/plugins/wp-component-editor/includes/RestController.php
62:            'methods'             => \WP_REST_Server::CREATABLE,
108:            'methods'             => \WP_REST_Server::CREATABLE,
```

`WP_REST_Server::CREATABLE` (the POST constant) appears at exactly 2 sites: the existing clipboard POST + the new render-content POST. The route uses the canonical constant, not the string literal `'POST'`.

**Verdict: PASS.**

**2. Permission strictness audit (security-critical):**

```
$ rg -F "current_user_can('edit_post'" site/web/app/plugins/wp-component-editor/includes/RestController.php
                return current_user_can('edit_post', $postId);
```

One hit — the new route's `permission_callback`, using the per-post form with `$postId` as the second argument (line 115). The broader form `current_user_can('edit_posts')` is used for the clipboard routes only (existing, unchanged); it is NOT used for the new render-content route. The inline comment at lines 111-113 explains the rationale:

```php
// Per-post edit capability: the requester must be allowed to edit the specific
// post whose sections they're requesting rendered. Broader edit_posts would
// leak content for posts the user has no edit access to.
```

No security leak.

**Verdict: PASS.**

**3. Error-code precision audit:**

```
$ rg -F "rest_render_content" site/web/app/plugins/wp-component-editor/includes/RestController.php
                'rest_render_content_render_failed',
```

One hit — the handler's `catch (\Throwable)` block at line 275 returns `new \WP_Error('rest_render_content_render_failed', 'Section render failed', ['status' => 500])`. Not a generic `rest_internal_error`. The `rest_invalid_param` code (status 400) is used for the body-validation failure path at line 129, matching the rest-endpoint-php template's section 4 prescription.

**Verdict: PASS.**

**4. Constructor signature additive check:**

```
$ git diff a0a4d91f..HEAD -- site/web/app/plugins/wp-component-editor/includes/RestController.php | head -40
```

Excerpt:

```
-    public function __construct(ClipboardRepository $repository)
+    public function __construct(ClipboardRepository $repository, ?SectionRenderService $sectionRenderService = null)
     {
         $this->repository = $repository;
+        $this->sectionRenderService = $sectionRenderService;
     }
```

The `$repository` parameter is unchanged and ordered first. The new `$sectionRenderService` parameter is additive as the second parameter. Parameter order is preserved. The deviation to nullable-with-default is pre-approved (`nullable-constructor-parameter`, `budget_counted: false`).

**Verdict: PASS.**

**5. PHPUnit re-run:**

```
$ make test
[...]
OK (432 tests, 1385 assertions)   [free suite]
[...]
OK (239 tests, 1294 assertions)   [premium suite]
```

Both suites pass. Total: 671 tests, 2,679 assertions. No `baseline: true` failures (no failures of any kind). The full Makefile target (`make test`) runs both suites unconditionally per `premium-suite-default-test` discipline.

**Verdict: PASS.**

**6. `--testdox` discovery for the two new test classes:**

```
$ docker exec wce_free_php_cli bash -c 'cd /var/www/html/web/app/plugins/wp-component-editor && vendor/bin/phpunit --testdox 2>&1' | rg -A 12 "Section Render Service"
Section Render Service (WCE\Tests\SectionRenderService)
 ✔ Render returns empty string for post with no sections field
 ✔ Render concatenates section html for top level sections
 ✔ Render recurses into tabs wrapper
 ✔ Render recurses into children wrapper
 ✔ Render skips orphan section instances
 ✔ Render emits error div for disallowed template path
 ✔ Render returns empty string when values record is empty and no meta
 ✔ Render loads post meta when values record is empty
 ✔ Render returns sections body html only with no theme wrap
 ✔ Render returns empty string when config is null
```

```
$ docker exec wce_free_php_cli bash -c 'cd /var/www/html/web/app/plugins/wp-component-editor && vendor/bin/phpunit --testdox 2>&1' | rg -A 8 "Render Content Route"
Render Content Route (WCE\Tests\RenderContentRoute)
 ✔ Render content rejects unauthenticated
 ✔ Render content rejects subscriber role
 ✔ Render content returns html for administrator
 ✔ Render content rejects missing values key
 ✔ Render content rejects non array values
 ✔ Render content returns empty html for post with no sections
```

Both new test classes appear in `--testdox` with all 10 + 6 test methods enumerated. PSR-4 mapping intact; suite path correct.

**Verdict: PASS.**

**7. End-to-end smoke test (optional):**

Skipped — running raw `wp eval` inside `wce_free_php_cli` was permission-denied (shared-infrastructure side effect). The route handler is exercised end-to-end by `RenderContentRouteTest::test_render_content_returns_html_for_administrator` which dispatches a real `WP_REST_Request` through `rest_get_server()->dispatch()` and asserts status 200 + `{html: string}` body shape. The smoke-test command is not gating; the PHPUnit test provides equivalent coverage.

**Verdict: PASS (deferred).**

**8. Assumption A1 audit:**

```
$ rg -n "^\| A1" .context/praxis/specs/wordpress-integrations/spec.md
60:| A1 | `PreviewController` is the only consumer of section-render logic | Assumed (medium confidence) | Confirmed | Phase 2 (wpi-2-1) | Codebase grep for view($templatePath, [data => ...])->render() against blocks.* / sections.* paths outside PreviewController; only the new SectionRenderService consumes that primitive after extraction. | Confirmed — PreviewController was the sole consumer of section-render logic; the extraction to SectionRenderService is a behaviour-preserving refactor as planned. |
```

Row A1 was updated to `Confirmed` with `Validated When = Phase 2 (wpi-2-1)`, validation method citing codebase grep, and outcome confirming the assumption. The wpi-2-1 documentation step's audit (per process-reflection-documentation.md) was complete. Rows A2-A7 remain `Pending` (correctly — they are downstream-phase surfaces).

**Verdict: PASS.**

---

## Final Recommendation

**APPROVE.**

Phase 2 satisfies every load-bearing acceptance criterion for the `SectionRenderService` extraction and the new `POST /wce/v1/render-content/(?P<postId>\d+)` REST route:

- The service's public surface matches the prescribed contract (`render(int $postId, array $valuesRecord): string`, `renderSection(string $templatePath, array $values): string`, two-dep constructor).
- Refactors-replace adherence is clean (`view($templatePath` grep returns zero hits inside `PreviewController.php`).
- The recursive-descent walker is config-driven and visit-set-symmetric with the premium `SectionDescent` across all five descent shapes (Appendix A parity table).
- Existing `PreviewControllerTest.php` and `RestControllerTest.php` both pass byte-identical (no test file modifications).
- The REST route registration follows the canonical pattern (`self::NAMESPACE`, `WP_REST_Server::CREATABLE`, closure permission_callback, `args` with `sanitize_callback` + `validate_callback`); the permission_callback uses the per-post `current_user_can('edit_post', $postId)` form; the response shape is `{html: string}` with status 200; error codes are precise (`rest_render_content_render_failed`, `rest_invalid_param`).
- The constructor extension is additive with `$repository` ordered first and unchanged; the new `$sectionRenderService` is the second parameter.
- `make test` passes the full suite (671 tests, 2,679 assertions across free + premium; no `baseline: true` failures).
- A1 was updated to `Confirmed` with the correct attribution.
- Diagrams remain current (`initial-load-sequence.md` correctly unchanged; `live-update-cycle.md` correctly evaluated as no-impact at its level of abstraction — flagged L1 for future awareness only).
- Cross-plugin import direction is preserved (zero `use WCEPro` hits in the free plugin).

Two pre-approved deviations (`nullable-constructor-default` on `PreviewController`; `nullable-constructor-parameter` on `RestController`; both `budget_counted: false`) are well-justified by the test-no-modify constraint and guarded by `\LogicException` throws in production. Neither indicates architectural drift; both are safe-by-construction.

Two LOW findings (L1 diagram refresh deferral; L2 method-name survival via documented deviation) can be deferred to `wpi-review-full` or addressed opportunistically when Phase 4's diagram work begins. Three template-catalogue recommendations (existing-test arity collision advisory, `--testdox` invocation fix, `rg` flag-collision fix) are queued for upstream template improvement.

Phases 3, 4, and 6 are unblocked. The architectural anchor for downstream Yoast integration (`SectionRenderService` as the single source of section-rendering truth for non-preview consumers) is sound.

**Phase status:** Phase 2 complete. Proceed to Phase 3 (Shortcode pass-through in text-typed fields).
