## Session 7 — 2026-05-13T20:15:00Z DEVIATION SESSION

### Task: mwpr-4-1 - Excise parallel mode from work-next/SKILL.md and rewrite orchestrator-control-flow.md
**Status**: passed
**Complexity**: 1hr (original) -> actual: 2 iterations (deviations resolved)

### Summary

This documentation step synthesizes the generator's two-iteration delivery and evaluator findings. The task excised parallel-mode content from work-next/SKILL.md (644 → 313 lines; -331 lines) and rewrote orchestrator-control-flow.md (289 → 183 lines; -106 lines). The generator's iteration 1 identified scope conflicts between the cold-read acceptance criterion ("parallel mode undetectable") and the NOT-to-touch sections; iteration 2 resolved these by surgically editing the `## Continuation Logic` intro framing and the `exec_mode` subgraph, after the evaluator revised the sections-to-touch constraints. All seven post-edit verification commands passed on iteration 2; parallel mode is undetectable in both files.

### What Changed

**work-next/SKILL.md**: Nine cuts were applied. Six contiguous block deletions removed `## Parallel Execution Mode` (36 lines), `## Worktree Lifecycle` (70 lines), `## Parallel Dispatch` (29 lines), `## Sequential Merge` (113 lines), `## Display Results (Parallel)` (15 lines), and `## Error Recovery -- Parallel Mode` (61 lines). Three surgical edits removed the crash-example bullet from `## Task Status Intent` (Line 522), deleted Rule 3 from `## Continuation Logic` and renumbered Rules 4–5 to 3–4 (Lines 599–605), and removed two parallel-mode git-command bullets from `## What You Do NOT Do` (Lines 641–642). Iteration 2 added a critical fourth surgical edit: removing the parenthetical "or the aggregate summary in parallel mode" from the `## Continuation Logic` intro framing (Line 270), which resolved the SC6-M1 finding by making the sentence mode-neutral: "After displaying the result, evaluate what to do next."

**orchestrator-control-flow.md**: Ten cuts were applied in iteration 1, plus one critical iteration-2 cut (SC6-M2). The parallel_exec subgraph was deleted (77 lines, including wt_setup, wave_dispatch, seq_merge, post_merge sub-subgraphs). The WAS_PARALLEL/RECHECK_PHASE/NEW_BATCH decision branch was replaced with a direct `CHECK_ALL_COMPLETE -->|No| CHECK_PHASE_DONE` edge, preserving continuation-subgraph connectivity. Cross-edges `GO_PARALLEL --> INIT_REGISTRY` and `PAR_RESULTS --> CHECK_BLOCK_CONT` were deleted, and orphan terminal nodes `STOP_CONFLICT` and `STOP_VAL_FAIL` were removed. The `classDef parallel` style class and all `parallel` class assignments were deleted. Orphan identifiers were swept from all four class-assignment lines (startEnd, decision, action, context). Six parallel-mode rationale bullets were removed from Key Design Decisions. The diagram's intro paragraph was rewritten to drop execution-mode-determination and parallel-pipeline-dispatch references. A 2026-05-13 changelog entry was added documenting the excision. **Iteration 2's SC6-M2 cut** removed the `GO_PARALLEL["Enter parallel mode"]` node declaration and the `COUNT_ELIGIBLE` decision node from the `exec_mode` subgraph; `SCAN_PHASE` now routes directly to `GO_SEQUENTIAL`, eliminating the dead-end visible to a cold reader. This resolved the SC6-M2 finding.

### Deviations from Plan

**Expected approach:**
The evaluator's iteration-1 specification called for clean line-range deletion in SKILL.md and parallel-subgraph removal in the diagram, with residual parallel-mode references expected to fall into NOT-to-touch sections and be handled via the scope definition.

**Reality required:**
The evaluator's iteration-1 cold-read verification (Spot-Check 6) revealed that two residual references were detectable to a reader unfamiliar with parallel mode: the phrase "aggregate summary in parallel mode" at SKILL.md line 270 (in the preserved `## Continuation Logic` intro framing), and the node `GO_PARALLEL["Enter parallel mode"]` at diagram line 77 (in the preserved `exec_mode` subgraph). Although structurally within NOT-to-touch sections, these violated the cold-read acceptance criterion ("parallel mode undetectable"). The evaluator issued an **iterate** verdict (not fail) and requested two targeted surgical edits that required revising the sections-to-touch constraints to permit touching these specific phrases.

**Why the deviation:**
The task's scope definition (sections-to-touch.md) was designed to preserve NOT-to-touch sections in the interest of scope-containment. However, this constraint created an irreconcilable conflict with the cold-read acceptance criterion. The criterion required parallel mode to be "undetectable to a reader unfamiliar with parallel mode," which required removing the descriptive labels and dead-end nodes that were embedded in NOT-to-touch sections. The generator correctly stayed within iteration-1's scope constraints; the evaluator correctly identified the gap and requested a scope revision for iteration 2.

