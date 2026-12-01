## Session 26 - 2026-03-19T03:00:00Z

### Task: phase-4-review-fix - Phase 4 review remediation
**Status**: passed
**Type**: review-fix

### What was done

Addressed findings from the Phase 4 review report. Of the 6 findings (1 high, 3 medium, 2 low), four were fixed and two were skipped as out-of-scope or redundant.

**H1 (High) — Missing human-decision step in review-fix pipeline**: The review-fix template at `.claude/templates/review/review-fix.md` defined a two-step pipeline (review then review-fix) but omitted the human-decision gate between them. This was a structural gap since both the base `review-pipeline.yaml` and the review skill's full-spec pipeline include all three steps. Added the `human-decision` step between review and review-fix, restoring the complete pipeline sequence.

**M1 (Medium) — Phase field type too restrictive in task-folder-schema**: The `phase` field in `.claude/references/task-folder-schema.md` was documented as `integer`, but review-fix sub-phases use fractional values like 3.5. Updated the type to `number (integer or fractional)` and expanded the description to explain the convention: standard phases use integers, review-fix sub-phases use fractional values derived from their parent phase.

**M2 (Medium) — Premature scout handoff in review-fix coding step**: The coding step in the review-fix task pipeline template included a default `from: scout` dynamic handoff, but most review-fix tasks have minimal context and do not warrant scout involvement. Removed the default dynamic configuration and added a guidance note explaining that scout handoffs should only be included when a review-fix task touches 5 or more context files.

**M3 (Medium) — Missing human-decision template**: Created `.claude/templates/review/human-decision.md` as a new template defining the human-in-the-loop decision gate. The template specifies three possible decisions (APPROVE, REQUEST_CHANGES, BLOCK) with criteria for each, ensuring the human gate is a documented step rather than an implicit convention.

**Lesson weight adjustments**: Updated `.claude/lessons/index.yaml` to increase the weight of `review-fix-all-scope` from 4 to 5 (the pattern is now structurally embedded in the template itself) and `refactors-replace` from 2 to 3 (successfully applied across 3+ tasks in this spec).

**Skipped findings**: L1 was a note about the future-plans file being out of date, which is outside the scope of the praxis-v2 spec. L2 flagged a redundant dependency style pattern that is acceptable and does not warrant a change.

### Files changed

- `.claude/templates/review/review-fix.md` — Added human-decision pipeline step (H1), removed default scout handoff from coding step (M2)
- `.claude/references/task-folder-schema.md` — Updated phase field type to support fractional values (M1)
- `.claude/templates/review/human-decision.md` — New template for human-in-the-loop gate (M3)
- `.claude/lessons/index.yaml` — Weight adjustments for `review-fix-all-scope` (4 to 5) and `refactors-replace` (2 to 3)

### Validations

- Type-check: PASS
- Lint: PASS (2 pre-existing warnings)
- Tests: PASS (1441/1441)

### Lessons Applied

`review-fix-all-scope` — Directly relevant. The review-fix addressed all in-scope findings (H1, M1, M2, M3) in a single pass rather than cherry-picking. This pattern is now weight-5 and structurally embedded in the review-fix template itself.

`refactors-replace` — Applied when editing the review-fix template. Rather than patching around the existing pipeline structure, the pipeline section was cleanly replaced with the corrected three-step version.

### Decisions Made

- Skipped L1 and L2 per standard review-fix triage (out-of-scope and acceptable-as-is respectively)
- Created a standalone `human-decision.md` template rather than inlining the gate definition into review-fix.md, keeping templates composable
- Elevated lesson weights based on observed application frequency and structural embedding

---
