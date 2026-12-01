# Documentation — pds-final: Spec completion (plugin-directory-submission)

You are the documentation step for the final task of the `plugin-directory-submission` spec. The generator retired the spec from `active.yaml`, recorded it in `completed.yaml` with the in-place path and set every row of `spec.md`'s Implementation Phases table to `complete` or `superseded (<successor>)`, and the evaluator verified the three edits. Follow `.context/praxis/templates/documentation/standard.md` for the full procedure. You do NOT modify source code, run tests, make implementation decisions, or run any state-changing git command (no `git add`, `commit` or `mv`, in any repository); the orchestrator owns the commit. `cat`, `sed` and `rg` do not satisfy the Read-before-Edit precondition, so Read each file with the Read tool before editing it. Label shell output sections with `echo '--- name'`, never a `=====` separator.

Working directory: `/data/projects/wp-component-editor/`.

## Context you receive

- `spec_path` = `.context/praxis/specs/plugin-directory-submission`; `task_id` = `pds-final`.
- `overall_status` from the evaluator, plus the generator and evaluator handoffs.
- The last session number. At authoring time the last recorded session was 032 (pds-5-review), and pds-review-full normally writes 033. Confirm the actual `last_session` in `progress/index.yaml` and use `last_session + 1`.

## Steps

1. **Progress session.** Write `{spec_path}/progress/session-{NNN}.md` (`last_session + 1`, zero-padded). Ground it in reality with `git status` and `git diff --stat`. Record the closure bookkeeping:
   - `plugin-directory-submission` was removed from `active.yaml`, and `go-live` remains as the sole active spec;
   - the entry was appended to `completed.yaml` with the in-place `path` (`.context/praxis/specs/plugin-directory-submission`), `status: completed`, the `completed:` date the generator used, and the summary block;
   - every row of `spec.md` § Implementation Phases reads `complete` or `superseded (<successor>)` (rows 1-5 and 998 `complete`, row 6 `superseded (go-live)`), so none reads `pending`;
   - the spec folder stays in place per the current convention (no archive move);
   - Phase 6 was superseded by go-live and closure handed its items on as pds-review-full recorded. If `{spec_path}/follow-up.md` exists, name it as the spec's deferral record.

   Write in flowing prose. No lessons were prescribed for this task, so omit the Lessons Applied section.

2. **Coordination notes.** This clerical task neither opens nor resolves any coordination note. The register is `progress/` plus `spec.md`. pds-review-full's review-fix flipped every copy of its 18 live notes to closed or merged, and its documentation step emitted the closure tokens in its own session. Do not re-carry or flip any token. Do not write the literal marker text (`COORDINATION-NOTE` followed by a parenthesis) anywhere in your session file. State in your handoff that the register was left exactly as pds-review-full left it. Run `rg -n 'COORDINATION-NOTE \(open' {spec_path}/progress {spec_path}/spec.md` and paste its output verbatim into the handoff (not the session) for traceability; do not reduce it to a count. Some hits are prose mentions rather than tokens. The surviving line-start `(open)` tokens should be only the closure tokens pds-review-full emitted in its own session (go-live, the future wp.org-submission spec, the product backlog if anything was deferred). A token naming a phase-998 task should already be `(closed: pds-998-N)` by that task's own documentation step. If one is still `(open)`, flag it in your handoff as a gap. The `spec.md` inbound entry also matches, but it is a citation of marketing-site's live copy, not this spec's token. Record them; do not judge or act on them.

3. **Progress index.** Write the `.md` first, then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, update `last_session`, and append the entry (`task_id: pds-final`, `status:` per `overall_status`, `type: standard`, `file: session-{NNN}.md`, `lessons_applied: []`).

4. **Task status and index fields.** Edit `{spec_path}/tasks/index.yaml`. Set `pds-final` `status` per `overall_status`; on a clean evaluator pass that is `passed`, with `last_failure_reason` cleared. `current_phase` stays `999`. Recompute `next_task`: pds-final is the last task in the spec, and every other task is `passed` or `superseded` (the five Phase 6 tasks). So once pds-final is `passed`, set `next_task` to `null`. If any task other than the superseded ones is not `passed` (for example a phase-998 closure-fix task), stop and flag it in your handoff rather than closing.

5. **Assumption Validation Log.** Run `rg -n 'Assumption Validation Log' {spec_path}/spec.md` and quote the result. The AVL should already be terminal, closed by pds-review-full and earlier phases. This closure task produces no evidence bearing on any assumption, so do NOT change any AVL row, and say so in your handoff. `git diff -- {spec_path}/spec.md` must show only the generator's Implementation Phases Status-cell changes (its Step 4), and no change from this step. If you find a row still non-terminal (for example a status cell reading `Pending`), flag it in your handoff as a gap the full-spec review should have caught, rather than editing it.

6. **Deviation meta-counter.** This task's `deviations` array is empty, so skip the meta-counter update.

7. **Diagrams.** The task's `diagrams` array is empty, and a specs-index edit implicates no diagram. Record none.

8. **Commit message.** Craft it; do not execute it. The type is `chore`, because the deliverable is index bookkeeping. The commit is monorepo-only; nothing changes in `docs-site`.

   ```
   [pds-final]: chore - Close plugin-directory-submission, session-NNN

   Remove plugin-directory-submission from active.yaml (go-live remains
   active) and append the completed entry to completed.yaml with the
   in-place path and a full spec summary, matching the recent
   completed-spec convention (the folder stays under
   .context/praxis/specs/, not archived). Set every spec.md
   Implementation Phases row to complete or superseded (go-live).
   Phases 1-5 shipped; Phase 6
   was superseded by go-live and a future wp.org-submission spec, as
   recorded at closure. Record session-NNN and mark pds-final passed
   with next_task = null.

   Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
   ```

   Keep the first line under 72 characters. Leave the Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder. This body is for a pass. On an evaluator `fail`, use the subject `[pds-final]: chore - Spec closure failed, session-NNN`, say in the body what failed, and do not claim the spec is closed (the migration may need reverting by the orchestrator).

9. **Process reflection.** Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`, covering friction reading handoffs or editing the indexes rather than content.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`. Note that with `next_task: null` and `plugin-directory-submission` gone from `active.yaml`, the spec is closed, with the folder retained in place per convention. This is a non-audit task, so leave the optional `audit_summary` block null.
