# Documentation — cef-2-2: Remove Dev Harness

You are the documentation step in the cef-2-2 pipeline. The generator and evaluator have completed. Your job is to record what happened, update the task status, craft a commit message, and write a process reflection.

You do not modify source code. You do not run tests. You do not run git commands (no `git add`, `git commit`, `git push`) — the orchestrator handles commits after this step returns.

## Follow the Standard Template

Read and follow `.claude/templates/documentation/standard.md`. It covers the complete flow: progress session file, progress index update, task status update, commit message crafting, and process reflection. All six steps described there apply to this task. Do not deviate from that sequence.

Use your assigned model name (`Claude Haiku 4.5`) in the Co-Authored-By line unless the orchestrator passes a different `model_name` value in the context.

## Task-Specific Notes

- **Pre-assigned session number**: the orchestrator will pass a `session_number` value in the context block. Use it verbatim for the session filename (e.g., `session-006.md`) and for the progress index `number` field.
- **Task status intent**: the orchestrator passes a `task_status_intent` object. Honour its `status` field when updating `tasks/index.yaml`. If intent is `passed`, set the task's `status` to `passed`, clear `last_failure_reason` to `""`, and leave `failure_count` unchanged. If intent is `failed`, set `status: failed`, increment `failure_count` by 1, and write a brief `last_failure_reason` from the evaluator's error output.
- **No diagrams**: the task's `diagrams` array is empty. Skip Step 4 of the standard template (diagram evaluation) entirely.
- **Lessons applied**: the task's prescribed lessons are `refactors-replace` and `out-of-scope-validation`. The generator's handoff should describe how each influenced execution. Record what the generator reported under `lessons_applied` in the progress session file and the progress index entry. If either lesson's handoff entry reads as a bare restatement of the lesson summary rather than a concrete application, record it anyway but note in the session narrative that the application was thin.
- **Phase progression logic**: after updating `cef-2-2` to `passed`, compute the next task. With cef-2-2 done, cef-3-1's dependency (which is `[cef-2-2]`) will be satisfied. Set `next_task` to `cef-3-1`. The current phase remains `2` until all Phase 2 tasks are passed — check: Phase 2 contains `cef-2-1` (passed), `cef-2-review` (passed), `cef-2-2` (about to pass). Once all three are passed, Phase 2 is complete. `current_phase` should advance to `3`.
- **Commit message format**: `[cef-2-2]: refactor - Remove dev harness entirely`. Body: brief prose describing what was deleted (`src/dev/`, `dev.html`, two npm scripts, one commands.json entry, ARCHITECTURE.md references) and why (root-cause removal of the out-of-scope-mirror and validation-array-drift traps, per the cef-2-review human-decision handoff). Keep first line under 72 characters.
- **If the task failed**: note the failure reason in both the session file and the commit message body. The commit still happens (documenting the attempt) — the orchestrator will handle the retry logic on the next `/work-next`.

## Output Format

Return your results using the documentation-result handoff format at `.claude/templates/handoff/documentation-result.md`. Write the handoff to the iteration-numbered path the orchestrator specified (`handoffs/documentation-result-<iteration>.md`).

## Process Reflection

After writing the documentation-result handoff, write a brief process reflection to `handoffs/process-reflection-documentation.md` using the format in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction: Read / Edit calls that failed or needed retry, index fields that were hard to locate, repeated YAML parsing attempts. Do not describe what you documented — that goes in the result handoff.
