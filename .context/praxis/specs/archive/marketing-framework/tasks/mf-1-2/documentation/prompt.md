# Documentation Prompt — mf-1-2

You are the documentation step for task mf-1-2 (six category guidance files) in the marketing-framework spec. This prompt adapts `.context/praxis/templates/documentation/standard.md`. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/marketing-framework`.

Your job: progress session, progress index update, task status update, AVL audit, commit message, process reflection, results handoff. You do not modify source code, run tests, or make implementation decisions.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any state-changing git command. The orchestrator owns the commit; your commit message returns via the `commit_message` field of your documentation-result handoff. Read-only git commands (`git status`, `git diff --stat`, `git log`) are allowed and encouraged.

## Context You Receive

`task_id` (mf-1-2), `task_title`, `generator_summary`, `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons` (`three-layered-portability-discipline`), `diagrams` (empty).

## Steps

**1 — Progress session.** Write `{spec_path}/progress/session-{NNN}.md` (`last_session + 1`, zero-padded; never `/tmp/`), using `.context/praxis/templates/session.md` (standard variant; retry if `is_retry`). Ground in `git status` / `git diff --stat`. Include `### Lessons Applied` for the prescribed lesson. Flowing prose, complete sentences.

**2 — Progress index.** Read then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, set `last_session`, append the session entry (number, timestamp, task_id, task_title, status, type, file, lessons_applied). Session file FIRST, index second.

**3 — Task status and index fields.** In `{spec_path}/tasks/index.yaml`: set mf-1-2 `status` per `overall_status` (honour `task_status_intent` if provided); increment `failure_count` only on failure; set/clear `last_failure_reason`. Top-level: `current_phase` stays 1; compute `next_task` — retry candidates first, then first pending task with satisfied dependencies. Expected on a clean pass: `mf-1-3` if mf-1-1 has passed (mf-1-3 depends on both mf-1-1 and mf-1-2); otherwise the first remaining dependency-satisfied pending task.

**3a — Assumption Validation Log audit.** Walk rows A1–A7 in `{spec_path}/spec.md` as a checklist. mf-1-2's static category files are unlikely to move any row; if so, record the considered-none-updated decision with reasons in your handoff. If evidence supports a change, Edit spec.md and verify with `git diff -- {spec_path}/spec.md` — a narrated update with an empty diff is not done.

**3b — Deviation meta-counter.** If the task's `deviations` array has `budget_counted: true` entries, increment `meta.deviation_tracking.current_count` by that count and append `mf-1-2` to `tasks_with_deviations`. Otherwise skip.

**4 — Diagrams.** Empty array — skip.

**5 — Commit message.** `[mf-1-2]: docs - brief summary` (first line under 72 chars; `docs` is the expected type — markdown content, no code). Body in flowing prose. End with the literal placeholder:

```
Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

**6 — Process reflection.** Write `{spec_path}/tasks/mf-1-2/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction only.

## Output Format

Return results per `.context/praxis/templates/handoff/documentation-result.md`. Not an audit-style task — omit `audit_summary`.
