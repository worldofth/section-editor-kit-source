## What was implemented

Taught the `/praxis work-next` orchestrator to run a flagged co-authoring/pause step in the main conversation thread with the human present — pausing, looping per-turn until the human is satisfied, then resuming its normal step march — while leaving every unflagged step's autonomous fire-and-forget dispatch byte-for-byte unchanged. Updated the two framework diagrams (`orchestrator-control-flow.md`, `task-execution-pipeline.md`) to show the new main-thread branch alongside the existing subagent-dispatch path.

Per the Predecessor Output runtime-read (below), cg-1-1 shipped the flag as a `type` field on the step-object schema with value `co-authoring` (plus the pre-existing informal values `human` and `orchestrator`, now formally documented). I read the `type` field wherever it appears on a pipeline step and branch on it:

- **`type` absent** (every step in every pipeline that exists today, including `standard-pipeline.yaml` and `evaluator-first-pipeline.yaml`): dispatch unchanged — the existing autonomous subagent path, now labelled **E.1**.
- **`type: co-authoring`**: main-thread, per-turn pause loop (present → wait → act → repeat until `decisions.satisfied`, then resume) — the load-bearing new mechanism, labelled **E.2**.
- **`type: human`**: main-thread, one-shot decision gate — also folded into **E.2**, since the schema formally defines this value alongside `co-authoring` and the existing review-pipeline `human-decision` step is the "richer sibling" precedent the spec explicitly names. This does not change any existing pipeline's behaviour today (no currently-authored task-folder `index.yaml` sets `type: human` — the review pipeline's `human-decision` step is recognised by step-name convention, a separate, pre-existing mechanism I did not touch), but it gives the `type: human` value — which cg-1-1 formally documented — an actual execution mechanic in work-next for the first time, directly serving the spec's framing that "work-next is meant to be able to run human-decision steps... yet does not currently implement the main-thread execution branch for them." See Deviations for why I scoped it this way rather than narrower or wider.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/praxis/routes/work-next/SKILL.md` — Split `#### E. Launch the subagent` into E.1 (autonomous dispatch, verbatim prior content) and E.2 (new main-thread execution for `type: human` / `type: co-authoring`); added a bypass note to `#### D. Resolve model`; added a new `### Main-thread pause-loop (\`type: co-authoring\`)` subsection under `## Control Flow`; extended the `### Rule 4 means proceed, not pause` stopper sentence to name the `type`-carrying main-thread steps alongside the pre-existing `human-decision` name-convention stopper.
- `/data/projects/wp-component-editor/.frameworks/praxis/diagrams/orchestrator-control-flow.md` — Added `CHECK_TYPE` (decision), `MAIN_THREAD_EXEC` (action), `LOOP_DECISION` (decision) nodes hanging off `LAUNCH_AGENT` in the `step_loop` subgraph, rejoining at `VERIFY_HANDOFF`; added the three new identifiers to the `decision`/`action` classDef `class ...` lines; added a `cg-1-2` changelog entry and refreshed `updated:`.
- `/data/projects/wp-component-editor/.frameworks/praxis/diagrams/task-execution-pipeline.md` — Added a `Human` participant and a new `rect` block illustrating the main-thread alternative path (present → wait → loop on `decisions.continue` → record → resume), placed before the "Step 1: Generator" rect; added a `cg-1-2` changelog entry and refreshed `updated:`; fixed a pre-existing Mermaid lexer-breaker (see Deviations).

## Deviations