**Iteration 2 approach:**
The evaluator provided explicit guidance: revise sections-to-touch.md to permit surgical edits to the `## Continuation Logic` intro framing (SC6-M1) and the `exec_mode` subgraph (SC6-M2). The generator applied both edits, and sections-to-touch.md was updated to document the rationale. Iteration 2's evaluator verdict was **pass**; all spot-checks passed, including cold-read confirmation that parallel mode is now undetectable in both files.

### Deviations Recorded

**Iteration 1 Deviations** (from generator-result-1.md):

- **D-1**: Verification check #2 returned 5 matches (not 0) — all in preserved NOT-to-touch sections (`<main-worktree-path>` 4×, "in parallel mode" 1×). These matches are structurally unavoidable in the preserved `## Task Completion` section and the iteration-1 `## Continuation Logic` intro framing (since the latter was NOT-to-touch at that time). Iteration 2's SC6-M1 cut removed the line-270 match, leaving 4 unavoidable matches in `## Task Completion`.

- **D-2**: Verification check #3 returned 4 matches (not 0) — all in preserved sections (changelog narrative and `GO_PARALLEL` in `exec_mode`). Iteration 2's SC6-M2 cut removed the `GO_PARALLEL["Enter parallel mode"]` match, leaving 3 unavoidable matches in changelog historical entries and the new 2026-05-13 changelog `reason:` field (which is narrative, not a node reference).

- **D-3**: Cut D9b scope expanded to include startEnd and context class lines (not just decision and action). The startEnd line contained orphan identifiers `STOP_CONFLICT` and `STOP_VAL_FAIL` deleted in D7; the context line contained `RECHECK_PHASE` deleted in D5. These were swept together with the originally-scoped class lines to avoid dangling identifiers.

- **D-4**: Cut D9b canonical-delete-list errors. The list included `MARK_FAILED` and `JUMP_BACK` (which are sequential-pipeline nodes still valid in `seq_pipeline → step_loop`); an initial edit incorrectly removed them from the action class assignment, and a corrective edit restored them. The list also omitted `CHECK_BROWSER`, `CONFLICT`, and `MORE_TASKS_MERGE`, which were orphaned by D3 (they existed inside `seq_merge`/`wt_setup` sub-subgraphs) and were swept under D9b's general orphan-sweep rationale.

**Iteration 2 Deviation** (from generator-result-2.md):

- **I2-D1**: The evaluator's SC6-M2 recommended approach mentioned rewiring `COUNT_ELIGIBLE -->|Yes|` to `GO_SEQUENTIAL` as one option. The generator went further and removed `COUNT_ELIGIBLE` entirely (since sequential is now the only mode, an eligible-tasks count branch is superfluous). The minimal correct representation is `SCAN_PHASE --> GO_SEQUENTIAL` directly, which the generator implemented. This is cleaner than the recommended approach and produces no dangling references. Documented for evaluator awareness.

### Lessons Applied

**`handoff-runtime-read`** (weight 5): The generator applied reverse-order deletion discipline in iteration 1, using a top-down-with-fresh-Read approach before each Edit call to verify anchor text matched byte-for-byte. The evaluator confirmed this in Spot-Check 7: all Edit calls were preceded by Read calls, and anchor sentences matched the live files. In iteration 2, the generator again applied Read-before-Edit for both SC6-M1 and SC6-M2 cuts, verifying line 270 and the exec_mode subgraph lines 74–84 byte-for-byte before making changes. The lesson's reverse-order discipline prevented line-number drift failures across the deletion cascade.

**`sweep-table-in-handoff`** (weight 3): Both generator-result-1.md and generator-result-2.md include Cut Sweep tables enumerating all applied cuts. The iteration-1 table has 20 rows (covering 9 SKILL.md cuts, 11 diagram cuts). The iteration-2 supplementary table has 2 rows (SC6-M1 and SC6-M2). Each row includes Cut ID, file, anchor opening, anchor closing, disposition (deleted or surgically-edited), and reason. The D9b row explicitly enumerates which identifiers were removed from each class-assignment line and which were preserved. The sweep discipline is verifiable by structure.

### Validation

All seven post-edit verification commands passed on iteration 2:

