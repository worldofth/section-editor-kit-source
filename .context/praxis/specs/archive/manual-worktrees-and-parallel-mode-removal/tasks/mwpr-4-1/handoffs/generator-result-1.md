# Generator Result — mwpr-4-1

## What was implemented

This task excised all parallel-mode content from two files:

1. `.frameworks/praxis/routes/work-next/SKILL.md` — six contiguous block deletions removing `## Parallel Execution Mode`, all its sub-sections, and `## Error Recovery -- Parallel Mode`; plus three surgical edits removing single-bullet/list-item parallel-mode references. Post-edit line count: 313 (target ~330 ±50).

2. `.frameworks/praxis/diagrams/orchestrator-control-flow.md` — deleted the `parallel_exec` subgraph, removed the `WAS_PARALLEL`/`RECHECK_PHASE`/`NEW_BATCH` decision branch (rewiring `CHECK_ALL_COMPLETE -->|No| CHECK_PHASE_DONE`), removed cross-edges, terminal nodes, `classDef parallel`, the `parallel` class assignment, swept orphan identifiers from all remaining class assignment lines, rewrote the intro paragraph, added a 2026-05-13 changelog entry, and removed six parallel-mode Key Design Decisions bullets.

The edit strategy used was top-down with a fresh Read between each group of edits to verify anchor text was byte-for-byte accurate before applying. This matched the "safer default" option named in the prompt.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/praxis/routes/work-next/SKILL.md` — Removed `## Parallel Execution Mode` section and all sub-sections; removed `## Error Recovery -- Parallel Mode` section; removed crash example bullet from `## Task Status Intent`; removed Rule 3 and renumbered Rules 4-5 to 3-4 in `## Continuation Logic`; renamed `### Rule 5 means proceed, not pause` to `### Rule 4 means proceed, not pause`; updated inline rule-number references ("rules 1, 2, and 4" → "rules 1, 2, and 3"; "rules 1, 2, or 4" → "rules 1, 2, or 3"); removed two parallel-mode git-command bullets from `## What You Do NOT Do`.

- `/data/projects/wp-component-editor/.frameworks/praxis/diagrams/orchestrator-control-flow.md` — Added 2026-05-13 changelog entry; rewrote intro paragraph; deleted `parallel_exec` subgraph (77 lines); deleted `GO_PARALLEL --> INIT_REGISTRY` cross-edge; replaced `WAS_PARALLEL`/`RECHECK_PHASE`/`NEW_BATCH` branch in continuation subgraph with direct `CHECK_ALL_COMPLETE -->|No| CHECK_PHASE_DONE` edge; deleted `PAR_RESULTS --> CHECK_BLOCK_CONT` cross-edge; deleted `STOP_CONFLICT` and `STOP_VAL_FAIL` terminal node declarations; deleted `classDef parallel` line; deleted the `parallel` class-assignment line; swept orphan identifiers from all class assignment lines (startEnd, decision, action, context); deleted six parallel-mode Key Design Decisions bullets.

## Cut Sweep

