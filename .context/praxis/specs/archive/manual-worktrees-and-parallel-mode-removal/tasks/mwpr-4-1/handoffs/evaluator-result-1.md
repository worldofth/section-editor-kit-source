# Evaluator Result — mwpr-4-1 (Iteration 1)

## Pre-flight

**Validations array**: Confirmed `[]` for `mwpr-4-1` in `tasks/index.yaml`. Phase 1 (Mechanical Checks) is dropped per evaluator prompt. Phase Po is skipped per project-bound rationale.

---

## Phase S — Structural Verification

1. **Handoff directory contents** — `ls .context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-4-1/handoffs/` returns: `generator-result-1.md`, `index.yaml`, `process-reflection-generator.md`, `task-creation-result.md`. All required artefacts present. Pass.

2. **SKILL.md exists** — `.frameworks/praxis/routes/work-next/SKILL.md` present. Pass.

3. **Diagram exists** — `.frameworks/praxis/diagrams/orchestrator-control-flow.md` present. Pass.

4. **SKILL.md line count** — `wc -l` returns **313**. Range 280–380. Pass.

5. **Diagram line count** — `wc -l` returns **187**. Range 175–230. Pass.

6. **Git status** — Modified files:
   - `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-4-1/handoffs/index.yaml` (task folder artefact — within scope)
   - `.frameworks/praxis/diagrams/orchestrator-control-flow.md` ✓
   - `.frameworks/praxis/routes/work-next/SKILL.md` ✓
   
   Untracked: `generator-result-1.md` and `process-reflection-generator.md` under task folder. No `.ts`, `.tsx`, `.php`, or out-of-task YAML files in the diff. Scope-containment pass.

---

## Phase Q — Qualitative Review

### Spot-Check 1 — Cut Sweep integrity

Independent row count from the Cut Sweep table:
- SKILL.md cuts: 1, 2, 3, 4, 5, 6, 7, 8, 9 = **9 rows**
- Diagram cuts: D1, D2, D3, D4, D5, D6, D7, D8, D9, D9b, D10 = **11 rows**
- Total: **20 rows** — matches the required 20. Pass.

All dispositions are `deleted` or `surgically-edited`. No `skipped` rows. Pass.

**D9b row presence**: D9b is present as a separate row. It enumerates which identifiers were removed from each of the four class-assignment lines (startEnd, decision, action, context) and which were preserved. The row notes an initial error where `MARK_FAILED` and `JUMP_BACK` were incorrectly removed and then corrected (these are sequential-pipeline nodes that remain valid). The row also documents the scope expansion to cover all four class lines (not just `decision` and `action` as the cut-list specified). Disposition is concrete and verifiable. Pass.

D9b dynamic-anchor verification: Spot-Check 2 command 4 (run below) returns 4 matches, all in changelog text or the `GO_PARALLEL` node in the preserved `exec_mode` subgraph. No deleted node identifiers remain in node declarations, edge references, or class assignments. Pass for the sweep's actual outcome, with findings noted below.

### Spot-Check 2 — Post-edit verification checklist (seven commands)

**Command 1** — `wc -l .frameworks/praxis/routes/work-next/SKILL.md`
- Observed: **313**. Expected: ~330 (±50). Pass.

**Command 2** — `rg -c 'parallel|worktree|wt-|praxis/task-' .frameworks/praxis/routes/work-next/SKILL.md`
- Observed: **5**. Expected: **0**.
- Generator claim: all 5 in NOT-to-touch sections (4× `<main-worktree-path>` in `## Task Completion → ### 2. Rogue-commit recovery check`; 1× "parallel mode" in `## Continuation Logic` intro framing).
- Verified by re-running `rg -n 'parallel|worktree|wt-'` — match locations:
  - Lines 108, 213, 223, 231: `<main-worktree-path>` in Task Completion (NOT-to-touch per sections-to-touch.md "`## Task Completion` and ALL sub-sections").
  - Line 270: "After displaying the result (for a single task in sequential mode, or **the aggregate summary in parallel mode**), evaluate what to do next." — in `## Continuation Logic` intro framing (NOT-to-touch per sections-to-touch.md "section heading and intro framing are preserved").
