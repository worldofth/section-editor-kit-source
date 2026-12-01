# Task Creation Result: audit-5-review

## Task Overview

- **ID**: audit-5-review
- **Title**: Phase 5 review (synthesis layers + overview)
- **Phase**: 5
- **What it accomplishes**: Holistic review of Phase 5's three implementation tasks (audit-5-1, audit-5-2, audit-5-3) against praxis conventions, the three-section spine contract, cross-source-schema-parity discipline, handoff-runtime-read application, the full-codebase reality-test outcome (including five-assumption verdict grounding), and the assumption-validation feedback loop. Routes the spec from Phase 5 → Phase 6 (documentation + composition-diagram integration) via the standard review pipeline.

## Template Catalogue Patterns Referenced

**Review pipeline**: `templates/base/review-pipeline.yaml` — fifth consecutive use (audit-1-review through audit-5-review). Four-step pipeline: review → human-decision → review-fix (conditional) → documentation.

**Review prompt**: adapted `templates/review/phase-review.md`. Phase 5-specific seven-dimension appendix (D1–D7) mirrors audit-4-review's six-dimension structure expanded for the broader Phase 5 surface (three implementation tasks vs Phase 4's two). The three-section spine is preserved verbatim per the base template's discipline. Phase 5-specific dimensions added as appendix between Section 3 and Recommendation (per the canonical worked-example pattern from `create-next-task` SKILL.md Step 3r guidance).

**Human-decision prompt**: adapted `templates/review/human-decision.md`. Three-decision-gate structure preserved (code findings / lessons / template catalogue). Phase 5-specific severity-guidance layered into the prompt's findings-presentation paragraph (D1/D2 typically Medium; D3 typically High; D4 Medium-High; D5 typically observation; D6 contradicted-leaks/spine-violations High; D7 typically Low-Medium).

**Review-fix prompt**: adapted `templates/review/review-fix.md`. Light-touch adaptation (the template is generic and applies). The semantic-drift note (template assumes it handles scoping; pipeline has separate human-decision step) is named explicitly per the `create-next-task` SKILL.md guidance.

**Documentation prompt**: adapted `templates/documentation/review.md`. Standard review-task close-out — write progress session, update task status, advance current_phase from 5 → 6, set next_task to audit-6-1.

## Validations Rationale

`validations: []`. Review tasks have empty validations arrays — there is no automated test surface (the review's deliverable is the review report itself; the review-fix step runs lint per `commands.json`).

## Prompt Design Choices

**Seven dimensions in the appendix** (D1–D7) — extension from audit-4-review's six dimensions because Phase 5 has three implementation tasks (vs Phase 4's two) AND the full-codebase reality-test is qualitatively different from Phase 4's single-area test:

- D1, D2: per-phase procedure correctness for audit-5-1's two phases (5, 6)
- D3: Phase 7+8 procedure correctness (audit-5-2's two phases — combined into one dimension because both belong to one task and share the audit-5-2 design considerations)
- D4: cross-source-schema-parity at combined ~30-identifier surface across three tasks
- D5: handoff-runtime-read application audit (two-, single-, and three-predecessor cases across the three tasks)
- D6: reality-test outcome assessment at full-pipeline scale (six sub-checks D6a–D6e covering audit-folder compliance, five-row spec.md chain, A-verdict grounding, in-scope fix targeting, overview structural compliance + prose quality)
- D7: assumption-validation feedback loop at five-assumption scale + optional A1/A2 refinement carry-forward + emerging-assumption surfacing

**Three-section spine preservation as load-bearing**: per the `create-next-task` SKILL.md Step 3r structural-integrity guidance, the three-section spine is the non-negotiable contract. Phase 5-Specific Analyses appear as appendix AFTER Section 3 and BEFORE Recommendation. The phase-specific dimensions are NOT flattened into Section 1's severity blocks; they layer on top via the appendix pattern (mirroring audit-4-review's canonical worked example). The Output Format section explicitly names the "equally prominent" constraint and the flat-numbered-list anti-pattern — addresses the Phase 5 task-prompt review's Medium finding on explicit-confirmation-of-spine-discipline.