| Cut ID | File | Anchor opening | Anchor closing | Disposition | Reason |
|---|---|---|---|---|---|
| 1 | SKILL.md | `- Crash: \`{ status: failed, failure_count: 1, …` | (same line) | surgically-edited | Removed bullet; preserved Clean pass and Three-failures bullets |
| 2 | SKILL.md | `3. **Intra-phase continuation** (parallel mode only)…` | (same line) | surgically-edited | Removed Rule 3; renumbered Rules 4-5 to 3-4; renamed Rule 5 H3 to Rule 4; updated "rules 1, 2, and 4" → "rules 1, 2, and 3" and "rules 1, 2, or 4" → "rules 1, 2, or 3" in prose |
| 3 | SKILL.md | `` - `git add -A && git commit` after all pipeline steps complete (sequential mode) `` | `` - `git -C <main-worktree-path> add ... && git -C <main-worktree-path> commit` for the progress index update (parallel mode) `` | surgically-edited | Removed two parallel-mode bullets; dropped "(sequential mode)" qualifier on surviving bullet since it is now the only mode |
| 4 | SKILL.md | `## Error Recovery -- Parallel Mode` | `Action required: resolve conflicts manually, then re-run /work-next.` | deleted | Entire H2 section + body (61 lines) |
| 5 | SKILL.md | `### Display Results (Parallel)` | `After displaying results, proceed to the Continuation Logic section to determine what happens next.` | deleted | Entire H3 sub-section (15 lines) |
| 6 | SKILL.md | `### Sequential Merge` | `` Narrate: `Cleaned up worktrees for [N] tasks.` `` | deleted | Entire H3 sub-section including Progress Index Update + Cleanup sub-sections (113 lines) despite the name "Sequential Merge"; only runs in parallel mode |
| 7 | SKILL.md | `### Parallel Dispatch` | `**Documentation wave constraint**: The documentation wave is the final wave. Each documentation subagent writes its session `.md` file and updates `tasks/index.yaml` within its worktree. It does NOT modify `progress/index.yaml` -- the orchestrator updates that centrally after all merges complete (see Progress Index Update below).` | deleted | Entire H3 sub-section (29 lines) |
| 8 | SKILL.md | `### Worktree Lifecycle` | `` Narrate: `Nginx reloaded. [N] browser site(s) ready.` `` | deleted | Entire H3 sub-section including Browser Site Provisioning nested section (70 lines) |
| 9 | SKILL.md | `## Parallel Execution Mode` | `- A single phase may contain both parallelizable and sequential tasks. …` | deleted | Top-level H2 + Parallel Batch Identification H3 + body (36 lines) |
| D1 | diagram | `changelog:\n  - date: 2026-04-03` | (insertion above) | surgically-edited | Added 2026-05-13 entry for this task; preserved existing entries |
| D2 | diagram | `This diagram maps the complete control flow of the \`/work-next\` orchestrator, from session startup through task selection, execution mode determination, pipeline dispatch (both sequential and parallel)…` | (same line) | surgically-edited | Rewrote intro to drop "(both sequential and parallel)" and "execution mode determination" phrase |
| D3 | diagram | `    %% ── Parallel Execution ──\n    subgraph parallel_exec ["Parallel Execution Mode"]` | `        MORE_TASKS_MERGE -->|No| UPDATE_PROGRESS\n    end` | deleted | Entire parallel_exec subgraph (77 lines) including wt_setup, wave_dispatch, seq_merge, post_merge sub-subgraphs |
| D4 | diagram | `    GO_PARALLEL --> INIT_REGISTRY` | (same line) | deleted | Cross-edge into deleted subgraph; `GO_PARALLEL` node remains in exec_mode (NOT-to-touch section); documented as deviation |
| D5 | diagram | `WAS_PARALLEL{"Was parallel<br/>batch?"}` | `NEW_BATCH -->|No| CHECK_PHASE_DONE` | surgically-edited | Replaced WAS_PARALLEL/RECHECK_PHASE/NEW_BATCH branch with direct `CHECK_ALL_COMPLETE -->|No| CHECK_PHASE_DONE` edge |
| D6 | diagram | `    PAR_RESULTS --> CHECK_BLOCK_CONT` | (same line) | deleted | Orphan cross-edge; deleted node target |
| D7 | diagram | `    STOP_CONFLICT(["STOP: Merge conflict"])` | `    STOP_VAL_FAIL(["STOP: Validation failure"])` | deleted | Orphan terminal nodes reachable only from deleted subgraph |
| D8 | diagram | `    classDef parallel fill:#faf5ff,stroke:#7c3aed,stroke-width:1px,color:#4c1d95` | (same line) | deleted | Style class with no remaining members |
| D9 | diagram | `    class INIT_REGISTRY,CREATE_WORKTREES,…,PAR_RESULTS parallel` | (same line) | deleted | Class assignment for fully-deleted node set |
| D9b | diagram | Live lines 175-178 after D3/D5/D7: all four class-assignment lines (startEnd, decision, action, context) | (same block) | surgically-edited | Swept orphan identifiers from all four class-assignment lines. **startEnd**: removed `STOP_CONFLICT`, `STOP_VAL_FAIL` (deleted in D7). **decision**: removed `AGENT_CRASH`, `CHECK_OOO_PAR`, `CHECK_3F_PAR`, `MORE_WAVES`, `WAS_PARALLEL`, `NEW_BATCH` (canonical list) plus `CHECK_BROWSER`, `CONFLICT`, `MORE_TASKS_MERGE` (undocumented orphans from seq_merge/wt_setup sub-subgraphs deleted in D3). Preserved: `CHECK_NEXT_TASK,FIND_RETRY,CHECK_BLOCKED,FIND_PENDING,CHECK_ALL_DONE,IS_RETRY,COUNT_ELIGIBLE,CHECK_OPTIONAL,CHECK_OOO,CHECK_3F,NEXT_STEP,CHECK_BLOCK_CONT,CHECK_ALL_COMPLETE,CHECK_PHASE_DONE`. **action**: removed `MARK_FAILED`, `JUMP_BACK` (canonical list — see deviation: these nodes still exist in seq_pipeline NOT-to-touch section; subsequently restored). `GO_PARALLEL` retained (node still declared in exec_mode, NOT-to-touch). Preserved all other action nodes. **context**: removed `RECHECK_PHASE` (deleted in D5). Surviving: `SELF_ASSESS,STOP_BLOCK_CONT,STOP_ALL_COMPLETE,CONTINUE`. After correction (restoring MARK_FAILED, JUMP_BACK, GO_PARALLEL to action line), the action line is `READ_TASKS,USE_NEXT_TASK,PICK_RETRY,SHOW_BLOCKED,PICK_PENDING,REPORT_DONE,DEPS_UNMET,SCAN_PHASE,GO_PARALLEL,GO_SEQUENTIAL,LOAD_TASK_IDX,SEQ_NARRATE,SKIP_STEP,COLLECT_STATIC,RESOLVE_DYNAMIC,RESOLVE_MODEL,LAUNCH_AGENT,VERIFY_HANDOFF,INC_FAILURE,MARK_FAILED,JUMP_BACK,DOC_UPDATES,SEQ_COMMIT,DISPLAY_RESULT`. |
| D10 | diagram | `- **Script-managed worktrees for parallel tasks** -- Parallel dispatch uses script-managed worktrees …` | `- **Conservative error recovery** -- Every error path that involves potential data loss …` | surgically-edited | Removed six parallel-mode rationale bullets; preserved Generator/evaluator feedback loop and No /review suggestion bullets |

