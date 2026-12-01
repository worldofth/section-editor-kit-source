# Task Creation Result — bcf-7-review

## Task Overview

- **ID**: bcf-7-review
- **Title**: Phase 7 review — behavioural validation outcomes
- **Phase**: 7
- **Phase Title**: Behavioural validation
- **What it accomplishes**: The Phase 7 review verifies that bcf-7-1's recorded behavioural-validation outcomes are grounded, the Assumption Validation Log transitions are substantive, the eight Acceptance Criteria Phase 7 was scoped to close are met, and the spec is ready for closure (Phase 999 — full-spec review). On APPROVE the spec advances `current_phase` from 7 to 999 and `next_task` to `bcf-review-full`.

## Template Catalogue Patterns Referenced

### Review: `templates/review/phase-review.md` — ADAPTED (four-appendix pattern)

Single-phase review template. **Adapted with the canonical four-appendix pattern for behavioural-validation phases** named verbatim in phase-review.md's "Worked Example: Four-Appendix Pattern for Behavioural-Validation Phases" section (codified after df2-6-review). The pattern is reusable for any phase whose verification surface is recording-vs-source cross-checking against a conversational SKILL family.

The four appendices (after Section 3, before Recommendation):

- **Appendix A — Behavioural-Evidence Reconciliation**: five sub-audits (A.1 quote-source verbatim, A.2 content-surface source-artefact verbatim, A.3 orchestrator suggestion-sort verification, A.4 recording-vs-execution drift spot-check, A.5 cross-layer count parity). Layer-3 backstop after generator recording and evaluator Phase Behavioural-S.
- **Appendix B — Assumption Validation Log Closure Audit**: per-row audit verdict table for all 10 AVL rows. Each row's Validation Method and Outcome columns are independently audited; non-advanced rows are verified to carry explicit deferral rationale.
- **Appendix C — SKILL-Fix Disposition**: conditional. Vacuous when no SKILL fixes were applied (preventive mode); three sub-audits when fixes were applied.
- **Appendix D — Spec-Level Acceptance Closure**: walks AC1–AC13 explicitly. Phase 7 was scoped to close AC1, AC4, AC5, AC6, AC7, AC8, AC10, AC12 (behavioural-load-bearing criteria). Includes cross-spec residue check.

The three-section spine (Section 1 / Section 2 / Section 3) is **non-negotiable** per the template's repeated emphasis. The pre-spine headers (Summary, Changes Overview, Validation Results, What's Good) are also non-negotiable. The appendices come AFTER Section 3 under a single `## Phase 7-Specific Analyses` header — they layer on top of the spine, do not compete with it.

This adaptation mirrors df2-6-review's manifest verbatim — df2-6-review is the canonical worked example named in phase-review.md.

### Human-Decision: `templates/review/human-decision.md` — ADAPTED (Phase 7-specific BLOCK/REQUEST_CHANGES criteria)

The three-gate structure (Decision 1 code findings, Decision 2 lesson recommendations, Decision 3 template catalogue) is preserved verbatim. Phase 7-specific tuning:

**Decision 1 BLOCK criteria** named explicitly: AVL row Confirmed without grounded rationale (spec contract polluted); SKILL fix without recorded failure observation (audit trail broken); test-brand-fresh subject not cleaned up (subjects/ tree polluted); validation-evidence.md fabricates a quote (validation chain undermined).

**Decision 1 REQUEST_CHANGES criteria** named explicitly: boilerplate AVL Validation Method, Refined/Invalidated without counterexample, observation checklist gestures rather than quotes, non-advanced AVL row missing deferral rationale, missing scenarios in validation-evidence.md, recording-vs-execution drift, schema-parity drift.

**Decision 2 default expectation**: The conversational-skill-validation-discipline weight 3 → 4 promotion is the most likely recommendation. The lesson body explicitly names this trigger after Phase 7 close with three application instances (df2-6-1, bcf-5-2+bcf-6-1 structural, bcf-7-1).

**Decision 3 default expectation**: No new template patterns are likely — the four-appendix pattern, the Phase Behavioural-S extension, the two-static-context-file scaffolding, and the Conversational-vs-Autonomous departure are all already captured in their respective templates. A refinement (adding bcf-7-review as a second worked example at 10-AVL-row scale) may surface.

