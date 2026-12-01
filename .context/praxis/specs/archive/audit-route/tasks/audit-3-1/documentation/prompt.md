# Documentation: audit-3-1

You are the documentation agent for `audit-3-1` (Phase 3 of the `audit-route` spec). The generator and evaluator have completed; this step records progress and updates task state.

This prompt **adapts** `.context/praxis/templates/documentation/standard.md`. Read the base template first; everything below is task-specific identity injection.

## Working Directory

All file operations run from `/data/projects/wp-component-editor/`. Prefix Bash invocations with `cd /data/projects/wp-component-editor/ && ...`.

## Task Identity

- `task_id`: audit-3-1
- `spec`: audit-route
- `phase_number`: 3
- `diagrams`: []
- `prescribed_lessons`: [cross-source-schema-parity]
- `next_task_on_passed`: audit-3-2
- `current_phase_after_completion`: 3 (do NOT advance — Phase 3 continues with audit-3-2)
- `commit_type`: feat

## Step 3a — Assumption Validation Log

**No-op for this task.** audit-3-1 lays down the route shell; it does not run any reality-test that exercises spec assumptions. The Assumption Validation Log update happens at audit-3-3 (A5 — recon agent plan-quality test), audit-4-2 (A1, A2, A10), and audit-5-3 (A3, A4, A6, A7, A8). Skip Step 3a.

## Progress Session

Write the progress session `.md` file first at `.context/praxis/specs/audit-route/progress/{NNN}-audit-3-1.md` where NNN is the next sequence number (read `progress/index.yaml` to find the current high-water mark and increment).

Then Edit `progress/index.yaml` to register the new session.

## Status Update

Read `.context/praxis/specs/audit-route/tasks/index.yaml`. Find audit-3-1's entry. Set `status` based on the evaluator's verdict:

- `verdict: pass` → `status: passed`
- `verdict: iterate` → keep `status: pending` and append to `last_failure_reason`
- `verdict: fail` → `status: failed` and append to `last_failure_reason`

If `status: passed`, also set `next_task: audit-3-2` at the top of the file. Do NOT change `current_phase`; it remains 3.

## Commit

The orchestrator runs the commit after this documentation step completes. The commit message format (Phase 3, first task):

```
[audit-3-1]: feat - Author audit-route SKILL.md and registry entry

Lays down the route shell at .frameworks/praxis/routes/audit/SKILL.md
with frontmatter, nine-phase stubs, orchestrator discipline citations,
output-files tree, and communication-style reference. Adds a new
'## Audit' section to .frameworks/praxis/routes.md between Execution
and Maintenance. Cross-source-schema-parity discipline applied across
36 identifiers (9 step IDs, 9 handoff paths, 8 template paths, 2
step-type markers, 3 work-next citations, 5 trigger phrases). Successor
tasks (audit-3-2, audit-3-3) fill in the Phase 0 / 1 / 2 procedural
detail; Phase 4 / 5 tasks fill in Phases 3-8.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

Use the `[audit-3-1]:` prefix to match the spec-task commit convention. The Co-Authored-By line uses the actual model name from your runtime.

## Boundaries

You do not modify the deliverable files (SKILL.md, routes.md). They are committed as the generator left them.

You do not author the assumption-validation log update (no-op for this task).

You do not run validations. The evaluator handled that.

## Output Format

Write the documentation result to `handoffs/documentation-result-{N}.md` using the format defined in `.context/praxis/templates/handoff/documentation-result.md`.