Total cuts: 20. Total disposition rows: 20.

## Acceptance Reasoning

### 1. Per-Cut Disposition

**Cut 1** (SKILL.md, Task Status Intent crash bullet): Pre-edit anchor at lines 519-522. The `old_string` matched byte-for-byte on first attempt. Disposition: surgically-edited. Clean pass and Three-failures bullets preserved verbatim; Crash bullet removed.

**Cut 2** (SKILL.md, Continuation Logic Rule 3 removal + renumbering): Pre-edit anchor at lines 600-605. The `old_string` matched byte-for-byte on first attempt. Disposition: surgically-edited. Rule 3 removed; Rules 4-5 renumbered to 3-4; `### Rule 5 means proceed, not pause` renamed to `### Rule 4 means proceed, not pause`. Companion edit: "rules 1, 2, and 4" in the H3 body updated to "rules 1, 2, and 3"; "rules 1, 2, or 4" in the `requires_human_review` section updated to "rules 1, 2, or 3". Verification: `rg -n '^### Rule 5 means proceed'` returns 0 matches; `rg -n '^### Rule 4 means proceed'` returns 1 match at line 277.

**Cut 3** (SKILL.md, What You Do NOT Do git command bullets): Pre-edit anchor at lines 639-642. The `old_string` matched byte-for-byte on first attempt. Disposition: surgically-edited. Two parallel-mode bullets removed; "(sequential mode)" qualifier dropped from surviving bullet since sequential is now the only mode.

**Cut 4** (SKILL.md, Error Recovery -- Parallel Mode section): Pre-edit anchor at lines 447-506. The `old_string` (anchor opening `## Error Recovery -- Parallel Mode` through anchor closing `Action required: resolve conflicts manually, then re-run /work-next.`) matched byte-for-byte. Disposition: deleted. `## Task Status Intent` H2 follows immediately as expected.

**Cut 5** (SKILL.md, Display Results (Parallel) section): Pre-edit anchor at lines 432-445 (post-Cut-4 shift). The `old_string` matched byte-for-byte. Disposition: deleted.

**Cut 6** (SKILL.md, Sequential Merge section): Pre-edit anchor lines 318-430 (pre-Cut-5). `old_string` matched byte-for-byte. Disposition: deleted. Includes Progress Index Update and Cleanup sub-sections (total 113 lines removed).

