# Task Creation Result — ftc-10-review

## Task Overview

- **Task ID**: ftc-10-review
- **Title**: Phase 10 review
- **Phase**: 10 (the last numbered phase before spec closure)
- **What it accomplishes**: Reviews the audit-closure work landed by ftc-10-1 against the spec's Acceptance Criterion #1 ("no unexplained ❌"), runs an independent re-walk of 5–8 random cells against source-of-truth files (Appendix A), and verifies the two-pass discipline was applied substantively. Produces a phase-review report at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-10-review.md`, runs the human-decision gate across three sequential decisions (Code Findings / Lessons / Template Catalogue), optionally runs review-fix if REQUEST_CHANGES, and closes out the phase via the documentation step.

## Template Catalogue Patterns Referenced

- **Base pipeline**: `templates/base/review-pipeline.yaml` — the four-step review/human-decision/review-fix/documentation flow.
- **Review prompt**: `templates/review/phase-review.md` — single-phase review with the three-section spine + optional phase-specific appendices.
- **Human-decision**: `templates/review/human-decision.md` — three-gate decision flow.
- **Review-fix**: `templates/review/review-fix.md` — generic remediation flow with inline-fix / task-creation paths.
- **Documentation**: `templates/documentation/review.md` — adapts standard documentation flow to the review pipeline's different inputs.

## How They Were Adapted

**Adapted (review prompt)**: phase-review.md's three-section spine is preserved verbatim. Phase 10-specific focus areas (F1–F6) are added as inputs to Section 1, not as parallel top-level sections. One phase-specific appendix (Appendix A: Coverage Table Independent Re-Walk) follows Section 3 and precedes the Recommendation, per the canonical extension shape documented in phase-review.md's "Phase-Specific Adaptation" section. Section 3 is given a task-specific prompt to assess whether `audit-closure` is a catalogue-worthy generator template variant.

**Adapted (human-decision)**: standard three-gate flow verbatim. The Closure-Phase Sidebar (live-regression closure verification) is explicitly noted as NOT applicable to Phase 10 — that sidebar applies at the full-spec review (ftc-review-full), not at the phase review.

**Adapted (review-fix)**: largely the standard template. Task-specific overrides codify:
- the human-decision handoff is the canonical scope (no re-asking the human)
- inline-fix is the expected complexity bucket for most findings (1–2 files, markdown only)
- task-creation is reserved for Pass-2-surfaced source-code gaps requiring back-to-Phase-N retry
- targeted patches only (do not rewrite the coverage table or addition-surface diagram)

**Adapted (documentation)**: largely the standard review documentation template. Task-specific overrides:
- `current_phase` advances to `999` on APPROVE (no further numbered phases)
- `next_task` resolves to `ftc-review-full` on APPROVE; to a retry task ID on BLOCK
- diagram evaluation is light because the review-fix patches are bounded
- commit message templates for three outcomes (APPROVE clean, REQUEST_CHANGES with review-fix, BLOCK)

## Validations Rationale

The task's `validations` array is `[]`. The review task does not run mechanical checks; its deliverable is a markdown review report. The Phase A acceptance audit pattern is not applicable to review tasks (it is a generator/evaluator construct, not a review construct).

## Prompt Design Choices

### Why one appendix instead of four?

The canonical four-appendix pattern (Memory-Tree Cleanup Verdict / Detail-File Classification Audit / Spec-Level Acceptance Closure / Not-Git-Tracked Audit Trail Verification) applies to not-git-tracked deliverables. Phase 10's deliverable is git-tracked (`.context/praxis/diagrams/architecture/field-type-coverage.md`), so the four-appendix pattern's full shape does not apply. Phase 10 has a single load-bearing concern (the table's cell-by-cell accuracy), which maps cleanly to a single appendix (Coverage Table Independent Re-Walk).

### Why Section 3 explicitly assesses `audit-closure`?

Phase 10's markdown-only-audit-closure shape is the first occurrence in praxis history. The task-creation-result for ftc-10-1 notes the shape may be catalogue-worthy if it recurs. Section 3 asks the reviewer to make the call at the review level — recommend now (if the shape is clearly recurrence-worthy) or defer to a second occurrence (if the shape is novel enough that a single instance is insufficient signal).

### Why the Closure-Phase Sidebar exemption?

Phase 10 is the audit-closure phase, not the spec-closure phase. The sidebar's framing ("review being decided is a closure-phase / full-spec review for a spec that contains live-site reproduction work") applies to ftc-review-full, not ftc-10-review. Naming the exemption explicitly prevents the sidebar from inflating into Phase 10's decision.

## Concerns and Risks

- **Risk 1 — Appendix A's spot-check coverage**: 5–8 cells is a sample, not exhaustive. A wrong cell that the spot-check happens to miss would land as an unexplored gap. Mitigation: the spot-check is randomised (the reviewer is instructed to pick "5–8 random rows"), and the Section 1 focus area F2 also samples cells. Two sampling passes cover the same population from independent samples, reducing the miss-rate.

- **Risk 2 — Section 2 / Section 3 emptiness**: Phase 10 has a small surface (one task, markdown-only deliverable). The lesson recommendations and template catalogue recommendations sections may legitimately be empty. The base template's "Empty subsections still keep their headings" rule applies — Section 2 and Section 3 must still appear in the report even if their content is "No new lessons recommended" / "No template recommendations".

- **Risk 3 — Pass-2 disagreement complexity**: if Appendix A surfaces a real gap, the remediation path is task creation (back-to-Phase-N retry), not inline fix. The review-fix prompt explicitly names this branch. The risk is a reviewer who mis-classifies a real gap as a transcription error (inline fix) and silently flips the cell to ❌ without surfacing the source-code retry need. Mitigation: the review prompt's F2 explicitly says "Any mismatch (table shows ✅ but recipe shows the file is still missing / wrong location) is a Critical finding".

- **Risk 4 — Three-section spine drift**: the phase-review template's pre-spine headers (Summary, Changes Overview, Validation Results, What's Good) are non-negotiable but easy to skip when the task surface is small (one task, markdown-only). The review prompt explicitly includes the spine-drift discipline in its output-format section.

- **Risk 5 — Validation Results table content**: Phase 10 has `validations: []`. The reviewer should record "N/A — markdown-only deliverable" in every row of the Validation Results table, rather than running validation commands that have no contract for this task. The review prompt explicitly says this.

## Catalogue Pattern Observations

This task does NOT propose a new catalogue pattern at task creation time. The review prompt's Section 3 is the place where a catalogue-pattern proposal would emerge from the review itself (the reviewer-assessed call on whether `audit-closure` is catalogue-worthy now or should defer). If Section 3 lands a recommendation, that would be applied by review-fix to `templates/composition-diagram.md` and (if a new template file is needed) to `.context/praxis/templates/generator/`.
