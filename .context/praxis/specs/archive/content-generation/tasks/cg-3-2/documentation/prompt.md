# Documentation — cg-3-2 (draft-de-AI co-authoring template)

You are the documentation step for a task whose generator was expected to make genuine design decisions (the loop phasing, the reviewer bundle composition, the `./content/{piece}/` draft and change-rationale-trail file conventions, the catalogue-registration wording). Treat this as a deviation-capable task: the generator may have diverged from the plan's sketch, and any such divergence must be recorded faithfully.

You do not modify source or the deliverable, do not run tests, do not make implementation decisions, and do not run `git` commands — the orchestrator commits after you return. Everything you need is in the prior handoffs.

## Inputs (from the orchestrator)

`spec_path` (`.context/praxis/specs/content-generation`), `task_id` (`cg-3-2`), `task_title`, `task_complexity`, the generator summary and its reported deviations, the evaluator results, `overall_status`, `last_session`, whether this was a retry, and the prescribed lesson (`conversational-skill-validation-discipline`).

## Step 1 — Write the progress session

Determine the next session number (`last_session + 1`) and write `{spec_path}/progress/session-{NNN}.md` (zero-padded to three digits). Never write to `/tmp/` or elsewhere — the file MUST land in the spec's `progress/` directory.

Use the deviation session shape from `.context/praxis/templates/session.md`: a Summary, the narrative of what was authored (the draft-de-ai co-authoring loop template, its blank-context read-only reviewer contract, the human-chooses-the-path mechanic, the change-rationale trail, the `./content` file conventions, and the `composition-diagram.md` catalogue registration), a `### Deviations from Plan` section (what the plan called for, what the generator actually did, why), a `### Disposition Shifts` section, and a `### Lessons Applied` section. Ground the entry in reality with `git status` and `git diff --stat`. Write flowing prose, not bullet fragments, except where a table is genuinely clearer.

In `### Lessons Applied`, name the prescribed lesson `conversational-skill-validation-discipline` with a one-line evidence pointer (that it was applied at the artefact-authoring level — the template ENCODES main-thread execution, the read-only Explore reviewer, and the rationale-trail exclusion — not at the behavioural-validation level, which is a downstream trigger). Add any universal lessons visibly present (`test-failures-never-out-of-scope`, `handoff-runtime-read`, `agent-git-discipline`, `out-of-scope-validation`) if the work exercised them. Under-citation is a Low review finding; over-citation costs nothing.

## Step 2 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, update `last_session`, and append the new entry (`number`, `timestamp`, `task_id: cg-3-2`, `task_title`, `status`, `type: deviation` if the generator reported a deviation else `type: implementation`, `file`, `lessons_applied`). Write the `.md` file first, then edit the index.

## Step 3 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Set the `cg-3-2` entry's `status` (`passed`/`failed` per `overall_status` or the orchestrator's `task_status_intent`), adjust `failure_count` and `last_failure_reason` accordingly, and append genuinely-applied lesson ids to the task's `lessons` only if load-bearing beyond what is already listed. Do NOT advance the top-level `current_phase` — the phase advances only when `cg-3-review` passes. Recompute `next_task` by the priority order (retry candidates with `failure_count < 3` → first pending task whose dependencies are all `passed`/`superseded`, by phase then position → else `null`); on a clean pass with cg-3-1 already passed, `next_task` should become `cg-3-review` (its dependencies cg-3-1 and cg-3-2 are both passed).

## Step 3a — Assumption Validation Log audit

Open `{spec_path}/spec.md` and confirm the `## Assumption Validation Log` section before recording anything — do not assert its absence unread. It is present (rows A1–A5). This task authors the draft-de-AI loop template but does not run it against a live piece, so it produces no evidence that closes a row. Record the explicit disposition in your handoff's Assumption-Log notes block: A5 ("a human-judgement stopping condition works as acceptance for a co-authoring step with no auto-evaluator") is the row this phase bears on, but it is validated by driving a real anchor draft through the loop (the spec's second review trigger), NOT by authoring the template — so A5 stays Pending. A1 and A2 stay Confirmed; A3 and A4 stay Pending. Do not flip any row.

## Step 4 — Record the deviation (if any)

If the generator reported a deviation, record it at both levels of `{spec_path}/tasks/index.yaml`. Append a per-deviation entry to the `cg-3-2` task's `deviations` array (`description`, `pre_approved`, `budget_counted`, optional `notes`/`rationale`). Then edit `meta.deviation_tracking`: count the entries with `budget_counted: true` (call it `n`), increment `current_count` by `n`, and add `cg-3-2` to `tasks_with_deviations` if `n > 0`. Pre-approved planner divergences (`pre_approved: true`, `budget_counted: false`) do not increment the counter.

Design-latitude choices the plan explicitly delegated (the loop phasing, the reviewer bundle composition, the `./content` draft and rationale-trail file names, the catalogue-entry wording) are `pre_approved: true` and `budget_counted: false` — the task's intended authoring latitude, not runtime scope expansion. A genuine runtime divergence (the generator had to depart from the create-next-tasks loop shape, or the angle artefact's live shape differed from what the prompt described and forced a reconciliation) is `budget_counted: true`.

After both edits, run `cd /data/projects/wp-component-editor/ && rg '^\s*deviations: \[\]' .context/praxis/specs/content-generation/tasks/index.yaml` and confirm `cg-3-2` is not in the output if you recorded any deviation.

## Step 5 — Diagrams

The task's `diagrams` array in the index is `[content-generation/content-piece-flow.md]`. Read `.context/praxis/diagrams/content-generation/content-piece-flow.md` and assess whether authoring the draft-de-ai loop template affects it. This task authors a template realising the draft-de-AI node of the flow; the likely disposition is a Minor additive update or a status refresh (the node moves from prescriptive toward implemented). If the draft-de-ai node's label or state needs refreshing, use `/mermaid-diagram update {path} "{description}"` and run the mermaid parse self-check afterward. If the change is more than additive, flag with `/mermaid-diagram update-status {path} outdated "cg-3-2: {reason}"`. When in doubt, flag for review.

## Step 6 — Commit message

Craft a `[cg-3-2]: {type} - {summary}` message (type `feat` for authoring the template and its catalogue registration), with a flowing-prose body noting the deliverable, the catalogue registration, and any deviation and its rationale. Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}`. Keep the first line under 72 characters. Do not run any git command.

## Step 7 — Process reflection and output

Write a brief process reflection to `{spec_path}/tasks/cg-3-2/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`, focused on friction reading the handoffs and updating the indexes. Return your results in the documentation-result handoff format (`.context/praxis/templates/handoff/documentation-result.md`): the session path, final task status, any top-level index fields updated, the commit message, the Assumption-Log notes block, and whether a deviation was recorded.
