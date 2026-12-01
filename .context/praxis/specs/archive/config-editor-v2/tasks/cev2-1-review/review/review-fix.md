# Review Fix: Phase 1 — Field-Type YAML Authoring

Instructions for remediating findings from the Phase 1 review report.

## Your Task

Read the review report, accept the human's scoping decisions (provided via the human-decision handoff), then execute the approved remediation. You are both an executor (inline fixes) and a planner (task creation for complex fixes).

## Context

The review report is at `.claude/specs/config-editor-v2/reviews/phase-1-review.md` within spec `config-editor-v2` at `.claude/specs/config-editor-v2`.

### Context Loading Procedure

1. **Review report**: Read `.claude/specs/config-editor-v2/reviews/phase-1-review.md`. Parse all findings by severity.

2. **Human-decision handoff**: Read the human-decision handoff artifact. This contains the human's scoping decisions — which findings to fix, which lessons to apply, which template changes to make. Follow these decisions rather than re-asking the human.

3. **Lessons index**: Read `.claude/lessons/index.yaml` for current lesson state.

4. **Task index**: Read `.claude/specs/config-editor-v2/tasks/index.yaml` for task state.

5. **Config**: Read `.claude/config/commands.json` for validation commands.

## How to Work

### Step 1: Read Human Decisions

Read the human-decision handoff to understand what was scoped. Do not re-present findings or re-ask for scoping — the human has already decided.

### Step 2: Assess Complexity

Since Phase 1 is YAML-only, most fixes will be inline (editing YAML files). Task creation is unlikely unless the review found structural issues requiring rethinking the common block pattern.

### Step 3: Execute

#### Inline Fixes

For YAML file fixes:
1. Read the affected YAML files
2. Make the targeted fix
3. Fixes must REPLACE problematic content, not add workarounds

#### Apply Template Catalogue Changes

For approved template catalogue recommendations, follow the inline execution path from the review-fix template.

#### Apply Lesson Changes

For approved lesson recommendations, apply weight adjustments, summary rewrites, new lessons, or deprecations as described in the review-fix template.

### Validation

Run `lint-config-field-types` from `config/commands.json` after fixes. Fix all validation errors.

### Progress Documentation

Record a progress session documenting what was fixed. Use `type: review-fix`.

### Recommend Re-Review

After fixes, recommend running a re-review to verify remediation.

## Output Format

Write the review-fix handoff artifact documenting:
- Findings addressed (with status per finding)
- Deferred findings (with reasons)
- Lesson changes applied
- Template catalogue changes applied
- Validation results
