# Task Creation Result — ifm-7.5-review

## Task overview

ifm-7.5-review closes Phase 7.5 of the `inactive-fields-and-migrations` spec. It is a phase-review task (id ends in `-review`, `advisory_template: review/phase-review.md`, `requires_human_review: true`), so it uses the review pipeline shape (four steps: `review` → `human-decision` → `review-fix` → `documentation`) rather than the standard pipeline. Folder structure has `review/`, `documentation/`, `handoffs/` — NOT `generator/`, NOT `evaluator/`. Four prompts authored: `review/prompt.md`, `review/human-decision.md`, `review/review-fix.md`, `documentation/prompt.md`. The review step runs on `opus`; review-fix on `opus`; documentation on `haiku`; human-decision runs in the orchestrator's main conversation thread (no model field).

Phase 7.5 was authored after Phase 7 review closed in response to five manual-test findings (MT-1..MT-5) the user surfaced on the live free + premium docker site. Two of those findings (MT-4 split into TS and PHP halves as ifm-7.5-1 and ifm-7.5-2) are architectural — they fix a load-bearing gap where section-config migrations declared in YAML never run because the callsites read top-level data only and miss tabs/children/sections-nested section instances. The architectural anchor is lesson `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5), authored at Phase 7 review close specifically for Phase 7.5. The remaining tasks are smaller UX/cosmetic fixes (MT-2 clipboard primitive, MT-3 handle dropdown, MT-1 accordion border, MT-5 usage-button removal).

The review's load-bearing verifications: (a) both walkers (TS and PHP) mirror reconcileFields' descent contract per the weight-5 lesson; (b) the two walkers are symmetric in WHICH section instances they visit given identical input; (c) the live regression fixture (header-5.yaml + posts 222/224 on the premium docker site) shows the bug fixed after the phase lands; (d) the spec's deviation budget reconciliation (Phase 7 overflowed at 22 deviations across 23 tasks).

## Template catalogue patterns referenced

The review prompt adapts `templates/review/phase-review.md` by adding a "Phase 7.5 Focus Areas" section (load-bearing concerns specific to this phase — MT-4 architectural anchor; live regression fixture verification; deviation budget reconciliation; architectural-lesson reinforcement; cross-task contract-shift coherence; process observations) BEFORE the Output Format scaffold. The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is preserved verbatim per the template's non-negotiable contract. Four phase-specific appendices are pre-proposed in the prompt's adaptation section (A: MT-4 Architectural-Anchor Verification on both sides; B: Cross-Source Walker Consistency Audit; C: Live Regression Fixture Re-Verification with posts 222/224; D: Deviation Budget Reconciliation); they render after Section 3 and before the final Recommendation under the spine's `## Phase 7.5-Specific Analyses` placeholder.

The human-decision prompt adapts `templates/review/human-decision.md` near-verbatim. The three-gate structure (Decision 1 Code Findings; Decision 2 Lessons; Decision 3 Template Catalogue) is preserved exactly. Phase-7.5-specific surfacing is added: each gate's intro lists the appendix verdicts (A, B, C, D) that contextualise the decision, plus likely lesson and template recommendations (anticipating what the review subagent is likely to surface — weight check for the new architectural lesson, codification candidates for the prompt-anchor-citing pattern). The decision options (APPROVE / REQUEST_CHANGES / BLOCK for D1; Approve / Modify / Skip for D2 and D3) are unchanged.

The review-fix prompt adapts `templates/review/review-fix.md` lightly. The template is already generic; Phase-7.5-specific notes are added for the architectural fix cases (MT-4 walker refactors; cross-source symmetry alignment; live-fixture re-verification after fixes). The semantic drift between the template (which assumes the review-fix scopes itself) and the actual pipeline (where human-decision handles scoping separately) is explicitly noted, with the instruction to honour the human-decision handoff over the template's "ask again" prose.

The documentation prompt adapts `templates/documentation/review.md` (the review-pipeline-specific variant). The `task_status_intent` routing (APPROVE → passed; REQUEST_CHANGES after review-fix → passed; REQUEST_CHANGES unresolved → failed; BLOCK → failed) is captured per the template. Phase-7.5-specific captures: appendix verdicts in the progress session; deviation budget reconciliation outcome; live-fixture verification outcome.

## Validations rationale

The validations array is `[]` per the task index (review tasks have no automated validation gate; the review step itself runs project validations and records them in the Validation Results table of the report). The review subagent runs:

- `npm run type-check`
- `npm run lint`
- `npm run test --`
- `npm run build:free`
- `npm run build:premium`
- `make test` (Phase 7.5 includes PHP changes in ifm-7.5-2)

Each is captured in the review report's Validation Results table per the spine's scaffold.

## Prompt design choices

The review prompt is optimised for four things a generic phase-review prompt would not enforce:

1. **The MT-4 architectural anchor is foregrounded.** Lesson `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) is cited by name in the Focus Areas section and the appendix A guidance. Both TS and PHP walkers are audited side-by-side. Path-enumeration grep is named explicitly (`rg -F` against `'page_tabs'`, `'content_tab'`, `'content'`). If either walker uses hardcoded paths, the review subagent flags as Critical — the lesson's load-bearing nature warrants the severity.

2. **Cross-source walker symmetry is a first-class appendix.** Appendix B audits whether the TS walker and PHP walker visit the same set of section instances given identical input. The parity-cases.json fixture pins the RUNNER contract; this appendix verifies the WALKER contract independently on each side. Divergence is a High finding (asymmetry undermines operator trust that mass-migration reflects edit-time behaviour).

3. **The live regression fixture is treated as the acceptance signal.** Appendix C asks the reviewer to manually re-verify post 222/224 on the premium docker site post-Phase-7.5. If the symptom persists (InactiveFieldsPanel still shows orphaned values; Mass Migration page still says "no migrations"), that's a Critical Appendix C verdict — the phase's load-bearing acceptance criterion is unmet. This is more rigorous than running unit tests; the live site is where the user originally surfaced MT-4.

4. **Deviation budget reconciliation is a meta-observation.** Phase 7 overflowed (22 deviations across 23 tasks; budget was 3 per 10). Appendix D asks the reviewer to count Phase 7.5's contribution and assess whether the rate is normalising. If Phase 7.5 added 3+ budget-counted deviations, that's a process meta-finding — the spec may be systematically under-scoped at task-creation time, which is itself worth surfacing for Phase 999 to consider.

The human-decision prompt is optimised for one thing: presenting the appendix verdicts alongside Decision 1's options so the human sees the architectural-acceptance signal before voting. The likely-recommendation anticipation (in Decision 2 and 3 intros) is a UX courtesy — the reviewer surfaces what they're likely to surface; the human's decisions become quicker.

The review-fix prompt addresses the semantic drift between the template (self-scoping) and the actual pipeline (human-decision handles scoping). The directive is clear: honour the human-decision handoff, not the template's older scoping prose. This is documented in the SKILL prose for create-next-task and reinforced here.

The documentation prompt names the task_status_intent routing explicitly — the orchestrator passes one of four enum values, the documentation maps to status writes accordingly.

No static context files were authored for the review subagent. The phase-review template instructs the subagent to read the spec, the plan, the task index, the lessons index, every task's task-creation-result handoff, every task's process reflections, and the git diff for the phase. The Focus Areas in the review prompt are the value-add for this phase; the template's own context-loading procedure handles the rest.

## Concerns and risks

1. **The review subagent may under-weight the live regression fixture appendix.** Phase reviewers can be drawn to code-level findings (the spine's Section 1) and treat appendices as ornamental. The prompt explicitly says the spine is non-negotiable AND the appendices are load-bearing — but if the subagent skips Appendix C (live fixture verification), the architectural-acceptance signal is missing from the report. Mitigation: the prompt names "Critical Appendix C verdict" as a possibility, framing the appendix as severity-eligible content.

2. **The two walkers' symmetry audit (Appendix B) is non-trivial.** It requires the reviewer to mentally simulate both walkers against the same input tree and confirm they visit the same set of section instances. The simulation can be done by reading the walker code carefully + spot-checking against a known fixture (e.g., main.yaml's page_tabs.content_tab.content shape). If the simulation is too costly for the reviewer's effective context window, Appendix B may degrade to "both walkers exist and pass their own tests" without the symmetry analysis. Mitigation: the prompt names parity-cases.json as the runner-contract anchor (NOT the walker-contract anchor), making clear that the symmetry check is the reviewer's job for this phase.

3. **Cross-task contract-shift coherence depends on what ifm-7.5-3 actually shipped.** If ifm-7.5-3 implemented auto-submit-on-select (the optional UX refinement), the Decision 2 / Decision 3 surfacing for this interaction is meaningful. If it didn't, the section is empty. The prompt phrases it as conditional ("If ifm-7.5-3 implemented auto-submit..."); the reviewer should skip if not applicable.

4. **The Deviation Budget Reconciliation appendix may surface a meta-process concern.** If Phase 7.5 normalised the deviation rate (≤2 budget-counted), Appendix D is a quick positive observation. If it continued to overflow, that's a meta-finding — and the reviewer needs to be careful not to phrase it as a criticism of individual tasks (each deviation was reasonable in context). The framing should be process-improvement, not per-task fault. Mitigation: the prompt explicitly names the framing ("are the deviation budgets calibrated correctly, or is the spec systematically under-scoped at task-creation time?").

5. **The human-decision step depends on a competent orchestrator routing.** When this review task runs, the orchestrator (not a subagent) reads `human-decision.md` and walks the human through three sequential gates. If the orchestrator skips a gate (e.g., presents only Section 1 findings and asks for verdict, missing Decisions 2 and 3), the lessons and template recommendations get no decision and the review-fix proceeds with code-only scope. The SKILL guidance for `create-next-task` and the human-decision template both warn against this; the prompt's three-gate structure is the structural defence.

6. **Review-fix scope is the human-decision-result, NOT the template's prose.** The template was written before the human-decision step existed as a separate stage. The review-fix prompt explicitly tells the agent to follow the human-decision-result over the template's "ask the human to scope" prose. If the review-fix agent re-asks the human (instead of consuming the handoff), the pipeline stalls. The prompt's directive is clear; the orchestrator's dispatch should ALSO pass the human-decision handoff as an additional dynamic context per the SKILL's note (`templates/review/review-fix.md` semantic drift).

7. **The Live Regression Fixture appendix requires docker access.** The reviewer must be able to reach `wp-component-editor.dev.tom-hopkins.com` (or run `make up SITE=premium` locally) to access posts 222/224. If the docker stack is down at review time, Appendix C degrades to "unable to verify — defer to ifm-7.5-1's Playwright test outcome." The prompt notes this gracefully with the "document the gap and skip" allowance.

8. **Index-state consistency check.** This is the final task in Phase 7.5; documentation at close updates `current_phase` to 999 and `next_task` to `ifm-review-full`. If the orchestrator's main thread ALSO updates these (legacy behaviour from older specs), there's a double-write risk. Mitigation: per the SKILL, only the documentation step writes status — the orchestrator does NOT update status during the human-decision step.
