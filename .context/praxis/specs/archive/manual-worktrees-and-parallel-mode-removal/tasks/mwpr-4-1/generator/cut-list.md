# Cut List — verbatim anchor sentences

This file carries the verbatim opening and closing anchor sentences for every deletion and surgical edit in this task. The plan's line numbers go stale across deletions (every deletion shifts line numbers for subsequent edits); the anchor sentences below are stable as long as the live files haven't been further edited.

**Reverse-order discipline** (per lesson `handoff-runtime-read`): apply the deletions to `work-next/SKILL.md` in **reverse order** (highest line range first). Specifically: surgical edits at lines 641-642 → 602-603 → 522 first, then deletions of the contiguous block from highest to lowest line number (447-507 → 432-445 → 318-430 → 289-317 → 218-288 → 181-217). This keeps unaffected line numbers stable for each subsequent Edit. The anchor sentences are the canonical identifiers; if a `wc -l` snapshot shows the file has shifted from 644 lines, re-anchor by sentence rather than by line.

**Sweep table requirement** (per lesson `sweep-table-in-handoff`): your `generator-result-1.md` MUST include a sweep table enumerating every cut entry below with columns: cut-id, anchor opening sentence (truncated to ≤80 chars), anchor closing sentence (truncated to ≤80 chars), disposition (deleted / surgically-edited / skipped), and reason. The reason for a skipped entry must cite why the deletion is no longer applicable (e.g., predecessor task already removed the block). Findings that the cut list lists N entries but the sweep table only enumerates N-k of them are exactly the failure mode `sweep-table-in-handoff` targets.

---

## File 1 — `.frameworks/praxis/routes/work-next/SKILL.md`

### Cut 1 — Surgical edit at line 522 (do this FIRST in reverse-order discipline)

**Edit kind**: remove single bullet from `## Task Status Intent` examples list.

**`old_string` anchor (verbatim from live file at lines 519-522)**:
```
Examples:
- Clean pass: `{ status: passed, failure_count: 0, reason: "" }`
- Three-failures guardrail: `{ status: failed, failure_count: 3, reason: "Three consecutive evaluator failures" }`
- Crash: `{ status: failed, failure_count: 1, reason: "Subagent crash during generator wave: timeout" }`
```

**`new_string`** (the crash bullet is removed; first two bullets preserved verbatim):
```
Examples:
- Clean pass: `{ status: passed, failure_count: 0, reason: "" }`
- Three-failures guardrail: `{ status: failed, failure_count: 3, reason: "Three consecutive evaluator failures" }`
```

### Cut 2 — Surgical edit at lines 602-603 (Rule 3 in `## Continuation Logic`)

**Edit kind**: remove the Rule 3 list item and renumber Rules 4 and 5 to 3 and 4 respectively.

**`old_string` anchor (verbatim from live file at lines 600-605)**:
```
1. **Blocking condition** (`failure_count >= 3`): Stop and show the human why the task is blocked.
2. **All tasks complete** (no pending or failed tasks remain): State that all tasks are complete.
3. **Intra-phase continuation** (parallel mode only): After a parallel batch completes, re-run the Parallel Batch Identification step against the current phase. Tasks that depended on batch members may now be eligible. If a new batch of eligible tasks exists in the same phase, continue with that batch immediately (return to the Parallel Execution Mode flow or sequential mode as appropriate). Do not stop at a phase boundary until no more eligible tasks remain in the current phase.
4. **Phase boundary**: A phase boundary is complete only when ALL tasks in the phase — including the phase review task — have `status: passed` or `status: superseded`. The phase review task is part of the phase; its human-decision step must complete before the boundary is considered crossed. Do not stop at a phase boundary mid-way: if the review task exists and is still pending, it is the next task to execute. Only after the review task itself reaches `passed` or `superseded` does the orchestrator advance to tasks in the next phase.
5. **Otherwise**: Proceed to the next task. Return to "Session Start: Task Selection" and repeat the full sequence.
```