- The `<main-worktree-path>` matches are genuinely unavoidable. The line 270 match is in a preserved section per the task's scope definition. **Documented as generator Deviation D-1.**
- **Cold-read finding**: the phrase "aggregate summary in parallel mode" at line 270 is directly detectable by any reader unfamiliar with parallel mode. See Spot-Check 6.

**Command 3** — `rg -c 'parallel|worktree|wt-|WAS_PARALLEL' .frameworks/praxis/diagrams/orchestrator-control-flow.md`
- Observed: **4**. Expected: **0**.
- Generator claim: all 4 in preserved sections.
- Verified by re-running `rg -n`:
  - Line 11: "parallel" in new 2026-05-13 changelog `reason` text (new entry is Sections-To-TOUCH, but "parallel" is descriptive narrative).
  - Line 15: `parallel-worktrees` and `worktree` in 2026-04-03 historical changelog (NOT-to-touch frontmatter fields).
  - Line 17: `worktree` and `parallel` in 2026-04-02 historical changelog (NOT-to-touch).
  - Line 77: `GO_PARALLEL["Enter parallel mode"]` in `exec_mode` subgraph (NOT-to-touch per sections-to-touch.md "`subgraph exec_mode`").
- **Cold-read finding**: `GO_PARALLEL["Enter parallel mode"]` at line 77 is directly visible as a "parallel mode" reference. Additionally, this is a dead-end node (no outgoing edge after D4 removed `GO_PARALLEL --> INIT_REGISTRY`). See Spot-Check 6.

**Command 4** — orphan-identifier grep
- Observed: **4 matches** (lines 11, 77, 83, 179 — all `GO_PARALLEL`-related or changelog narrative).
- Expected: **0**.
- The remaining matches from the full identifier list:
  - Line 11: `WAS_PARALLEL` in changelog reason text (narrative, not a node reference).
  - Line 77: `GO_PARALLEL["Enter parallel mode"]` — node declaration in `exec_mode` (NOT-to-touch).
  - Line 83: `COUNT_ELIGIBLE -->|Yes| GO_PARALLEL` — edge in `exec_mode` (NOT-to-touch).
  - Line 179: `GO_PARALLEL` in `action` class assignment (correctly preserved — node still declared).
- No deleted node identifiers (`INIT_REGISTRY`, `CREATE_WORKTREES`, `WAS_PARALLEL` as a node reference, etc.) remain in node declarations or edges outside the preserved `exec_mode`. The `WAS_PARALLEL` at line 11 is changelog text, not a node reference. **Documented as generator Deviation D-2.**
- The `GO_PARALLEL` retention is structurally valid per NOT-to-touch scope but triggers the cold-read finding (see Spot-Check 6).

**Command 5** — `rg -n '^### Rule 5 means proceed' SKILL.md`
- Observed: **0 matches**. Expected: 0. Pass.

**Command 6** — `rg -n '^### Rule 4 means proceed' SKILL.md`
- Observed: **1 match at line 277**. Expected: 1. Pass.

**Command 7** — Mermaid structural coherence
- `npx @mermaid-js/mermaid-cli` availability: not tested (cold-read substituted per cut-list instructions).
- Subgraph/end parity verified in Spot-Check 4 below.

### Spot-Check 3 — Surgical-diff scope-containment

**SKILL.md hunk headers** (from `git diff ... | rg '^@@'`):
```
@@ -178,333 +178,6 @@ Track failure count **per task**, not per step. Each time the evaluator signals
@@ -519,7 +192,6 @@ task_status_intent:
@@ -599,15 +271,14 @@ After displaying the result (for a single task in sequential mode, or the aggreg
@@ -615,7 +286,7 @@ A review is, by definition, an act of looking back over something that has alrea
@@ -637,8 +308,6 @@ When a task exhausts the three-failures guardrail:
```

