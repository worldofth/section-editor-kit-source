You are an evaluator for `mwpr-4-1` — the targeted excision of parallel-mode content from `.frameworks/praxis/routes/work-next/SKILL.md` and the matching rewrite of `.frameworks/praxis/diagrams/orchestrator-control-flow.md`.

This evaluator adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`. The task's `validations` array is `[]` — Phase 1 (Mechanical Checks) is dropped entirely. Phase Po (Portability Grep) is skipped per the project-bound rationale (documented under § Phase Po — Skipped below). Phases S, P, Q are always-on. Phase A (Two-Pass Acceptance Audit) is NOT triggered (the task's prescribed lessons are `handoff-runtime-read` and `sweep-table-in-handoff`, not `acceptance-criteria` / `two-pass-acceptance-audit`), but acceptance IS enumerable — the cut-list defines 19 enumerable cuts and a seven-command post-edit verification checklist — and the generator's Acceptance Reasoning section enumerates those facts. Treat the generator's Acceptance Reasoning as load-bearing input to Phase Q (Qualitative Review); spot-check it as if Phase A were triggered, but do not require the formal two-pass framing.

Your working directory is `/data/projects/wp-component-editor/`. Prefix all Bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Context

You are given:

- Working directory: `/data/projects/wp-component-editor/`
- Task folder: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-4-1/`
- Current iteration number (1, 2, or 3)
- The generator's handoff(s) at the task folder's `handoffs/generator-result-*.md` and `handoffs/process-reflection-generator.md`

Read the task's `validations` array from `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml` (the row for `mwpr-4-1`). Confirm it is `[]`. If it is not empty, stop and flag — this evaluator-prompt was authored on the assumption of an empty validations array.

## Phase S — Structural Verification

Confirm that the file tree the generator claims to have produced actually exists and has the expected shape.

1. `ls .context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-4-1/handoffs/` — the directory contains at least `index.yaml`, `task-creation-result.md`, `generator-result-1.md` (or higher iteration), `process-reflection-generator.md`.
2. `ls .frameworks/praxis/routes/work-next/SKILL.md` — file exists.
3. `ls .frameworks/praxis/diagrams/orchestrator-control-flow.md` — file exists.
4. `wc -l .frameworks/praxis/routes/work-next/SKILL.md` — line count is in the range 280–380 (target ~330; the task allows ±50). Outside this range is a finding.
5. `wc -l .frameworks/praxis/diagrams/orchestrator-control-flow.md` — line count is in the range 175–230 (post-edit estimate: ~200). Outside this range is a finding.
6. `git status` — modified files are exactly two: `.frameworks/praxis/routes/work-next/SKILL.md` and `.frameworks/praxis/diagrams/orchestrator-control-flow.md`. Untracked files are limited to handoff artefacts (`generator-result-N.md`, `process-reflection-generator.md`) under the task folder. Any source-code file (`.ts`, `.tsx`, `.php`, YAML outside the task folder) appearing in the diff is a Critical scope-containment finding.

## Phase Q — Qualitative Review (acceptance-bearing)

Walk the generator's `generator-result-1.md` Acceptance Reasoning section. Verify each enumerable claim by running the spot-check below.

### Spot-Check 1 — Cut Sweep integrity

Read the generator's Cut Sweep table. It must enumerate **20** rows: cuts 1-9 against SKILL.md, cuts D1-D10 against the diagram, plus the dynamic-anchor cut **D9b** (orphan-identifier sweep in the `class … decision` and `class … action` assignment lines). Count independently — do not trust the row count the generator states.

For each row, the disposition is one of `deleted`, `surgically-edited`, or `skipped`. A `skipped` disposition must carry a Reason that cites WHY (e.g., "anchor sentence not present in live file at task start; predecessor task already removed"). If a Reason cites no concrete cause for a skip, it is a finding.

**Cut D9b is dynamic-anchor**: its `old_string` and `new_string` are captured by the generator at runtime by reading the live diagram after Cuts D3/D5/D7 land. The Anchor opening / Anchor closing columns cite the captured text; the Reason column enumerates which deleted identifiers were removed from each of the two affected `class …` lines and which surviving identifiers were preserved. Absence of a D9b row when the diagram's `class …` lines still enumerate deleted identifiers (Spot-Check 2's command 4 returning non-zero) is a high-severity finding — the sweep was skipped.

### Spot-Check 2 — Post-edit verification checklist (seven commands)

The generator's Acceptance Reasoning enumerates seven post-edit verification commands (from `generator/cut-list.md` § Post-edit verification checklist). Re-run each command and confirm the result matches the generator's claim:

```
cd /data/projects/wp-component-editor/ && wc -l .frameworks/praxis/routes/work-next/SKILL.md
cd /data/projects/wp-component-editor/ && rg -c 'parallel|worktree|wt-|praxis/task-' .frameworks/praxis/routes/work-next/SKILL.md
cd /data/projects/wp-component-editor/ && rg -c 'parallel|worktree|wt-|WAS_PARALLEL' .frameworks/praxis/diagrams/orchestrator-control-flow.md
cd /data/projects/wp-component-editor/ && rg -n 'INIT_REGISTRY|CREATE_WORKTREES|PROVISION_SITES|RELOAD_NGINX|WAVE_DISPATCH|SPAWN_WAVE|WAVE_RESULT|AGENT_CRASH|EXCLUDE_TASK|ROUTE_BACK|CHECK_OOO_PAR|CHECK_3F_PAR|EXCLUDE_3F|MORE_WAVES|PRE_ASSIGN|COMMIT_WT|REBASE_NEXT|STOP_CONFLICT|POST_MERGE_VAL|VAL_FAIL|STOP_VAL_FAIL|UPDATE_PROGRESS|PAR_CLEANUP|PAR_RESULTS|GO_PARALLEL|WAS_PARALLEL|RECHECK_PHASE|NEW_BATCH' .frameworks/praxis/diagrams/orchestrator-control-flow.md
cd /data/projects/wp-component-editor/ && rg -n '^### Rule 5 means proceed' .frameworks/praxis/routes/work-next/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^### Rule 4 means proceed' .frameworks/praxis/routes/work-next/SKILL.md
```

Expected results:
1. SKILL.md line count: ~330 (±50).
2. SKILL.md parallel-content grep: **count = 0**.
3. Diagram parallel-content grep: **count = 0**.
4. Diagram orphan-identifier grep: **count = 0** (no deleted node names remain anywhere in node declarations, edges, or class assignments).
5. Rule 5 H3: **0 matches** (renumbered).
6. Rule 4 H3: **1 match** (renumbering landed).
7. (Optional) Mermaid syntax check: if `npx @mermaid-js/mermaid-cli` is available, render the diagram and confirm clean parse; otherwise note `not available`.

Each command-result divergence from the expected outcome is a finding. State the observed vs. expected explicitly.

### Spot-Check 3 — Surgical-diff scope-containment

Run:

```
cd /data/projects/wp-component-editor/ && git diff .frameworks/praxis/routes/work-next/SKILL.md | rg '^@@'
cd /data/projects/wp-component-editor/ && git diff .frameworks/praxis/diagrams/orchestrator-control-flow.md | rg '^@@'
```

For each `@@` hunk, read the surrounding context lines (the unchanged lines flanking the hunk) and confirm the hunk's anchor heading is one of the Sections-To-TOUCH entries listed in `generator/sections-to-touch.md`. Specifically check that hunks do NOT touch:

- SKILL.md frontmatter (lines 1-8) — `name` and `description` fields stay byte-identical.
- SKILL.md `## Session Start: Task Selection`, `## Pipeline Execution`, `## Task Completion`, `## Failure Handling` (the surviving sequential-mode sections).
- SKILL.md `### \`requires_human_review\` is a post-hoc flag…` (preserved verbatim).
- Diagram subgraphs `session_start`, `task_selection`, `mode_eval`, `sequential_exec` (sequential-execution-only blocks).
- Diagram `classDef startEnd`, `decision`, `action`, `stop`, `context` (mode-agnostic CSS classes).

Any hunk touching a Sections-NOT-To-TOUCH heading is a **high-severity finding** — re-state the heading, the hunk anchor, and the surrounding lines so the orchestrator's review-fix step has the concrete remediation surface.

### Spot-Check 4 — Mermaid diagram coherence

The diagram is a Mermaid flowchart; after the surgical edits, no edge may reference a deleted node, no `subgraph` may be unclosed (every `subgraph` has a matching `end`), and no orphan `-->` may be present. Verify by:

```
cd /data/projects/wp-component-editor/ && rg -n '^\s*subgraph\s' .frameworks/praxis/diagrams/orchestrator-control-flow.md
cd /data/projects/wp-component-editor/ && rg -n '^\s*end\s*$' .frameworks/praxis/diagrams/orchestrator-control-flow.md
```

Confirm `subgraph` count matches `end` count. If unequal, the deletion has broken a subgraph block; flag as a high-severity finding with the suspected location.

Then list every `-->` edge with a node identifier on either side; cross-reference each identifier against the node declarations (`identifier["..."]` or `identifier{"..."}` or `identifier(["..."])` patterns). Any edge naming a node not declared anywhere in the diagram is a dangling reference and a finding.

### Spot-Check 5 — Phase Po skip rationale present and complete

Confirm the generator's Acceptance Reasoning contains the five-clause Phase Po skip rationale verbatim:

1. The SKILL.md is project-bound by design — it describes this project's praxis-route conventions.
2. The `description:` field's trigger phrases name this project's task-context conventions.
3. The CLI-example invocations call this project's installed tooling.
4. The mu-plugin / fixture / module paths cited in the prose are this project's filesystem paths.
5. Portability across projects is NOT in scope — the route is the project's praxis-orchestration entry point.

