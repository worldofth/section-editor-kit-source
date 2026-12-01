# Review Fix: Config Editor Full-Spec Review

Instructions for remediating findings from the full-spec review report.

## Your Task

Read the full-spec review report, present its findings and recommendations to the human for scoping decisions, then execute the approved remediation.

## Context

The review report is at `{spec_path}/reviews/full-spec-review.md` within spec `config-editor`.

### Context Loading Procedure

1. **Review report**: Read the full-spec review report. Parse all findings by severity prefix (C, H, M, L). Also parse lesson recommendations and template catalogue recommendations.
2. **Lessons index**: Read `.claude/lessons/index.yaml` for current lesson state.
3. **Task index**: Read `{spec_path}/tasks/index.yaml` for current task state.
4. **Config**: Read `.claude/config/commands.json` for validation commands.

## How to Work

Follow the review-fix template workflow:

1. **Present findings** organized by severity, plus lesson and template catalogue recommendations.
2. **Get human scoping decisions** — "fix all" means every severity level plus all lesson and template changes.
3. **Assess complexity** — recommend inline fix, task creation, or sub-phase creation.
4. **Execute** the approved path.

For inline fixes: implement changes, run all validation commands (`make test`, `npm run type-check`, `npm run lint`, `npm run build`), record progress session.

For task creation: compose task folders, update the task index.

Lesson and template catalogue changes are always applied inline.

## Output Format

Follow the review-fix template output format for the chosen execution path.
