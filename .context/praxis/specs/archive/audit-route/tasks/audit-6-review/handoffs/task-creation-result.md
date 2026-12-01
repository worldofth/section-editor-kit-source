# Task Creation Result: audit-6-review

## Task Overview

- **ID**: audit-6-review
- **Title**: Phase 6 review (documentation + composition-diagram integration)
- **Phase**: 6
- **What it accomplishes**: Final phase review before the cross-spec full-spec review (Phase 999, `audit-review-full`). Reviews audit-6-1's four-deliverable execution (routes.md verification + composition-diagram.md audit pass + spec.md A4 row Edit + new README.md) against praxis conventions, the three-section spine contract, cross-source-schema-parity discipline (the prescribed lesson for audit-6-1), and the audit-5-review M2 DEFERRAL + L1 ACCEPTANCE feedback-loop closure. Routes the spec from Phase 6 → Phase 999 (full-spec review + admin closure) via the standard review pipeline.

## Template Catalogue Patterns Referenced

**Review pipeline**: `templates/base/review-pipeline.yaml` — sixth consecutive use (audit-1-review through audit-6-review). Four-step pipeline: review → human-decision → review-fix (conditional) → documentation.

**Review prompt**: adapted `templates/review/phase-review.md`. Phase 6-specific three-dimension appendix (D1–D3) — smaller than audit-5-review's seven-dimension structure because Phase 6 has one implementation task (vs Phase 5's three) and no reality-test. The three-section spine (Section 1: Code Findings / Section 2: Lesson Recommendations / Section 3: Template Catalogue Recommendations) is preserved verbatim per the base template's discipline. Phase 6-specific dimensions appear as appendix between Section 3 and Recommendation, per the canonical worked-example pattern.

**Human-decision prompt**: adapted `templates/review/human-decision.md`. Three-decision-gate structure (code findings / lessons / template catalogue) preserved intact. Phase 6-specific severity-guidance layered into per-decision presentation (D1 typically Medium-Low; D2 typically Medium-High for schema-parity drift; D3 typically Medium-High for A4 row Edit completeness — both load-bearing elements (multi-run-validation acknowledgement AND § Review Triggers pointer) mandatory; missing either is High). Phase 6-specific lesson context calibration: new lessons unlikely (single-task documentation phase). Phase 6-specific template-catalogue context: tenth-consecutive Phase Po skip is documentation-only; first-README convention is one-instance pattern.

**Review-fix prompt**: adapted `templates/review/review-fix.md`. Light-touch adaptation — the template is generic and applies. The semantic-drift note (template assumes it handles scoping; pipeline has separate human-decision step) is named explicitly per `create-next-task` SKILL.md Step 3r guidance.

