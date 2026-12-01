# Task Creation Result — bcf-6-review

## Task Overview

- **ID**: bcf-6-review
- **Phase**: 6 (Synthesis + ad-hoc routes)
- **Title**: Phase 6 review — synthesis + ad-hoc routes
- **Complexity**: 1hr
- **Default model**: opus
- **Type**: review task (uses the review pipeline shape)

**Position in spec.** Phase 6's review task. After bcf-6-review closes, Phase 6 is complete and Phase 7 (behavioural validation) is the next active phase. Phase 6 closes the brand framework's route surface — all 8 routes shipped — making this the second-to-last review gate before behavioural validation. Closes AC2 / AC3 advances to 8/8 routes and structurally advances AVL rows A6 / A7 / A9.

## Template Catalogue Patterns Referenced

**Pipeline shape — `templates/base/review-pipeline.yaml` (review pipeline).** Four-step pipeline: review (Opus) → human-decision (main thread, no model) → review-fix (Opus, conditional on Decision 1) → documentation (Haiku). This is the standard review-task pipeline established at bcf-1-review and refined through bcf-2/3/4/5-review.

**Review template — `templates/review/phase-review.md` (adapted).** Preserves the non-negotiable three-section spine (Code Findings / Lesson Recommendations / Template Catalogue Recommendations). Phase 6-specific verifications layer as FOUR appendices after Section 3 — one fewer than Phase 5's five-appendix shape because Phase 6 does not need the cornerstone NO-category-conditional-branching appendix (the discipline was runtime-asserted clean in Phase 5; Phase 6 routes do not introduce category-branching surfaces).

The four appendices:
- **Appendix A — Per-SKILL Structural Conformance**: audits each of the three Phase 6 SKILLs (bcf-6-1 Five-Element Contract; bcf-6-2 Three-Element Contract; bcf-6-3 Four-Element Contract). Includes the load-bearing no-phase-gates verbatim grep for bcf-6-2 and bcf-6-3 (zero hits expected) and the gate-sentence count for bcf-6-1 (≥ 3 hits expected — the phase-gated synthesis route).
- **Appendix B — Cross-Source Schema Parity**: TWO parity surfaces. B1: bcf-6-1 Bundle Schema ↔ spec.md Data Models / Bundle outputs (voice.yaml six fields + rules.json shape + tokens.json DTCG v1 + Zeroheight pattern); seventh brand-spec application of cross-source-schema-parity. B2: bcf-6-3 Element 1 ↔ bcf-5-2 runner Element 3 (producer-consumer contract — `provenance-citations` + `foundation-section` field-name agreement byte-for-byte; underscored variants check); eighth brand-spec application.
- **Appendix C — User-Initiated-Only Discipline Verification**: bcf-6-2 + bcf-6-3 mirror the orchestrator's Element 1 anti-clause (user-initiated only; not in lazy-walk priority); both routes' Pre-init Refusal mirror the two-branch shape from bcf-5-1.
- **Appendix D — Acceptance Criteria Closure + AVL Advance Candidates**: AC2 / AC3 advance to 8/8 routes (route surface closed); AC6 / AC7 / AC8 MET via Phase 6 deliverables. AVL A6 / A7 / A9 advance candidates (Pending → Pending structurally realised; Confirmed verdicts deferred to Phase 7).

**Human-decision template — `templates/review/human-decision.md` (adapted).** Standard three-decision-gate script. Phase 6-specific BLOCK trigger conditions enumerated (seven triggers spanning the three Phase 6 deliverables). Decision 2 guidance reflects the cross-source-schema-parity lesson's eighth brand-spec application + the producer-consumer pattern annotation. Decision 3 guidance reflects the four-instance precedent for `skill-implementation.md` over `session-skill.md` for non-phase-gated routes — a precedent worth codifying in composition-diagram.md's session-skill section.

**Review-fix template — `templates/review/review-fix.md` (adapted).** Phase 6-specific touchpoints: the three SKILL deliverables; the load-bearing sweep commands for the two cross-source parity surfaces + the no-phase-gates discipline for ad-hoc routes; the cross-task-scope-back-to-Phase-5 routing rule (Phase 5 fixes flow back to bcf-5-review; Phase 6 review-fix only edits the three Phase 6 SKILL deliverables).

**Documentation template — `templates/documentation/review.md` (adapted — the review-task variant).** Phase 6 adaptation adds explicit narrative sections: route-surface-closure (8 of 8 brand routes shipped — the major spec milestone); cross-source parity outcome across two surfaces; user-initiated-only discipline outcome; the AC2 / AC3 / AC6 / AC7 / AC8 advances; the AVL A6 / A7 / A9 structural-realisation candidates flagged.

## Validations Rationale

`validations: []`. The review task itself does not produce code deliverables; it produces a review report. Validation runs within the review pipeline (the review step audits the Phase 6 implementation deliverables via structural sweeps; no automated runtime validation applies to markdown-only review outputs).

## Prompt Design Choices

