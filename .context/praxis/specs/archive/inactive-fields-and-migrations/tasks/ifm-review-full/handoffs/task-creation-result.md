# Task Creation Result — ifm-review-full

## Task overview

`ifm-review-full` closes Phase 999 (the closure phase) of the `inactive-fields-and-migrations` spec. It is a full-spec review task (id ends in `-review-full`; `advisory_template: review/full-spec-review.md`; `requires_human_review: true`; `default_model: opus`), so it uses the review pipeline shape (four steps: `review` → `human-decision` → `review-fix` → `documentation`). Folder structure has `review/`, `documentation/`, `handoffs/` — NOT `generator/`, NOT `evaluator/`. Four prompts authored: `review/prompt.md`, `review/human-decision.md`, `review/review-fix.md`, `documentation/prompt.md`. The review step runs on `opus`; review-fix on `opus`; documentation on `haiku`; human-decision runs in the orchestrator's main conversation thread (no model field).

`ifm-review-full` depends on all eight phase reviews (`ifm-1-review` through `ifm-7.5-review`). All eight are passed at task-creation time. The full-spec review is the exit gate before `ifm-final` performs the closure bookkeeping (active.yaml → completed.yaml).

The review's load-bearing verifications (per the appendix dimensions D1–D8):

- **D1** — All 12 acceptance criteria cross-referenced against shipped state with concrete evidence.
- **D2** — Every A1–A7 Assumption Validation Log row in a final closure state.
- **D3 (LOAD-BEARING)** — Recursive-descent contract verification across TS callsite (`src/main.tsx:177`) + PHP callsite (`RestController.php` + `SectionDescent` helper) + cross-source walker symmetry. The `section-callsites-must-mirror-reconciliations-recursive-descent` lesson (weight 5, fundamental) is the spec's architectural anchor; any hardcoded path enumeration in either callsite is Critical.
- **D4** — Cross-source TS/PHP parity via `tests/fixtures/migrations/parity-cases.json` (Vitest + PHPUnit fixture consumption; strict-comparator usage; fixture-duplication audit per ifm-5-2 deviation).
- **D5** — Phase 7.5 sub-phase cascade audit (tasks/index.yaml meta.phases entry + spec.md amendment + project-plan.md amendment + all five MT findings landed + lesson cascade complete).
- **D6** — Deviation budget reconciliation (24 deviations at 2.5× the 3-per-10 expected rate; characterise as healthy discovery-first or systematic under-scoping).
- **D7** — Free/premium boundary verification (AC-12 build:free symbol audit + cross-plugin namespace direction).
- **D8** — Live regression fixture verification via agent-browser against posts 222/224 if docker reachable; defer to ifm-7.5-e2e-1 Playwright spec outcome otherwise.

## Template catalogue patterns referenced

The review prompt adapts `templates/review/full-spec-review.md` by adding an "Inactive-Fields-and-Migrations-Specific Analyses" appendix (D1–D8) AFTER the three-section spine and BEFORE the Recommendation. The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is preserved verbatim per the template's non-negotiable contract. The base template's seven holistic subsections within Section 1 (End-to-End Data Flow / Cross-Phase Consistency / Completeness / Component Boundary / Previous Review Integration / Spec Fidelity / Process Observations) appear after the severity buckets. Phase-specific dimensions in the appendix route their findings into Section 1/2/3 by severity — the appendix is analysis space, the spine is routing destination.

The dual-write discipline is reinforced: the review report writes to BOTH `.context/praxis/specs/inactive-fields-and-migrations/reviews/full-spec-review.md` (canonical) AND `tasks/ifm-review-full/handoffs/review-result-1.md` (per-task handoff). Codified by e2e-7.6-review and applied since.

The human-decision prompt adapts `templates/review/human-decision.md` near-verbatim. The three-gate structure (Decision 1 Code Findings; Decision 2 Lessons; Decision 3 Template Catalogue) is preserved exactly. Closure-phase-specific surfacing is added: appendix D1–D8 verdicts contextualise Decision 1; likely-recommendation anticipation in Decision 2 and 3 intros previews probable surfacings (weight promotions for `live-user-reproductions-belong-to-agent-browser-not-playwright` and `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents`; codification candidates `templates/generator/cross-source-parity.md` and recursive-descent-walker pattern).

The review-fix prompt adapts `templates/review/review-fix.md` lightly. The template is generic; closure-phase notes are added for (a) spec amendment authoring with `Edit` on spec.md Assumption Validation Log rows + Implementation Phases table + project-plan.md, and (b) `follow-up.md` authoring for deferred work the spec did not ship but the successor spec should pick up. The semantic drift between the template (self-scoping) and the actual pipeline (human-decision handles scoping separately) is explicitly noted with directive to honour the human-decision handoff. Closure-phase carve-outs are forbidden per project-memory; if findings warrant a sub-phase, surface to the human and recommend reverting `ifm-review-full` to non-passed status until the gap is closed.

