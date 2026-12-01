# Documentation — ms-final: Spec completion (marketing-site)

You are the documentation step for the final task of the `marketing-site` spec. The generator retired the spec from `active.yaml` and recorded it in `completed.yaml` with the in-place path, and the evaluator verified the two YAML edits. Follow `.context/praxis/templates/documentation/standard.md` for the full procedure. You do NOT modify source code, run tests, make implementation decisions, or run any state-changing git command (no `git add`, `commit`, or `mv`, in any repository); the orchestrator owns the commit.

Working directory: `/data/projects/wp-component-editor/`.

## Context you receive

- `spec_path` = `.context/praxis/specs/marketing-site`; `task_id` = `ms-final`.
- `overall_status` from the evaluator, plus the generator and evaluator handoffs.
- The last session number. The last recorded session at authoring time was 029 (ms-8-review), and ms-review-full will normally have written 030. Confirm the actual `last_session` in `progress/index.yaml` and use `last_session + 1`.

## Steps

1. **Progress session.** Write `{spec_path}/progress/session-{NNN}.md` (`last_session + 1`, zero-padded). Ground it in reality with `git status` and `git diff --stat`. Record the closure bookkeeping: `marketing-site` removed from `active.yaml`, with `plugin-directory-submission` remaining as the sole active spec; the entry appended to `completed.yaml` with the in-place `path` (`.context/praxis/specs/marketing-site`), `status: completed`, the `completed:` date the generator used, and the summary block. Note that the spec folder stays in place per the current convention (no archive move). If `{spec_path}/follow-up.md` exists, name it as the spec's deferral record. Write in flowing prose. No lessons were prescribed for this task, so omit the Lessons Applied section.

2. **Coordination notes.** This clerical task neither opens nor resolves any coordination note. The register is `progress/` plus `spec.md`. ms-review-full left each still-deferred note's newest existing copy live (in earlier progress sessions, plus the `[ms-7-1]` AVL anchor in `spec.md`), flipped older copies, and added only the new tokens it listed to its own closure session. Do not re-carry or flip any token, and state in your handoff that the register was left exactly as ms-review-full left it. Run `rg -n 'COORDINATION-NOTE \(open' {spec_path}/progress {spec_path}/spec.md` and paste its output verbatim into the handoff for traceability; do not reduce it to a single count. The pattern also matches sentences that merely mention the marker, so some hits are prose, not tokens. Any surviving line-start `(open)` tokens should be the legitimately deferred items ms-review-full left live with an owner, per its documentation handoff. Do not judge or act on them; just record them.

3. **Progress index.** Write the `.md` first, then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, update `last_session`, and append the entry with `type: standard`.

4. **Task status and index fields.** Edit `{spec_path}/tasks/index.yaml`. Set `ms-final` `status` per `overall_status`: `passed` on a clean evaluator pass, with `last_failure_reason` cleared. `current_phase` stays `999`. Recompute `next_task`: ms-final is the last task in the spec, so once it is `passed` every task is terminal; set `next_task` to `null`.

5. **Assumption Validation Log.** The AVL should already be terminal, closed by ms-review-full and earlier phases. This closure task produces no evidence bearing on any assumption, so do NOT change any AVL row, and say so in your handoff. If you find a row still non-terminal, that is a gap the full-spec review should have caught: flag it in your handoff rather than editing it here.

6. **Deviation meta-counter.** This task's `deviations` array is empty, so skip the meta-counter update.

7. **Diagrams.** The task's `diagrams` array is empty, and a specs-index edit implicates no diagram. Record none.

8. **Commit message.** Craft it; do not execute it. The type is `chore`, because the deliverable is index bookkeeping with no production code. The commit is monorepo-only; nothing changes in either nested repo.

   ```
   [ms-final]: chore - Close marketing-site spec, record session-NNN

   Remove marketing-site from active.yaml (plugin-directory-submission
   remains active) and append the completed entry to completed.yaml with
   the in-place path and a full spec summary, matching the recent
   completed-spec convention (the folder stays under
   .context/praxis/specs/, not archived). Record session-NNN and mark
   ms-final passed with next_task = null.

   Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
   ```

   Keep the first line under 72 characters. Leave the Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder.

9. **Process reflection.** Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`, covering friction reading handoffs or editing the indexes rather than content.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`. Note that with `next_task: null` and `marketing-site` gone from `active.yaml`, the spec is closed (folder retained in place per convention). This is a non-audit task, so leave the optional `audit_summary` block null.