**`new_string`** (Rule 3 removed; Rules 4-5 renumbered to 3-4):
```
1. **Blocking condition** (`failure_count >= 3`): Stop and show the human why the task is blocked.
2. **All tasks complete** (no pending or failed tasks remain): State that all tasks are complete.
3. **Phase boundary**: A phase boundary is complete only when ALL tasks in the phase — including the phase review task — have `status: passed` or `status: superseded`. The phase review task is part of the phase; its human-decision step must complete before the boundary is considered crossed. Do not stop at a phase boundary mid-way: if the review task exists and is still pending, it is the next task to execute. Only after the review task itself reaches `passed` or `superseded` does the orchestrator advance to tasks in the next phase.
4. **Otherwise**: Proceed to the next task. Return to "Session Start: Task Selection" and repeat the full sequence.
```

**Companion edit (in same `## Continuation Logic` section)**: the `### Rule 5 means proceed, not pause` H3 immediately below the rules list must be renamed to `### Rule 4 means proceed, not pause`. The body prose mentions "rules 1, 2, 4, and 5" and "rules 1, 2, or 4" — these references update to "rules 1, 2, and 4" / "rules 1, 2, or 3" respectively after the renumbering. Verify by re-reading the section after the edit; flag any remaining stale rule-number references as a finding.

### Cut 3 — Surgical edit at lines 641-642 (`## What You Do NOT Do` git command list)

**Edit kind**: remove two bullets from the git-command list.

**`old_string` anchor (verbatim from live file at lines 639-642)**:
```
The git commands you execute directly are:
- `git add -A && git commit` after all pipeline steps complete (sequential mode)
- `git -C [worktree-path] add -A && git -C [worktree-path] commit` for worktree commits (parallel mode)
- `git -C <main-worktree-path> add ... && git -C <main-worktree-path> commit` for the progress index update (parallel mode)
```

**`new_string`** (parallel-mode bullets removed; mode qualifier on first bullet dropped because sequential is the only mode):
```
The git commands you execute directly are:
- `git add -A && git commit` after all pipeline steps complete
```

### Cut 4 — Delete lines 447-507 (`## Error Recovery -- Parallel Mode`)

**Edit kind**: delete entire top-level section.

**Anchor — opening (verbatim from live file at line 447)**: `## Error Recovery -- Parallel Mode`

**Anchor — closing (verbatim from live file at lines 504-506)**:
```
Remaining worktrees preserved for inspection.
Action required: resolve conflicts manually, then re-run /work-next.
```

The deletion includes the entire section including the trailing fenced code block. The `## Task Status Intent` H2 follows immediately after — verify it is NOT consumed by the deletion.

### Cut 5 — Delete lines 432-445 (`### Display Results (Parallel)`)

**Edit kind**: delete sub-section (last `###` under `## Parallel Execution Mode`).

**Anchor — opening (verbatim from live file at line 432)**: `### Display Results (Parallel)`

**Anchor — closing (verbatim from live file at line 445)**: `After displaying results, proceed to the Continuation Logic section to determine what happens next.`

After this deletion, `## Error Recovery -- Parallel Mode` immediately follows. Cut 4 has already removed Error Recovery by this point in reverse order; the line immediately following becomes `## Task Status Intent`.

### Cut 6 — Delete lines 318-430 (`### Sequential Merge` + `#### Commit in worktrees` + Progress Index Update + Cleanup)

**Edit kind**: delete sub-section (despite the name "Sequential Merge", this is the parallel-mode merge sequencer — it only runs in parallel mode).

**Anchor — opening (verbatim from live file at line 318)**: `### Sequential Merge`

**Anchor — closing (verbatim from live file at lines 426-430)**:
```
```bash
bash .frameworks/praxis/scripts/worktree-nginx.sh reload
```

Narrate: `Cleaned up worktrees for [N] tasks.`
```

Verify the deletion captures every line from the `### Sequential Merge` H3 through the final `Cleaned up worktrees…` narration block. The line immediately following becomes `### Display Results (Parallel)` (which Cut 5 has already deleted in reverse-order discipline, so after both cuts the line immediately following becomes `## Task Status Intent`).

### Cut 7 — Delete lines 289-317 (`### Parallel Dispatch`)