The documentation prompt adapts `templates/documentation/review.md` (the review-pipeline variant). The `task_status_intent` routing (APPROVE → passed; REQUEST_CHANGES after review-fix → passed; REQUEST_CHANGES unresolved → failed; BLOCK → failed) is captured per the template. Closure-phase-specific captures: Step 3a Assumption Validation Log audit as the documentation step's primary closure bookkeeping responsibility (every A1–A7 row walked as an explicit checklist); diagram evaluation contingent on review-fix touching architectural code; commit message variants for pass / fail / clean-APPROVE paths.

## Validations rationale

The validations array is `[]` per the task index (review tasks have no automated validation gate; the review step itself runs project validations and records them in the Validation Results table of the report). The review subagent runs:

- `npm run type-check`
- `npm run lint`
- `npm run test --`
- `make test` (premium suite runs unconditionally per `premium-suite-default-test` lesson)
- `npm run lint:config` (validates existing YAML configs against the tightened handle pattern + migrations schema; this is the AC-6 verification gate)
- `npm run build:free` (free bundle audit for AC-12)
- `npm run build:premium`

Each is captured in the review report's Validation Results table. Per `test-failures-never-out-of-scope` (weight 5), red gates at closure are blockers, not deferrable.

## Prompt design choices

The review prompt is optimised for four closure-phase concerns a generic full-spec review prompt would not enforce:

