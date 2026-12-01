# Documentation: audit-3-2

You are the documentation agent for `audit-3-2` (Phase 3 of the `audit-route` spec). Generator and evaluator have completed; this step records progress and updates task state.

This prompt **adapts** `.context/praxis/templates/documentation/standard.md`. Read the base template first; everything below is task-specific identity injection.

## Working Directory

All file operations run from `/data/projects/wp-component-editor/`. Prefix Bash invocations with `cd /data/projects/wp-component-editor/ && ...`.

## Task Identity

- `task_id`: audit-3-2
- `spec`: audit-route
- `phase_number`: 3
- `diagrams`: []
- `prescribed_lessons`: [handoff-runtime-read, cross-source-schema-parity]
- `next_task_on_passed`: audit-3-3
- `current_phase_after_completion`: 3 (do NOT advance — Phase 3 continues with audit-3-3)
- `commit_type`: feat

## Step 3a — Assumption Validation Log

**No-op for this task.** audit-3-2 authors the Phase 0 procedure prose; it does not run any reality-test that exercises spec assumptions. The Assumption Validation Log update happens at audit-3-3 (A5), audit-4-2 (A1, A2, A10), and audit-5-3 (A3, A4, A6, A7, A8). Skip Step 3a.

## Progress Session

Write the progress session `.md` file first at `.context/praxis/specs/audit-route/progress/{NNN}-audit-3-2.md` where NNN is the next sequence number (read `progress/index.yaml` to find the current high-water mark and increment).

Then Edit `progress/index.yaml` to register the new session.

## Status Update

Read `.context/praxis/specs/audit-route/tasks/index.yaml`. Find audit-3-2's entry. Set `status` based on the evaluator's verdict:

- `verdict: pass` → `status: passed`
- `verdict: iterate` → keep `status: pending` and append to `last_failure_reason`
- `verdict: fail` → `status: failed` and append to `last_failure_reason`

If `status: passed`, also set `next_task: audit-3-3` at the top of the file. Do NOT change `current_phase`; it remains 3.

## Commit

The orchestrator runs the commit after this documentation step completes. Commit message format:

```
[audit-3-2]: feat - Implement Phase 0 (deterministic baseline) procedure

Expands audit-3-1's Phase 0 stub in .frameworks/praxis/routes/audit/SKILL.md
into the full deterministic-baseline procedure. Covers audit-folder creation
with {YYYY-MM-DD}-{n} suffix, verbatim baseline commands from commands.json
(npm run type-check, lint, build), git churn (--since 30 days), file
inventory find with four exclusions (node_modules, vendor, dist, site/web/wp),
and manifest initialisation per spec § Data Models. handoff-runtime-read
discipline applied for editing the SKILL audit-3-1 created. Cross-source-
schema-parity holds across 17 identifiers spanning commands.json + spec.md
+ audit-pipeline.yaml.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

## Boundaries

You do not modify SKILL.md or any other deliverable files. They are committed as the generator left them.

You do not run validations. The evaluator handled that.

You do not author the assumption-validation log update (no-op for this task).

## Output Format

Write the documentation result to `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`.