**Edit kind**: delete sub-section.

**Anchor — opening (verbatim from live file at line 289)**: `### Parallel Dispatch`

**Anchor — closing (verbatim from live file at line 316)**: `**Documentation wave constraint**: The documentation wave is the final wave. Each documentation subagent writes its session `.md` file and updates `tasks/index.yaml` within its worktree. It does NOT modify `progress/index.yaml` -- the orchestrator updates that centrally after all merges complete (see Progress Index Update below).`

### Cut 8 — Delete lines 218-288 (`### Worktree Lifecycle` including all `####` sub-sub-sections)

**Edit kind**: delete sub-section (includes `#### Setup`, `#### Browser Provisioning`, and any `####` blocks nested inside Worktree Lifecycle).

**Anchor — opening (verbatim from live file at line 218)**: `### Worktree Lifecycle`

**Anchor — closing (verbatim from live file at line 287)**: `Narrate: \`Nginx reloaded. [N] browser site(s) ready.\``

### Cut 9 — Delete lines 181-217 (`## Parallel Execution Mode` + `### Parallel Batch Identification` and its body)

**Edit kind**: delete top-level section heading and its first sub-section. After Cuts 4-8 land, this final deletion removes the section heading and Batch Identification body, completing the section excision.

**Anchor — opening (verbatim from live file at line 181)**: `## Parallel Execution Mode`

**Anchor — closing (verbatim from live file at line 216)**: `- A single phase may contain both parallelizable and sequential tasks. If some tasks in a phase have intra-phase dependencies, only the tasks whose dependencies are currently satisfied enter the batch. The remaining tasks become eligible in a later cycle after their dependencies pass.`

After all nine SKILL.md cuts land:
- The line previously at 217 (blank line before `### Worktree Lifecycle`) is gone.
- The line previously at 218 (`### Worktree Lifecycle` H3) is gone (Cut 8).
- The line immediately following the deleted block is the H2 that previously followed `## Error Recovery -- Parallel Mode` — which is `## Task Status Intent`.
- The transition between `### Optional steps` (preserved) and `## Task Status Intent` (preserved) is direct. Verify there is exactly one blank line between them after all cuts.

---

## File 2 — `.frameworks/praxis/diagrams/orchestrator-control-flow.md`

### Cut D1 — Add changelog entry

**Edit kind**: surgical insertion at top of `changelog:` array.

**`old_string` anchor (verbatim from live file at lines 9-12)**:
```
changelog:
  - date: 2026-04-03
    reason: "pv31-2-3: Remove INIT_HANDOFFS + READ_PROMPT nodes, update MARK_FAILED to intent-passing, fix CHECK_PHASE_DONE to include review task in phase boundary, add next_task fast-path in task selection"
  - date: 2026-04-03
```

**`new_string`** (insert one new entry above the existing 2026-04-03 entries; the rest of the changelog stays):
```
changelog:
  - date: 2026-05-13
    reason: "mwpr-4-1: Excise parallel mode — remove parallel_exec subgraph, WAS_PARALLEL decision branch, parallel CSS class, and parallel-rationale prose. Sequential mode is the only mode."
  - date: 2026-04-03
    reason: "pv31-2-3: Remove INIT_HANDOFFS + READ_PROMPT nodes, update MARK_FAILED to intent-passing, fix CHECK_PHASE_DONE to include review task in phase boundary, add next_task fast-path in task selection"
  - date: 2026-04-03
```

### Cut D2 — Rewrite intro paragraph

**Edit kind**: surgical edit at the prose intro paragraph (line 20 area).

**`old_string` anchor (verbatim from live file at line 20)**: `This diagram maps the complete control flow of the \`/work-next\` orchestrator, from session startup through task selection, execution mode determination, pipeline dispatch (both sequential and parallel), to continuation logic. Error recovery paths are shown at each failure point.`

**`new_string`**: `This diagram maps the complete control flow of the \`/work-next\` orchestrator, from session startup through task selection, sequential pipeline dispatch, to continuation logic. Error recovery paths are shown at each failure point.`

