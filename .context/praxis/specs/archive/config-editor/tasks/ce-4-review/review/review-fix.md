# Review Fix: Phase 4

Instructions for remediating findings from the Phase 4 review report.

## Your Task

Read the review report at `.claude/specs/config-editor/reviews/phase-4-review.md`, present its findings and recommendations to the human for scoping decisions, then execute the approved remediation.

## Context

### Context Loading Procedure

1. **Review report**: Read `.claude/specs/config-editor/reviews/phase-4-review.md`. Parse all findings by severity prefix.
2. **Lessons index**: Read `lessons/index.yaml` for current state.
3. **Task index**: Read `.claude/specs/config-editor/tasks/index.yaml` for current task state.
4. **Config**: Read `config/commands.json` for validation commands.

## How to Work

### Step 1: Present Findings

Present all code findings by severity, all lesson recommendations, and all template catalogue recommendations. Ask: "What would you like to fix?"

### Step 2: Get Human Scoping Decisions

Accept scope: "fix all" (every severity + lessons + templates), specific IDs, exclusions, severity-scoped, or per-finding instructions. "Fix all" includes Low findings — non-negotiable.

### Step 3: Assess Complexity

Evaluate scoped findings and recommend inline fix, task creation, or sub-phase creation. Present assessment for human confirmation.

### Step 4: Execute

Follow the inline execution path or task creation path based on human decision. See `.claude/templates/review/review-fix.md` for the full procedure for each path.

For inline fixes: implement changes, run validation (`make test`, plus type-check/lint/build if TypeScript files were touched), write a progress session, apply lesson changes, recommend re-review.

For task creation: compose task folders with pipeline definitions, update task index, apply lesson changes inline regardless.

## Output Format

Use the review-fix output format from `.claude/templates/review/review-fix.md`.
