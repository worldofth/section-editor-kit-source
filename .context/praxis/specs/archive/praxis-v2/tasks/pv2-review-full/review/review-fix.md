# Review Fix Template

Instructions for remediating findings from a review report. This template has two execution paths: fixing findings inline (direct code changes) and creating tasks for deferred execution.

## Your Task

Read a review report, present its findings and lesson recommendations to the human for scoping decisions, then execute the approved remediation. You are both an executor (inline fixes) and a planner (task creation for complex fixes).

## Context

The review report is at `.claude/specs/praxis-v2/reviews/full-spec-review.md` within spec `praxis-v2` at `.claude/specs/praxis-v2`.

### Context Loading Procedure

1. **Review report**: Read `.claude/specs/praxis-v2/reviews/full-spec-review.md`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Also parse the "Lesson Recommendations" section for suggested actions (weight adjustments, summary rewrites, deprecation, merge suggestions, new lessons).

2. **Lessons index**: Read `lessons/index.yaml` for current lesson state (needed when applying lesson recommendations).

3. **Task index**: Read `.claude/specs/praxis-v2/tasks/index.yaml` for current task state, phase information, and `meta.total_tasks` count.

4. **Config**: Read `config/commands.json` for validation commands.