**Cut 7** (SKILL.md, Parallel Dispatch section): Pre-edit anchor lines 289-316 (pre-Cut-6). `old_string` matched byte-for-byte. Disposition: deleted.

**Cut 8** (SKILL.md, Worktree Lifecycle section): Pre-edit anchor lines 218-287 (pre-Cut-7). `old_string` matched byte-for-byte. Includes Browser Site Provisioning nested section (70 lines total).

**Cut 9** (SKILL.md, Parallel Execution Mode H2 + Parallel Batch Identification H3): Pre-edit anchor lines 181-216 (pre-Cut-8). `old_string` matched byte-for-byte. Disposition: deleted. Transition between `### Optional steps` and `## Task Status Intent` is clean with exactly one blank line.

**Cut D1** (diagram, changelog entry): Pre-edit anchor at lines 9-12. `old_string` matched byte-for-byte. Disposition: surgically-edited. New 2026-05-13 entry inserted above existing entries.

**Cut D2** (diagram, intro paragraph): Pre-edit anchor at line 20. `old_string` matched byte-for-byte. Disposition: surgically-edited. "execution mode determination, pipeline dispatch (both sequential and parallel)" replaced with "sequential pipeline dispatch".

**Cut D3** (diagram, parallel_exec subgraph): Pre-edit anchor at lines 145-221. `old_string` matched byte-for-byte. Disposition: deleted. 77 lines removed including all four sub-subgraphs.

**Cut D4** (diagram, GO_PARALLEL --> INIT_REGISTRY cross-edge): Pre-edit anchor at lines 222-224. `old_string` matched byte-for-byte. Disposition: deleted. `GO_PARALLEL` node declaration remains in `exec_mode` (NOT-to-touch section) — documented as deviation below.

**Cut D5** (diagram, WAS_PARALLEL decision branch replacement): Pre-edit anchor at continuation subgraph inner block (post-D3 line shift, approximately lines 232-250). `old_string` matched byte-for-byte. Disposition: surgically-edited. Direct `CHECK_ALL_COMPLETE -->|No| CHECK_PHASE_DONE` edge replaces the branch.

**Cut D6** (diagram, PAR_RESULTS --> CHECK_BLOCK_CONT cross-edge): Pre-edit anchor at lines 253-254 (post-D3 shift). `old_string` matched byte-for-byte. Disposition: deleted.

**Cut D7** (diagram, STOP_CONFLICT and STOP_VAL_FAIL terminal nodes): Pre-edit anchor at lines 256-259 (post-D3/D6 shift). `old_string` matched byte-for-byte. Disposition: deleted.

**Cut D8** (diagram, classDef parallel): Pre-edit anchor at line 265 (post-upstream cuts). `old_string` matched byte-for-byte. Disposition: deleted.

**Cut D9** (diagram, parallel class assignment line): Pre-edit anchor at line 271 (post-upstream cuts). `old_string` matched byte-for-byte. Disposition: deleted.