### Cut D3 — Delete `subgraph parallel_exec ["Parallel Execution Mode"]` block

**Edit kind**: delete whole subgraph (lines 145-221, including its three internal sub-subgraphs `wt_setup`, `wave_dispatch`, `seq_merge`, `post_merge` and the trailing `MORE_WAVES -->|"All waves done"| COMMIT_WT` / `MORE_TASKS_MERGE -->|No| UPDATE_PROGRESS` edges).

**Anchor — opening (verbatim from live file at lines 145-146)**:
```
    %% ── Parallel Execution ──
    subgraph parallel_exec ["Parallel Execution Mode"]
```

**Anchor — closing (verbatim from live file at lines 219-221)**:
```
        MORE_WAVES -->|"All waves done"| COMMIT_WT
        MORE_TASKS_MERGE -->|No| UPDATE_PROGRESS
    end
```

### Cut D4 — Delete cross-edge `GO_PARALLEL --> INIT_REGISTRY`

**Edit kind**: surgical edit at line 223 area.

**`old_string` anchor (verbatim from live file at lines 222-224)**:
```

    GO_PARALLEL --> INIT_REGISTRY

```

**`new_string`** (one blank line, removing the edge):
```

```

If `GO_PARALLEL` itself is not used elsewhere after this deletion, the generator should grep `rg -n GO_PARALLEL` after the cut to confirm and flag as a finding if the node is still declared but has no incoming/outgoing edges (orphan).

### Cut D5 — Replace `WAS_PARALLEL` branch in `subgraph continuation` with direct edge

**Edit kind**: surgical edit replacing the WAS_PARALLEL/RECHECK_PHASE/NEW_BATCH decision branch with a direct `CHECK_ALL_COMPLETE -->|No| CHECK_PHASE_DONE` edge.

**`old_string` anchor (verbatim from live file at lines 232-250)**:
```
        WAS_PARALLEL{"Was parallel<br/>batch?"}
        RECHECK_PHASE["Re-scan current phase<br/>for newly eligible tasks"]
        NEW_BATCH{"New eligible<br/>batch found?"}
        CHECK_PHASE_DONE{"All tasks in current phase<br/>passed or superseded?<br/>(includes review task)"}
        SELF_ASSESS["Orchestrator self-assessment<br/>(>= 3 cycles: advise fresh session)"]
        CONTINUE["Continue to next task<br/>(review task picked up via<br/>standard priority logic)"]

        CHECK_BLOCK_CONT -->|Yes| STOP_BLOCK_CONT
        CHECK_BLOCK_CONT -->|No| CHECK_ALL_COMPLETE
        CHECK_ALL_COMPLETE -->|Yes| STOP_ALL_COMPLETE
        CHECK_ALL_COMPLETE -->|No| WAS_PARALLEL
        WAS_PARALLEL -->|Yes| RECHECK_PHASE
        RECHECK_PHASE --> NEW_BATCH
        NEW_BATCH -->|Yes| SELF_ASSESS
        WAS_PARALLEL -->|No| CHECK_PHASE_DONE
        NEW_BATCH -->|No| CHECK_PHASE_DONE
        CHECK_PHASE_DONE -->|"Not yet — continue<br/>within phase"| SELF_ASSESS
        CHECK_PHASE_DONE -->|"Yes — advance<br/>to next phase"| SELF_ASSESS
        SELF_ASSESS --> CONTINUE
```

**`new_string`** (remove WAS_PARALLEL / RECHECK_PHASE / NEW_BATCH and rewire the no-branch directly):
```
        CHECK_PHASE_DONE{"All tasks in current phase<br/>passed or superseded?<br/>(includes review task)"}
        SELF_ASSESS["Orchestrator self-assessment<br/>(>= 3 cycles: advise fresh session)"]
        CONTINUE["Continue to next task<br/>(review task picked up via<br/>standard priority logic)"]

        CHECK_BLOCK_CONT -->|Yes| STOP_BLOCK_CONT
        CHECK_BLOCK_CONT -->|No| CHECK_ALL_COMPLETE
        CHECK_ALL_COMPLETE -->|Yes| STOP_ALL_COMPLETE
        CHECK_ALL_COMPLETE -->|No| CHECK_PHASE_DONE
        CHECK_PHASE_DONE -->|"Not yet — continue<br/>within phase"| SELF_ASSESS
        CHECK_PHASE_DONE -->|"Yes — advance<br/>to next phase"| SELF_ASSESS
        SELF_ASSESS --> CONTINUE
```