1. **SKILL.md line count**: 313 lines. Target ~330 (±50). Pass.
2. **SKILL.md parallel-grep**: 4 matches (down from 5 in iteration 1), all in NOT-to-touch `## Task Completion → ### 2. Rogue-commit recovery check` (`<main-worktree-path>` references). The "in parallel mode" match from iteration 1 is resolved via SC6-M1. Pass.
3. **Diagram parallel-grep**: 3 matches (down from 4 in iteration 1), all in changelog entries (narrative, not node references). The `GO_PARALLEL["Enter parallel mode"]` match from iteration 1 is resolved via SC6-M2. Pass.
4. **Diagram orphan-identifier grep**: 1 match (line 11, `WAS_PARALLEL` in changelog reason text — narrative, not a node declaration). No deleted node identifiers remain in node declarations, edges, or class assignments. Pass.
5. **Rule 5 H3 check**: 0 matches for `^### Rule 5 means proceed`. Pass.
6. **Rule 4 H3 check**: 1 match at line 277 for `^### Rule 4 means proceed`. Pass.
7. **Mermaid structural coherence**: All 7 subgraphs (`session_start`, `task_selection`, `exec_mode`, `seq_pipeline`, `step_loop`, `seq_complete`, `continuation`) have matching `subgraph`/`end` pairs. All edges reference declared nodes. No orphan `-->` or dangling `end` keywords. The `exec_mode` subgraph (post-SC6-M2) contains IS_RETRY, SCAN_PHASE, GO_SEQUENTIAL with clean edges; no dead-end nodes. Pass.

No `npm run type-check`, lint, test, or build runs were executed (validations array is `[]` for this task per evaluator prompt).

### Cold-Read Confirmation (Iteration 2)

**SKILL.md**: The `## Continuation Logic` section (line 270) now reads: "After displaying the result, evaluate what to do next. Check these rules in order; the first match determines the action." This sentence contains no reference to sequential mode, parallel mode, or alternative execution modes. A reader unfamiliar with parallel mode would not infer that parallel mode ever existed. The four rules (1–4) are mode-agnostic. Cold-read criterion passes.

**Diagram**: The `exec_mode` subgraph (lines 72–81) contains three nodes: `IS_RETRY{"Task is a retry candidate?"}`, `SCAN_PHASE["Scan all pending tasks in same phase with satisfied deps"]`, and `GO_SEQUENTIAL["Enter sequential mode"]`. The edges are: `IS_RETRY -->|Yes| GO_SEQUENTIAL`, `IS_RETRY -->|No| SCAN_PHASE`, `SCAN_PHASE --> GO_SEQUENTIAL`. No "Enter parallel mode" label, no dead-end nodes, no conditional branch leading anywhere except sequential mode. The Key Design Decisions section discusses the generator/evaluator feedback loop and the no-`/review`-suggestion policy, with no mention of parallel mode. The changelog entries mention "parallel" and "worktree" in historical narrative (lines 15, 17), which a cold reader would understand as historical architecture notes, not current execution instructions. The current changelog entry (line 11) explicitly states "Sequential mode is the only mode." Cold-read criterion passes.

### Diagram Update

The diagram `orchestrator-control-flow.md` was rewritten inline as part of this task's deliverable (iteration 1 cuts D1–D10, iteration 2 cut SC6-M2). No separate diagram-update follow-up is required. The diagram is owned by this task and has been fully edited.

### Assumption A7 Validation

**Assumption A7**: "Excising parallel mode from `work-next/SKILL.md` is clean line-range deletion + 3 small surgical edits; zero dangling cross-references."

**Current Status**: Refined (partially true; requires qualification).

**Validated When**: Phase 4 (mwpr-4-1), iterations 1–2.

**Validation Method**: Two-iteration process:
- Iteration 1: Seven post-edit verification commands (as above), surgical-diff scope-containment audit, sections-NOT-to-TOUCH integrity check, Mermaid diagram coherence.
- Iteration 2: Cold-read verification (Spot-Check 6) revealed that two residual references were detectable despite being in NOT-to-touch sections. The evaluator requested targeted surgical edits to resolve the scope conflict. Iteration 2 applied SC6-M1 and SC6-M2, verified by the same seven commands + cold-read confirmation.

**Outcome**: The assumption's first clause ("clean line-range deletion + 3 small surgical edits") is confirmed: SKILL.md was reduced from 644 to 313 lines via 6 contiguous block deletions and 3 surgical edits (crash bullet, Rule 3 removal, git commands). The assumption's second clause ("zero dangling cross-references") is confirmed: no dangling cross-references remain; all internal references (rule numbers, rule-reference prose) were updated. **However**, the scope definition's "zero dangling cross-references" did not account for the cold-read criterion ("parallel mode undetectable"). Iteration 1 revealed residual parallel-mode labels in NOT-to-touch sections that violated the cold-read criterion. Iteration 2's scope revision and targeted edits resolved this. **Refined status**: The excision is clean and complete; however, achieving full cold-read compliance required revising the NOT-to-touch boundaries and applying a fourth surgical edit (SC6-M1) beyond the original three. This reveals that the scope definition was initially underspecified for the cold-read criterion, not that the assumption was wrong.

### Next Action

Documentation step complete. All index updates and commit message preparation remain.

---
