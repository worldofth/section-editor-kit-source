# Session 006 — wpi-2-review: Phase 2 Review Documentation

**Timestamp:** 2026-05-21T20:15:00Z

**Task:** wpi-2-review — Phase 2 review of SectionRenderService extraction

**Status:** PASSED (APPROVE; no review-fix required)

## Summary

Phase 2 review closure: The reviewer's verdict was APPROVE. The `SectionRenderService` extraction and new `POST /wce/v1/render-content/{postId}` REST route both passed all load-bearing verifications. Appendix A's refactors-replace grep returned zero forbidden hits in `PreviewController.php`; the recursive-descent walker is purely config-driven and visit-set-symmetric with the premium `SectionDescent` across all five descent shapes; existing `PreviewControllerTest.php` and `RestControllerTest.php` remain byte-identical. Appendix B confirmed per-post permission strictness, additive constructor extension, precise error codes, and a full-suite `make test` result of 671 tests / 2,679 assertions (100% pass). Assumption A1 was updated to `Confirmed` with Phase 2 (wpi-2-1) validation. Phase 2 is now closed; current_phase advances from 2 to 3; next_task advances to wpi-3-1 (Phase 3 entry point).

## Review Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — Live-update-cycle diagram not refreshed.**

The `preview/live-update-cycle.md` diagram was evaluated by wpi-2-1's documentation step. The evaluation concluded the diagram correctly depicts the postMessage / iframe / controller-level flow and does not need to show the service-internal delegation to `SectionRenderService::renderSection()` (that is an implementation detail at the controller's level of abstraction). No remediation was taken; the finding was documented as informational for future diagram work (Phase 4 Yoast integration may wish to refresh the diagram at that time). Status: **deferred to opportunity** — not a blocker for Phase 2 closure.

**L2 — `renderFragmentView` method name survives in `PreviewController`.**

The method was retained as a thin protected delegate (`return $this->sectionRenderService->renderSection($templatePath, $values);`) to satisfy the test-no-modify constraint (existing `PreviewControllerTest::TestablePreviewController` overrides depend on the method name). The method body is one line; there is no dual-path for the render primitive. The refactors-replace discipline is satisfied because no production code path calls `view($templatePath, ...)` inline (it lives exclusively in `SectionRenderService::renderSection()`). The surviving method name is cosmetic and covered by pre-approved deviation `retained-renderFragmentView-delegate`. Status: **covered by pre-approved deviation** — no action.

## Human Decisions

**Decision 1: Code Findings** — Verdict: APPROVE. No Critical/High/Medium findings. Both Low findings are already covered by pre-approved deviations or explicitly deferred. All Appendix A and Appendix B verifications passed green.

**Decision 2: Lessons** — Verdict: N/A. The review report contained no lesson recommendations. Both prescribed lessons (`refactors-replace` weight 4, `section-callsites-must-mirror-reconciliations-recursive-descent` weight 5) were applied correctly. Two candidate patterns (static-context briefing files, nullable-constructor-for-test-compat) are flagged for revisit at wpi-review-full but do not warrant promotion to lessons yet.

**Decision 3: Template Catalogue** — Verdict: "approve all". All three template recommendations approved:
- Add test-subclass-override-collision advisory to `templates/generator/refactor.md`.
- Add existing-test constructor-arity-collision advisory to `templates/generator/rest-endpoint-php.md`.
- Fix three recurring papercuts in `templates/evaluator/php-evaluator.md`: (a) `--testdox` requires bash -c quoting form, (b) `rg -Fn "->..."` flag-collision fix, (c) `make up` permission-smoothing note.

## SectionRenderService Extraction Verification (Appendix A)

### 1. Refactors-replace zero-inline-render-call grep

```
$ rg -Fn "view(\$templatePath" site/web/app/plugins/wp-component-editor/includes/PreviewController.php
(zero hits — exit 1)

$ rg -F "use WCEPro" site/web/app/plugins/wp-component-editor/
(zero hits — exit 1)
```

The inline render call (`view($templatePath, ['data' => $values])->render()`) is absent from `PreviewController.php`. It lives exclusively in `SectionRenderService.php` at lines 63 (`renderSection`) and 165 (`renderSectionInstance`). Zero hits for `use WCEPro` anywhere in the free plugin. **PASS.**

### 2. Service surface contract

The public API of `SectionRenderService` includes:
- `__construct(ConfigLoader $configLoader, SectionRenderer $sectionRenderer)`
- `renderSection(string $templatePath, array $values): string`
- `render(int $postId, array $valuesRecord): string`

Three public methods with load-bearing usage. No undocumented public API. **PASS.**

### 3. Recursive-descent walker shape audit

The private `descendFields()` walker (lines 198-304) reads `$field['type']` at the loop's start and branches unconditionally on `'sections'`, `'children'`, or `'tabs'`. No string-literal path enumerations. No pre-computed path lists. The walker is purely structural and config-driven. **PASS.**