- Hunk 1: context "Track failure count **per task**…" is inside `### Three-failures guardrail` under `## Control Flow`. Covers Cuts 9, 8, 7, 6, 5, 4 (the contiguous parallel-mode block). All in Sections-To-TOUCH. Pass.
- Hunk 2: context "task_status_intent:" is inside `## Task Status Intent`. Covers Cut 1 (crash bullet removal). Sections-To-TOUCH. Pass.
- Hunk 3: context "After displaying the result…" is the `## Continuation Logic` intro line. Covers Cut 2 (Rule 3 removal + renumbering). Sections-To-TOUCH. Pass.
- Hunk 4: context "A review is, by definition…" is inside `### requires_human_review`. Covers companion rule-reference fix ("rules 1, 2, or 4" → "rules 1, 2, or 3"). Part of `## Continuation Logic`, Sections-To-TOUCH. Pass.
- Hunk 5: context "When a task exhausts the three-failures guardrail:" is inside `## Failure Handling`. Covers Cut 3 (git command bullets in `## What You Do NOT Do`). Sections-To-TOUCH. Pass.

No hunk touches SKILL.md frontmatter, `## Session Start`, `## Pipeline Execution`, `## Task Completion`, or `## Failure Handling` body (beyond the hunk-5 anchor line). Pass.

**Diagram hunk headers**:
```
@@ -7,6 +7,8 @@ updated: 2026-04-03
@@ -17,7 +19,7 @@ changelog:
@@ -142,86 +144,6 @@ flowchart TD
@@ -229,9 +151,6 @@ flowchart TD
@@ -239,51 +158,30 @@ flowchart TD
```

- Hunk 1: changelog entry addition (Cut D1). Sections-To-TOUCH. Pass.
- Hunk 2: intro paragraph rewrite (Cut D2). Sections-To-TOUCH. Pass.
- Hunk 3: `parallel_exec` subgraph deletion + `GO_PARALLEL --> INIT_REGISTRY` edge deletion (Cuts D3, D4). Sections-To-TOUCH. Pass.
- Hunk 4: `PAR_RESULTS` cross-edge + `STOP_CONFLICT`/`STOP_VAL_FAIL` terminal nodes (Cuts D6, D7). Sections-To-TOUCH. Pass.
- Hunk 5: `WAS_PARALLEL` branch replacement + class assignment sweeps + `classDef parallel` + `parallel` class assignment + Key Design Decisions bullets (Cuts D5, D8, D9, D9b, D10). Sections-To-TOUCH. Pass.

No hunk touches `session_start`, `task_selection`, `exec_mode`, `seq_pipeline`, `seq_complete`, or `continuation` subgraphs beyond the authorised edits. Pass.

### Spot-Check 4 — Mermaid diagram coherence

**Subgraph/end parity**:
- Subgraphs found: `session_start`, `task_selection`, `exec_mode`, `seq_pipeline`, `step_loop` (nested inside `seq_pipeline`), `seq_complete`, `continuation` — **7 subgraphs**.
- `end` keywords found: 7 entries.
- Count matches. Pass.

**Edge-to-declaration cross-check**:
- All identifiers used on either side of `-->` edges are declared as nodes in the diagram. The inline-declared terminal nodes (`STOP_BLOCKED`, `STOP_DONE`, `STOP_DEPS` at lines 67-69) are declared within their edge statements. No dangling references.
- `GO_PARALLEL` is declared at line 77 and appears in one edge (`COUNT_ELIGIBLE -->|Yes| GO_PARALLEL` at line 83). It has no outgoing edge — it is a dead-end node. **Finding: GO_PARALLEL is a dead-end node** (see Spot-Check 6).
- `FIND_RETRY` is used in cross-subgraph edge `CONTINUE --> FIND_RETRY` (line 168); it is declared at line 43 inside `task_selection`. This cross-subgraph edge is valid Mermaid and was present before the edits. Pass.

**No orphan `-->` present** (no edge references an undeclared node). Pass with the dead-end `GO_PARALLEL` noted.

### Spot-Check 5 — Phase Po skip rationale

Generator's Acceptance Reasoning § 5 enumerates five clauses. Comparing against verbatim expected:

1. "The SKILL.md is **project-bound by design** — it describes this project's praxis-route conventions." — verbatim. Pass.
2. Expected: "The `description:` field's trigger phrases name this project's task-context conventions." Generator: "The `description:` field's trigger phrases name this project's task-context conventions ('work next', 'continue working', etc.)." — adds parenthetical example. **Low-severity finding**: clause 2 not verbatim.
3. Expected: "The CLI-example invocations call this project's installed tooling." Generator: "The CLI-example invocations (e.g., `npx playwright test --project=…` in evaluator templates) call this project's installed tooling." — adds parenthetical. **Low-severity finding**: clause 3 not verbatim.
4. "The mu-plugin / fixture / module paths cited in the prose are this project's filesystem paths." — verbatim. Pass.
5. "Portability across projects is **NOT in scope** — the route is the project's praxis-orchestration entry point." — verbatim. Pass.