**Human-decision prompt cues phase-specific severity**: the human-decision prompt lists Phase 5-specific severity-guidance per dimension so the human reads the findings with informed context. This is not a contract enforcement (severity is the reviewer's call); it's calibration aid.

**Review-fix prompt scoping discipline**: the review-fix prompt explicitly names the semantic-drift between the template's "ask the human" framing and the actual pipeline's "human-decision step already scoped it" reality. The fix-agent is directed to honour the human-decision handoff as the authoritative scope record.

**Documentation prompt advances current_phase from 5 to 6**: this is the Phase 5 → Phase 6 boundary. The documentation step updates `current_phase: 6` and `next_task: audit-6-1` per project-plan.md. The transition is explicit in the prompt's Step 3.

## Concerns and Risks

- **Three-task review scope is the largest in Phase 5**: audit-5-review reviews three implementation tasks (vs audit-4-review's two; audit-3-review's three; audit-2-review's three; audit-1-review's three). The audit-5-3 reality-test is the qualitatively largest test in the spec, with five A-row updates plus optional A1/A2 refinement plus full-pipeline artefact compliance. The review prompt is correspondingly larger. Mitigation: dimensions D1-D7 partition the surface so the reviewer can attack each independently rather than as one monolithic check.

- **Reality-test outcome qualitative judgement (D6)**: the overview's prose quality (D6e) is qualitative — the reviewer must read the overview content and assess whether Section 1 is substantive vs boilerplate. This is reviewer judgement, not gripable. Mitigation: D6e provides concrete criteria (cite specific finding IDs from synthesis files; not boilerplate; not under-performing). If the reviewer flags the overview as under-performing, the fix routes to audit-overview.md template (Section 3 recommendation) rather than the audit-folder file itself.

- **Five-row spec.md Edit chain verification (D6b)**: the documentation step for audit-5-3 Edited A3/A4/A6/A7/A8 (and optionally A1/A2). The review verifies the Edits landed and the Outcome columns match the generator handoff's verdicts. If the documentation step skipped a row or applied a boilerplate Outcome, the review catches this. Mitigation: D6b explicitly checks each row.

- **A4 verdict at single-audit scale may be biased toward Confirmed**: the spec frames A4 as "After Phase 5 reality-test AND 1-2 real audits" (multi-run validation). A single audit-run cannot conclusively validate the synthesis-review gate's value. If audit-5-3 reported Confirmed and the human-decision step accepts, that's fine — post-v1 review-spec re-validates with accumulated real-world data. Mitigation: D7 explicitly names this as a feedback-loop dimension; refinement to spec text (acknowledging single-audit limitation) is a valid Section 2 / Section 3 outcome.

- **Composition-diagram drift possibly surfaced by audit-route itself**: the full-codebase reality-test (audit-5-3) may surface composition-diagram inconsistencies via the inconsistent-patterns or boundary-contract-drift categories (since composition-diagram.md is markdown infrastructure). If audit-5-3 applied an in-scope fix to composition-diagram.md, audit-5-review verifies the fix targeting; otherwise D7 may surface composition-diagram drift as a Section 3 recommendation to address at audit-6-1.

- **BLOCK path needs careful documentation**: if the human chooses BLOCK at Decision 1 (e.g., overview-agent under-performance is critical, or the synthesis-review gate is empirically Invalidated requiring spec revision), the documentation step marks audit-5-3 as `status: failed` AND audit-5-review as `status: failed`, and `current_phase` stays at 5 (no advance to 6). The prompt names this path explicitly.

## Template Catalogue Recommendations Surfaced

Audit-5-review itself does not propose template catalogue recommendations — those come from the review's Section 3 based on observations of the three implementation tasks. But the review-prompt design choices above are themselves expressions of patterns that may warrant catalogue codification:

- **Seven-dimension appendix pattern** for review prompts when phase has 3+ implementation tasks + a reality-test (vs six-dimension for 2 implementation tasks + reality-test; vs three-dimension for non-reality-test phases). The pattern is now at audit-4-review (six) + audit-5-review (seven); audit-1-review / audit-2-review / audit-3-review are different shapes. Worth tracking as a Section 3 recommendation if the seven-dimension pattern recurs.

- **Full-pipeline reality-test dimension (D6)** at six sub-checks (D6a-D6e) extends audit-4-review's reality-test dimension (single sub-check structure). The audit-5-review pattern may codify as a generator-template variant if subsequent phase reviews of reality-test-bearing tasks need similar coverage.

These are observations to track, not action items for audit-5-review's task-creation.