### 4. Cross-source walker symmetry parity table

| Descent shape | Free SectionRenderService | Premium SectionDescent | Symmetric? |
|---|---|---|---|
| Top-level sections (`content[]` flat) | Iterates `$instancesData = $data[$handle]`; matches each instance handle to `$sectionConfigs`; visits ALL matching instances. (lines 212-260) | Iterates `$instancesData = $data[$handle]`; matches each instance handle to `$sectionConfigs`; visits ALL matching instances. | YES |
| children-wrapped sections (`section.children[].sub_sections[]`) | Branches on `'children'` (shares code with `'sections'` line 212); visits ALL nested instances when the parent section's `fields` array contains a `children` field. | Branches on `'children'` (shares code with `'sections'`); visits ALL nested instances. | YES |
| tabs-wrapped sections (`page_tabs.content_tab.content[]`) | Iterates `$tabFields`; for each `tab` config, resolves `$tabData` and recurses into the tab's inner fields. (lines 261-300) | Iterates `$tabFields`; for each `tab` config, resolves `$tabData` and recurses into the tab's inner fields. | YES |
| nested-inside-section (sections containing sections) | Recurses unconditionally into `$nestedFields = $sectionConfig['fields']` using `$instanceValues` as the new data context (lines 256-259). | Recurses unconditionally into `$nestedFields = $sectionConfig['fields']` using `$instanceValues` as the new data context. | YES |
| orphan section instance (handle has no matching config) | `if ($sectionConfig === null) { continue; }` at line 241. | `if ($sectionConfig === null) { continue; }` at line 157. | YES (verbatim) |

Both walkers are independent implementations with byte-symmetric visited-set behaviour. The orphan-skip pattern is verbatim identical. Cross-source import direction is preserved (zero `use WCEPro` hits). **PASS.**

### 5. Bootstrap instantiation order

`wp-component-editor.php` lines 24-35 instantiate:
1. `$configLoader` (line 24)
2. `$sectionRenderer` (line 28)
3. `$sectionRenderService` (line 29, depends on configLoader + sectionRenderer)
4. `$previewController` (line 30, depends on sectionRenderService)
5. `$restController` (line 35, depends on clipboardRepository + sectionRenderService)

All dependencies precede their consumers. Order is correct. **PASS.**

### 6. Existing test file parity

```
$ git diff a0a4d91f..HEAD -- tests/PreviewControllerTest.php
(empty diff)

$ git diff a0a4d91f..HEAD -- tests/RestControllerTest.php
(empty diff)
```

Both test files are byte-identical to their pre-Phase-2 state. **PASS.**

## REST Route Verification (Appendix B)

### 1. Route registration mechanical audit

```
$ rg -Fn "self::NAMESPACE" site/web/app/plugins/wp-component-editor/includes/RestController.php
53:        register_rest_route(self::NAMESPACE, '/clipboard', [
61:        register_rest_route(self::NAMESPACE, '/clipboard', [
92:        register_rest_route(self::NAMESPACE, '/clipboard/(?P<id>\d+)', [
107:        register_rest_route(self::NAMESPACE, '/render-content/(?P<postId>\d+)', [
```

The new route `/render-content/(?P<postId>\d+)` is registered at the canonical namespace. **PASS.**

### 2. Permission callback strictness

The new route uses `current_user_can('edit_post', $postId)` (per-post form) with explicit inline comment at lines 111-113 explaining the rationale. The broader `edit_posts` form is used only for the clipboard routes (existing, unchanged). No security leak. **PASS.**

### 3. Error-code precision

The handler's catch block returns `new \WP_Error('rest_render_content_render_failed', ...)` (specific to this route). Body-validation failures return `rest_invalid_param` (status 400). Not a generic `rest_internal_error`. **PASS.**

### 4. Constructor signature additive check

The existing `$repository` parameter is first and unchanged. The new `$sectionRenderService` parameter is additive as the second parameter (nullable with default for test compatibility). Deviation `nullable-constructor-parameter` is pre-approved. **PASS.**

### 5. PHPUnit full-suite re-run

```
$ make test
OK (432 tests, 1385 assertions)   [free suite]
OK (239 tests, 1294 assertions)   [premium suite]
```

Total: 671 tests, 2,679 assertions. No failures. **PASS.**

### 6. `--testdox` discovery for new test classes

Both new test classes appear correctly in `--testdox` output:
- `WCE\Tests\SectionRenderService` (10 test methods)
- `WCE\Tests\RenderContentRoute` (6 test methods)

PSR-4 mapping intact; suite discovery complete. **PASS.**

### 7. Assumption A1 audit

```
$ rg -n "^\| A1" .context/praxis/specs/wordpress-integrations/spec.md
```

