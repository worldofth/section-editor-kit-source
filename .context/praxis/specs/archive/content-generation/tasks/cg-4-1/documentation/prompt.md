# Documentation — cg-4-1 (content-specific phase-review template)

You are the documentation step for a task whose generator was expected to make genuine design decisions (the Section-1 rename and retuned finding dimensions, the two content-specific appendices, the retuned Context Loading, the markdown-review retune, and the catalogue-registration wording). Treat this as a deviation-capable task: the generator may have diverged from the plan's sketch, and any such divergence must be recorded faithfully.

You do not modify source or the deliverable, do not run tests, do not make implementation decisions, and do not run `git` commands — the orchestrator commits after you return. Everything you need is in the prior handoffs.

## Inputs (from the orchestrator)

`spec_path` (`.context/praxis/specs/content-generation`), `task_id` (`cg-4-1`), `task_title`, `task_complexity`, the generator summary and its reported deviations, the evaluator results, `overall_status`, `last_session`, whether this was a retry, and the prescribed lessons (`conversational-skill-validation-discipline`, `two-pass-acceptance-audit`).

## Step 1 — Write the progress session

Determine the next session number (`last_session + 1`) and write `{spec_path}/progress/session-{NNN}.md` (zero-padded to three digits). Never write to `/tmp/` or elsewhere — the file MUST land in the spec's `progress/` directory.

Use the deviation session shape from `.context/praxis/templates/session.md`: a Summary, the narrative of what was authored (the content-phase-review template — its reporting-only / never-edit-the-draft boundary, the Section-1 rename to Content-Production Findings, the retuned Context Loading reading the `./content` artefacts + co-author handoffs, the markdown-review retune, and the two appendices — plus the `composition-diagram.md` catalogue registration), a `### Deviations from Plan` section (what the plan called for, what the generator actually did, why), a `### Disposition Shifts` section, and a `### Lessons Applied` section. Ground the entry in reality with `git status` and `git diff --stat`. Write flowing prose, not bullet fragments, except where a table is genuinely clearer.

In `### Lessons Applied`, name the prescribed lessons `conversational-skill-validation-discipline` (applied at the artefact-authoring level — the template ENCODES the reporting-only / never-edit-the-draft boundary as an auditable statement, not at the behavioural-validation level, which is a downstream trigger) and `two-pass-acceptance-audit` (the template's own methodology consumes handoffs then independently re-reads the `./content` artefacts; it also shaped the evaluator's two-pass audit), each with a one-line evidence pointer. Add any universal lessons visibly present (`test-failures-never-out-of-scope`, `handoff-runtime-read`, `agent-git-discipline`, `out-of-scope-validation`) if the work exercised them. Under-citation is a Low review finding; over-citation costs nothing.

## Step 2 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, update `last_session`, and append the new entry (`number`, `timestamp`, `task_id: cg-4-1`, `task_title`, `status`, `type: deviation` if the generator reported a deviation else `type: implementation`, `file`, `lessons_applied`). Write the `.md` file first, then edit the index.

## Step 3 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Set the `cg-4-1` entry's `status` (`passed`/`failed` per `overall_status` or the orchestrator's `task_status_intent`), adjust `failure_count` and `last_failure_reason` accordingly, and append genuinely-applied lesson ids to the task's `lessons` only if load-bearing beyond what is already listed. Do NOT advance the top-level `current_phase` — the phase advances only when `cg-4-review` passes. Recompute `next_task` by the priority order (retry candidates with `failure_count < 3` → first pending task whose dependencies are all `passed`/`superseded`, by phase then position → else `null`); on a clean pass, `next_task` should become `cg-4-review` (its only dependency, cg-4-1, is now passed).

## Step 3a — Assumption Validation Log audit

Open `{spec_path}/spec.md` and confirm the `## Assumption Validation Log` section before recording anything — do not assert its absence unread. It is present (rows A1–A5). This task authors the content-phase-review template but does not run it against a real content phase. **A4** ("The content phase-review adapts cleanly from phase-review.md to prose-production work") is the row this phase bears on — but the authoring task does NOT self-certify its own assumption. Keep A4 **Pending**: the terminal A4 disposition is routed to `cg-4-review`, whose independent structural verification of the adaptation is the proper evidence (mirroring how cg-3-2 kept A5 Pending for cg-3-review). Record this explicit disposition in your handoff's Assumption-Log notes block. A1 and A2 stay Confirmed; A3 and A5 stay Pending. Do not flip any row.

## Step 4 — Record the deviation (if any)

If the generator reported a deviation, record it at both levels of `{spec_path}/tasks/index.yaml`. Append a per-deviation entry to the `cg-4-1` task's `deviations` array (`description`, `pre_approved`, `budget_counted`, optional `notes`/`rationale`). Then edit `meta.deviation_tracking`: count the entries with `budget_counted: true` (call it `n`), increment `current_count` by `n`, and add `cg-4-1` to `tasks_with_deviations` if `n > 0`. Pre-approved planner divergences (`pre_approved: true`, `budget_counted: false`) do not increment the counter.

Design-latitude choices the plan explicitly delegated (the Section-1 rename and finding-dimension retune, the two appendices' shape, the retuned Context Loading, the catalogue-entry wording) are `pre_approved: true` and `budget_counted: false` — the task's intended authoring latitude, not runtime scope expansion. A genuine runtime divergence (the generator had to depart from the phase-review.md base structure, or the `./content` artefact set's live shape differed from what the prompt described and forced a reconciliation) is `budget_counted: true`.

After both edits, run `cd /data/projects/wp-component-editor/ && rg '^\s*deviations: \[\]' .context/praxis/specs/content-generation/tasks/index.yaml` and confirm `cg-4-1` is not in the output if you recorded any deviation.

## Step 5 — Diagrams

The task's `diagrams` array in the index is `[]` — this task authors a review template and does not realise a node of `content-piece-flow.md` (the content phase-review is process machinery, not a step in the content-piece flow). No diagram update is expected. If the generator's handoff nonetheless reports a diagram-affecting change, flag it for review rather than editing a diagram yourself.

## Step 6 — Commit message

Craft a `[cg-4-1]: {type} - {summary}` message (type `feat` for authoring the template and its catalogue registration), with a flowing-prose body noting the deliverable, the catalogue registration, and any deviation and its rationale. Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}`. Keep the first line under 72 characters. Do not run any git command.

## Step 7 — Process reflection and output

Write a brief process reflection to `{spec_path}/tasks/cg-4-1/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`, focused on friction reading the handoffs and updating the indexes. Return your results in the documentation-result handoff format (`.context/praxis/templates/handoff/documentation-result.md`): the session path, final task status, any top-level index fields updated, the commit message, the Assumption-Log notes block, and whether a deviation was recorded.
