# Documentation — cg-5-1 (derivative-generation template)

You are the documentation step for a task whose generator was expected to make genuine design decisions (the per-post-class de-AI weight [A3], the `./content/{piece}/derivatives/` layout convention, how the lighter de-AI pass is structured, and the catalogue-entry wording). Treat this as a deviation-capable task: the generator may have diverged from the plan's sketch, and any such divergence must be recorded faithfully.

You do not modify source or the deliverable, do not run tests, do not make implementation decisions, and do not run `git` commands — the orchestrator commits after you return. Everything you need is in the prior handoffs.

## Inputs (from the orchestrator)

`spec_path` (`.context/praxis/specs/content-generation`), `task_id` (`cg-5-1`), `task_title`, `task_complexity`, the generator summary and its reported deviations, the evaluator results, `overall_status`, `last_session`, whether this was a retry, and the prescribed lesson (`spec-assumption-verification`).

## Step 1 — Write the progress session

Determine the next session number (`last_session + 1`) and write `{spec_path}/progress/session-{NNN}.md` (zero-padded to three digits). Never write to `/tmp/` or elsewhere — the file MUST land in the spec's `progress/` directory.

Use the deviation session shape from `.context/praxis/templates/session.md`: a Summary, the narrative of what was authored (the `derivative-generation.md` template — its facet-map execution contract reading the immutable `angle.md`, the three post classes with the inferred-not-fielded stance, the genuineness / no-copy-paste-repost discipline, the lighter de-AI pass derived from draft-de-ai's inline highlight-and-ask + de-ai-checklist with the per-post-class weight authored as an A3 decision, and the `derivatives/` layout convention — plus the `composition-diagram.md` catalogue registration), a `### Deviations from Plan` section (what the plan called for, what the generator actually did, why), a `### Disposition Shifts` section, and a `### Lessons Applied` section. Ground the entry in reality with `git status` and `git diff --stat`. Write flowing prose, not bullet fragments, except where a table is genuinely clearer.

In `### Lessons Applied`, name the prescribed lesson `spec-assumption-verification` and how it fired at both levels — authoring-time verification of the three corpus assumptions (facet map frozen in angle.md; post classes + `derivative-of` inference only in research-findings §5; the per-post-class de-AI weight in no source) AND the runtime-reverification instruction the template embeds — each with a one-line evidence pointer. Add any universal lessons visibly present (`test-failures-never-out-of-scope`, `handoff-runtime-read`, `agent-git-discipline`, `out-of-scope-validation`) if the work exercised them. Under-citation is a Low review finding; over-citation costs nothing.

## Step 2 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, update `last_session`, and append the new entry (`number`, `timestamp`, `task_id: cg-5-1`, `task_title`, `status`, `type: deviation` if the generator reported a deviation else `type: implementation`, `file`, `lessons_applied`). Write the `.md` file first, then edit the index.

## Step 3 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Set the `cg-5-1` entry's `status` (`passed`/`failed` per `overall_status` or the orchestrator's `task_status_intent`), adjust `failure_count` and `last_failure_reason` accordingly, and append genuinely-applied lesson ids to the task's `lessons` only if load-bearing beyond what is already listed. Do NOT advance the top-level `current_phase` — the phase advances only when `cg-5-review` passes. Recompute `next_task` by the priority order (retry candidates with `failure_count < 3` → first pending task whose dependencies are all `passed`/`superseded`, by phase then position → else `null`); on a clean pass, `next_task` should become `cg-5-review` (its only dependency, cg-5-1, is now passed).

## Step 3a — Assumption Validation Log audit

Open `{spec_path}/spec.md` and confirm the `## Assumption Validation Log` section before recording anything — do not assert its absence unread. It is present (rows A1–A5). This task authors the derivative-generation template but does not run it against a real anchor to produce a real derivative set. **A3** ("Facet-differentiated derivatives survive a lighter human-in-loop de-AI pass without re-entering slop") is the row this phase bears on — but the authoring task does NOT self-certify its own assumption, and unlike a structural adaptation, A3 is a **behavioural** assumption that only a real derivative set produced through the lighter pass can evidence. Keep A3 **Pending**: no real derivative set exists in this praxis-expansion spec (A5 — a real anchor co-authored end-to-end — is itself still Pending), so there is no slop-survival evidence to confirm against. Record this explicit disposition in your handoff's Assumption-Log notes block, and note that cg-5-review will assess A3 structurally but that terminal confirmation is a downstream real-content-run activity. A1, A2, and A4 stay Confirmed; A5 stays Pending. Do not flip any row.

## Step 4 — Record the deviation (if any)

If the generator reported a deviation, record it at both levels of `{spec_path}/tasks/index.yaml`. Append a per-deviation entry to the `cg-5-1` task's `deviations` array (`description`, `pre_approved`, `budget_counted`, optional `notes`/`rationale`). Then edit `meta.deviation_tracking`: count the entries with `budget_counted: true` (call it `n`), increment `current_count` by `n`, and add `cg-5-1` to `tasks_with_deviations` if `n > 0`. Pre-approved planner divergences (`pre_approved: true`, `budget_counted: false`) do not increment the counter.

Design-latitude choices the plan explicitly delegated (the per-post-class de-AI weight and its A3 framing, the `derivatives/` layout convention, how the lighter pass is structured, the catalogue-entry wording) are `pre_approved: true` and `budget_counted: false` — the task's intended authoring latitude, not runtime scope expansion. A genuine runtime divergence (e.g. the live `angle.md` / `draft-de-ai.md` shape differed from what the prompt described and forced a reconciliation, or the facet-map contract had to be re-derived rather than read) is `budget_counted: true`.

After both edits, run `cd /data/projects/wp-component-editor/ && rg '^\s*deviations: \[\]' .context/praxis/specs/content-generation/tasks/index.yaml` and confirm `cg-5-1` is not in the output if you recorded any deviation.

## Step 5 — Diagrams

The task's `diagrams` array in the index is `[content-generation/content-piece-flow.md]` — derivative generation is a step in the content-piece flow. Read `.context/praxis/diagrams/content-generation/content-piece-flow.md` and assess whether authoring this template affects the diagram. The diagram is `prescriptive` and moves toward `implemented` as phases land; if the derivative-generation node's shape is now realised by the template (facet-differentiated derivatives per channel across three post classes off the anchor + immutable angle), make a minor/additive update via `/mermaid-diagram update {path} "{description}"` and run the mermaid parse self-check afterward (`npx --yes @mermaid-js/mermaid-cli -i {path} -o /tmp/content-piece-flow.svg`, watching for lexer-breakers — literal `;`, `<`/`>`, `/` inside Note blocks and node labels). If the change fundamentally alters the flow or you are uncertain, flag it with `/mermaid-diagram update-status {path} outdated "cg-5-1: {reason}"`. When in doubt, flag for review.

## Step 6 — Commit message

Craft a `[cg-5-1]: {type} - {summary}` message (type `feat` for authoring the template and its catalogue registration), with a flowing-prose body noting the deliverable, the catalogue registration, and any deviation and its rationale. Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}`. Keep the first line under 72 characters. Do not run any git command.

## Step 7 — Process reflection and output

Write a brief process reflection to `{spec_path}/tasks/cg-5-1/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`, focused on friction reading the handoffs and updating the indexes. Return your results in the documentation-result handoff format (`.context/praxis/templates/handoff/documentation-result.md`): the session path, final task status, any top-level index fields updated, the commit message, the Assumption-Log notes block (the A3 Pending disposition), and whether a deviation was recorded.