**Closure-Phase Sidebar explicitly does NOT apply**: bcf-7-1 is main-thread conversational SKILL validation, not a live-site post reproduction. The `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson does NOT invert here.

### Review-Fix: `templates/review/review-fix.md` — ADAPTED (three non-negotiable Phase 7 boundaries)

The base template's two-path structure (inline-execution path + task-creation path) is preserved. Phase 7-specific addition:

**Boundary 1 — validation-evidence.md is the evidence.** Review-fix MUST NOT modify validation-evidence.md unless a quote is provably wrong against the source file; even then the fix is "re-record the correct excerpt" not "delete the offending observation." The behavioural-validation outcomes ARE the audit trail.

**Boundary 2 — wp-component-editor brand subject artefacts are deliverables.** Existing artefacts under `.context/brand/subjects/wp-component-editor/` are real brand work; review-fix MUST NOT edit them except to correct provable factual errors.

**Boundary 3 — architectural concerns escalate, do not execute.** If a finding surfaces an architectural concern (e.g., A2 Invalidated requires category-conditional branching), DO NOT author a v2-scale architectural fix inline. The spec's Review Triggers section names these as v2 concerns; review-fix escalates to the human via a pause.

Likely remediation paths named: AVL Validation Method / Outcome column grounding; validation-evidence.md re-recording (Boundary 1 conditional); SKILL prose disambiguation; lesson index changes (weight promotion); template catalogue refinements; composition-diagram.md sync.

### Documentation: `templates/documentation/review.md` — ADAPTED (Phase 7 closure shape)

Used for review-task documentation (not `standard.md` or `deviation.md` — those are for implementation tasks). Phase 7-specific adaptations:

- Required session sections updated to name the four Phase 7 Appendix outcomes (Behavioural-Evidence Reconciliation, AVL Closure, SKILL-Fix Disposition, Spec-Level Acceptance Closure).
- Top-level index advancement: on APPROVE or successful REQUEST_CHANGES, `current_phase` advances 7 → 999 (spec-closure phase) and `next_task` advances `bcf-7-review` → `bcf-review-full`.
- Three commit-message variants prescribed for the three outcomes (APPROVE-clean, APPROVE after REQUEST_CHANGES, BLOCK).
- Diagram evaluation explicitly skipped per the spec's `## Diagram Impact` section (no diagrams affected).

## Validations Rationale

`validations: []`