**Documentation prompt**: adapted `templates/documentation/review.md`. Standard review-task close-out — write progress session, update task status, advance current_phase from 6 → 999, set next_task to audit-review-full. The Phase 6 → Phase 999 transition is the LAST phase-boundary advance in this spec (Phase 999's audit-review-full and audit-final close out the entire spec).

## Validations Rationale

`validations: []`. Review tasks have empty validations arrays — there is no automated test surface (the review's deliverable is the review report itself; the review-fix step runs lint per `commands.json` § `validation.lint`).

## Prompt Design Choices

**Three dimensions in the appendix (D1, D2, D3)** — smaller than audit-5-review's seven dimensions because Phase 6 has one implementation task and no reality-test:

- **D1: audit-6-1 Procedure Correctness** — the four deliverables landed correctly. Sub-checks: routes.md verification outcome substantive vs boilerplate; composition-diagram audit pass substantive vs boilerplate; spec.md A4 row Edit carries both required elements; README.md structure appropriate. Single dimension because all four deliverables belong to the one task and share the audit-6-1 design considerations.

- **D2: Cross-Source-Schema-Parity Verification** — the prescribed lesson (weight 5) creates a structural verification surface. Three parity surfaces walked: three-source trigger-phrase parity (SKILL.md ↔ routes.md ↔ README.md), composition-diagram audit-surface cardinality (6 generator + 1 handoff + 2 review subsections), Phase 5 review-fix amendments anchor-phrase parity (4 anchor phrases).

- **D3: Assumption-Validation Feedback Loop** — audit-5-review M2 DEFERRAL closure (A4 row Edit carries both load-bearing elements: multi-run-validation acknowledgement + § Review Triggers pointer) + audit-5-review L1 ACCEPTANCE disposition (README lifecycle note present or omitted with rationale) + no unintended A-row changes (Step 3a Assumption Validation Log audit caught no drift).

**Three-section spine preservation as load-bearing**: per the `create-next-task` SKILL.md Step 3r structural-integrity guidance, the three-section spine is the non-negotiable contract. Phase 6-Specific Analyses appear as appendix AFTER Section 3 and BEFORE the Recommendation. The phase-specific dimensions are NOT flattened into Section 1's severity blocks; they layer on top via the appendix pattern (mirroring audit-4-review's canonical worked example and audit-5-review's seven-dimension extension).

**Human-decision prompt cues phase-specific severity**: the human-decision prompt lists Phase 6-specific severity-guidance per dimension so the human reads the findings with informed context. Calibration aid, not contract enforcement.

**Phase 6-specific lesson context**: Phase 6 is a single-task documentation phase. New lessons unlikely; weight adjustments unlikely (cross-source-schema-parity at weight 5 is already fundamental). The human-decision prompt frames "No new lessons recommended — existing corpus adequately covers Phase 6's discipline shape" as the expected default. The empty Section 2 still keeps its heading per the base template's discipline.

**Phase 6-specific template-catalogue context**: three observations the review may surface at one-instance recurrence — tenth-consecutive Phase Po skip (documentation-only, codification stable), first README under any praxis route (one-instance pattern; codification likely premature), three-source trigger-phrase parity surface (one-instance pattern; codification likely premature). The human-decision prompt lays out the "wait for second instance" reasoning per dimension.

**Review-fix scoping discipline**: the review-fix prompt explicitly names the semantic-drift between the template's "ask the human" framing and the actual pipeline's "human-decision step already scoped" reality. The fix-agent is directed to honour the human-decision handoff as the authoritative scope record. The review-fix step is also explicitly told it does NOT run when Decision 1 = APPROVE AND Decision 2 = "No lesson recommendations" AND Decision 3 = "No template recommendations" — the expected Phase 6 default.

**Documentation prompt advances current_phase from 6 to 999**: this is the Phase 6 → Phase 999 boundary, and the LAST phase boundary in this spec. The documentation step updates `current_phase: 999` and `next_task: audit-review-full` per project-plan.md. The Phase 999 tasks (`audit-review-full` and `audit-final`) close out the entire spec.

## Concerns and Risks

- **One-implementation-task review scope is the smallest in Phase 5/6**: audit-6-review reviews one implementation task (vs audit-5-review's three; audit-4-review's two; audit-3-review's three; audit-2-review's three; audit-1-review's three). The smaller scope means less material to review and fewer cross-task pattern observations possible at the phase level. Mitigation: cross-spec pattern observations (10 data points across audit-2-3 through audit-6-1) provide the cumulative-recurrence signal for template-catalogue recommendations.

- **APPROVE-with-no-review-fix is the expected default**: given Phase 6's conservative scope (verify-not-rewrite for routes.md and composition-diagram.md; one half-sentence Edit for spec.md A4; a new file for README.md), the likely outcome is Decision 1 = APPROVE, Decision 2 = "No lesson recommendations", Decision 3 = "No template recommendations". The review-fix step would not run. Mitigation: the prompts handle this case explicitly — the review-fix prompt names the no-op default; the documentation prompt has a dedicated APPROVE-path commit-message variant.

- **Three-source trigger-phrase parity is the largest schema-parity surface**: the five trigger phrases must match byte-for-byte across SKILL.md, routes.md, and README.md. The audit-6-1 generator and evaluator both walked this surface; D2 of this review independently re-runs the parity grep. A parity violation is High severity because readers cannot locate the route via natural-language invocation if a trigger phrase doesn't reach all three files. Mitigation: D2's explicit per-phrase enumeration; the human-decision prompt's calibration cue surfaces the load-bearing-ness.

- **A4 row Edit completeness check (D3)**: the audit-5-review M2 DEFERRAL prescribes that A4's Outcome column carry BOTH (a) the multi-run-validation acknowledgement AND (b) the § Review Triggers pointer. A partial Edit that lands only one of the two is a Medium-to-High finding. Mitigation: D3 explicitly checks for both elements; the human-decision prompt's calibration cue names the load-bearing-ness.

- **First README under any praxis route — convention quality is the deliverable**: audit-6-1 establishes the README convention with no prior sibling to mirror. The review's D1 sub-check assesses the README's voice (concise, verb-first, no fluff), section structure (6 sections suggested), and length (80–150 lines). Style preferences are NOT findings; concrete structural deviations without rationale ARE. Mitigation: the review prompt explicitly distinguishes style nits (Low) from structural deviations (Medium).

- **BLOCK path needs careful documentation**: if the human chooses BLOCK at Decision 1 (e.g., A4 Edit didn't land — audit-5-review M2 unclosed; trigger-phrase parity violation across all three files; composition-diagram cardinality mismatch indicating a missing template), the documentation step marks audit-6-1 as `status: failed` AND audit-6-review as `status: failed`, and `current_phase` stays at 6 (no advance to 999). The prompts name this path explicitly.

- **Re-review on REQUEST_CHANGES**: if the human chooses REQUEST_CHANGES at Decision 1 and review-fix runs, the documentation step's output recommends a re-review. The orchestrator would dispatch a re-review pass (output to `phase-6-re-review.md`). Mitigation: standard pattern from prior phase reviews; no special handling needed.

## Template Catalogue Recommendations Surfaced

This task's own design choices are themselves expressions of patterns that may warrant catalogue codification — observations for the review's Section 3, not action items for audit-6-review's task-creation:

- **Three-dimension appendix pattern** for single-task phase reviews — vs six-dimension (audit-4-review's two-task pattern), vs seven-dimension (audit-5-review's three-task-plus-reality-test pattern). The single-task pattern is one-instance after this task (audit-6-review is the first single-task phase review in this spec). If a future spec has another single-task phase, this becomes a two-instance pattern worth codifying.

- **APPROVE-with-no-review-fix-as-routine-default for documentation phases** — Phase 6's conservative scope is by-design from project-plan.md. If this pattern recurs (future specs' documentation/integration phases are similarly scoped), it may warrant codification as a "lean documentation phase" review-pipeline variant where the review-fix step's optional flag is treated as expected-skip.

- **D3 assumption-validation feedback-loop dimension at upstream-deferral-closure scale** — D3 specifically checks that the audit-5-review M2 DEFERRAL closure landed. This is a different shape from D7 in audit-5-review (which audited the spec's own A-rows being marked Confirmed/Refined/Invalidated by Phase 5 reality-tests). The "upstream-review-deferral closure" dimension is one-instance after this task; if upstream deferrals recur across specs, this becomes a recurring pattern worth tracking.

These are observations to track during the review, not action items for audit-6-review's task-creation.
