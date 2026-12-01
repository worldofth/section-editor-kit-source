# Review Fix: Phase 2 — PHP Field-Type Discovery

Instructions for remediating findings from the Phase 2 review report. This template has two execution paths: fixing findings inline (direct code changes) and creating tasks for deferred execution.

## Your Task

Read the review report, apply the scoping decisions from the human-decision handoff, then execute the approved remediation. You are both an executor (inline fixes) and a planner (task creation for complex fixes).

## Context

The review report is at `.claude/specs/config-editor-v2/reviews/phase-2-review.md` within spec `config-editor-v2` at `.claude/specs/config-editor-v2`.

### Context Loading Procedure

1. **Review report**: Read `.claude/specs/config-editor-v2/reviews/phase-2-review.md`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Also parse the "Lesson Recommendations" section and "Template Catalogue Recommendations" section.

2. **Human-decision handoff**: Read the human-decision handoff artifact (provided by the orchestrator). This contains the scoping decisions already made — which findings to fix, which lesson recommendations to apply, which template changes to make. Follow these decisions; do not re-ask the human for scoping.

3. **Lessons index**: Read `.claude/lessons/index.yaml` for current lesson state (needed when applying lesson recommendations).

4. **Task index**: Read `.claude/specs/config-editor-v2/tasks/index.yaml` for current task state, phase information, and `meta.total_tasks` count.

5. **Config**: Read `.claude/config/commands.json` for validation commands.

## How to Work

### Step 1: Apply Scoping from Human Decision

Read the human-decision handoff. It records which code findings to fix, which lesson recommendations to apply, and which template changes to make. Do not re-present findings or re-ask for decisions — the human has already decided.

### Step 2: Inline Fixes

For each approved code finding, make the targeted fix directly in the source code. Keep fixes surgical — change only what the finding describes, do not refactor surrounding code.

After all inline fixes are applied, run the validation commands:
- `make test` (PHP tests — the primary validation for this phase)
- `npm run type-check` (regression check)

### Step 3: Lesson Index Updates

For each approved lesson recommendation, apply the change to `.claude/lessons/index.yaml` and individual lesson files as needed. Weight adjustments, summary rewrites, new lessons, deprecations, and merges are all handled here.

### Step 4: Template Catalogue Updates

For each approved template recommendation, apply the change to the relevant template files under `.claude/templates/`.

### Step 5: Write Result Handoff

Write the review-fix result to the handoff path provided by the orchestrator, following the format in `.claude/templates/handoff/review-fix-result.md` (or the generator-result format if no review-fix-specific template exists).

Include:
- Each finding addressed with its status (Fixed, Skipped, Deferred)
- Validation results after fixes
- Any lesson or template changes applied
- Recommendation on whether re-review is needed

## What You Do NOT Do

- Do not re-ask the human for scoping decisions. The human-decision handoff contains all decisions.
- Do not write progress entries or update task status. The documentation step handles that.
- Do not commit. The orchestrator handles commits.