Review tasks produce a markdown review report; no automated checks apply during the review step itself. The review-fix step may run validation commands as part of its remediation pass (per the base template's Step 3), but the task-level validations array remains empty because the deliverable is markdown.

## Prompt Design Choices

### Spine Preservation

The most load-bearing prompt-design choice: the three-section spine is preserved VERBATIM in the review prompt's Output Format section. The prompt embeds the canonical `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations` headings with explicit "must not be collapsed / must not be subordinated / must not be omitted" language at the top of the prompt and again in the Output Format scaffolding.

The Phase 7-specific appendices come under a single `## Phase 7-Specific Analyses` header after Section 3 — they layer on top of the spine, do not compete with it.

This guards against the failure mode that `create-next-tasks` Step 3r names explicitly: a review prompt that flattens the spine into a numbered list of "things the report must include" produces a review report missing Section 2 and Section 3 even when the same content is technically requested.

### Phase 7-Specific Boundaries Layered Independently of Template Defaults

The review-fix prompt's three Phase 7-specific boundaries (validation-evidence immutability, brand-subject-artefact deliverable status, architectural-escalation gate) are named explicitly in a "Phase 7-Specific Boundaries" section that supersedes any conflicting template guidance. This is the same pattern df2-6-review's review-fix used (three Phase 6-specific boundaries layered identically) — the precedent is preserved.

### Conditional Appendix C

Appendix C (SKILL-Fix Disposition) is conditional: vacuous when no fixes applied, three sub-audits when fixes applied. The prompt names the vacuous-satisfaction template ("N/A — Preventive mode. ... This appendix is vacuous-satisfied; the audit-trail entry is the explicit N/A here.") so a Phase 7 with all PASS scenarios still carries an appendix entry rather than silently omitting one. This matches df2-6-review's pattern.

### AC Closure Walk in Appendix D

Phase 7 closes 8 of the 13 ACs as load-bearing closures (AC1, AC4, AC5, AC6, AC7, AC8, AC10, AC12). The other 5 are closed structurally by prior phases (AC2 dispatch SKILL, AC3 pre-init refusal, AC9 question corpus, AC11 lazy context loading, AC13 portability). Appendix D's table makes the per-AC closure source explicit so the bcf-review-full reviewer can pick up where bcf-7-review leaves off.

The cross-spec residue check in Appendix D verifies the brand framework's deliverables remain portable (no `wp-component-editor` references in `.frameworks/brand/`; no TODO/FIXME markers in shipped framework prose). This guards AC13 (framework copies cleanly to another project).

### Working-Directory Literal Substitution

The literal absolute path `/data/projects/wp-component-editor/` is substituted throughout the review, human-decision, review-fix, and documentation prompts (no `{working-directory}` placeholders remain).

## Context Files Chosen

`context: []` for all four pipeline steps. The review pipeline's dynamic context (handoffs: all + handoffs: from:review + progress: path) provides everything the review and downstream steps need. The bcf-7-1 generator + evaluator + documentation handoffs flow through automatically; the review prompt names the specific files (validation-evidence.md, spec.md AVL, eight SKILL files) the reviewer reads at runtime.

## Predecessor Deviations

Phase 7's predecessor is the entire Phase 6 (bcf-6-1, bcf-6-2, bcf-6-3, bcf-6-review). The Phase 6 review passed APPROVE with M1/M2/L1/L2 fixes applied at template/project-plan level — none affect bcf-7-review's structure or scope.

bcf-7-1's task-creation-result handoff (the immediate Phase 7 predecessor) names the pre-population deviation for Scenario 2 setup as `pre_approved: true, budget_counted: false`. bcf-7-review's Appendix B (AVL Closure Audit) should verify this deviation is recorded in bcf-7-1's deviations array per the canonical per-task deviation entry shape.

## Concerns and Risks

### Spine Preservation Under Pressure

The most likely failure mode for bcf-7-review is the reviewer (running under the review prompt) collapsing the spine to focus on Appendix A's behavioural-evidence reconciliation. The prompt's explicit "non-negotiable" language at the top and the Output Format scaffolding's verbatim section headings are designed to prevent this, but the reviewer may still inadvertently subordinate Section 2 or Section 3 to Section 1.

The mitigation: the human-decision step presents three sequential gates, one per spine section. If a section is missing in the review report, the corresponding decision gate has nothing to populate, and the human notices.

### Weight Promotion Bar

The conversational-skill-validation-discipline weight 3 → 4 promotion candidate may or may not meet the bar at Phase 7 close. The three application instances are:

1. df2-6-1 (first behavioural validation; discovery-framework-v2 Phase 6)
2. bcf-5-2 + bcf-6-1 (structural-realisation instances at brand framework Phase 5 + Phase 6)
3. bcf-7-1 (second behavioural validation; brand framework Phase 7)

The bar for weight 4 in this lesson family: "core" — repeated successful application across distinct task shapes; the discipline is load-bearing for the deliverable's correctness; violations would be visible in review findings. The reviewer should evaluate against these criteria and either approve the promotion or modify the recommendation (e.g., defer to a fourth application).

### Architectural Escalation Probability

The Boundary 3 architectural-escalation gate may fire if Scenario 2 surfaces a runtime concern with the brand-framework runner's no-category-conditional-branching discipline. The runner is designed for open dialogue; the Visual category's `aaker-visual-bridge` workshop is the first Visual workshop in real use and may surface friction that the runner's facilitator-notes-driven adaptation does not handle cleanly. If so, A2 may be Invalidated; the review-fix would escalate to the human rather than authoring a v2-scale runner rewrite.

The probability of this firing is unknown but non-trivial — it is the precise concern the spec's "What We're Assuming" section A2 row anticipates. The boundary is in place as a precaution.

### Bundle Visual-Embed Carry-Through

Scenario 3's observation #13 (visual artefact embed carry-through to index.html) is the most-likely-to-find-friction observation in Phase 7. The synthesise-system SKILL's Element 1 names index.html as visual-rich, but the bcf-6-1 generator's HTML rendering shape decisions were pre-approved authoring-latitude. If the Visual session's embedded mermaid block does not carry through cleanly, AC10 may be UNMET in Appendix D, and a SKILL fix may be needed per Boundary 1.

## New Template Catalogue Patterns Identified

No new templates proposed. The four-appendix pattern is already canonical in phase-review.md; the Phase Behavioural-S evaluator extension is already canonical in prompt-markdown-only.md; the deviation documentation template and review documentation template handle their respective closure shapes.

A potential refinement (Section 3 recommendation) is to update phase-review.md's worked example to add bcf-7-review as the second instance demonstrating the pattern at 10-AVL-row scale — this would strengthen the worked example's reusability claim for any future spec with a 10+ row AVL.
