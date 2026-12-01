# Review Fix: Phase 5

## Context

- `spec_name`: praxis-v3
- `spec_path`: `.claude/specs/praxis-v3`
- `review_report_path`: `.claude/specs/praxis-v3/reviews/phase-5-review.md`

This step only runs if the human chose REQUEST_CHANGES after reading the Phase 5 review report.

---

# Review Fix Template

Read the review report, present findings and lesson recommendations to the human for scoping decisions, then execute approved remediation. Fix findings inline or create tasks for deferred execution. Lesson recommendation changes are always applied inline.

## Process

1. Present all findings organized by severity
2. Get human scoping decisions ("fix all", specific IDs, exclusions)
3. Assess complexity and recommend inline fix vs task creation vs sub-phase
4. Execute the approved path

## Context Loading

1. Read the review report at `.claude/specs/praxis-v3/reviews/phase-5-review.md`
2. Read `lessons/index.yaml` for current lesson state
3. Read `.claude/specs/praxis-v3/tasks/index.yaml` for task state and `meta.total_tasks`
4. Read `config/commands.json` for validation commands

## Execution Paths

### Inline Fix
- Implement fixes directly for small, contained changes (5 or fewer files, 1-3 findings)
- Run validation after fixes
- Record a progress session with `type: review-fix`
- Apply lesson changes inline

### Task Creation
- Create task folders for larger fixes (4+ findings, 6+ files, architectural changes)
- Update task index with new tasks
- Apply lesson changes inline (these never wait for task cycle)

### Sub-Phase Creation
- For interdependent multi-task fixes warranting their own review cycle
- Use fractional phase numbers (e.g., 5.5)
- Include a review task at the end of the sub-phase

## Important

- "Fix all" means ALL findings including Low severity -- do not skip lows
- Fixes must REPLACE problematic code, not add workarounds alongside it
- Fix all validation errors encountered, including pre-existing ones

For full details on each execution path, see the review-fix template at `templates/review/review-fix.md`.