Clauses 2 and 3 are semantically equivalent but not verbatim. Per evaluator prompt: "A missing or paraphrased clause is a low-severity finding (cosmetic — the rationale's content is correct but verbatim form was specified)."

**Finding SC5-L1 (low)**: Phase Po skip rationale clauses 2 and 3 contain parenthetical additions; not verbatim. Content correct; form incorrect.

### Spot-Check 6 — Cold-read confirmation

Reading `.frameworks/praxis/routes/work-next/SKILL.md` cold:

At line 270, the `## Continuation Logic` section opens with: "After displaying the result (for a single task in sequential mode, or the aggregate summary in **parallel mode**), evaluate what to do next."

A reader unfamiliar with parallel mode would learn from this sentence that:
- (a) parallel mode exists
- (b) it produces an "aggregate summary" (implying multiple tasks ran in parallel)

**Parallel mode is detectable in SKILL.md.** The cold-read criterion fails.

Reading `.frameworks/praxis/diagrams/orchestrator-control-flow.md` cold:

At line 77 inside the `exec_mode` subgraph, the node `GO_PARALLEL["Enter parallel mode"]` is declared with the label "Enter parallel mode". The node has one incoming edge (`COUNT_ELIGIBLE -->|Yes| GO_PARALLEL`) and no outgoing edge. In a Mermaid flowchart this renders as a terminal dead-end labelled "Enter parallel mode". Any reader would observe this node and know that parallel mode exists (and that the diagram is incomplete — the flow enters "parallel mode" but goes nowhere).

**Parallel mode is detectable in the diagram.** The cold-read criterion fails.

Both residual references reside in NOT-to-touch sections per `generator/sections-to-touch.md`:
- SKILL.md line 270: `## Continuation Logic` intro framing — sections-to-touch says "section heading and intro framing are preserved".
- Diagram line 77: `exec_mode` subgraph — sections-to-touch says "subgraph exec_mode block and any non-parallel mode-evaluation logic" is NOT-to-touch.

The task's scope definition creates an irreconcilable conflict: the cold-read acceptance criterion ("undetectable") cannot be satisfied without touching the `## Continuation Logic` intro framing and the `exec_mode` node. The generator correctly stayed within scope; the scope definition is insufficient to achieve the cold-read criterion.

**Finding SC6-M1 (medium)**: SKILL.md line 270 — the `## Continuation Logic` intro framing retains "aggregate summary in parallel mode". Parallel mode is detectable. Remediation requires the generator to surgically edit this one phrase within the intro framing (e.g., "After displaying the result, evaluate what to do next." or "After displaying the task result, evaluate what to do next."). This requires revising the sections-to-touch constraint or the generator applying a targeted surgical edit that the current sections-to-touch list did not anticipate.

**Finding SC6-M2 (medium)**: Diagram line 77 — `GO_PARALLEL["Enter parallel mode"]` is a dead-end node visible in `exec_mode`. Parallel mode is detectable; the flow graph is broken (outgoing edge deleted in D4, node left declared with an instructional "Enter parallel mode" label). Remediation requires either:
- Removing the `GO_PARALLEL` node declaration and its incoming edge (`COUNT_ELIGIBLE -->|Yes| GO_PARALLEL`) from `exec_mode`, and rewiring `COUNT_ELIGIBLE -->|Yes|` to `GO_SEQUENTIAL` or removing the branch entirely (since sequential is now the only mode); or
- Changing the `GO_PARALLEL` label to something neutral that doesn't expose parallel mode (e.g., `GO_SEQUENTIAL2` merged into `GO_SEQUENTIAL`).
Both require touching `exec_mode` which is listed NOT-to-touch. The sections-to-touch constraint must be revised.

### Spot-Check 7 — Lessons applied confirmation

**`handoff-runtime-read`** (ID cited verbatim in generator handoff §6): Applied via top-down-with-fresh-Read discipline. The process-reflection confirms all Edit calls were preceded by a Read, and anchor sentences matched byte-for-byte across 9 SKILL.md cuts and 10+ diagram cuts. Application verifiable. Pass.

