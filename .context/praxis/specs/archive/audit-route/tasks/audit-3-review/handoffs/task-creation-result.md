# Task Creation Result — audit-3-review

## Task Overview

- **Task ID**: audit-3-review
- **Title**: Phase 3 review (route skeleton + recon + baseline)
- **Phase**: 3 (Route Skeleton + Recon + Baseline)
- **What it accomplishes in context**: Phase 3 boundary review. Reads the three Phase 3 implementation tasks' deliverables (SKILL.md created and twice edited; routes.md edited; reality-test artefacts under `.context/praxis/audit/{YYYY-MM-DD}-1/`) and produces a three-section review report with seven phase-specific analysis dimensions. The human-decision step gates the outcome (APPROVE / REQUEST_CHANGES / BLOCK); review-fix applies remediation if requested. On passed, the documentation step advances `current_phase` from 3 to 4 and sets `next_task` to `audit-4-1`.

## Template Catalogue Patterns Referenced

- **Base template**: `.context/praxis/templates/base/review-pipeline.yaml` — four-step review pipeline (review → human-decision → review-fix conditional → documentation)
- **Review prompt source**: `.context/praxis/templates/review/phase-review.md` — adapted with a Phase 3-Specific Analyses appendix following the audit-1-review and audit-2-review precedent (three-section spine preserved verbatim; appendix layers seven phase-specific dimensions between Section 3 and the Recommendation)
- **Human-decision prompt source**: `.context/praxis/templates/review/human-decision.md` — three sequential decision gates preserved verbatim; phase-specific framing in introductory prose only
- **Review-fix prompt source**: `.context/praxis/templates/review/review-fix.md` — near-verbatim adoption with Phase 3-specific likely-fix-shape catalogue (SKILL.md frontmatter; trigger phrase parity; pin sentence; baseline command drift; exclusion paths; manifest field names; audit-recon/audit-step2-decision path drift; step ID drift; handoff path drift; type-marker drift; three-decision-name enumeration; cancellation path; routes.md description wording; A5 row in spec.md; in-scope-fix justification)
- **Documentation prompt source**: `.context/praxis/templates/documentation/review.md` (review-pipeline variant) — adapted with phase-boundary advancement (current_phase 3 → 4, next_task → audit-4-1 on passed)

## Adaptations and Rationale

