# Task Creation Result — bcf-2-review

## Task overview

`bcf-2-review` ("Phase 2 review — Verbal frameworks + corpus") is Phase 2's gate task. It reviews the two implementation tasks (`bcf-2-1` nine Verbal framework definitions; `bcf-2-2` nine Verbal question corpora) and closes Phase 2 with an APPROVE / REQUEST_CHANGES / BLOCK decision. After closure, Phase 3 (Visual frameworks + corpus) becomes the next dispatchable phase, using the same parallel-file authoring pattern Phase 2 established.

The task uses the review-pipeline shape: a four-step pipeline (review → human-decision → review-fix → documentation) rather than the standard three-step (generator → evaluator → documentation). The review step produces a structured report following the canonical three-section spine (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) plus four Phase 2-specific appendices. The human-decision step presents the report at three sequential decision gates. The review-fix step (conditional — only runs on REQUEST_CHANGES) applies approved remediation. The documentation step closes the task and writes the progress session.

The Phase 2-specific appendices layer onto the spine AFTER Section 3, never as competing top-level sections. The four appendices: A — Verbal Framework Definition Structural Conformance (per-framework H1 + five-section spine, voice-system five-lens verbatim, citation specificity, intellectual-lineage spot-check); B — Coverage-Lens Cross-Source Parity (the load-bearing audit — nine paired-grep verifications confirming each corpus's `coverage_lenses[]` mirrors the framework definition's Coverage map byte-for-byte; this is the dedicated lesson-load-bearing audit for `cross-source-schema-parity` weight 5 which bcf-2-2 was prescribed); C — Init-Registry Reverse-Reference Check (each Phase 2 deliverable slug appears in bcf-1-3's already-shipped framework registry with `category: verbal`); D — Acceptance Criteria Closure (AC9 advances from 0/24 → 9/24; AC10 and AC11 status assessment).

## Template catalogue patterns referenced

The review step adapts `templates/review/phase-review.md` — the canonical phase-review template with the three-section spine codification. The Phase 2 adaptation preserves the spine verbatim and adds four phase-specific appendices following the appendix-after-spine extension pattern that bcf-1-review demonstrated.

The TL;DR navigation block names two load-bearing verifications (coverage-lens cross-source parity + init-registry reverse-reference) rather than three, reflecting Phase 2's narrower surface compared to Phase 1's three-deliverable scope. The four-appendix shape mirrors bcf-1-review's worked example.

The human-decision step adapts `templates/review/human-decision.md` — the standard three-decision-gate script. Adaptation is minimal: Phase 2-specific BLOCK trigger conditions are added (cross-source coverage-lens parity fundamentally broken; voice-system five-lens consolidation incomplete; init-registry slug mismatch). The three-gate structure is preserved intact.

The review-fix step adapts `templates/review/review-fix.md` — the standard review-fix template. Adaptation is minimal: Phase 2-specific touchpoints are named (the two deliverable surfaces — framework definitions and corpora; the load-bearing sweep commands for voice-system parity); the cross-task-scope-back-to-Phase-1 routing rule is added (if a finding reveals a Phase 1 issue, flag it but do not edit Phase 1 deliverables in this step).

The documentation step adapts `templates/documentation/review.md` — the review-task variant of the documentation template. It reads the review, human-decision, and (optional) review-fix handoffs, writes the progress session, updates the task index and progress index, and crafts the commit message. The Phase 2 adaptation adds an explicit cross-source parity outcome narrative section (the load-bearing audit's final state) and the AC9 advance from 0/24 → 9/24 in the AVL audit.

## Validations rationale

The `validations` array is `[]`. Review tasks do not run mechanical validation commands themselves — the validation commands relevant to the deliverables under review have already been run at evaluator-step time within each implementation task's pipeline. Phase 2's deliverables are markdown + YAML; `type-check`, `lint`, `test`, and `build` do not apply, and the review report records this as "N/A — markdown-only deliverables" in the Validation Results table.

The review's structural verifications are paired-grep audits at the four appendices, not command runs. The single most load-bearing verification is Appendix B's nine paired-grep `coverage_lenses` parity audits — these are the dedicated check for the `cross-source-schema-parity` lesson at weight 5.

## Prompt design choices

The review prompt is optimised for **the cross-source coverage-lens parity audit (the lesson-load-bearing dimension), the init-registry reverse-reference, and the spine-preserving four-appendix shape**. The reviewer's most important success criteria are:

1. Preserving the three-section spine verbatim (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) — never collapsing them into a flat numbered list or omitting Section 2 or Section 3 because content is empty.
2. Running the nine paired-grep audits in Appendix B with documented per-framework outcomes — this is the lesson's runtime enforcement surface.
3. Running the nine slug-presence greps in Appendix C against bcf-1-3's already-shipped framework registry — this catches Phase 1 ↔ Phase 2 contract drift.
4. Reading the spec's AC9 verbatim and recording the 0/24 → 9/24 advance with explicit "PARTIAL" status (the remaining 15 corpora — 9 Visual + 6 System — are Phases 3 and 4).

The human-decision prompt's three decision gates are tuned to Phase 2's surface:

- Decision 1 (Code Findings): BLOCK triggers name the cross-source coverage-lens parity, voice-system five-lens consolidation, init-registry slug mismatch.
- Decision 2 (Lessons): the explicit guidance is that a sub-discipline addition to `cross-source-schema-parity` requires N≥2 demonstrations; bcf-2-2 alone is one demonstration and may not be sufficient on its own. The human-decision prompt names this discipline explicitly.
- Decision 3 (Template Catalogue): the explicit guidance is that one Phase-2 application is one data point — a `parallel-static-content.md` proposal may be defensibly deferred to Phase 3 confirmation. A two-axis briefing variant of `cross-source-schema-parity-briefing.md` may be approvable with bcf-1-3 + bcf-2-2 as two demonstrations.

The review-fix prompt names the bi-directional parity fix rule (drift is fixed on the corpus side unless the framework definition itself is the source of the drift, in which case the framework definition is fixed and the corpus is re-verified), and explicitly forbids editing the bcf-1-3 init SKILL framework registry (Phase 1 fixes flow back to bcf-1-review).

The documentation prompt adds the cross-source parity outcome narrative as a load-bearing surface in the progress session, and names the AC9 partial-closure advance with explicit Phase 3 / Phase 4 carry-forward.

## Concerns and risks

One risk is **a malformed review report that emits only Section 1 (Code Findings) without Section 2 (Lessons) or Section 3 (Template Catalogue)**. The phase-review template warns explicitly against this pattern; the bcf-2-review prompt re-states the warning under "The Three-Section Spine — Non-Negotiable" and "Sub-Header Enforcement Inside Sections 2 and 3". Mitigation: the human-decision step's three decision gates require all three sections to be populated; if Section 2 or Section 3 is missing, Decision 2 or Decision 3 has nothing to populate, which the human-decision step surfaces as a structural finding — the orchestrator would route back to a re-review rather than proceed.

A second risk is **Appendix B's paired-grep audits running incompletely** (e.g., only checking the voice-system parity, not the other eight). The reviewer prompt names all nine paired-grep verifications explicitly in Appendix B, plus the voice-system worked sweep as the canonical pattern. The mitigation is structural — the prompt requires a per-framework verbatim outcome record, so omission of a framework leaves an audit-trail gap that re-review would catch.

A third risk is **a Phase 2 finding being misclassified as a Phase 1 fix surface** (e.g., a `coverage_lenses[]` drift treated as a registry issue rather than a corpus issue). The review-fix prompt names the cross-task-scope-back-to-Phase-1 routing rule explicitly; the human-decision prompt names the BLOCK trigger conditions that distinguish Phase-2-internal failures from Phase-1-touching failures.

A fourth risk is **the four-appendix shape drifting back to extra top-level sections** (a recurring failure mode the phase-review template's Phase-Specific Adaptation section warns against). The bcf-2-review prompt names the appendix-after-spine extension pattern explicitly and points at bcf-1-review's worked example as the canonical four-appendix shape under a single `## Phase 2-Specific Analyses` header. Mitigation: the prompt re-states the discipline three times (TL;DR, Three-Section Spine section, Phase-Specific Adaptation section); a reviewer who still misses this is exhibiting a structural-prompt-following failure that re-review catches.

A fifth risk is **the cross-source-schema-parity lesson's three-layer defence claimed in the handoff but not visible in the code**. The reviewer's "Lesson Alignment Verification" section names the three layers explicitly (prompt directive in Step 4 of bcf-2-2's generator prompt + static-context briefing in Surface 2 of bcf-2-2's context-references.md + evaluator confirmatory grep in Phase S6 of bcf-2-2's evaluator prompt). The reviewer is instructed to verify each layer is actually present, not just claimed.

A sixth risk is **a single Phase-2 application being treated as sufficient justification for a new template catalogue entry**. The human-decision prompt's Decision 3 names the N=1-is-not-a-pattern discipline explicitly — `parallel-static-content.md` is a candidate but defensibly deferred to Phase 3 confirmation; the two-axis briefing variant of `cross-source-schema-parity-briefing.md` has bcf-1-3 + bcf-2-2 as two demonstrations and may be approvable.

The review pipeline shape is well-codified across the praxis framework; the Phase 2 adaptation is conservative (one TL;DR + four appendices + minimal human-decision and review-fix prompt adjustments) and the load-bearing surfaces (cross-source parity + init-registry reverse-reference) are explicitly named in the review prompt at multiple positions.