**`sweep-table-in-handoff`** (ID cited verbatim in generator handoff §6): Applied. The Cut Sweep table is present with 20 rows, each having Cut ID, anchor opening, anchor closing, disposition, and reason columns. D9b enumerates identifier-level detail. Application verifiable. Pass.

---

## Phase P — Pattern Parity

- **SKILL.md frontmatter**: `name:`, `description:`, `user-invocable:`, `argument-hint:` keys present and unchanged. No new or removed keys. Pass.
- **Diagram Mermaid fence**: ` ```mermaid` at line 26, closing ` ``` ` at line 181. Intact. Pass.
- **Changelog entry shape**: new entry follows `  - date: YYYY-MM-DD\n    reason: "..."` shape matching existing entries. Pass.
- **Continuation Logic rule numbering shape**: all four rules follow `N. **Name** (qualifier): description.` shape. Pass.
- **H3 renumbered correctly**: `### Rule 4 means proceed, not pause` at line 277. `### Rule 5` is gone (0 matches). Pass.
- **Inline rule references**: line 281 says "rules 1, 2, and 3"; line 289 says "rules 1, 2, or 3". Both correctly updated (was "rules 1, 2, and 4" and "rules 1, 2, or 4" before renumbering). Pass.

No pattern violations. Pass.

---

## Phase Po — Skipped

Skipped per project-bound rationale (verbatim in evaluator prompt). No portability-grep findings emitted.

---

## Findings Summary

| ID | Severity | Spot-Check | Description |
|---|---|---|---|
| SC5-L1 | Low | SC5 | Phase Po skip rationale clauses 2 and 3 add parenthetical examples; not verbatim as specified |
| SC6-M1 | Medium | SC6 | SKILL.md line 270: `## Continuation Logic` intro framing retains "aggregate summary in parallel mode" — parallel mode is detectable to a cold reader |
| SC6-M2 | Medium | SC6 | Diagram line 77: `GO_PARALLEL["Enter parallel mode"]` is a dead-end node in `exec_mode` — parallel mode detectable, flow broken |

---

## Verdict

**`iterate`**

The two medium-severity cold-read findings (SC6-M1 and SC6-M2) prevent a `pass` verdict. The evaluator prompt's acceptance criterion requires parallel mode to be "undetectable", not merely "removed from the sections that were in scope." Both residual references are in NOT-to-touch sections per the current `generator/sections-to-touch.md`, which means the generator correctly stayed within its scope constraints — but the scope constraints are insufficient to achieve the cold-read acceptance criterion.

**Required fixes for iteration 2:**

1. **SC6-M1** — Edit SKILL.md `## Continuation Logic` intro framing at line 270. Remove the parenthetical "or the aggregate summary in parallel mode". The revised sentence should be: "After displaying the result, evaluate what to do next. Check these rules in order; the first match determines the action." (The "(for a single task in sequential mode, ...)" framing is no longer needed since sequential is the only mode.)

2. **SC6-M2** — Edit the diagram's `exec_mode` subgraph to remove or neutralize the `GO_PARALLEL` dead-end. Recommended approach: remove the `GO_PARALLEL` node declaration and the `COUNT_ELIGIBLE -->|Yes| GO_PARALLEL` edge, then change `COUNT_ELIGIBLE` to a non-branching node or merge the branch into `GO_SEQUENTIAL`. The simplest surgical edit: delete `GO_PARALLEL["Enter parallel mode"]` at line 77 and `COUNT_ELIGIBLE -->|Yes| GO_PARALLEL` at line 83, and add `COUNT_ELIGIBLE --> GO_SEQUENTIAL` in its place (since sequential is now the only mode, the eligible-tasks check is moot — all tasks enter sequential mode). This also removes the `GO_PARALLEL` identifier from the `action` class assignment at line 179.

**SC5-L1** is cosmetic and does not block pass, but the generator should fix clauses 2 and 3 to match the verbatim form if iterating.

The sections-to-touch constraints need to be revised before iteration 2 to permit:
- Touching the `## Continuation Logic` intro framing phrase "or the aggregate summary in parallel mode".
- Touching the `GO_PARALLEL` node and its incoming edge in `exec_mode`.

`next_step: generator`