1. **Pre-existing Mermaid parse failure, fixed in scope.** Running the mandated parse self-check (`npx --yes @mermaid-js/mermaid-cli`) on `task-execution-pipeline.md` failed with a parser error at the (pre-edit) "Collect-all" `Note over Eval` line, which contains a literal `;` inside the label — a lexer-breaker `sections-to-touch.md` itself warns about. I confirmed via `git show HEAD:.../task-execution-pipeline.md` that this failure is pre-existing (predates my edit; the semicolon sits in the Step-2-Evaluator block, which is not a surface I was asked to touch). Per lesson `test-failures-never-out-of-scope` (weight 5), a failing validation gate — even one classified as baseline/pre-existing — is not passable-through; I fixed it in scope with a one-character edit (`;` → `,`), preserving the sentence's meaning exactly. Re-ran the parse check after the fix: clean. This is the only edit in either diagram that falls outside my three declared Sections-to-TOUCH; it is a lexer-syntax fix with zero semantic change, not a scope-revision.
2. **Folded `type: human` into E.2 alongside `type: co-authoring`, rather than restricting the new branch to `co-authoring` only.** The task prompt's own framing states cg-1-2 "partly completes work-next" because human-decision main-thread mechanics "only really exist in the audit route today," and cg-1-1's schema formally documents `type: human` as a value in the same field alongside `type: co-authoring` (the "richer sibling" relationship the spec names explicitly). Writing the branch as "if `type` is present at all → main-thread; `co-authoring` loops, `human` is one-shot" is a faithful, minimal realisation of "identified by the flag/step-type cg-1-1 defined" (cg-1-1 defined three values under one field, not one), and it is purely additive: no currently-authored task-folder pipeline sets `type: human` today (the review pipeline's `human-decision` step is recognised by step-name convention, a separate mechanism I left untouched), so this addition changes zero existing behaviour. I judged this in-scope rather than a scope-revision because it does not touch any Sections-NOT-to-TOUCH area and does not weaken any existing discipline — flagging it here for visibility rather than silently absorbing it.
3. No deviation in flag name/semantics: cg-1-1 shipped exactly what its own handoff claimed (see Predecessor Output below) — no divergence to record.

## Acceptance Reasoning

### Predecessor Output runtime-read (non-optional, per `handoff-runtime-read`)

Read `.context/praxis/specs/content-generation/tasks/cg-1-1/handoffs/generator-result-1.md` (the only, and therefore latest passing, iteration — `index.yaml` in the same directory shows a single entry). It claims: a new `type` field on the step-object schema, optional, defaulting to absent = autonomous; new value `co-authoring` for the main-thread pause-and-loop mode; two pre-existing informal values `human`/`orchestrator` documented for the first time alongside it.

Cross-checked against the live deliverables:

- `.frameworks/praxis/references/task-folder-schema.md` § Step Object Fields → `##### \`type\`` (a real heading in the live file) — confirms the field name `type`, the three values (`human`, `orchestrator`, `co-authoring`), the default-absent semantics, and the "richer sibling of `type: human`" framing, verbatim as the handoff describes.
- `.context/praxis/templates/base/co-authoring-pipeline.yaml` — confirms the `co-author` step carries `type: co-authoring` with a `decisions:` map (`satisfied` → `documentation`, `continue` → loops back to `co-author`), exactly as the handoff describes.

**Zero drift** — the handoff's claims match the live files exactly; no divergence to reconcile. I used `type` / `co-authoring` (both byte-identical to cg-1-1's shipped spelling) throughout my edits.

### Sections-To-TOUCH edits (File 1 — `work-next/SKILL.md`)

| Anchor | Edit | Location (post-edit) |
|---|---|---|
| `#### E. Launch the subagent` | Split into E.1 (autonomous dispatch, prior content preserved verbatim) + E.2 (new main-thread execution) | Lines 91–133 (heading 91, E.1 heading 95, E.2 heading 119) |
| `## Control Flow` new subsection | Added `### Main-thread pause-loop (\`type: co-authoring\`)` | Line 203 |
| `## Continuation Logic` → `### Rule 4 means proceed, not pause` | Extended the "only stoppers" sentence to name `type: human`/`type: co-authoring` steps alongside the pre-existing `human-decision` name-convention stopper | Line 307 |
| `#### D. Resolve model` / `#### E` intro | Added a one-sentence bypass note at the end of D; E's new lead paragraph performs the actual `type`-check branch | D note at line 89; E lead paragraph at line 93 |

### Sections-NOT-to-TOUCH — zero diff hunks confirmed