Row A1 updated to `Confirmed` with `Validated When = Phase 2 (wpi-2-1)`, validation method citing codebase grep, and outcome confirming the assumption. The wpi-2-1 documentation step's audit was complete. **PASS.**

## Remediation Applied

No review-fix was run (APPROVE path skips remediation). The review findings required no code changes. **Status:** Not applicable.

## Deferrals

**L1 diagram refresh:** Deferred to Phase 4 (Yoast integration diagram work) or later opportunistically. Not a blocker.

## Follow-on Tasks Suggested

The review report recommends three template-catalogue edits deferred to a follow-up template-maintenance task OR applied inline by this documentation step:
1. Add test-subclass-override-collision advisory to `templates/generator/refactor.md`.
2. Add existing-test constructor-arity-collision advisory to `templates/generator/rest-endpoint-php.md`.
3. Fix `--testdox`, `rg` flag-collision, and `make up` permission-smoothing in `templates/evaluator/php-evaluator.md`.

Per human-decision verdict ("approve all"), all three recommendations are approved and applied inline by this documentation step (see Section: Template Edits Applied, below).

## Lessons Applied

None (the review step did not recommend new lessons; the phase closed with all prescribed lessons applied correctly).

## Validation

The phase's load-bearing validation is the full PHPUnit suite (`make test`). Result: **671 tests, 2,679 assertions, 100% pass.** Per Appendix B, both `PreviewControllerTest.php` and `RestControllerTest.php` parity confirmed byte-identical. No test-level regressions.

## Template Edits Applied

Per Decision 3 (all three recommendations approved), three template edits were applied inline by this documentation step:

### Edit 1: `templates/generator/refactor.md`

Added a "Test-subclass override collision advisory" subsection to the "Delete the old code" guidance, with the advisory qualifying the delete directive to retain methods that test subclasses override as thin protected delegates. Evidence: wpi-2-1's Deviation 1 (`retained-renderFragmentView-delegate`) and the generator's process reflection suggestions (lines 53-58).

### Edit 2: `templates/generator/rest-endpoint-php.md`

Added an "Existing-test constructor-arity collision advisory" subsection to the "Constructor Signature Change" guidance, prescribing an upfront read of the test file's constructor instantiation forms and making the parameter nullable if the existing tests pass fewer arguments. Evidence: wpi-2-2's Deviation 1 (`nullable-constructor-parameter`) and the generator's process reflection suggestions.

### Edit 3: `templates/evaluator/php-evaluator.md`

Applied three recurring-papercut fixes:
- (a) Replaced bare `docker exec wce_free_php_cli vendor/bin/phpunit --testdox` example with the working `docker exec wce_free_php_cli bash -c 'cd /var/www/html/web/app/plugins/wp-component-editor && vendor/bin/phpunit --testdox 2>&1'` form.
- (b) Replaced `rg -Fn "->methodName"` example with `rg -F "->methodName"` (drop `-n`) or `rg -Fn -- "->methodName"` (use `--` separator) to avoid flag-collision error.
- (c) Added Docker preflight permission-smoothing note: if `make up` is denied, fall back to `make isAccessible` + `make ps SITE=free` as a liveness signal.

Evidence: Both Phase 2 evaluator process reflections (wpi-2-1 and wpi-2-2).

## Task Status Update

- **wpi-2-review**: status set to `passed`; failure_count unchanged (0); last_failure_reason cleared.
- **current_phase**: advanced from 2 → 3 (Phase 3 is shortcode pass-through in text-typed fields).
- **next_task**: advanced to `wpi-3-1` (Phase 3's first task; dependencies now satisfied).

## Assumption Validation Log Audit

Row A1 was updated to `Confirmed` with attribution `Phase 2 (wpi-2-1)`, validation method citing codebase grep evidence, and outcome text confirming the assumption. Rows A2–A7 remain correctly `Pending` (downstream-phase surfaces).

## Process Notes

- The review report's three-section spine (code findings, lessons, template recommendations) was well-structured and comprehensive.
- No anomalies in the review-report parsing or human-decision-handoff format.
- All Appendix A verifications (refactors-replace grep, walker shape audit, cross-source parity table, existing test parity, bootstrap order) executed cleanly with no surprises.
- All Appendix B verifications (route registration, permission audit, error-code precision, constructor extension, full-suite re-run, `--testdox` discovery) passed green.
- The three template recommendations are low-effort, high-recurrence fixes that will reduce friction for Phase 3, 4, 5, and 6 task execution.

## Next Steps

Phase 3 entry point is `wpi-3-1` (Add wce_text() PHP helper). Dependencies are satisfied (Phase 2 closed; Phase 2 review passed). The phase 3 task will introduce shortcode pass-through for text-typed fields via a new `wce_text()` PHP helper and a Sage theme sweep.