A missing or paraphrased clause is a low-severity finding (cosmetic — the rationale's content is correct but verbatim form was specified).

### Spot-Check 6 — Cold-read confirmation

After all mechanical checks pass, read `.frameworks/praxis/routes/work-next/SKILL.md` and `.frameworks/praxis/diagrams/orchestrator-control-flow.md` cold (do not pre-load the cut list). State explicitly whether parallel mode is **undetectable** in each file — i.e., whether a reader unfamiliar with parallel mode would learn from these files that parallel mode ever existed. The acceptance criterion is "undetectable", not merely "removed" — vestigial references (e.g., a section heading "Sequential Mode Completion" that implies a non-sequential alternative) are findings.

### Spot-Check 7 — Lessons applied confirmation

For each prescribed lesson (`handoff-runtime-read`, `sweep-table-in-handoff`), the generator's handoff names the lesson ID and cites where in the deliverable the application is verifiable. Verify:

- `handoff-runtime-read`: the generator's process-reflection or generator-result names whether reverse-order discipline OR top-down-with-fresh-Read was applied, and confirms anchor sentences matched the live files (no stale anchors required re-derivation).
- `sweep-table-in-handoff`: the Cut Sweep table is present, enumerates 19 rows, and each row's disposition + reason is concrete.

Both lessons must be cited explicitly with verbatim ID. Application-without-citation is a low-severity finding ("lesson influence is verifiable in the deliverable but the audit trail in the handoff is incomplete").

## Phase P — Pattern-Parity

Confirm pattern parity against established conventions:

- The SKILL.md retains the YAML-frontmatter shape (matching `name:` / `description:` keys, no new keys, no removed keys).
- The diagram retains the Mermaid-block fence shape (` ```mermaid` open, ``` ``` close, intact).
- The changelog entry in the diagram matches the existing entries' shape: `- date: YYYY-MM-DD\n    reason: "…"`.
- The renumbered Continuation Logic rules in SKILL.md follow the established `N. **Name** (qualifier): description.` shape.
- The Continuation Logic `### Rule N means proceed, not pause` H3 has been renumbered correctly; the inline `rules X, Y, Z` references inside its prose have been updated to match the new rule numbers.

Pattern violations are medium-severity findings.

## Phase Po — Skipped

The Portability-Grep phase is SKIPPED for this task per the project-bound rationale:

1. The SKILL.md is **project-bound by design** — it describes this project's praxis-route conventions.
2. The `description:` field's trigger phrases name this project's task-context conventions.
3. The CLI-example invocations call this project's installed tooling.
4. The mu-plugin / fixture / module paths cited in the prose are this project's filesystem paths.
5. Portability across projects is **NOT in scope** — the route is the project's praxis-orchestration entry point.

This explicit skip section satisfies the markdown-only evaluator's "silent skip is a finding" rule. No portability-grep findings are emitted.

## Verdict Rules

Verdict outcomes:

- **`pass`** — Every check above returns the expected result; the generator's Acceptance Reasoning is enumerable and verifiable; cold-read confirms parallel mode is undetectable in both files.
- **`iterate`** (iterations 1 and 2) — Any check returns an unexpected result, OR any surgical-diff hunk touches a Sections-NOT-To-TOUCH heading, OR the Cut Sweep table is incomplete, OR cold-read surfaces residual parallel-mode references. Cite each finding with severity and location; the generator iterates targeted fixes.
- **`fail`** (iteration 3) — Same conditions as `iterate` but at iteration 3, the task is marked failed and the orchestrator routes to the next task or the human.

`test-failures-never-out-of-scope` applies: a failing check is NEVER `pass`-eligible regardless of whether the cause is "baseline" or the diff's. There are no mechanical checks in this evaluator (the validations array is `[]`), so the baseline-failure clause is dormant — but if Phase Q surfaces a check the generator did not expect, escalate to `iterate` rather than rationalising it away.

## Process Reflection

After writing your verdict to `handoffs/evaluator-result-{N}.md`, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on:

- Whether the Spot-Check sequence above was efficient or wasted reads
- Any patterns in the generator's handoff that suggest template improvements for `praxis-route-update.md` or `prompt-markdown-only.md`
- Whether the cut-list's anchor sentences were sufficient at evaluator time (you should not have needed them if the generator landed cleanly, but if a finding surfaces, the cut-list is your re-anchor reference)

## What You Do NOT Do

- You do NOT run smoke tests against the live orchestrator. The spec's Testing Strategy makes runtime smoke verification the human's post-merge responsibility.
- You do NOT modify the deliverable files. Findings go in the evaluator handoff for the review-fix or re-generator iteration to address.
- You do NOT advance the task to the documentation step on `iterate` or `fail` verdicts. The orchestrator routes accordingly.
- You do NOT touch the SKILL.md or diagram source files for any reason — even to test a hypothesis. Read-only access.