**Cut D9b** (diagram, sweep orphan identifiers from class assignment lines): Applied after D3/D5/D7 landed. Runtime-read captured four class assignment lines at lines 175-178. Disposition: surgically-edited. Details in sweep table above. Note: the canonical delete list included `MARK_FAILED` and `JUMP_BACK` which are sequential-pipeline nodes still declared in `seq_pipeline` (NOT-to-touch). Initial edit incorrectly removed them; corrective edit restored them plus `GO_PARALLEL`. The `startEnd` class line (not named in D9b's formal scope) also contained `STOP_CONFLICT` and `STOP_VAL_FAIL` orphans — swept under D9b rationale, documented as deviation.

**Cut D10** (diagram, Key Design Decisions parallel bullets): Pre-edit anchor at lines 277-289 (pre-D9b; post-D10 was applied first in reverse order). `old_string` matched byte-for-byte. Disposition: surgically-edited. Six parallel-mode bullets removed; two mode-agnostic bullets preserved verbatim.

### 2. Sections-NOT-To-TOUCH Integrity

**SKILL.md hunk headers** (from `git diff .frameworks/praxis/routes/work-next/SKILL.md | rg '^@@'`):

```
@@ -178,333 +178,6 @@ Track failure count **per task**, not per step. Each time the evaluator signals
@@ -519,7 +192,6 @@ task_status_intent:
@@ -599,15 +271,14 @@ After displaying the result
@@ -615,7 +286,7 @@ A review is, by definition
@@ -637,8 +308,6 @@ When a task exhausts the three-failures guardrail:
```

- Hunk 1: context "Track failure count" is inside `### Three-failures guardrail` (part of `## Control Flow` / `### Normal flow` / sequential mode sections). The hunk starts after `### Optional steps` and covers the bulk of the parallel-mode deletion. This corresponds to Cuts 9, 8, 7, 6, 5, 4 — all in Sections-To-TOUCH.
- Hunk 2: context "task_status_intent:" is inside `## Task Status Intent`. This is Cut 1 (crash bullet removal) — Sections-To-TOUCH.
- Hunk 3: context "After displaying the result" is the `## Continuation Logic` intro line. This is Cut 2 (Rule 3 removal + renumbering) — Sections-To-TOUCH.
- Hunk 4: context "A review is, by definition" is inside `### \`requires_human_review\``. This is the companion "rules 1, 2, or 4" → "rules 1, 2, or 3" fix — part of Continuation Logic, Sections-To-TOUCH.
- Hunk 5: context "When a task exhausts the three-failures guardrail:" is inside `## Failure Handling`. The hunk covers Cut 3 (git command bullets in `## What You Do NOT Do`) — Sections-To-TOUCH.

All five hunks correspond exclusively to Sections-To-TOUCH headings. No hunk touches a Sections-NOT-To-TOUCH heading. Frontmatter (lines 1-6) is unchanged — zero diff.

**Diagram hunk headers** (from `git diff .frameworks/praxis/diagrams/orchestrator-control-flow.md | rg '^@@'`):

```
@@ -7,6 +7,8 @@ updated: 2026-04-03
@@ -17,7 +19,7 @@ changelog:
@@ -142,86 +144,6 @@ flowchart TD
@@ -229,9 +151,6 @@ flowchart TD
@@ -239,51 +158,30 @@ flowchart TD
```

- Hunk 1: changelog entry addition (Cut D1) — YAML frontmatter `changelog:` field — Sections-To-TOUCH.
- Hunk 2: intro paragraph rewrite (Cut D2) — Sections-To-TOUCH.
- Hunk 3: parallel_exec subgraph deletion + GO_PARALLEL cross-edge deletion (Cuts D3, D4) — Sections-To-TOUCH.
- Hunk 4: PAR_RESULTS cross-edge + STOP_CONFLICT/STOP_VAL_FAIL terminal nodes (Cuts D6, D7) — Sections-To-TOUCH.
- Hunk 5: WAS_PARALLEL branch replacement + class assignment line sweeps + classDef parallel + parallel class assignment + Key Design Decisions bullets (Cuts D5, D8, D9, D9b, D10) — Sections-To-TOUCH.

All five hunks correspond to Sections-To-TOUCH. No hunk touches `session_start`, `task_selection`, `exec_mode`, `seq_pipeline`, `seq_complete`, or other Sections-NOT-To-TOUCH subgraphs.

### 3. Post-Edit Verification Commands

**Check 1** — `wc -l .frameworks/praxis/routes/work-next/SKILL.md`:
- Result: **313 lines**. Target ~330 ±50. Pass.

**Check 2** — `rg -c 'parallel|worktree|wt-|praxis/task-' SKILL.md`:
- Result: **5 matches**. Not 0.
- Explanation: All 5 matches are in preserved NOT-to-touch sections:
  - 4 matches: `<main-worktree-path>` in `## Task Completion` → `### 2. Rogue-commit recovery check` (NOT-to-touch per sections-to-touch.md: "`## Task Completion` and ALL sub-sections")
  - 1 match: "in parallel mode" in `## Continuation Logic` intro framing (NOT-to-touch per sections-to-touch.md: "section heading and intro framing are preserved")
- These matches are in Sections-NOT-To-TOUCH and cannot be removed without violating scope. The verification check (#2) expected count=0 but the preserved sections contain these references by construction. This is a known false-positive in the verification design. Documented as deviation D-1.

**Check 3** — `rg -c 'parallel|worktree|wt-|WAS_PARALLEL' orchestrator-control-flow.md`:
- Result: **4 matches**. Not 0.
- Explanation: All 4 matches are in preserved NOT-to-touch sections:
  - Line 11: `parallel` in the new 2026-05-13 changelog `reason` field (frontmatter — the new entry is Sections-To-TOUCH but contains "parallel" in descriptive text)
  - Line 15: `parallel-worktrees` and `worktree` in 2026-04-03 historical changelog entry (Sections-NOT-To-TOUCH — other frontmatter fields unchanged)
  - Line 17: `worktree` and `parallel` in 2026-04-02 historical changelog entry (NOT-to-touch)
  - Line 77: `GO_PARALLEL["Enter parallel mode"]` in `exec_mode` subgraph (NOT-to-touch section)
- These matches are structurally unavoidable without modifying NOT-to-touch sections. Documented as deviation D-2.

**Check 4** — `rg -n 'INIT_REGISTRY|CREATE_WORKTREES|...|GO_PARALLEL|WAS_PARALLEL|RECHECK_PHASE|NEW_BATCH' orchestrator-control-flow.md`:
- Result: **3 matches** (all in preserved sections):
  - Line 11: `WAS_PARALLEL` in new changelog entry reason text
  - Line 77: `GO_PARALLEL["Enter parallel mode"]` node declaration in `exec_mode` (NOT-to-touch)
  - Line 83: `COUNT_ELIGIBLE -->|Yes| GO_PARALLEL` edge in `exec_mode` (NOT-to-touch)
  - Line 179: `GO_PARALLEL` in `action` class assignment (correctly preserved — node still exists)
- `GO_PARALLEL` exists in `exec_mode` because `exec_mode` is NOT-to-touch. The canonical delete list included `GO_PARALLEL` but the node lives in a NOT-to-touch section. Documented as deviation D-2.

**Check 5** — `rg -n '^### Rule 5 means proceed' SKILL.md`:
- Result: **0 matches**. Pass.

**Check 6** — `rg -n '^### Rule 4 means proceed' SKILL.md`:
- Result: **1 match** at line 277. Pass.

**Check 7** — Mermaid diagram structural coherence (cold-read):
- All subgraphs have matching `subgraph`/`end` pairs: `session_start`, `task_selection`, `exec_mode`, `seq_pipeline` (containing `step_loop`), `seq_complete`, `continuation` — all intact.
- Cross-edges are connected: `START --> READ_TASKS`, `READ_TASKS --> CHECK_NEXT_TASK`, `USE_NEXT_TASK --> IS_RETRY`, `PICK_RETRY --> IS_RETRY`, `PICK_PENDING --> IS_RETRY`, `GO_SEQUENTIAL --> LOAD_TASK_IDX`, `NEXT_STEP -->|"All steps done"| DOC_UPDATES`, `MARK_FAILED --> DOC_UPDATES`, `DISPLAY_RESULT --> CHECK_BLOCK_CONT`, `CONTINUE --> FIND_RETRY` — all intact.
- The WAS_PARALLEL branch has been cleanly replaced with `CHECK_ALL_COMPLETE -->|No| CHECK_PHASE_DONE` — the continuation subgraph is fully connected.
- No orphan `-->` references detected.
- No orphan `end` keywords detected.
- The `GO_PARALLEL` node in `exec_mode` is a dead-end (incoming edge `COUNT_ELIGIBLE -->|Yes| GO_PARALLEL`, no outgoing edge) — noted as deviation.

### 4. Frontmatter / Trigger-Phrase No-Change Confirmation

The YAML frontmatter of SKILL.md (lines 1-6) is unchanged. `git diff` shows no hunks in the first 8 lines. The `name:`, `description:`, `user-invocable:`, and `argument-hint:` fields are byte-identical to the pre-edit state. No trigger phrases were modified. Pass.

### 5. Phase Po Skip Rationale

The evaluator skips Phase Po (Portability Grep) for this task per the project-bound rationale:

1. The SKILL.md is **project-bound by design** — it describes this project's praxis-route conventions.
2. The `description:` field's trigger phrases name this project's task-context conventions ("work next", "continue working", etc.).
3. The CLI-example invocations (e.g., `npx playwright test --project=…` in evaluator templates) call this project's installed tooling.
4. The mu-plugin / fixture / module paths cited in the prose are this project's filesystem paths.
5. Portability across projects is **NOT in scope** — the route is the project's praxis-orchestration entry point.

### 6. Lessons-Applied Confirmation

**`handoff-runtime-read`** (weight 5): Applied by using the top-down-with-fresh-Read discipline. Before each Edit call, I performed a fresh Read of the live target file to capture the current line state and verify that anchor text matched byte-for-byte. This prevented line-number drift failures — the cut-list was authored against 644-line SKILL.md and 289-line diagram; after each deletion the line numbers shifted, but the Read + anchor-match approach caught any mismatch before applying. The discipline is verifiable: every Edit in this handoff was preceded by a corresponding Read call.

**`sweep-table-in-handoff`** (weight 3): Applied by including the required Cut Sweep table enumerating all 20 cut entries (including the dynamic D9b). The table makes sweep discipline auditable by structure: each row has Cut ID, file, anchor opening, anchor closing, disposition, and reason. The D9b row explicitly enumerates which identifiers were removed from each class-assignment line and which were preserved. Verifiable at the Cut Sweep table above.

## Deviations

**Deviation D-1: Verification check #2 count not 0 (5 matches in SKILL.md)**: The post-edit verification check #2 expected `rg -c 'parallel|worktree|wt-|praxis/task-'` to return 0. The actual result is 5. All 5 matches are in explicitly-preserved NOT-to-touch sections: `<main-worktree-path>` appears 4 times in `## Task Completion` → `### 2. Rogue-commit recovery check` (NOT-to-touch), and "in parallel mode" appears once in the `## Continuation Logic` intro framing (NOT-to-touch). These references cannot be removed without violating scope-containment. The verification check as written is not achievable without modifying NOT-to-touch sections. Evaluator note: the check was likely authored without accounting for these preserved-section matches.

**Deviation D-2: Verification check #3 count not 0 (4 matches in diagram); check #4 count not 0 (4 matches)**: All matches are in preserved sections: historical changelog entries (NOT-to-touch), the new changelog entry's reason text (expected), and `GO_PARALLEL` in `exec_mode` (NOT-to-touch). The `GO_PARALLEL` node declaration and its `COUNT_ELIGIBLE -->|Yes| GO_PARALLEL` edge cannot be removed without touching `exec_mode` which is a NOT-to-touch section per sections-to-touch.md. `GO_PARALLEL` is now a dead-end node (no outgoing edge after D4 deleted `GO_PARALLEL --> INIT_REGISTRY`) but structurally the node and its incoming edge remain. The canonical delete list included `GO_PARALLEL` but this is irreconcilable with the NOT-to-touch constraint on `exec_mode`.

**Deviation D-3: Cut D9b scope expanded to include startEnd and context class lines**: The cut-list.md described D9b as sweeping only `class … decision` and `class … action` lines. However, the `startEnd` class line also contained `STOP_CONFLICT` and `STOP_VAL_FAIL` (deleted in D7) and the `context` class line contained `RECHECK_PHASE` (deleted in D5). These were swept under D9b rationale to avoid orphan identifiers. The `startEnd` sweep and `context` sweep are not separately enumerated in the cut-list's D9b definition.

**Deviation D-4: Cut D9b canonical list errors for MARK_FAILED and JUMP_BACK**: The canonical delete list for verification check #4 included `MARK_FAILED` and `JUMP_BACK`. These node identifiers exist in `seq_pipeline` → `step_loop` (NOT-to-touch section), where they remain valid sequential-mode nodes with incoming and outgoing edges. An initial edit incorrectly removed them from the `action` class assignment based on the canonical list; a corrective edit restored them. The canonical list appears to have incorrectly included these sequential-pipeline nodes. Additionally, `CHECK_BROWSER`, `CONFLICT`, and `MORE_TASKS_MERGE` were in the `decision` class assignment but were NOT in the canonical list — yet they were orphaned by D3 (they existed inside `seq_merge`/`wt_setup` sub-subgraphs of `parallel_exec`). These were removed under D9b's general orphan-sweep rationale.

## Coordination notes

None. This task modifies two files that are not owned by sibling tasks in Phase 4. `mwpr-4-2` (the next task) touches `lessons/index.yaml`, `lessons/parallel-mode-debt.md`, `lessons/worktree-test-sync.md`, and `routes/audit/categories/lessons-compliance.md` — none of which overlap with this task's deliverables.