**Review prompt is optimised for**: (a) the non-negotiable three-section spine preservation (the review-prompt template's Output Format section is the structural contract; the four Phase 6-specific appendices layer as `## Phase 6-Specific Analyses` after Section 3); (b) the two cross-source schema parity surfaces (Bundle Schema ↔ spec.md; provenance-citations producer-consumer contract); (c) the user-initiated-only discipline verification for ad-hoc routes; (d) AC closure documentation across the eight-route surface.

**Human-decision prompt is optimised for**: clear scoping decisions across the three gates (Code Findings / Lessons / Template Catalogue), with concrete BLOCK trigger conditions for the seven failure modes Phase 6 could produce.

**Review-fix prompt is optimised for**: targeted remediation of approved findings without re-asking scope (the human-decision handoff is authoritative); load-bearing self-checks for each fix category (Bundle Schema parity, producer-consumer contract parity, no-phase-gates discipline, Element 5 restoration); cross-task-scope-back-to-Phase-5 routing rule.

**Documentation prompt is optimised for**: capturing the route-surface-closure narrative (the headline milestone); AVL audit for A6 / A7 / A9 advance candidates; commit message that pins the eight-route surface completion.

## Predecessor Deviations Reflected

- bcf-5-review (the Phase 5 review precedent): five-appendix shape (Per-SKILL Structural Conformance / Cross-Source Schema Parity across three surfaces / NO-Category-Conditional-Branching / Brand-Extension Discipline / AC Closure + AVL). Phase 6 drops the NO-Category-Conditional-Branching appendix (not applicable) and reduces the cross-source schema parity surfaces from three to two — a four-appendix shape.

- bcf-6-1, bcf-6-2, bcf-6-3: each produces one SKILL deliverable. The cross-source schema parity discipline applies to bcf-6-1 (Bundle Schema ↔ spec.md) and bcf-6-3 (producer-consumer contract with bcf-5-2). bcf-6-2 has no canonical schema source — its cross-source discipline is at the anchor-fact level (orchestrator anti-clause; runner argument signature; registry framework ids), audited in Appendix C and Phase P3-P5 of bcf-6-2's evaluator.

## Lessons Applied

The review task itself does not have prescribed lessons in `tasks/index.yaml` (review tasks typically don't carry lesson prescriptions; the lessons apply to the implementation tasks they review). However, the review prompt operationalises:

- **`cross-source-schema-parity`** (weight 5) — Appendix B's two parity surfaces represent the seventh-and-eighth brand-spec applications of the lesson. The review verifies the lesson's three-layer defence operated (prompt directive + canonical-sources.md briefing + evaluator confirmatory grep) for both bcf-6-1 and bcf-6-3.
- The lesson now spans (at minimum) FIVE distinct shape axes: init-template parity (bcf-1-3) + question-corpus parity (bcf-2-2/3-2/4-2) + runner session-artefact schema (bcf-5-2) + retrospective bi-directional pinning (bcf-5-3) + bundle schema parity (bcf-6-1) + producer-consumer contract (bcf-6-3). The Validation paragraph update potentially landing via Decision 2 captures this scale.

- **`conversational-skill-validation-discipline`** (weight 3) — bcf-6-1's second brand-spec application (after bcf-5-2's first). Phase 7 will be the load-bearing behavioural test for both applications. The review notes the structural-realisation status without codifying weight changes (one-instance precedents are insufficient; two-instance with Phase 7's third-instance behavioural confirmation pending is the right framing).

- **`conversational-vs-autonomous`** (weight 4) — bcf-6-2's application; reinforced from prior brand-spec applications.

## Concerns and Risks

**Re-review risk**: if Phase 6 produces any of the seven BLOCK trigger conditions, the human-decision step BLOCKs the most-affected implementation task and the pipeline halts. The blocked task is re-routed for re-authoring via work-next. The review-task's prompt explicitly does not re-author — it only audits and remediates approved findings.

**Cross-source parity at producer-consumer scale**: bcf-6-3 is the first brand-spec route whose correctness depends on byte-for-byte agreement with a previously-shipped sibling (bcf-5-2). If the lesson's three-layer defence fails (the prompt directive doesn't catch drift; canonical-sources.md briefing has drifted from the live bcf-5-2 runner; the evaluator's confirmatory grep misses an underscored variant), the consumer's parsing fails silently at runtime. The review's Appendix B B2 is the structural safety net catching such drift at authoring time before it lands as a Phase 7 behavioural validation failure.

**Documentation route-surface-closure narrative**: the documentation step's commit message and progress session prose name "8 of 8 brand routes shipped" as the headline. If any implementation task is BLOCKed (the spec ships fewer than 8 routes at Phase 6 close), the headline must be revised — the documentation prompt's structure assumes the happy path. Reviewers should note: if the review-fix step ends in a BLOCK, the documentation step's commit-message template needs sharpening to reflect the actual state.

**Phase 7 readiness**: Phase 7 (behavioural validation) depends on all eight brand routes being structurally complete. If bcf-6-review approves with structural drift in any of the three Phase 6 routes (e.g., a `light-edit` verdict in Element 2 that the human chose to defer rather than fix), Phase 7 may surface the drift as a behavioural-validation failure. The review-prompt's Q1-Q8 sub-checks (per-deliverable evaluator prompts) are the structural safety net.

## Files Produced

- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-review/index.yaml`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-review/manifest.yaml`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-review/handoffs/index.yaml` (empty entries)
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-review/review/prompt.md`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-review/review/human-decision.md`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-review/review/review-fix.md`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-review/documentation/prompt.md`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-review/handoffs/task-creation-result.md` (this file)

The review-task's deliverable, when bcf-6-review runs through work-next, is:

- `.context/praxis/specs/brand-creation-framework/reviews/phase-6-review.md` (the review report)
- Plus updates to: `tasks/index.yaml` (bcf-6-review status), `progress/index.yaml` (session entry), `spec.md` (AVL advances for A6 / A7 / A9), and conditionally `lessons/cross-source-schema-parity.md` (Validation paragraph update if Decision 2 approved) and `templates/composition-diagram.md` (selection guidance update if Decision 3 approved).
