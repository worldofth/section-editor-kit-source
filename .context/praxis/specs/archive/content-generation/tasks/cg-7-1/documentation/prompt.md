# Documentation — cg-7-1 (cross-posting template)

You are the documentation step for a task whose generator was expected to make genuine design decisions (the manifest's shape and framing, its storage location and filename under `./content/{piece}/`, how per-derivative placements are expressed, and how the probe→article→derivative slotting motion is presented as placement guidance). Treat this as a deviation-capable task: the generator may have diverged from the plan's sketch, and any such divergence must be recorded faithfully.

You do not modify source or the deliverable, do not run tests, do not make implementation decisions, and do not run `git` commands — the orchestrator commits after you return. Everything you need is in the prior handoffs.

## Inputs (from the orchestrator)

`spec_path` (`.context/praxis/specs/content-generation`), `task_id` (`cg-7-1`), `task_title`, `task_complexity`, the generator summary and its reported deviations, the evaluator results, `overall_status`, `last_session`, whether this was a retry, and the prescribed lessons (none — Phase 7 prescribes no lessons).

## Step 1 — Write the progress session

Determine the next session number (`last_session + 1`) and write `{spec_path}/progress/session-{NNN}.md` (zero-padded to three digits). Never write to `/tmp/` or elsewhere — the file MUST land in the spec's `progress/` directory.

Use the deviation session shape from `.context/praxis/templates/session.md`: a Summary, the narrative of what was authored (the `cross-posting.md` template — the manual-assist "what to post, where" manifest pairing each derivative with its channel placement, the per-derivative placement rows drawing lane guidance from the live editorial-calendar session, the post-class-aware placement reflecting the probe→article→derivative slotting motion, the manual-assist boundary that never posts / schedules / emits into the marketing tree, and the local `./content/{piece}/` storage convention — plus the `composition-diagram.md` catalogue registration), a `### Deviations from Plan` section (what the plan called for, what the generator actually did, why), a `### Disposition Shifts` section, and a `### Lessons Applied` section. Ground the entry in reality with `git status` and `git diff --stat`. Write flowing prose, not bullet fragments, except where a table is genuinely clearer.

In `### Lessons Applied`, Phase 7 prescribes no lessons — record that explicitly, and name the two light disciplines the generator embedded: the runtime re-read of the live editorial-calendar lanes (the manifest reads the live lanes rather than freezing them, the same template-author-embeds-runtime-reverification instinct cg-2-1 / cg-6-1 applied) and the channel-name consistency check (the manifest's channels match the derivative `channel:` values and the live lanes). Add any universal lessons visibly present (`test-failures-never-out-of-scope`, `handoff-runtime-read`, `agent-git-discipline`, `out-of-scope-validation`) if the work exercised them. Under-citation is a Low review finding; over-citation costs nothing.

## Step 2 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, update `last_session`, and append the new entry (`number`, `timestamp`, `task_id: cg-7-1`, `task_title`, `status`, `type: deviation` if the generator reported a deviation else `type: implementation`, `file`, `lessons_applied`). Write the `.md` file first, then edit the index.

## Step 3 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Set the `cg-7-1` entry's `status` (`passed`/`failed` per `overall_status` or the orchestrator's `task_status_intent`), adjust `failure_count` and `last_failure_reason` accordingly, and append genuinely-applied lesson ids to the task's `lessons` only if load-bearing beyond what is already listed (the array starts empty; add nothing unless the work genuinely exercised a lesson). Do NOT advance the top-level `current_phase` — the phase advances only when `cg-7-review` passes. Recompute `next_task` by the priority order (retry candidates with `failure_count < 3` → first pending task whose dependencies are all `passed`/`superseded`, by phase then position → else `null`); on a clean pass, `next_task` should become `cg-7-review` (its only dependency, cg-7-1, is now passed).

## Step 3a — Assumption Validation Log audit

Open `{spec_path}/spec.md` and confirm the `## Assumption Validation Log` section before recording anything — do not assert its absence unread. It is present (rows A1–A5). This task authors the cross-posting template but does not run it to produce a real manifest. Phase 7 (Cross-posting) bears on **none of A1–A5 directly** — A1 (inert flag) is Confirmed, A2 (cycle-briefing reconciliation) is Confirmed, A3 (derivative slop-survival) is Pending, A4 (content phase-review adapts) is Confirmed, A5 (stopping condition) is Pending, and cross-posting's manual-assist manifest is not one of the five tracked rows. Record in your handoff's Assumption-Log notes block that this phase closes no AVL row: **A1, A2, A4 stay Confirmed; A3, A5 stay Pending.** Do not flip any row. (Note: the spec's Acceptance Criteria require all five AVL rows to reach a terminal status by spec close; A3 and A5 reaching terminal status is a full-spec-review concern — `cg-review-full` — not this phase's.)

## Step 4 — Record the deviation (if any)

If the generator reported a deviation, record it at both levels of `{spec_path}/tasks/index.yaml`. Append a per-deviation entry to the `cg-7-1` task's `deviations` array (`description`, `pre_approved`, `budget_counted`, optional `notes`/`rationale`). Then edit `meta.deviation_tracking`: count the entries with `budget_counted: true` (call it `n`), increment `current_count` by `n`, and add `cg-7-1` to `tasks_with_deviations` if `n > 0`. Pre-approved planner divergences (`pre_approved: true`, `budget_counted: false`) do not increment the counter.

Design-latitude choices the plan explicitly delegated (the manifest's shape and framing, its storage location and filename, how per-derivative placements are expressed, how the slotting motion is presented) are `pre_approved: true` and `budget_counted: false` — the task's intended authoring latitude, not runtime scope expansion. A genuine runtime divergence (e.g. the live `editorial-calendar-v1.md` lanes or the cg-5-1 derivative-file shape differed from what the prompt described and forced a reconciliation) is `budget_counted: true`.

One planner divergence is already known at authoring time and should be recorded as `pre_approved: true`, `budget_counted: false` even if the generator does not re-raise it: the task-creation step dropped the plan's named context file `repurposing-engine-v1.md` (project-plan.md line 203) from cg-7-1's read list in favour of `editorial-calendar-v1.md` (the channel lanes) plus `derivative-generation.md` (the derivative set). This is the more accurate reading — the plan's own Pattern line (line 198) already says to read the channel lanes from `editorial-calendar-v1.md`, and `repurposing-engine-v1.md` holds a genuineness-discipline session rather than a derivative set to place. Record this substitution in the session's `### Deviations from Plan` (or a Disposition note) so the audit trail shows the context-list change was deliberate, not an oversight.

After both edits, run `cd /data/projects/wp-component-editor/ && rg '^\s*deviations: \[\]' .context/praxis/specs/content-generation/tasks/index.yaml` and confirm `cg-7-1` is not in the output if you recorded any deviation.

## Step 5 — Diagrams

The task's `diagrams` array in the index is `[]` — cross-posting is the lightest step and cg-7-1 was not assigned a diagram to update. The through-line diagram `.context/praxis/diagrams/content-generation/content-piece-flow.md` carries the cross-posting node as part of the overall flow, but earlier phases' documentation steps have been moving it toward `implemented` as their nodes landed; cross-posting is a terminal manual-assist node off the derivative set. If you judge that authoring this template realises the cross-posting node's shape enough to warrant a minor/additive update, make it via `/mermaid-diagram update {path} "{description}"` and run the mermaid parse self-check afterward (`npx --yes @mermaid-js/mermaid-cli -i {path} -o /tmp/content-piece-flow.svg`, watching for lexer-breakers — literal `;`, `<`/`>`, `/` inside Note blocks and node labels). If nothing architectural changed or you are uncertain, leave the diagram to the phase review / spec-close `update-status`. When in doubt, flag for review rather than editing.

## Step 6 — Commit message

Craft a `[cg-7-1]: {type} - {summary}` message (type `feat` for authoring the template and its catalogue registration), with a flowing-prose body noting the deliverable, the catalogue registration, and any deviation and its rationale. Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}`. Keep the first line under 72 characters. Do not run any git command.

## Step 7 — Process reflection and output

Write a brief process reflection to `{spec_path}/tasks/cg-7-1/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`, focused on friction reading the handoffs and updating the indexes. Return your results in the documentation-result handoff format (`.context/praxis/templates/handoff/documentation-result.md`): the session path, final task status, any top-level index fields updated, the commit message, the Assumption-Log notes block (the no-row-closed disposition), and whether a deviation was recorded.
