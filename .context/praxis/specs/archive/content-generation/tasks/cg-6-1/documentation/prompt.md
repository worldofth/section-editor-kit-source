# Documentation — cg-6-1 (log-emit template)

You are the documentation step for a task whose generator was expected to make genuine design decisions (the coined `probe:` / `engagement:` key shapes and their AI-structured/human-added split, the per-piece `race-stage` assignment framing, how the cycle-tier legibility check is structured, the calendar-piece slug/naming convention, and the catalogue-entry wording). Treat this as a deviation-capable task: the generator may have diverged from the plan's sketch, and any such divergence must be recorded faithfully.

You do not modify source or the deliverable, do not run tests, do not make implementation decisions, and do not run `git` commands — the orchestrator commits after you return. Everything you need is in the prior handoffs.

## Inputs (from the orchestrator)

`spec_path` (`.context/praxis/specs/content-generation`), `task_id` (`cg-6-1`), `task_title`, `task_complexity`, the generator summary and its reported deviations, the evaluator results, `overall_status`, `last_session`, whether this was a retry, and the prescribed lessons (`cross-source-schema-parity`, `spec-assumption-verification`).

## Step 1 — Write the progress session

Determine the next session number (`last_session + 1`) and write `{spec_path}/progress/session-{NNN}.md` (zero-padded to three digits). Never write to `/tmp/` or elsewhere — the file MUST land in the spec's `progress/` directory.

Use the deviation session shape from `.context/praxis/templates/session.md`: a Summary, the narrative of what was authored (the `log-emit.md` template — its two coordinated emissions mirroring `calendar-piece.md` and `log.md`, the coined `probe:` / `engagement:` keys with the AI-structured/human-added split, the cycle-tier legibility check against the live `review` route, the emit-only boundary + closed-month guard, and the two-spelling reconciliation between the underscored derivative working file and the hyphenated marketing tree — plus the `composition-diagram.md` catalogue registration), a `### Deviations from Plan` section (what the plan called for, what the generator actually did, why), a `### Disposition Shifts` section, and a `### Lessons Applied` section. Ground the entry in reality with `git status` and `git diff --stat`. Write flowing prose, not bullet fragments, except where a table is genuinely clearer.

