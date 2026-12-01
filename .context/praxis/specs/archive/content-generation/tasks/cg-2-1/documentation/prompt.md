# Documentation — cg-2-1 (translate-to-angle template + angle-artefact schema + `./content` convention)

You are the documentation step for a task whose generator was expected to make genuine design decisions (the angle-artefact schema shape, the corpus-bundle selection, the seam-reconciliation rule, the `./content/{piece}/` layout). Treat this as a deviation-capable task: the generator may have diverged from the plan's sketch, and any such divergence must be recorded faithfully.

You do not modify source or the deliverable, do not run tests, do not make implementation decisions, and do not run `git` commands — the orchestrator commits after you return. Everything you need is in the prior handoffs.

## Inputs (from the orchestrator)

`spec_path` (`.context/praxis/specs/content-generation`), `task_id` (`cg-2-1`), `task_title`, `task_complexity`, the generator summary and its reported deviations, the evaluator results, `overall_status`, `last_session`, whether this was a retry, and the prescribed lessons (`spec-assumption-verification`, `cross-source-schema-parity`).

## Step 1 — Write the progress session

Determine the next session number (`last_session + 1`) and write `{spec_path}/progress/session-{NNN}.md` (zero-padded to three digits). Never write to `/tmp/` or elsewhere — the file MUST land in the spec's `progress/` directory.

Use the deviation session shape from `.context/praxis/templates/session.md`: a Summary, the narrative of what was authored (the translate-to-angle template, the angle-artefact schema and where it lives, the `./content` convention), a `### Deviations from Plan` section (what the plan called for, what the generator actually did, why), a `### Disposition Shifts` section, and a `### Lessons Applied` section. Ground the entry in reality with `git status` and `git diff --stat`. Write flowing prose, not bullet fragments, except where a table is genuinely clearer.

In `### Lessons Applied`, name every load-bearing lesson the work actually applied — the two prescribed (`spec-assumption-verification`, `cross-source-schema-parity`) with a one-line evidence pointer each, plus any universal lessons visibly present (`test-failures-never-out-of-scope`, `handoff-runtime-read`, `agent-git-discipline`, `out-of-scope-validation`) if the work exercised them. Under-citation is a Low review finding; over-citation costs nothing.

## Step 2 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, update `last_session`, and append the new entry (`number`, `timestamp`, `task_id: cg-2-1`, `task_title`, `status`, `type: deviation` if the generator reported a deviation else `type: implementation`, `file`, `lessons_applied`). Write the `.md` file first, then edit the index, so the index never points at a missing file.

## Step 3 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Set the `cg-2-1` entry's `status` (`passed`/`failed` per `overall_status` or the orchestrator's `task_status_intent`), adjust `failure_count` and `last_failure_reason` accordingly, and append genuinely-applied lesson ids to the task's `lessons` only if they were load-bearing beyond what is already listed. Update the top-level `current_phase` if `cg-2-1`'s phase exceeds it (it will not here — Phase 2 review advances the phase, not this task). Recompute `next_task` by the priority order (retry candidates with `failure_count < 3` → first pending task whose dependencies are all `passed`/`superseded`, by phase then position → else `null`); on a clean pass, `next_task` should become `cg-2-review`.

## Step 3a — Assumption Validation Log audit

Open `{spec_path}/spec.md` and confirm the `## Assumption Validation Log` section before recording anything — do not assert its absence unread. It is present (rows A1–A5). This task produces no evidence that closes a row: A2 ("the marketing cycle briefing is the authoritative reconciliation of the corpus seams") is the row this phase bears on, but it is validated by the phase-review reality-test, not by authoring the template. Record the explicit disposition in your handoff's Assumption-Log notes block: A2 remains Pending (cg-2-1 authors the reconciliation rule; cg-2-review is where the seam reconciliation is checked against the corpus), A1 stays Confirmed, A3–A5 stay Pending as later-phase instruments. Do not flip any row.

## Step 4 — Record the deviation (if any)

If the generator reported a deviation, record it at both levels of `{spec_path}/tasks/index.yaml`. Append a per-deviation entry to the `cg-2-1` task's `deviations` array (`description`, `pre_approved`, `budget_counted`, optional `notes`/`rationale` per the canonical shape). Then edit `meta.deviation_tracking`: count the entries with `budget_counted: true` (call it `n`), increment `current_count` by `n`, and add `cg-2-1` to `tasks_with_deviations` if `n > 0`. Pre-approved planner divergences (`pre_approved: true`, `budget_counted: false`) do not increment the counter.

Design-latitude choices the plan explicitly delegated (the exact angle-artefact key set, whether the schema lives in-template or in a sibling reference, the piece-folder layout) are `pre_approved: true` and `budget_counted: false` — they are the task's intended authoring latitude, not runtime scope expansion. A genuine runtime divergence (the generator had to depart from the corpus bundle, or discovered a seam the plan did not name) is `budget_counted: true`.

After both edits, run `cd /data/projects/wp-component-editor/ && rg '^\s*deviations: \[\]' .context/praxis/specs/content-generation/tasks/index.yaml` and confirm `cg-2-1` is not in the output if you recorded any deviation.

## Step 5 — Diagrams

The task's `diagrams` array in the index is `[content-generation/content-piece-flow.md]`. Read `.context/praxis/diagrams/content-generation/content-piece-flow.md` and assess whether authoring the translate-to-angle template affects it. This task authors a template, it does not change the flow's control structure, so the likely disposition is No impact or a Minor additive update; if translate-to-angle's node in the flow needs a label refresh, use `/mermaid-diagram update {path} "{description}"` and run the mermaid parse self-check afterward. If the change is more than additive, flag with `/mermaid-diagram update-status {path} outdated "cg-2-1: {reason}"`. When in doubt, flag for review.

## Step 6 — Commit message

Craft a `[cg-2-1]: {type} - {summary}` message (type `feat` for authoring the template, or `feat`/`chore` as fits), with a flowing-prose body noting the deliverable and any deviation and its rationale. Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}`. Keep the first line under 72 characters. Do not run any git command.

## Step 7 — Process reflection and output

Write a brief process reflection to `{spec_path}/tasks/cg-2-1/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`, focused on friction reading the handoffs and updating the indexes. Return your results in the documentation-result handoff format (`.context/praxis/templates/handoff/documentation-result.md`): the session path, final task status, any top-level index fields updated, the commit message, the Assumption-Log notes block, and whether a deviation was recorded.