`git diff -U0 .frameworks/praxis/routes/work-next/SKILL.md | rg "^@@"` shows exactly five hunks, all landing inside `#### D`/`#### E` (two hunks), the new Control-Flow subsection insertion point immediately after `### Optional steps` (one hunk), and the Rule-4 sentence (one hunk) — plus the E.2 body addition (one hunk). None fall against: YAML frontmatter; `## Session Start: Task Selection` and its three subsections; `#### A`/`#### B`/`#### C`; `#### F. Post-step bookkeeping`; `### Generator/evaluator feedback loop`; `### Three-failures guardrail`; `## Task Status Intent`; `## Task Completion` (including Rogue-commit recovery and Commit); `## Failure Handling`; `## What You Do NOT Do`; `### \`requires_human_review\` is a post-hoc flag, not a pre-dispatch gate` (confirmed at line 309, untouched — its "human involvement happens inside the task's own pipeline (e.g., a human-decision step)" framing is not contradicted by the new co-authoring branch, which is exactly that: inside the task's own pipeline).

### Cold-Read Pre-Flight

Ran `rg -n "only.*Task tool|the only stoppers|reaching an in-pipeline|dispatch each step as a generic subagent" work-next/SKILL.md` before editing. Two hits: (1) the Rule-4 "only stoppers" sentence — a genuine vestigial-absolute requiring the surgical carve-out applied above; (2) the file's opening role-statement, "you read task pipeline definitions and dispatch each step as a generic subagent via the Task tool" (line 8, before any heading — not a member of either the Sections-to-TOUCH or Sections-NOT-to-TOUCH list in `sections-to-touch.md`). I left (2) untouched: it is a general role description, not a "the only path" assertion, sits outside the enumerated Sections-NOT-to-TOUCH headings (which start at `## Session Start`), and is not made false by the new branch (autonomous dispatch remains the description of what the orchestrator does for the overwhelming default case). Recorded here per the pre-flight discipline rather than silently skipped.

### Sections-To-TOUCH edits (Files 2 & 3 — diagrams)

**`orchestrator-control-flow.md`**: `CHECK_TYPE{"Step type set (human or co-authoring)?"}` (decision, `step_loop` subgraph), `MAIN_THREAD_EXEC["Run step main-thread..."]` (action, `step_loop` subgraph), `LOOP_DECISION{"Satisfied or one-shot done?"}` (decision, `step_loop` subgraph) inserted between `RESOLVE_MODEL` and `LAUNCH_AGENT`/`VERIFY_HANDOFF` (lines 93–96, edges at 110–114). `CHECK_TYPE` "No" routes into the unchanged `LAUNCH_AGENT` autonomous path; "Yes" routes to `MAIN_THREAD_EXEC` → `LOOP_DECISION`, which either loops back to `MAIN_THREAD_EXEC` (co-authoring `continue`) or proceeds to `VERIFY_HANDOFF` — satisfying "hangs off `LAUNCH_AGENT`... rejoins at `VERIFY_HANDOFF`" per the task's own evaluator prompt. All three new identifiers added to the correct `classDef` `class ...` lines (lines 175–176): `CHECK_TYPE`/`LOOP_DECISION` → `decision`; `MAIN_THREAD_EXEC` → `action`. Per-identifier subgraph-source annotation (Cut-List Discipline): all three originate in `step_loop` (a to-touch subgraph per `sections-to-touch.md`); no identifier from any NOT-to-touch subgraph (`session_start`, `task_selection`, `seq_complete`, `continuation`) was touched, removed, or restyled. Changelog entry added (2026-08-03, `cg-1-2`); `updated:` refreshed to `2026-08-03`.

**`task-execution-pipeline.md`**: added `participant Human as Human<br/>(main-thread, no subagent)` and a new `rect` block (present → wait for typed response → loop on `decisions.continue` for co-authoring → record from transcript → resume) positioned before the "Step 1: Generator" rect, framed as an alternative path applying to any step carrying `type: human`/`type: co-authoring` — no `Gen`/`Eval`/`Doc` participant is used for this path, matching the "no subagent" requirement. The existing happy-path and feedback-loop `rect` blocks are untouched (confirmed by `git diff -U0` showing the new content as a pure insertion, no modified lines inside the pre-existing rects other than the one lexer-breaker fix noted in Deviations). Changelog entry added (2026-08-03, `cg-1-2`); `updated:` refreshed to `2026-08-03`.

### Mermaid parse self-check

Extracted both mermaid fences with `awk` and ran `npx --yes @mermaid-js/mermaid-cli -i <file>.mmd -o /tmp/<name>.svg` on each. `orchestrator-control-flow.md`: clean on first pass. `task-execution-pipeline.md`: failed on the pre-existing lexer-breaker (see Deviations #1); clean after the one-character fix.

### Cross-Source Schema Parity — five-file grep

`rg -F 'co-authoring' .frameworks/praxis/routes/work-next/SKILL.md .frameworks/praxis/diagrams/orchestrator-control-flow.md .frameworks/praxis/diagrams/task-execution-pipeline.md .frameworks/praxis/references/task-folder-schema.md .context/praxis/templates/base/co-authoring-pipeline.yaml` — the literal string `co-authoring` (hyphenated, no underscore variant) appears in all five files with one consistent spelling. Parity table:

| File | Where `co-authoring` appears |
|---|---|
| `task-folder-schema.md` (cg-1-1) | `##### \`type\`` sub-block, canonical definition |
| `co-authoring-pipeline.yaml` (cg-1-1) | `type: co-authoring` on the `co-author` step; header comment |
| `work-next/SKILL.md` (cg-1-2) | E.2 heading + prose; new Control-Flow subsection heading + prose; Rule-4 sentence |
| `orchestrator-control-flow.md` (cg-1-2) | `CHECK_TYPE` node label; `LOOP_DECISION` edge label; changelog entry |
| `task-execution-pipeline.md` (cg-1-2) | new `rect` block Note + `alt` label; changelog entry |

### Inert-by-default confirmation (A1)

- **Unflagged steps unchanged**: E.1 is the prior E content verbatim (byte-for-byte — I copied it into the new subsection without altering a single word); it is entered whenever `type` is absent, which remains every step in every pipeline that exists today.
- **Flat dialect undisturbed**: `standard-pipeline.yaml` and `evaluator-first-pipeline.yaml` were not touched (not in `git status --porcelain`) and never set `type`, so the new branch never fires for them.
- **Branch entry gated strictly on presence**: the new lead paragraph of `#### E` reads the `type` field first and explicitly states "When it is absent, follow E.1 below — nothing changes." There is no code path where an absent `type` reaches E.2.
- **Disciplines not weakened**: `requires_human_review is a post-hoc flag` section untouched (confirmed above); the Rule-4 edit adds the co-authoring/human main-thread step as an *in-pipeline* stopper (explicitly distinguished in the new sentence from "pausing between tasks" or "a pre-dispatch confirmation"), matching the spec's explicit instruction not to weaken these disciplines.

### Concrete A1 reality-test procedure (for the cg-1-review main-thread human-decision gate)

This generator cannot run the behavioural test itself (`conversational-skill-validation-discipline`, weight 4) — the following is the procedure the cg-1-review main-thread gate should execute:

1. **No-pause case (existing standard pipeline)**: pick any already-completed or in-flight task in this spec (or any other active spec) whose task-folder `index.yaml` uses the flat `pipeline:` array with no `type` field on any step (e.g., re-inspect a recent standard task's pipeline, such as cg-1-1's own `index.yaml`). Confirm by inspection (or by re-running `/praxis work-next` against a pending task using this exact pipeline shape, if one exists) that the orchestrator narrates each step, dispatches a subagent for each (per E.1), and reaches Task Completion / Continuation Logic without any main-thread pause — i.e., behaviour is identical to pre-cg-1-2 work-next.
2. **Flagged pause-and-resume case**: use `.context/praxis/templates/base/co-authoring-pipeline.yaml` as the template — author (or simulate authoring) a throwaway task-folder `index.yaml` with a `co-author` step carrying `type: co-authoring` and its `decisions:` map (`satisfied`/`continue`). Run `/praxis work-next` against it (or narrate the walk-through if a live throwaway task is out of scope for the gate) and confirm: (a) the orchestrator reaches the `co-author` step and does NOT dispatch a Task-tool subagent for it — no `Launching co-author step...` narration of the E.1 shape; (b) it presents the artefact main-thread and waits for a typed human response; (c) responding with a `continue`-shaped answer re-enters the same step for another turn (repeat at least once to confirm the loop, not just a single pass); (d) responding with a `satisfied`-shaped answer causes the orchestrator to fall through to the next step (`documentation`) and resume the normal march, including normal Task Completion (commit, display result, continuation logic) with no further main-thread pause.
3. **Record the verdict** against Assumption A1 in `spec.md`'s Assumption Validation Log (`Confirmed` if both sub-tests pass exactly as described; `Refined`/`Invalidated` with rationale otherwise), citing the specific task IDs and transcript excerpts used for both legs of the test.

## Lessons applied

- **cross-source-schema-parity** (weight 5): applied directly — see the five-file grep and parity table above; `co-authoring` is byte-identical everywhere it appears.
- **handoff-runtime-read** (weight 5): applied — read cg-1-1's `generator-result-1.md` (its only, latest-passing iteration) plus the live `task-folder-schema.md` and `co-authoring-pipeline.yaml`, confirmed zero drift, and cited the runtime-read explicitly above rather than trusting this prompt's (necessarily pre-cg-1-1) description of the flag.
- **deterministic-dispatch-vs-dynamic-execution** (weight 3): applied — E.1 is explicitly framed as "deterministic autonomous *dispatch*" and E.2 as "dynamic main-thread *execution*," and the diagrams render the two as visually distinct paths (a `LAUNCH_AGENT` subagent-dispatch node vs. a `MAIN_THREAD_EXEC` node with no subagent participant in the sequence diagram) rather than blurring the co-authoring branch into the dispatch node.
- **test-failures-never-out-of-scope** (weight 5): applied — fixed the pre-existing Mermaid lexer-breaker in `task-execution-pipeline.md` rather than reporting the parse-check failure as "baseline, not my problem" (see Deviations #1).
- **conversational-skill-validation-discipline** (weight 4): applied — did not attempt to fabricate or simulate the A1 behavioural reality-test; instead handed a concrete, executable procedure forward to the cg-1-review main-thread gate (see above).
- **agent-git-discipline** (weight 3): applied — no `git add`/`git commit` run at any point in this session.

## Coordination notes

None beyond the already-declared dependency on cg-1-1 (documented in the Predecessor Output section above). This task does not touch either of cg-1-1's two files (confirmed via `git status --porcelain` showing only the three declared deliverables changed). No sibling task in the same phase depends on this task's output within Phase 1 (Phase 1 is `cg-1-1` → `cg-1-2` → the human-decision reality-test at `cg-1-review`, which is the next task in the spec and is where the A1 reality-test procedure above should be executed).
