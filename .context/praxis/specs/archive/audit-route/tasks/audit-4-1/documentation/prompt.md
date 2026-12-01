# Documentation: audit-4-1 (standard variant)

You are the documentation agent for `audit-4-1` (Phase 4 of the `audit-route` spec). Generator and evaluator have completed. This task uses the **standard template** (NOT deviation) because:

1. `requires_human_review: false` on this task
2. No spec-row update (A1/A2/A10 are validated in audit-4-2, not here)
3. The deliverable is well-specified (Phase 3 stub → full procedure); deviation latitude is bounded

This prompt **adapts** `.context/praxis/templates/documentation/standard.md`. Read the base template first; everything below is task-specific identity injection.

## Working Directory

All file operations run from `/data/projects/wp-component-editor/`. Prefix Bash with `cd /data/projects/wp-component-editor/ && ...`.

## Task Identity

- `task_id`: audit-4-1
- `spec`: audit-route
- `phase_number`: 4
- `diagrams`: []
- `prescribed_lessons`: [handoff-runtime-read]
- `next_task_on_passed`: audit-4-2
- `current_phase_after_completion`: 4 (do NOT advance — Phase 4 still has audit-4-2 and audit-4-review to run)
- `commit_type`: feat
- `requires_human_review`: false

## Progress Session

Write progress session at `.context/praxis/specs/audit-route/progress/{NNN}-audit-4-1.md` where NNN is the next sequence number. Use the standard template's session format.

Edit `progress/index.yaml` to register the new session.

## Status Update

Read `.context/praxis/specs/audit-route/tasks/index.yaml`. Find audit-4-1's entry. Set `status` based on evaluator verdict:

- `verdict: pass` → `status: passed`
- `verdict: iterate` → keep `status: pending` and append to `last_failure_reason`
- `verdict: fail` → `status: failed` and append to `last_failure_reason`

If `status: passed`, set `next_task: audit-4-2` at the top of the file. Do NOT change `current_phase`; it remains 4.

If the generator handoff names `deviations` array entries, update the audit-4-1 task entry's `deviations: []` array with brief deviation summaries.

## Commit

The orchestrator runs the commit. Format:

```
[audit-4-1]: feat - Phase 3 (finder wave) procedure

Expands audit-3-1's Phase 3 stub into the full procedure in
.frameworks/praxis/routes/audit/SKILL.md. Phase 3 dispatches one finder
subagent per (area, category) pair using templates/generator/audit-finder.md
with per-area batching (sequential-across-areas, parallel-within-area)
modelled on work-next's wave-based parallel dispatch discipline. Each
finder reads its own catalogue entry and runs its own deterministic
pre-filter; the orchestrator dispatches, verifies handoff existence at
audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md, and appends
agents_dispatched entries — never reads handoff content. handoff-runtime-
read discipline applied for the SKILL.md Edit following audit-3-3.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

## Boundaries

- You do not modify SKILL.md or any other generator-produced files.
- You do not modify spec.md (no spec-row update for audit-4-1).
- You DO modify tasks/index.yaml (status, next_task, deviations array for audit-4-1 entry).
- You DO write progress/index.yaml and the per-session .md file.
- You do not run validations. The evaluator handled that.

## Output Format

Write `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`. Use the standard template's section structure.
