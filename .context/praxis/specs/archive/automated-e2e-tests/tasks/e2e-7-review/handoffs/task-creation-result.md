# Task Creation Result — e2e-7-review

## Task Overview

**Task ID**: e2e-7-review
**Phase**: 7 — Kitchen-sink scenario v1
**Title**: Phase 7 review — kitchen-sink scenario v1
**Complexity**: 1hr
**Acceptance contract**: produce a structured review report with the three-section spine + Phase 7-Specific Analyses appendix; gate Phase 7 closure on the human's three decisions (code findings, lesson recommendations, template catalogue updates); close out Phase 7 with APPROVE / REQUEST_CHANGES (with successful review-fix) → advance to Phase 8, OR BLOCK → mark a Phase 7 task failed and pause for human resolution.

This is a **review task**, NOT an implementation task. The pipeline shape is review → human-decision → review-fix (conditional) → documentation. The review subagent produces the report; the human-decision step pauses for human input in the main conversation thread; the review-fix subagent (if dispatched) applies remediation; the documentation step records the outcome and advances the task index.

The Phase 7 review's load-bearing dimensions:

- **Multi-layer assertion shape coverage** at scale (~70 assertions across 6 chains × 2 environments)
- **Wall-clock budget** under spec acceptance criterion (5 minutes per environment)
- **Deliberate-regression catch verification** (assumption A10 closure via e2e-7-2's audit verdict)
- **Carry-forward closure** (every Phase-1-through-6 closure holds at Phase 7's exercise scale)
- **Cross-source schema parity** across spec + mu-plugin + production save handler
- **Acceptance criterion coverage** (the spec's nine acceptance criteria all touched by Phase 7)

## Template Catalogue Patterns Referenced

Used `templates/review/phase-review.md` as the base, NOT `full-spec-review.md` — this is a single-phase review of Phase 7 only. The full-spec review is Phase 9's task (e2e-review-full).

Used `templates/review/human-decision.md` and `templates/review/review-fix.md` for the human-decision and review-fix steps respectively. Used `templates/documentation/review.md` (the review-task variant) for the documentation step — NOT `standard.md` or `deviation.md` (which are for implementation tasks).

### What was kept from `templates/review/phase-review.md`

- **The three-section spine** verbatim: Section 1 (Code Findings, severity-categorised), Section 2 (Lesson Recommendations), Section 3 (Template Catalogue Recommendations). The spine is non-negotiable per the create-next-task SKILL.md's "Review prompt structural integrity" dimension.
- **The Output Format** scaffold: Summary → Re-Review Status (re-review only) → Changes Overview → Validation Results → What's Good → Section 1/2/3 → Recommendation. Phase 7-specific Output Format guidance is layered ON TOP via the appendix, NOT INSIDE Section 1/2/3.
- **Context Loading Procedure** verbatim shape (task index → progress sessions → task-creation handoffs → previous review check → git history → git diff → lessons → config → process reflections), with Phase-7-specific paths substituted.
- **Severity Categories** (Critical / High / Medium / Low) verbatim.
- **Re-Review Verification** (RESOLVED / PARTIALLY_RESOLVED / UNRESOLVED / REGRESSED) verbatim, applicable when re-reviewing.
- **Lesson Alignment Verification** three-step pattern verbatim.
- **Recommendation Decision** three-option pattern (APPROVE / REQUEST_CHANGES / BLOCK) verbatim.
- **The non-negotiable preservation rule**: phase-specific Output Format guidance MUST NOT collapse the three-section spine into a flat numbered list of "things the report must include". The Phase 7-Specific Analyses appendix is the canonical worked example pattern from Phase 4's review prompt; its placement (after Section 3, before Recommendation) and naming (single appendix heading with multiple subsections) preserve the spine's prominence.

### What was modified from `templates/review/phase-review.md`

- **Phase 7-Specific Analyses appendix** added between Section 3 and the Recommendation. Eight subsections, each addressing a Phase-7-specific dimension that doesn't naturally route into Section 1/2/3:
  1. Multi-Layer Assertion Shape at Scale (chain × environment coverage matrix)
  2. Wall-Clock Budget Verification (assumption A6 status)
  3. Deliberate-Regression Catch Verification (assumption A10 status)
  4. Cross-Source Schema Parity (spelling-sensitive identifier audit)
  5. Page Object Model Decision Audit (e2e-7-1's runtime decision)
  6. Fixture-Isolation Runtime Invariant (cleanup invariant verification)
  7. Carry-Forward Closure (Phase-1-through-6 closure status)
  8. Acceptance Criterion Coverage (nine criteria mapped to Phase 7 evidence)
- These dimensions are NOT subordinated under any single spine section. They are NOT presented as flat-numbered peers of Sections 1/2/3 (which would erase the spine). The single appendix heading "Phase 7-Specific Analyses" makes the layering visible and structural.

### What was kept from `templates/review/human-decision.md`

- **The three-gate structure** verbatim: Decision 1 (code findings, with APPROVE/REQUEST_CHANGES/BLOCK options) → Decision 2 (lessons, per-recommendation Approve/Modify/Skip) → Decision 3 (templates, per-recommendation Approve/Modify/Skip). This matches the review report's three-section spine 1-to-1.
- **Response format** for each gate verbatim.
- **The "Fix all" semantics** verbatim: "every severity level — high, medium, AND low. Do not skip lows as 'cosmetic' unless explicitly scoped." Per `lessons/review-fix-all-scope` (weight 5).

### What was modified from `templates/review/human-decision.md`

- **Phase 7 framing** added at the top to orient the human: cross-task coordination concerns specific to Phase 7 (multi-layer at scale, carry-forward final cross-check, A10 closure, triage-summariser exercise).
- **Phase 7 candidate lesson areas** (illustrative) listed before Decision 2 to prime the human's evaluation of the review's Section 2 recommendations.
- **Phase 7 candidate template areas** (illustrative) listed before Decision 3 for the same reason.

### What was kept from `templates/review/review-fix.md`

- **The base discipline**: read review report → present findings + scoping → execute approved remediation. Phase 7 review-fix runs only when human-decision Decision 1 = REQUEST_CHANGES.
- **The three execution paths**: inline / task-creation / sub-phase. With Phase-7-specific complexity thresholds.
- **The composition-diagram sync requirement** verbatim: any new/renamed/removed template file under `templates/` requires `composition-diagram.md` to be updated in the same review-fix pass.
- **Lesson + template catalogue change procedures** verbatim.

### What was modified from `templates/review/review-fix.md`

- **Drift Note** at the top calling out the known semantic drift between this template (assumes review-fix handles its own scoping) and the actual pipeline (where human-decision handles scoping separately). Per the create-next-task SKILL.md note: "the orchestrator passes the human-decision handoff to review-fix as an additional dynamic context at dispatch time, and the subagent is expected to honour the recorded decisions."
- **Phase 7 examples** (illustrative — actual scope is whatever human-decision says): multi-layer assertion gap fix; wall-clock budget over fix (chain split); cross-source schema parity drift fix; regression revert leaked into commit (BLOCK); fixture-isolation invariant violated (BLOCK); regression-net incomplete (Critical, possibly BLOCK).

### What was kept from `templates/documentation/review.md`

- **The Review Documentation flow**: read prior handoffs → write progress session (review-specific content) → update progress index → update task status + top-level index fields (current_phase, next_task) → assumption log audit → diagrams (conditional) → commit message (three variants for APPROVE/REQUEST_CHANGES/BLOCK).
- **task_status_intent semantics** verbatim: APPROVE → passed; REQUEST_CHANGES with successful remediation → passed; REQUEST_CHANGES with unresolved → failed; BLOCK → failed.
- **The single-writer pattern**: documentation step is the SOLE writer of task status to `tasks/index.yaml` and the progress session entry. The review-fix step does NOT write progress.

### What was modified from `templates/documentation/review.md`

- **Phase 7 specifics** for current_phase advancement: 7 → 8 on passed; stay at 7 on failed.
- **Phase 7 specifics** for next_task: e2e-8-1 (depends on e2e-6-1 + e2e-7-2 — both passed by Phase 7 close) on passed; retry candidate or stay e2e-7-review on failed.
- **Assumption Validation Log audit (review-task variant)** with detailed per-row instructions for A2, A6, A7, A8, A10 (the rows Phase 7 affects). Each row's status update is conditional on specific evidence (catch verdict, wall-clock measurement, chain-split decision) — the documentation step's audit is the moment those statuses get recorded.

## Validations Rationale

**Validations array**: `[]` (empty)

The review pipeline does NOT have mechanical validations on the review task itself. The review subagent runs validation commands (per its own prompt's "Running Validation" section) and records results in the report's "Validation Results" table — but the validations are part of the review's evidence-gathering, not of a per-task `validations` gate. The empty array correctly reflects this.

The review-fix step (if dispatched) DOES run validations as part of its inline-execution path — but those validations are scoped to whatever code/lesson/template changes the review-fix applied, not to the review task as a whole.

## Prompt Design Choices

**The review prompt is optimised for**:

- **Three-section spine integrity**. The prompt explicitly names the spine as non-negotiable; the Output Format scaffold is preserved verbatim; the Phase 7-Specific Analyses appendix is layered ON TOP, never inside, never as a peer of Sections 1/2/3.
- **Phase 7-specific dimensions surfaced explicitly**. The eight appendix subsections cover the dimensions that don't naturally route into Section 1/2/3 (catch verdict, wall-clock, layer coverage, carry-forward closure, etc.). Without explicit naming, these dimensions might get buried in Section 1's findings and lose their structural prominence.
- **Assumption Validation Log audit as a checklist**. The documentation step's Step 5 walks A2, A6, A7, A8, A10 explicitly — each row's status update is conditional on specific evidence, named per row. This is the structural correction for the observed pattern of assumption rows drifting at "Pending" even after the phase the row was scoped to has produced clean evidence.
- **Critical-finding routing for A10 invalidation**. The review prompt names the A10-invalidated case explicitly: "kitchen-sink missed a real regression" → Critical finding mandatory, recommendation defaults to BLOCK, downstream phases must address before Phase 8 closure. The most valuable outcome of e2e-7-2 is surfacing this gap; the review prompt is structured to route the gap into BLOCK rather than swallow it as a Medium.

**The human-decision prompt is optimised for**:

- **Three-gate symmetry with the review report's three-section spine**. The human's experience is sequential: present Section 1's findings → Decision 1; present Section 2's recommendations → Decision 2; present Section 3's recommendations → Decision 3. The structure makes it impossible to skip Decision 2 or Decision 3 (which would silently leave lesson + template recommendations unprocessed).
- **Phase 7 framing primes the human**. The illustrative candidate lessons + templates list at the top of the prompt is not a prescription — it's a calibration. The human reads "candidate areas" before evaluating "actual recommendations from the review", which makes the absence of any Section 2/3 recommendation evaluable rather than defaulted-to-empty.

**The review-fix prompt is optimised for**:

- **Drift-aware scoping**. The prompt's first section is the Drift Note: this template assumes it scopes its own work, but the human-decision step has already done that. Read the human-decision handoff as authoritative; do NOT re-ask the human.
- **Phase 7-specific examples**. Six illustrative remediation shapes covering the most-likely fix paths (Layer 2 add, chain split, schema parity rename, BLOCK-on-revert-leak, BLOCK-on-fixture-corruption, sub-phase for regression-net gap).
- **Composition-diagram sync requirement**. Any new template file requires the catalogue update in the same pass. The prompt names this as a verification checklist item.

**The documentation prompt is optimised for**:

- **Single-writer pattern**. The documentation step is the SOLE writer of task status, top-level index fields, and the progress session entry. The review-fix step does NOT write progress (per the recent review-pipeline addition documented in the create-next-task SKILL.md).
- **Phase-advancement semantics**. The prompt names current_phase (7 → 8 on passed; stay at 7 on failed) and next_task (e2e-8-1 on passed; retry candidate on failed) explicitly with phase-7-specific values.
- **Assumption Log audit checklist**. Per-row instructions for A2, A6, A7, A8, A10 — each row's status update is conditional on specific evidence with the validation-method wording named.
- **Three commit-message variants** for APPROVE / REQUEST_CHANGES / BLOCK with phase-7-specific content (e.g., "advance current_phase from 7 to 8; update next_task to e2e-8-1").

**Why no static context files**: the review task's prompts are self-contained — the review subagent reads the spec, plan, lesson corpus, templates, and Phase 7 task handoffs at runtime per the Context Loading Procedure. There is no benefit to pre-synthesising a static briefing because (a) the review's evidence chain depends on reading the actual artefacts, not a summary; (b) Phase 7 has only two implementation tasks (e2e-7-1, e2e-7-2), so the runtime read cost is low; (c) the review must surface drift between task-creation-time intent and runtime reality, which a pre-synthesised briefing would obscure.

## Concerns and Risks

**Spine erasure risk (medium)**: Phase 7 has eight Phase-7-specific dimensions worth surfacing. A review prompt that listed them as flat numbered peers of Sections 1/2/3 would erase the spine even with all the same content. The prompt's Output Format scaffold and the explicit "non-negotiable" framing mitigate, but the appendix pattern is novel-ish — Phase 4's review prompt is the canonical worked example, and Phase 7 follows that precedent.

**A10 invalidation routing (medium-high)**: if e2e-7-2's audit catch verdict is `missed`, the review SHOULD surface it as a Critical finding routing to BLOCK. The prompt names this explicitly and the human-decision template's BLOCK option includes "kitchen-sink missed a real PHP-WP-React-PHP cycle regression" as a use case. Risk: the human approves anyway because "the audit found something which is good", missing that an A10 invalidation means the spec's central thesis is unvalidated.

**Carry-forward regression hidden by audit's restoration (medium)**: e2e-7-2's audit dispatches kitchen-sink against the regressed tree and restores. If a Phase-1-through-6 carry-forward (e.g., free-site permalink_structure went back to empty) regressed BETWEEN e2e-7-1 passing and e2e-7-2 dispatching, the audit's dispatch would fail on the regressed carry-forward rather than the introduced regression. The review's Phase 7-Specific Analyses Carry-Forward Closure subsection should catch this, but the diagnostic chain is non-trivial.

**Wall-clock approach not addressed (low)**: A6 status "Confirmed" requires both environments under 300 000 ms. A "Refined" status with notes on tight headroom is acceptable but invites future flake. The review prompt names this as a Medium finding ("at risk of flaking under future load") but doesn't force action; the human can accept the risk.

**Section 2 / Section 3 absence (low-medium)**: Phase 7's two-task scope is concrete enough that absence of any Section 2 / Section 3 recommendation should be reasoned about. The review prompt's "candidate lesson areas" + "candidate template areas" framing in the human-decision prompt mitigates, but does NOT force the review subagent to produce recommendations. If the review's Section 2 says "no new lessons" without rationale, the human-decision step's framing surfaces the gap.

**Sub-phase complexity (medium)**: if Phase 7 surfaces a regression-net gap requiring sub-phase 7.5 (chain extension to catch the missed bug class), the sub-phase mechanics (fractional phase numbering, task ID convention `e2e-7.5-N`, sub-phase review task) add overhead. The review-fix template covers this; the orchestrator must handle the sub-phase dispatching.

## Lessons Applied During Authoring

- `conversational-vs-autonomous` (weight 4) — review subagent is autonomous; human-decision is conversational (main thread); review-fix is autonomous; documentation is autonomous.
- `acceptance-criteria` (weight 4) — the review's Phase 7-Specific Analyses Acceptance Criterion Coverage subsection maps each of the spec's nine criteria to Phase 7 evidence.
- `review-fix-all-scope` (weight 5) — the human-decision prompt names "fix all means every severity level" verbatim.
- `out-of-scope-validation` (weight 5) — the review-fix prompt's Phase 7 examples include the BLOCK-on-revert-leak and BLOCK-on-fixture-corruption cases that route out-of-scope blockers to BLOCK rather than silent inline-fix.
- `test-failures-never-out-of-scope` (weight 5) — the review's "Validation Results" table flags FAIL on any check; the review-fix prompt's "Validation" step instructs fixing all errors encountered.
- `cross-source-schema-parity` (weight 5) — Phase 7-Specific Analyses subsection 4 is the audit.
- `playwright-spec-multi-layer-assertion-shape` (weight 3) — Phase 7-Specific Analyses subsection 1 is the per-chain layer-coverage matrix; the review's discipline is the lesson's discipline at scale.
- `data-layer-context-flow` (weight 4) — Phase 7-Specific Analyses subsection 3 (deliberate-regression catch) directly tests this lesson's predicted regression class via Chain 4/5 Layer 3 readback.
- `fixture-isolation-for-round-trip-tests` (weight 5) — Phase 7-Specific Analyses subsection 6 is the cleanup invariant verification.
- `handoff-runtime-read` (weight 4) — review subagent's Context Loading Procedure instructs reading handoffs at runtime.
- `host-vs-container-path-discipline` (weight 2) — Phase 7-Specific Analyses subsection 7 (Carry-Forward Closure) verifies the env-var propagation chain holds; the lesson is the substrate.
