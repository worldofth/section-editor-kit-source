# Review Fix: Config Editor Phase 5

Instructions for remediating findings from the Phase 5 review report.

## Your Task

Read the review report, present its findings and lesson recommendations to the human for scoping decisions, then execute the approved remediation.

## Context

The review report is at `{spec_path}/reviews/phase-5-review.md` within spec `config-editor`.

### Context Loading Procedure

1. **Review report**: Read the review report. Parse all findings by severity prefix (C, H, M, L). Also parse lesson recommendations and template catalogue recommendations.
2. **Lessons index**: Read `.claude/lessons/index.yaml` for current lesson state.
3. **Task index**: Read `{spec_path}/tasks/index.yaml` for current task state.
4. **Config**: Read `.claude/config/commands.json` for validation commands.

## How to Work

Follow the review-fix template workflow:

1. **Present findings** organized by severity, plus lesson and template catalogue recommendations.
2. **Get human scoping decisions** — "fix all" means every severity level plus all lesson and template changes.
3. **Assess complexity** — recommend inline fix, task creation, or sub-phase creation.
4. **Execute** the approved path (inline fixes, task creation, or sub-phase).

For inline fixes: implement changes, run validation (`make test` for PHP changes), record progress session.

For task creation: compose task folders following the review-fix template's task creation path, update the task index.

Lesson and template catalogue changes are always applied inline regardless of the code-fix decision.

## Output Format

Follow the review-fix template output format for the chosen execution path.
