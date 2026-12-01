# Task Creation Result: ifm-7.7-1

## Task overview

ifm-7.7-1 generalises the section-scope-only `SectionHandleSelect` component (introduced in ifm-7.5-3) into a `ScopeHandleSelect` that serves both section and content-type scope on the Mass Migration admin page. Today the section scope has a registry-driven dropdown but the content-type scope still renders a free-text `<input>` — the asymmetry was surfaced by user manual testing during the ifm-7.6-review human-decision step. The task delivers a refactor that replaces both call sites with a single component, deletes the old `SectionHandleSelect.tsx` rather than keeping a compat shim, and answers the open architectural question about where the content-type handle catalogue comes from via a three-outcome categorisation framework.

## Template catalogue patterns referenced

The prompt combines `generator/react-component.md` with `generator/refactor.md`'s removal discipline. The Radix Select primitive availability check, portal-container threading, Playwright accordion-expand-before-assert checklist, and "type-check + lint + test before declaring done" loop all come from the React component template; the cross-task contract-shift extension of `refactors-replace` (lesson weight 3) provides the rationale for full deletion of `SectionHandleSelect.tsx` rather than a thin compat re-export. A static context file `refactor-discipline.md` codifies the four-sweep checklist (source-level, test-level, dist-level, import-path) that the generator runs before declaring done and that the evaluator independently re-runs as a Cross-Task Contract-Shift Cleanup Audit.

The three-outcome architectural-question framework (Outcome A: reuse existing endpoint, Outcome B: extend sections-ranked with a `?kind=` param, Outcome C: add a new endpoint) applies the T-rec-1 template recommendation just promoted from ifm-7.6-review. The generator picks one outcome with evidence and rejects the other two with one-sentence rationale; the architectural decision is `pre_approved: true, budget_counted: false`.

The evaluator prompt adapts `templates/evaluator/prompt.md` with the standard mechanical-checks Phase 1 (type-check / lint / test / build), Playwright-Dispatch Variant Phase 2 (the spec lives in `tests/e2e/premium/mass-migration-admin.spec.ts`), and Phase 3 qualitative review that includes the Cross-Task Contract-Shift Cleanup Audit, the Portal-Container Audit for Radix Select, and the Cross-Spec Helper Divergence Audit for any helper extracted to `tests/e2e/utils/`.

## Validations rationale

The task validations array is `[type-check, lint, test, browser, build]`:

- `type-check` — the diff touches `.tsx` files (TypeScript source); type-check command is `npm run type-check` per `config/commands.json`
- `lint` — TypeScript source changes need ESLint coverage; `npm run lint` is configured
- `test` — Vitest covers the new component and any updated test files; `npm run test --` allows file-level filtering
- `browser` — the Playwright premium spot-check suite exercises the Mass Migration admin page end-to-end; the generalised component must drive both scope tabs without regressing existing section-scope tests
- `build` — `npm run build` (premium profile by default) is the bundle-rebuild precondition for Playwright dispatch (lesson `bundle-rebuild-precondition-for-typescript-regressions`, weight 5)

`php-test` is intentionally omitted from the default validations array. If the generator's chosen outcome is Outcome B (extend sections-ranked) or Outcome C (new endpoint), they add a PHP edit and the evaluator's architectural-decision verification step flags the missing `php-test` gate as a finding — the generator can then escalate to add the gate, or the orchestrator can extend the validations array. This deliberate gap surfaces the architectural-decision tradeoff rather than masking it.

## Prompt design choices

The generator prompt is optimised for a confident refactor: the predecessor output (SectionHandleSelect file location, prop shape, REST endpoint) is captured verbatim in `predecessor-output.md`; the three-outcome architectural decision is named upfront in `integration-sites.md` so the generator does not re-derive the question mid-implementation; the four-sweep refactor-completeness checklist is codified in `refactor-discipline.md` with concrete `rg` commands.

Step 2 of the generator prompt was updated post-review (post-creation-time R3 fix-cycle) to inline the pre-flight greps for the architectural-decision phase directly in the prompt body (four `rg` commands targeting `register_rest_route.*content-type`, `register_rest_route.*content_type`, `getConfigForPostType|getContentTypes|allContentTypes`, and `sections-ranked`). Previously the prompt referenced the greps as living "in `integration-sites.md`" without naming them; the inlined form is faster for the generator and more auditable in handoffs. The interpretation guidance (which grep outputs map to which outcome) is also embedded in Step 2 alongside the commands.

Three context files were selected:

- `generator/predecessor-output.md` — what ifm-7.5-3 actually shipped (file paths, prop shapes, REST endpoint, integration site in MassMigrationPage.tsx). Re-emphasises the `handoff-runtime-read` discipline since line numbers may have shifted between task-creation and execution.
- `generator/integration-sites.md` — the architectural question, the component shape sketch (two alternate prop interfaces with selection guidance), the portal-container threading audit, the Playwright spec update guidance, and the bundle-rebuild precondition.
- `generator/refactor-discipline.md` — the four-sweep checklist with concrete `rg` commands and category framework (acceptable retention vs living scaffold).

`generator/predecessor-output.md` explicitly cites the source files to re-read at runtime ("the line numbers were taken at task-creation time and may have shifted") because three predecessor tasks (ifm-7.5-3, ifm-7.6-1, ifm-7.6-5) have all touched these files in the past two weeks.

The evaluator prompt embeds three first-class qualitative audits (Cross-Task Contract-Shift Cleanup Audit, Portal-Container Audit, Cross-Spec Helper Divergence Audit) so the audit deliverables are auditable by structure rather than by careful prose reading.

The documentation prompt names the architectural-decision outcome (A / B / C) as a load-bearing field for the session prose — without it, the session is missing the load-bearing rationale of the refactor.

## Concerns and risks

The content-type catalogue source decision is genuinely open at task-creation time. If Outcome A (reuse) is feasible, the implementation is lightweight and the validations array as configured is correct. If Outcome B or C (PHP edit + new test) is correct, the missing `php-test` gate is a finding the evaluator surfaces — the generator can self-correct by adding the gate to the validations array in a deviation, or the orchestrator can intervene. This is a deliberate gap that surfaces the decision tradeoff.

The Playwright Layer 2 readback for a dropdown is non-obvious. The "submitted scope value resolved to the chosen handle" assertion can be expressed as an REST preview-response check (after clicking Preview), but the spec author may default to UI-only assertions. The prompt names the Layer 2 expectation explicitly to pre-empt this; the evaluator's spec review will catch UI-only assertions.

The `id="wce-mass-migration-handle"` continuity matters because existing Playwright selectors bind to it. If the generator changes the id, ALL pre-existing Playwright tests for the section dropdown break in confusing ways. The prompt names this constraint explicitly; the evaluator's mechanical Phase 2 dispatch surfaces the regression if it lands.

The cross-spec helper guidance from `cross-spec-test-helper-duplication-silent-drift` (weight 4) is preventive — extract to `tests/e2e/utils/` BEFORE the divergence happens, when more than one spec needs the helper. The generator may default to inline-copying if they only see one consumer at first; the prompt's Step 6 language explicitly addresses this.