In `### Lessons Applied`, name BOTH prescribed lessons and how each fired. For `cross-source-schema-parity`: the emission shapes mirror the marketing `calendar-piece.md` / `log.md` templates (and the `review` route's Element 2 read keys) byte-for-byte, with canonical-source pin sentences and the `rg -F` self-check that caught (or confirmed the absence of) hyphen-vs-underscore drift — and the deliberate, documented cross-surface split (underscored working-file `derivative_of:` vs hyphenated marketing-tree `derivative-of`). For `spec-assumption-verification`: both levels — authoring-time verification of the five assumptions (subject/cycle-scoped paths; the two-spelling split; `race-stage` set-not-read; the one-record-tiers-read-subsets model; the emit-only boundary + closed-month guard) AND the runtime-reverification instruction the template embeds — each with a one-line evidence pointer. Add any universal lessons visibly present (`test-failures-never-out-of-scope`, `handoff-runtime-read`, `agent-git-discipline`, `out-of-scope-validation`) if the work exercised them. Under-citation is a Low review finding; over-citation costs nothing.

## Step 2 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, update `last_session`, and append the new entry (`number`, `timestamp`, `task_id: cg-6-1`, `task_title`, `status`, `type: deviation` if the generator reported a deviation else `type: implementation`, `file`, `lessons_applied`). Write the `.md` file first, then edit the index.

## Step 3 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Set the `cg-6-1` entry's `status` (`passed`/`failed` per `overall_status` or the orchestrator's `task_status_intent`), adjust `failure_count` and `last_failure_reason` accordingly, and append genuinely-applied lesson ids to the task's `lessons` only if load-bearing beyond what is already listed. Do NOT advance the top-level `current_phase` — the phase advances only when `cg-6-review` passes. Recompute `next_task` by the priority order (retry candidates with `failure_count < 3` → first pending task whose dependencies are all `passed`/`superseded`, by phase then position → else `null`); on a clean pass, `next_task` should become `cg-6-review` (its only dependency, cg-6-1, is now passed).

## Step 3a — Assumption Validation Log audit

Open `{spec_path}/spec.md` and confirm the `## Assumption Validation Log` section before recording anything — do not assert its absence unread. It is present (rows A1–A5). This task authors the log-emit template but does not run it to produce a real emission. Phase 6 (Log-emit) bears on **none of A1–A5 directly** — A1 (inert flag) is Confirmed, A2 (cycle-briefing reconciliation) is Confirmed, A3 (derivative slop-survival) is Pending, A4 (content phase-review adapts) is Confirmed, A5 (stopping condition) is Pending, and log-emit's emit-only boundary is not one of the five tracked rows. Record in your handoff's Assumption-Log notes block that this phase closes no AVL row: **A1, A2, A4 stay Confirmed; A3, A5 stay Pending.** Do not flip any row. (Note: the spec's Acceptance Criteria require all five AVL rows to reach a terminal status by spec close; A3 and A5 reaching terminal status is a later-phase / full-spec-review concern, not this phase's.)

## Step 4 — Record the deviation (if any)

If the generator reported a deviation, record it at both levels of `{spec_path}/tasks/index.yaml`. Append a per-deviation entry to the `cg-6-1` task's `deviations` array (`description`, `pre_approved`, `budget_counted`, optional `notes`/`rationale`). Then edit `meta.deviation_tracking`: count the entries with `budget_counted: true` (call it `n`), increment `current_count` by `n`, and add `cg-6-1` to `tasks_with_deviations` if `n > 0`. Pre-approved planner divergences (`pre_approved: true`, `budget_counted: false`) do not increment the counter.

Design-latitude choices the plan explicitly delegated (the coined-key shapes and the AI-structured/human-added split, the per-piece `race-stage` assignment framing, how the cycle-tier legibility check is structured, the calendar-piece slug/naming convention, the catalogue-entry wording) are `pre_approved: true` and `budget_counted: false` — the task's intended authoring latitude, not runtime scope expansion. A genuine runtime divergence (e.g. the live `calendar-piece.md` / `log.md` shape or the `log` / `review` route boundaries differed from what the prompt described and forced a reconciliation) is `budget_counted: true`.

After both edits, run `cd /data/projects/wp-component-editor/ && rg '^\s*deviations: \[\]' .context/praxis/specs/content-generation/tasks/index.yaml` and confirm `cg-6-1` is not in the output if you recorded any deviation.

## Step 5 — Diagrams

The task's `diagrams` array in the index is `[content-generation/content-piece-flow.md]` — log-emit is a step in the content-piece flow. Read `.context/praxis/diagrams/content-generation/content-piece-flow.md` and assess whether authoring this template affects the diagram. The diagram is `prescriptive` and moves toward `implemented` as phases land; if the log-emit node's shape is now realised by the template (two coordinated emit-only records into the marketing tree off the anchor/derivatives), make a minor/additive update via `/mermaid-diagram update {path} "{description}"` and run the mermaid parse self-check afterward (`npx --yes @mermaid-js/mermaid-cli -i {path} -o /tmp/content-piece-flow.svg`, watching for lexer-breakers — literal `;`, `<`/`>`, `/` inside Note blocks and node labels). If the change fundamentally alters the flow or you are uncertain, flag it with `/mermaid-diagram update-status {path} outdated "cg-6-1: {reason}"`. When in doubt, flag for review.

## Step 6 — Commit message

Craft a `[cg-6-1]: {type} - {summary}` message (type `feat` for authoring the template and its catalogue registration), with a flowing-prose body noting the deliverable, the catalogue registration, and any deviation and its rationale. Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}`. Keep the first line under 72 characters. Do not run any git command.

## Step 7 — Process reflection and output

Write a brief process reflection to `{spec_path}/tasks/cg-6-1/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`, focused on friction reading the handoffs and updating the indexes. Return your results in the documentation-result handoff format (`.context/praxis/templates/handoff/documentation-result.md`): the session path, final task status, any top-level index fields updated, the commit message, the Assumption-Log notes block (the no-row-closed disposition), and whether a deviation was recorded.