- **Three-section spine preserved verbatim** in the review prompt. The Phase 3-Specific Analyses appendix layers seven named dimensions after Section 3 and before the Recommendation — the canonical pattern from audit-1-review (nine dimensions) and audit-2-review (eight dimensions). Phase 3 has seven dimensions because Phase 3's surface is narrower than Phase 2's: 3 SKILL.md sessions + 1 routes.md edit + 1 reality-test = 5 deliverables, vs Phase 2's 11. The seven dimensions: Route shell completeness; routes.md insertion correctness; Phase 0 procedure correctness; Phase 1 + Phase 2 procedure correctness; Cross-source-schema-parity across the combined ~69 identifier surface; handoff-runtime-read application audit; Reality-test outcome assessment.
- **Reality-test outcome assessment as a dedicated dimension** (Dimension 7) because Phase 3 is the FIRST reality-test moment in the spec. The dimension's checks confirm: A5 verdict named explicitly; verdict grounded in observations; reality-test artefacts on disk; manifest reflects Phase 0 + Phase 1 status: complete (NOT Phase 2 — dry run stopped); in-scope fixes targeted and justified.
- **handoff-runtime-read application audit as a dedicated dimension** (Dimension 6) because Phase 3's three implementation tasks are the first sustained sequence of single-file Edit-in-place tasks in the spec. audit-3-2 reads one predecessor's handoff; audit-3-3 reads two. The dimension confirms the process-reflections document the runtime-read application.
- **Decision gates preserved verbatim** from human-decision.md. Phase-specific framing only in introductory prose naming likely candidates: Decision 1 (cross-source-schema-parity drift; baseline command drift; pin sentence missing; trigger phrase parity); Decision 2 (no new promotions expected; possible new lesson candidates `reality-test-as-acceptance-criterion` and `four-static-context-file-pattern` deferred for recurrence confirmation); Decision 3 (praxis-route-update.md promotion to first-class new-route template; prompt-markdown-only-with-reality-test.md variant; four-static-context-file pattern codification; `## Reality-Test Execution Notes` handoff section codification).
- **Documentation prompt advances the phase boundary** (current_phase 3 → 4) per review-pipeline convention. Sets next_task to audit-4-1. Step 3a is load-bearing only as a A5-row confirmation check (the row update happens at audit-3-3's documentation step; audit-3-review confirms the row is up-to-date).

## Validations Rationale

- `validations: []` — review tasks don't carry validations directly. The review step's qualitative judgement is the gate; the implementation tasks' evaluators ran per-task lint and structural checks.

## Prompt Design Choices

- **Seven phase-specific dimensions** vs Phase 2's eight and Phase 1's nine. Phase 3's surface is narrower because three tasks each touch the same SKILL.md (with one routes.md edit and one reality-test); dimensions can be coarser-grained per task and finer-grained per cross-cutting concern (cross-source-schema-parity, handoff-runtime-read, reality-test outcome).
- **Likely-fix-shape catalogue in review-fix.md** pre-enumerated 14 likely remediation patterns so the review-fix subagent can pattern-match against the review report rather than re-deriving fix recipes. The catalogue covers identifier-parity corrections, prose-wording adjustments, manifest-field-name fixes, and the A5-row-spec.md drift case.
- **Decision 2 introductory prose flags `reality-test-as-acceptance-criterion` and `four-static-context-file-pattern` as deferral candidates** rather than promotion candidates. Three-task lessons earn weight 1 (emerging); Phase 3 alone is one application. Defer to Phases 4 and 5 for confirmation.
- **Decision 3 introductory prose flags `praxis-route-update.md` as a promotion candidate** since audit-3-1 used it in combination with skill-implementation.md cleanly. The combination pattern is the evidence that praxis-route-update.md is a viable first-class new-route template.

## Concerns and Risks

- **A5 verdict subjectivity**: if audit-3-3's A5 verdict is "Refined" (the partial-validation case), the review must independently inspect the recon-plan and weigh whether the verdict is right-sized. Disagreement between audit-3-3's verdict and the review's independent assessment could surface as a Section 1 finding (factual disagreement) or a Section 2 lesson candidate (the A5 evaluation rubric needs refinement).
- **In-scope fix scope creep**: if audit-3-3 fixed audit-recon.md (audit-2-2's task territory) during the reality-test per `test-failures-never-out-of-scope`, the review's Dimension 7 § "in-scope fixes targeted and justified" weighs whether the fix was right-sized. A fix that drifts into refactoring is a finding.
- **Phase 4 dependency**: the audit-3-review pass advances to Phase 4 (audit-4-1). Phase 4 will Edit-in-place the Phase 3 / Phase 4 / Phase 5+ sections audit-3-1 stubbed; review-fix corrections to SKILL.md Phase 0/1/2 sections must hold or Phase 4 inherits drift.
- **Combined ~69 identifier parity surface**: the review's Dimension 5 sample-checks parity across the three implementation tasks' combined surface. Exhaustive re-grep is the per-task evaluator's job; the review confirms the discipline held at phase scale.
- **Process-reflection silence vs runtime-read application**: a silent reflection is not by itself a finding (the discipline may have been applied effectively even if the reflection is uninformative). The dimension distinguishes "silent + Edit clean" (process observation) from "silent + Edit slip" (process finding).

## Predecessor Deviations

None forward-flagged. Phase 3's three implementation tasks' deviation notes will appear in their respective handoffs at runtime; the review reads them as part of context loading and surfaces any unresolved deviation in Section 1.

## Phase 3 Closure

This task is the fourth and final task of Phase 3 (after audit-3-1, audit-3-2, audit-3-3). After audit-3-review lands `passed`:

- `current_phase` advances from 3 to 4
- `next_task` becomes `audit-4-1`
- The audit-route's SKILL.md has fully-procedural Phases 0 through 2, with Phases 3 through 8 still stubbed
- The recon-only reality-test has produced an A5 verdict that future phases can rely on (or revisit if Phase 4's finder dispatch surfaces inconsistencies)
- Phase 4 begins: implement Phase 3 (finder wave dispatch with deterministic-pre-filter execution mechanism) at audit-4-1
