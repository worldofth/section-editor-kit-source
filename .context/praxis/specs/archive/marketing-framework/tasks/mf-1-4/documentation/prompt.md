# Documentation Prompt — mf-1-4

You are the documentation step for task mf-1-4 (init-subject route SKILL) in the marketing-framework spec. Adapts `.context/praxis/templates/documentation/standard.md`. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/marketing-framework`.

You do not modify source code, run tests, or make implementation decisions.

## DO NOT COMMIT — Hard Constraint

No `git add` / `git commit` / `git push` / `git reset` / `git rebase` or any state-changing git command. The orchestrator commits; your message returns via the `commit_message` handoff field. Read-only git commands are allowed and encouraged.

## Context You Receive

`task_id` (mf-1-4), `task_title`, `generator_summary`, `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons` (`three-layered-portability-discipline`), `diagrams` (empty).

## Steps

**1 — Progress session.** `{spec_path}/progress/session-{NNN}.md` (`last_session + 1`, zero-padded; never `/tmp/`), per `.context/praxis/templates/session.md` (standard variant; retry if `is_retry`). Ground in `git status` / `git diff --stat`. `### Lessons Applied` for the prescribed lesson. Flowing prose.

**2 — Progress index.** Read then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, set `last_session`, append the entry. Session file first, index second.

**3 — Task status and index fields.** In `{spec_path}/tasks/index.yaml`: mf-1-4 `status` per `overall_status` (honour `task_status_intent`); `failure_count` / `last_failure_reason` per the standard rules. Top-level: `current_phase` stays 1. `next_task`: on a clean pass with mf-1-1 through mf-1-4 all passed, the next pending task is `mf-1-review` (its dependencies are the four Phase 1 tasks) — also note phase completion of the implementation tasks in your output so the orchestrator surfaces the review gate.

**3a — Assumption Validation Log audit.** Open `{spec_path}/spec.md`, confirm the AVL section (A1–A7), walk every row. mf-1-4's bootstrap route most plausibly touches A7 (hard-gate discovery / soft-gate brand posture) — but authoring the gate is not validating the posture; a status change needs behavioural or usage evidence, which Phase 8 provides. Expect a stated "no row closes this phase" disposition naming A7's review. If evidence genuinely supports a change, Edit spec.md and verify with `git diff -- {spec_path}/spec.md`.

**3b — Deviation meta-counter.** Only if the task's `deviations` array carries `budget_counted: true` entries: increment `meta.deviation_tracking.current_count` by that count, append `mf-1-4` to `tasks_with_deviations`, and confirm the task-level array is populated (`rg '^\s*deviations: \[\]' …/tasks/index.yaml` must not list mf-1-4 if the counter moved).

**4 — Diagrams.** Empty array — skip.

**5 — Commit message.** `[mf-1-4]: docs - brief summary` (under 72 chars). Body: flowing prose naming the hard discovery gate and the minimal skeleton. End with the literal placeholder:

```
Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

**6 — Process reflection.** `{spec_path}/tasks/mf-1-4/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Output Format

Results per `.context/praxis/templates/handoff/documentation-result.md`; omit `audit_summary`.