### Cut D6 — Delete `PAR_RESULTS --> CHECK_BLOCK_CONT` cross-edge

**Edit kind**: surgical edit at line 254 area.

**`old_string` anchor (verbatim from live file at lines 253-254)**:
```
    DISPLAY_RESULT --> CHECK_BLOCK_CONT
    PAR_RESULTS --> CHECK_BLOCK_CONT
```

**`new_string`** (preserve `DISPLAY_RESULT --> CHECK_BLOCK_CONT`; remove `PAR_RESULTS` edge):
```
    DISPLAY_RESULT --> CHECK_BLOCK_CONT
```

### Cut D7 — Delete `STOP_CONFLICT(...)` and `STOP_VAL_FAIL(...)` terminal nodes

**Edit kind**: surgical edit at lines 257-258 area.

**`old_string` anchor (verbatim from live file at lines 256-259)**:
```
    CONTINUE --> FIND_RETRY

    STOP_CONFLICT(["STOP: Merge conflict"])
    STOP_VAL_FAIL(["STOP: Validation failure"])
```

**`new_string`** (preserve `CONTINUE --> FIND_RETRY` edge; remove the two orphan terminal nodes):
```
    CONTINUE --> FIND_RETRY
```

### Cut D8 — Delete `classDef parallel …` style class

**Edit kind**: surgical edit at line 265.

**`old_string` anchor (verbatim from live file at line 265)**: `    classDef parallel fill:#faf5ff,stroke:#7c3aed,stroke-width:1px,color:#4c1d95`

**`new_string`**: empty (line removed; surrounding classDef lines untouched).

### Cut D9 — Delete the `parallel` class-assignment line

**Edit kind**: surgical edit at line 271.

**`old_string` anchor (verbatim from live file at line 271)**: `    class INIT_REGISTRY,CREATE_WORKTREES,PROVISION_SITES,RELOAD_NGINX,WAVE_DISPATCH,SPAWN_WAVE,WAVE_RESULT,EXCLUDE_TASK,ROUTE_BACK,EXCLUDE_3F,PRE_ASSIGN,COMMIT_WT,REBASE_NEXT,STOP_CONFLICT,POST_MERGE_VAL,STOP_VAL_FAIL,UPDATE_PROGRESS,PAR_CLEANUP,PAR_RESULTS parallel`

**`new_string`**: empty (line removed). All node identifiers in the assignment are now deleted; the line is dead.

### Cut D9b — Sweep orphan identifiers from `class … decision` and `class … action` assignment lines

**Edit kind**: surgical edit at lines 269-270 (the two remaining `class …` assignment lines after Cut D9 removes the `parallel` assignment).

**Why this is its own cut, not a companion-check**: The `class … decision` and `class … action` lines at lines 269-270 currently enumerate node identifiers from the parallel-mode subgraph (`AGENT_CRASH`, `CHECK_OOO_PAR`, `CHECK_3F_PAR`, `MORE_WAVES`, `CONFLICT`, `VAL_FAIL`, `MORE_TASKS_MERGE`, `WAS_PARALLEL`, `NEW_BATCH`, plus the deleted action-nodes `MARK_FAILED`, `JUMP_BACK`). After Cuts D3, D5, and D7 land, every one of those identifiers is a deleted node. Leaving them in the class-assignment lines is a structurally-invalid dangling reference that Phase Q Spot-Check 4 (Mermaid diagram coherence) WILL catch as a finding — promoting this from "companion check" to an enumerated cut makes the surface explicit, included in the sweep table, and gated by the post-edit verification check #4.

**Procedure**:

1. After Cuts D3, D5, and D7 land, runtime-read the live file with the Read tool to capture the current state of the two `class …` lines (line numbers will have shifted from the captured 269-270 after upstream deletions).
2. For each of the two lines, identify which identifiers are deleted nodes (compare against the diagram's remaining node declarations) and which are preserved nodes. Use Spot-Check 4's expanded grep set as the canonical list of deleted identifiers: `INIT_REGISTRY|CREATE_WORKTREES|PROVISION_SITES|RELOAD_NGINX|WAVE_DISPATCH|SPAWN_WAVE|WAVE_RESULT|AGENT_CRASH|EXCLUDE_TASK|ROUTE_BACK|CHECK_OOO_PAR|CHECK_3F_PAR|EXCLUDE_3F|MORE_WAVES|PRE_ASSIGN|COMMIT_WT|REBASE_NEXT|STOP_CONFLICT|POST_MERGE_VAL|VAL_FAIL|STOP_VAL_FAIL|UPDATE_PROGRESS|PAR_CLEANUP|PAR_RESULTS|GO_PARALLEL|WAS_PARALLEL|RECHECK_PHASE|NEW_BATCH|MARK_FAILED|JUMP_BACK`.
3. Edit each line to remove the deleted identifiers, preserving every non-deleted identifier verbatim and keeping the trailing class name (`decision` / `action`) intact.

**Example expected shape**: the `class … decision` line at runtime currently enumerates many identifiers including both surviving sequential-mode decision nodes (e.g., `CHECK_NEXT_TASK`, `FIND_RETRY`, `CHECK_BLOCKED`, `FIND_PENDING`, `CHECK_ALL_DONE`, `IS_RETRY`, `COUNT_ELIGIBLE`, `CHECK_OPTIONAL`, `CHECK_OOO`, `CHECK_3F`, `NEXT_STEP`, `CHECK_BROWSER`, `CONFLICT`, `VAL_FAIL`, `MORE_TASKS_MERGE`, `CHECK_BLOCK_CONT`, `CHECK_ALL_COMPLETE`, `CHECK_PHASE_DONE`) plus parallel-mode decision nodes (`AGENT_CRASH`, `CHECK_OOO_PAR`, `CHECK_3F_PAR`, `MORE_WAVES`, `WAS_PARALLEL`, `NEW_BATCH`). The `new_string` keeps the sequential-mode set and the surviving `CONFLICT`/`VAL_FAIL`/`MORE_TASKS_MERGE`-style identifiers ONLY IF they are still declared in the diagram (they will not be — they were part of the deleted `seq_merge` sub-subgraph inside `parallel_exec`). The post-edit verification check #4 (orphan-identifier grep) gates the outcome with binary exit: 0 matches means cut landed; non-zero means re-edit.

**`old_string` and `new_string` shapes**: NOT captured at task-creation time because the exact remaining-identifier set depends on which identifiers are still declared in the live diagram after Cuts D3/D5/D7 land. The generator MUST construct `old_string` and `new_string` by reading the live file at the point Cut D9b executes. This is the only cut in the list whose anchor is dynamically derived rather than verbatim-captured — it is the cost of class-assignment surgery that depends on which nodes survive other cuts.

**Sweep-table disposition**: This cut MUST appear in the Cut Sweep table as a separate row (`Cut ID: D9b`). The Disposition is `surgically-edited`. The Reason cites which identifiers were removed from each class-assignment line and which were preserved, with the verification that no remaining identifier in either line is a deleted node.

### Cut D10 — Delete parallel-mode rationale bullets in Key Design Decisions

**Edit kind**: surgical edit at lines 277-289 (six parallel-mode bullets).

**`old_string` anchor (verbatim from live file at lines 277-289)**:
```
- **Script-managed worktrees for parallel tasks** -- Parallel dispatch uses script-managed worktrees under `.claude/parallel-worktrees/` (NOT Claude's `isolation: "worktree"` which ties worktree lifetime to agent lifetime and destroys worktrees between pipeline steps). The orchestrator creates worktrees via `worktree-setup.sh` before dispatch, and cleans them up via `worktree-cleanup.sh` after merging. A JSON registry (`.registry.json`) tracks active worktrees. The orchestrator handles sequential merging via `worktree-merge.sh` (rebase + fast-forward).

- **Generator/evaluator feedback loop** -- The evaluator can signal `next_step: generator` to trigger re-execution. The orchestrator handles this as an out-of-order signal, jumping back to the generator step with the evaluator's feedback as additional context. The three-failures guardrail limits this to 3 evaluator calls total.

- **No `/review` suggestion** -- When all tasks are complete, the orchestrator reports completion without suggesting a specific next action. The human decides what to do next.

- **Full cleanup via scripts** -- `worktree-cleanup.sh` handles worktree removal, branch deletion, Docker site teardown (if registered with browser validation), and registry deregistration. `worktree-cleanup-all.sh` handles bulk cleanup for catastrophic failures.

- **Retry candidates bypass parallelism** -- Tasks with `status: failed` and `failure_count < 3` always enter sequential mode. Retry context (failure feedback, previous handoffs) is task-specific and benefits from focused single-task execution.

- **Wave-based parallel dispatch** -- The orchestrator iterates pipeline steps as waves (generator, evaluator, documentation), spawning one subagent per task per wave. This keeps all subagents as first-level Task calls and allows the orchestrator to handle inter-wave control flow.

- **Conservative error recovery** -- Every error path that involves potential data loss (merge conflicts, post-merge validation failure) stops execution and leaves worktrees intact for human inspection. The orchestrator never attempts automatic conflict resolution.
```

**`new_string`** (only the two mode-agnostic bullets remain — Generator/evaluator feedback loop and No `/review` suggestion):
```
- **Generator/evaluator feedback loop** -- The evaluator can signal `next_step: generator` to trigger re-execution. The orchestrator handles this as an out-of-order signal, jumping back to the generator step with the evaluator's feedback as additional context. The three-failures guardrail limits this to 3 evaluator calls total.

- **No `/review` suggestion** -- When all tasks are complete, the orchestrator reports completion without suggesting a specific next action. The human decides what to do next.
```

---

## Post-edit verification checklist

After all cuts above land, the generator MUST run these commands and confirm the listed exit conditions:

1. `wc -l .frameworks/praxis/routes/work-next/SKILL.md` — count is approximately 330 (±50).
2. `rg -c 'parallel|worktree|wt-|praxis/task-' .frameworks/praxis/routes/work-next/SKILL.md` — count is 0.
3. `rg -c 'parallel|worktree|wt-|WAS_PARALLEL' .frameworks/praxis/diagrams/orchestrator-control-flow.md` — count is 0.
4. `rg -n 'INIT_REGISTRY|CREATE_WORKTREES|PROVISION_SITES|RELOAD_NGINX|WAVE_DISPATCH|SPAWN_WAVE|WAVE_RESULT|AGENT_CRASH|EXCLUDE_TASK|ROUTE_BACK|CHECK_OOO_PAR|CHECK_3F_PAR|EXCLUDE_3F|MORE_WAVES|PRE_ASSIGN|COMMIT_WT|REBASE_NEXT|STOP_CONFLICT|POST_MERGE_VAL|VAL_FAIL|STOP_VAL_FAIL|UPDATE_PROGRESS|PAR_CLEANUP|PAR_RESULTS|GO_PARALLEL|WAS_PARALLEL|RECHECK_PHASE|NEW_BATCH' .frameworks/praxis/diagrams/orchestrator-control-flow.md` — count is 0 (no orphan node identifiers remain in either node declarations, edge references, or class assignments).
5. `rg -n '^### Rule 5 means proceed' .frameworks/praxis/routes/work-next/SKILL.md` — 0 matches (rule renumbered).
6. `rg -n '^### Rule 4 means proceed' .frameworks/praxis/routes/work-next/SKILL.md` — 1 match (renumbering landed).
7. The Mermaid diagram still parses (no orphan `-->`, no orphan `end`, no broken subgraph). If `npx @mermaid-js/mermaid-cli` is available, render the diagram and confirm no parse errors; otherwise rely on cold-read.

Each of these MUST be cited in the generator's Acceptance Reasoning section. Each failed check is a finding.
