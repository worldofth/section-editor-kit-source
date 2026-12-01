# Documentation — cg-3-1 (de-AI tell-checklist reference asset)

You are the documentation step for a well-specified authoring task: the generator transcribed and structured a known tell inventory (research-findings.md Section 3) into a standing reference asset, with low design latitude. Treat this as a standard (non-deviation-capable) task — a deviation is possible but not expected; if the generator reported one, record it faithfully, but the default disposition is a clean implementation session.

You do not modify source or the deliverable, do not run tests, do not make implementation decisions, and do not run `git` commands — the orchestrator commits after you return. Everything you need is in the prior handoffs.

## Inputs (from the orchestrator)

`spec_path` (`.context/praxis/specs/content-generation`), `task_id` (`cg-3-1`), `task_title`, `task_complexity`, the generator summary and any reported deviations, the evaluator results, `overall_status`, `last_session`, whether this was a retry, and the prescribed lessons (none — the `lessons` array is empty).

## Step 1 — Write the progress session

Determine the next session number (`last_session + 1`) and write `{spec_path}/progress/session-{NNN}.md` (zero-padded to three digits). Never write to `/tmp/` or elsewhere — the file MUST land in the spec's `progress/` directory.

Use the standard implementation-session shape from `.context/praxis/templates/session.md`: a Summary, the narrative of what was authored (the de-AI tell checklist, its tell categories, its sourcing from research Section 3 and voice.yaml), a `### Lessons Applied` section, and — only if the generator reported one — a `### Deviations from Plan` section. Ground the entry in reality with `git status` and `git diff --stat`. Write flowing prose, not bullet fragments, except where a table is genuinely clearer.

In `### Lessons Applied`, the task prescribed no lessons; name any universal lessons visibly present if the work exercised them (`test-failures-never-out-of-scope`, `agent-git-discipline`, `out-of-scope-validation`) with a one-line evidence pointer, or state plainly that no prescribed lessons applied and the work was a straightforward reference-asset authoring. Do not invent lesson citations.

## Step 2 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, update `last_session`, and append the new entry (`number`, `timestamp`, `task_id: cg-3-1`, `task_title`, `status`, `type: implementation` — or `type: deviation` only if the generator actually reported a deviation, `file`, `lessons_applied`). Write the `.md` file first, then edit the index, so the index never points at a missing file.

## Step 3 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Set the `cg-3-1` entry's `status` (`passed`/`failed` per `overall_status` or the orchestrator's `task_status_intent`), adjust `failure_count` and `last_failure_reason` accordingly, and append genuinely-applied lesson ids to the task's `lessons` only if they were load-bearing. Do NOT advance the top-level `current_phase` — `cg-3-1` is a Phase-3 implementation task and the phase advances only when the Phase-3 review (`cg-3-review`) passes. Recompute `next_task` by the priority order (retry candidates with `failure_count < 3` → first pending task whose dependencies are all `passed`/`superseded`, by phase then position → else `null`); on a clean pass, `next_task` should become `cg-3-2` (its dependency cg-2-1 is passed and cg-3-1 is now passed).

## Step 3a — Assumption Validation Log audit

Open `{spec_path}/spec.md` and confirm the `## Assumption Validation Log` section before recording anything — do not assert its absence unread. It is present (rows A1–A5). This task produces no evidence that closes a row: A5 (the human-judgement stopping condition) is the Phase-3-bearing row and A3 (the derivative de-AI pass) is a Phase-5 instrument, and neither is exercised by authoring a static checklist. Record the explicit disposition in your handoff's Assumption-Log notes block: A1 and A2 stay Confirmed, A3–A5 stay Pending as later-phase instruments (the checklist is an input the draft/derivative loops later consume, not itself the validation of any assumption row). Do not flip any row.

## Step 4 — Record the deviation (if any)

If the generator reported a deviation, record it at both levels of `{spec_path}/tasks/index.yaml`. Append a per-deviation entry to the `cg-3-1` task's `deviations` array (`description`, `pre_approved`, `budget_counted`, optional `notes`/`rationale`). Then edit `meta.deviation_tracking`: count the entries with `budget_counted: true` (call it `n`), increment `current_count` by `n`, and add `cg-3-1` to `tasks_with_deviations` if `n > 0`. A clean transcription task is expected to report no deviation; do not manufacture one.

After the edits, run `cd /data/projects/wp-component-editor/ && rg '^\s*deviations: \[\]' .context/praxis/specs/content-generation/tasks/index.yaml` and confirm `cg-3-1` is not in the output if you recorded any deviation.

## Step 5 — Diagrams

The task's `diagrams` array in the index is `[]` — this task authors a standalone reference asset that does not appear in the content-piece-flow diagram. No diagram work is needed; state that explicitly and move on.

## Step 6 — Commit message

Craft a `[cg-3-1]: {type} - {summary}` message (type `feat` for authoring the reference asset), with a flowing-prose body noting the deliverable and any deviation. Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}`. Keep the first line under 72 characters. Do not run any git command.

## Step 7 — Process reflection and output

Write a brief process reflection to `{spec_path}/tasks/cg-3-1/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`, focused on friction reading the handoffs and updating the indexes. Return your results in the documentation-result handoff format (`.context/praxis/templates/handoff/documentation-result.md`): the session path, final task status, any top-level index fields updated, the commit message, the Assumption-Log notes block, and whether a deviation was recorded.
