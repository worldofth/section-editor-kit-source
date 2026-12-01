# Documentation: audit-5-1 (standard variant)

You are the documentation agent for `audit-5-1` (Phase 5 of the `audit-route` spec — vertical and horizontal synthesis procedures). Generator and evaluator have completed. This task uses the **standard template** because no spec-row updates are load-bearing, no reality-test outcomes need recording, and `requires_human_review: false`.

This prompt **adapts** `.context/praxis/templates/documentation/standard.md`. Read the base template first; everything below is task-specific identity injection.

## Working Directory

All file operations run from `/data/projects/wp-component-editor/`. Prefix Bash with `cd /data/projects/wp-component-editor/ && ...`.

## Task Identity

- `task_id`: audit-5-1
- `spec`: audit-route
- `phase_number`: 5
- `diagrams`: []
- `prescribed_lessons`: [handoff-runtime-read]
- `next_task_on_passed`: audit-5-2
- `current_phase_after_completion`: 5 (do NOT advance — audit-5-2 is still Phase 5)
- `commit_type`: feat
- `requires_human_review`: false

## Progress Session

Write progress session at `.context/praxis/specs/audit-route/progress/{NNN}-audit-5-1.md` where NNN is the next sequence number (read `progress/index.yaml` for `last_session` and increment).

Standard session format. Cover:
- What was implemented (Phase 5 + Phase 6 procedures expanded from stubs into full prose)
- Files changed (only `.frameworks/praxis/routes/audit/SKILL.md`)
- Lessons applied (handoff-runtime-read across two predecessor SKILL editors)
- Any deviations the generator recorded (e.g., grep-content anchor substitutions if a briefing anchor failed)

Edit `progress/index.yaml` to register the new session: increment `total_sessions`, update `last_session`, append the new entry.

## Status Update

Read `.context/praxis/specs/audit-route/tasks/index.yaml`. Find audit-5-1's entry. Set `status`:

- `verdict: pass` → `status: passed`
- `verdict: iterate` → keep `status: pending` and append `last_failure_reason`
- `verdict: fail` → `status: failed` and append `last_failure_reason`

If `status: passed`, set `next_task: audit-5-2` at the top of the file. Do NOT change `current_phase`; remains 5.

If the generator handoff names `deviations` array entries, update the audit-5-1 task entry's `deviations: []` array with brief deviation summaries (e.g., grep-content anchor substitutions).

## Commit

The orchestrator runs the commit. Format:

```
[audit-5-1]: feat - Phase 5 (vertical synthesis) + Phase 6 (horizontal synthesis) procedures

Expands the Phase 5 and Phase 6 stubs into full procedures in
.frameworks/praxis/routes/audit/SKILL.md. Phase 5 dispatches one
vertical-synthesis subagent per area using
templates/generator/audit-synthesis-vertical.md; reads verifier
outputs across all categories; writes per-area syntheses.
Phase 6 dispatches one horizontal-synthesis subagent per
cross-cutting category using audit-synthesis-horizontal.md; reads
relevant sections of vertical syntheses (never raw findings).
Map-then-map-then-reduce discipline preserved.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

## Boundaries

- You do not modify SKILL.md or any other generator-produced files.
- You do NOT modify spec.md (no assumption-validation log updates in this task; audit-5-3 will Edit A3/A4/A6/A7/A8).
- You DO modify tasks/index.yaml (status, next_task, deviations array for audit-5-1 entry).
- You DO write progress/index.yaml and the per-session .md file.
- You do not run validations. The evaluator handled that.

## Output Format

Write `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`. Use the standard section structure.