1. **The architectural anchor (D3) is foregrounded.** Lesson `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) is cited by name in D3 and across the prompt. Both TS and PHP callsites are audited side-by-side. Path-enumeration grep is named explicitly (`rg -F 'page_tabs' src/main.tsx src/lib/migrations/`; `rg -F "'sections'" site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`). Cross-source walker symmetry is a sub-discipline per the lesson's `cross-source walker symmetry` sub-clause. Failures are Critical — the lesson's weight 5 warrants the severity.

2. **Cross-source parity (D4) is a first-class dimension.** The parity-cases.json fixture (15+ cases) is verified for: count, fixture-duplication audit (ifm-5-2 deviation: canonical copy + container-bind-mounted copy must be byte-identical), strict-comparator usage (assertSame for PHPUnit; not assertEquals — ifm-5-2 deviation #2 surfaced this; flag any assertEquals usage). The cross-source parity guarantee is the spec's primary contract pin for TS↔PHP runner equivalence.

3. **Phase 7.5 cascade audit (D5) is a phase-fidelity-vs-spec verification.** The cascade was created via lightweight `create-tasks`, not via review-fix sub-phase creation. The audit verifies (a) tasks/index.yaml meta.phases entry exists, (b) spec.md and project-plan.md amendment status (acceptable either way but must be consistent), (c) all five MT findings landed, (d) lesson cascade complete, (e) deviation-budget impact recorded.

4. **Deviation budget reconciliation (D6) is a meta-observation.** 24 deviations at 2.5× expected is the upper bound the project-memory tolerates. The audit characterises the cluster as either (a) healthy discovery-first exploration per the `discovery-first-scope-expansion-vs-phase-boundary-deferral` lesson, OR (b) systematic under-scoping at task-creation time. Phase 7 review's Appendix D recommended (a); the full-spec review's job is to confirm or contradict with cross-phase evidence.

The review prompt's Section 2 candidates include weight promotions for `live-user-reproductions-belong-to-agent-browser-not-playwright` (3 → 4 after two consecutive applications) and `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` (2 → 3 after two consecutive applications). The Section 3 candidates include `templates/generator/cross-source-parity.md` codification (used 3+ times in this spec) and a `recursive-descent-walker` template fragment per the Phase 7.5 architectural pattern.

The human-decision prompt is optimised for one thing: presenting the appendix verdicts (D1–D8) alongside Decision 1's options so the human sees the architectural-acceptance signal (D3) and AC-12 verification (D7) before voting. The likely-recommendation anticipation in Decisions 2 and 3 reduces the human's reading load.

The review-fix prompt addresses the semantic drift between the template (self-scoping) and the actual pipeline (human-decision handles scoping). The directive is clear: honour the human-decision handoff, not the template's older scoping prose. Closure-phase-specific notes cover spec amendment authoring (Assumption Validation Log row updates with all four columns; Implementation Phases table addition for Phase 7.5) and `follow-up.md` authoring for deferred work.

The documentation prompt names the `task_status_intent` routing explicitly — the orchestrator passes one of four enum values (APPROVE / REQUEST_CHANGES-resolved / REQUEST_CHANGES-unresolved / BLOCK), the documentation maps to status writes accordingly. Step 3a Assumption Validation Log audit is the documentation step's primary closure bookkeeping; every A1–A7 row is walked as an explicit checklist with expected closure state.

No static context files were authored for the review subagent. The full-spec review template instructs the subagent to read the spec, the plan, the task index, the lessons index, every task's task-creation-result handoff, every progress session, every previous phase review, and the git diff for the entire spec lifetime. The appendix dimensions in the review prompt are the value-add for this closure phase; the template's own context-loading procedure handles the rest.

## Concerns and risks

1. **The review subagent may under-weight the D3 recursive-descent verification.** The architectural anchor is the spec's most consequential closure-readiness signal; if D3 surfaces hardcoded path enumeration in either callsite, the closure verdict must be BLOCK and `ifm-review-full` is not passable. The prompt names "Critical" severity explicitly and quotes the weight-5 lesson by name. Mitigation: the appendix dimension's findings route into Section 1 with explicit severity guidance.

2. **D4 cross-source parity verification depends on the parity-cases.json fixture being present and byte-identical at HEAD.** If the bind-mount Option-3 from Phase 5 review was applied, the second fixture file should not exist; if it does, the audit flags the drift. If it was not applied, both files must be byte-identical. The `diff -q` command in the prompt is the structural defence.

3. **D5 Phase 7.5 cascade audit may surface a spec-fidelity drift.** The spec.md table at lines 67–77 may not name Phase 7.5; project-plan.md may not have a Phase 7.5 section. Either choice is acceptable per the spec-fidelity discipline — but if BOTH document Phase 7.5 inconsistently (one names it, the other doesn't), that is a Low-Medium finding requiring amendment. The prompt names this case explicitly.

4. **D6 deviation budget reconciliation may surface a meta-process concern.** 2.5× the expected rate is the upper bound; characterising as healthy vs systematic under-scoping requires reading every deviation entry and judging across phases. If the reviewer concludes "systematic under-scoping", the recommendation may include a recalibration of `meta.deviation_tracking.expected_per_10_tasks` for cross-boundary specs (free + premium + cross-source). This is a Section 3 template-catalogue concern, not a code finding.

5. **D7 free-build symbol audit requires running `npm run build:free` at review time.** The mechanical verification section names this. If the build is stale (last built before recent code changes), the audit may produce a false negative or false positive. Mitigation: the build command runs as part of the mechanical verification, so the bundle is fresh by the time D7 reads from it.

6. **D8 live regression verification requires docker access.** If `make ps SITE=premium` shows containers down, the prompt names a graceful deferral: defer to `ifm-7.5-e2e-1`'s Playwright spec outcome and skip the agent-browser verification. The deferral is documented in the appendix dimension.

7. **The human-decision step depends on a competent orchestrator routing.** When this review task runs, the orchestrator (not a subagent) reads `human-decision.md` and walks the human through three sequential gates. If the orchestrator skips a gate (e.g., presents only Section 1 findings and asks for verdict, missing Decisions 2 and 3), the lessons and template recommendations get no decision and the review-fix proceeds with code-only scope. The SKILL guidance for `create-next-task` and the human-decision template both warn against this; the prompt's three-gate structure is the structural defence.

8. **Review-fix scope is the human-decision-result, NOT the template's prose.** The template was written before the human-decision step existed as a separate stage. The review-fix prompt explicitly tells the agent to follow the human-decision-result over the template's "ask the human to scope" prose. If the review-fix agent re-asks the human (instead of consuming the handoff), the pipeline stalls. The prompt's directive is clear; the orchestrator's dispatch should ALSO pass the human-decision handoff as an additional dynamic context per the SKILL's note (`templates/review/review-fix.md` semantic drift).

9. **Closure-phase sub-phase carve-outs are forbidden per project-memory.** If the review surfaces findings warranting a sub-phase, the review-fix prompt names the constraint explicitly and recommends either (a) capturing in `follow-up.md` for a successor spec or (b) reverting `ifm-review-full` to non-passed status until the gap is closed in a phase-7.5-style carve-out. The latter is a major signal — the spec was closed prematurely — and the prompt routes this case to human escalation.

10. **Index-state consistency check.** This is the last review task in the spec; documentation at close updates `current_phase` to 999 (likely unchanged from `ifm-7.5-review`'s close) and `next_task` to `ifm-final`. If the orchestrator's main thread ALSO updates these (legacy behaviour from older specs), there's a double-write risk. Mitigation: per the SKILL, only the documentation step writes status — the orchestrator does NOT update status during the human-decision step.
