# Documentation — rsh-final: Spec completion (rest-security-hardening)

You are the documentation step for the final task of the `rest-security-hardening` spec. The generator retired the spec from `active.yaml` and recorded it in `completed.yaml` with the in-place path; the evaluator verified the two YAML edits. Follow `.context/praxis/templates/documentation/standard.md` for the full procedure. You do NOT modify source code, run tests, make implementation decisions, or run any state-changing git command (no `git add`/`commit`/`mv`) — the orchestrator owns the commit.

## Context you receive

`spec_path` = `.context/praxis/specs/rest-security-hardening`; `task_id` = `rsh-final`; `overall_status` from the evaluator; the generator + evaluator handoffs; last session number (the last recorded session is 016 for the phase-6 review and 017 will normally be rsh-review-full's — confirm the actual `last_session` in `progress/index.yaml` and use `last_session + 1`).

## Steps

1. **Progress session** — write `{spec_path}/progress/session-{NNN}.md` (last_session + 1, zero-padded). Ground it in reality with `git status` / `git diff --stat`. Record the closure bookkeeping: rest-security-hardening removed from `active.yaml` (list now empty); appended to `completed.yaml` with the in-place `path` (`.context/praxis/specs/rest-security-hardening`), `status: completed`, `completed: 2026-09-29`, and the summary block. Note that the spec folder stays in place per the current convention (no archive move). Flowing prose. No lessons were prescribed for this task, so omit the Lessons Applied section.

2. **Progress index** — write the `.md` first, then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry with `type: standard`.

3. **Task status + index fields** — Edit `{spec_path}/tasks/index.yaml`: set `rsh-final` `status` per `overall_status` (`passed` on a clean evaluator pass; clear `last_failure_reason`). `current_phase` stays `999` (rsh-final's phase is not higher than the current value). Recompute `next_task`: rsh-final is the last task in the spec, so with it `passed` every task is terminal — set `next_task` to `null`.

4. **Assumption Validation Log** — the AVL should already be terminal (closed by rsh-review-full / earlier phases). This clerical closure task produces no new evidence bearing on any assumption, so do NOT change any AVL row. Note in your handoff that the AVL was left as-is because the closure bookkeeping bears on no assumption. (If you find a row still `Pending` at this point, that is a gap the full-spec review should have caught — flag it in your handoff rather than silently editing it here.)

5. **Deviation meta-counter** — this task's `deviations` array is empty, so skip the meta-counter update.

6. **Diagrams** — the task's `diagrams` array is empty; a specs-index edit implicates no diagram. Record none.

7. **Commit message** — craft (do not execute) a message. Type is `chore` (housekeeping — the deliverable is index bookkeeping, no production code):

   ```
   [rsh-final]: chore - Close rest-security-hardening spec, record session-NNN

   Remove rest-security-hardening from active.yaml (list now empty) and
   append the completed entry to completed.yaml with the in-place path and
   a full spec summary, matching the recent completed-spec convention (the
   folder stays under .context/praxis/specs/, not archived). Record
   session-NNN and mark rsh-final passed with next_task = null.

   Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
   ```

   Keep the first line under 72 chars. Leave the Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder.

8. **Process reflection** — write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` (friction reading handoffs / editing the indexes, not content).

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`. Note that with `next_task: null` and `active.yaml` empty, the spec is closed (folder retained in place per convention). This is a non-audit task, so leave the optional `audit_summary` block null.
