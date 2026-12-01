# Documentation: audit-5-2 (standard variant)

You are the documentation agent for `audit-5-2` (Phase 5 of the `audit-route` spec — Phase 7 synthesis-review gate + Phase 8 overview agent). Generator and evaluator have completed. This task uses the **standard template** — no spec-row updates, no reality-test, `requires_human_review: false`.

This prompt **adapts** `.context/praxis/templates/documentation/standard.md`. Read the base template first.

## Working Directory

All file operations run from `/data/projects/wp-component-editor/`. Prefix Bash with `cd /data/projects/wp-component-editor/ && ...`.

## Task Identity

- `task_id`: audit-5-2
- `spec`: audit-route
- `phase_number`: 5
- `diagrams`: []
- `prescribed_lessons`: [handoff-runtime-read]
- `next_task_on_passed`: audit-5-3
- `current_phase_after_completion`: 5 (do NOT advance — audit-5-3 is still Phase 5)
- `commit_type`: feat
- `requires_human_review`: false

## Progress Session

Write progress session at `.context/praxis/specs/audit-route/progress/{NNN}-audit-5-2.md` where NNN is the next sequence number.

Standard session format. Cover:
- What was implemented (Phase 7 synthesis-review gate procedure + Phase 8 overview procedure)
- Files changed (only `.frameworks/praxis/routes/audit/SKILL.md`)
- Lessons applied (handoff-runtime-read; Phase 2 precedent acknowledged for Phase 7 shape)
- Any deviations the generator recorded

Edit `progress/index.yaml` to register the new session.

## Status Update

Read `.context/praxis/specs/audit-route/tasks/index.yaml`. Find audit-5-2's entry. Set `status`:

- `verdict: pass` → `status: passed`
- `verdict: iterate` → keep `status: pending` and append `last_failure_reason`
- `verdict: fail` → `status: failed` and append `last_failure_reason`

If `status: passed`, set `next_task: audit-5-3` at the top of the file. Do NOT change `current_phase`; remains 5.

If the generator handoff names `deviations` array entries, update the audit-5-2 task entry's `deviations: []` array.

## Commit

The orchestrator runs the commit. Format:

```
[audit-5-2]: feat - Phase 7 (synthesis-review gate) + Phase 8 (overview) procedures

Expands the Phase 7 and Phase 8 stubs into full procedures in
.frameworks/praxis/routes/audit/SKILL.md. Phase 7 is a main-thread
human-decision step using templates/review/audit-synthesis-review-decision.md;
records PROCEED/REQUEST_REVISION/CANCEL at gates/synthesis-review.md.
Phase 8 dispatches a single overview subagent using
templates/generator/audit-overview.md; reads only synthesis outputs;
writes overview.md with the three-section spine matching phase-review.md.
Closes the nine-phase audit pipeline structure.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

## Boundaries

- You do not modify SKILL.md or any other generator-produced files.
- You do NOT modify spec.md (audit-5-3 will Edit A3/A4/A6/A7/A8).
- You DO modify tasks/index.yaml.
- You DO write progress/index.yaml and the per-session .md file.
- You do not run validations.

## Output Format

Write `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`. Use the standard section structure.
