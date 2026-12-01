# Sections-To-TOUCH and Sections-NOT-To-TOUCH

This task modifies two files. Each receives a surgical-diff scope-containment audit at evaluator time — `git diff` hunks must touch ONLY the Sections-To-TOUCH headings. A hunk against any Sections-NOT-To-TOUCH heading is a finding.

The heading text below is verbatim from the live files as of task creation. If the live heading differs at runtime, the live file wins — flag the divergence as a deviation.

---

## File 1 — `.frameworks/praxis/routes/work-next/SKILL.md`

The current line count is 644. The post-edit target is approximately 330 lines (±50).

### Sections to TOUCH

| Section heading | Edit kind | Rationale |
|---|---|---|
| `## Parallel Execution Mode` | DELETE (whole section) | Top-level section for parallel orchestration; entire block removed |
| `### Parallel Batch Identification` | DELETE (within Parallel Execution Mode) | Sub-section of the section being removed |
| `### Worktree Lifecycle` | DELETE (within Parallel Execution Mode) | Sub-section of the section being removed |
| `### Parallel Dispatch` | DELETE (within Parallel Execution Mode) | Sub-section of the section being removed |
| `### Sequential Merge` | DELETE (within Parallel Execution Mode) | Despite the name, this sub-section is the parallel-mode merge sequencer (commit-in-worktree → rebase-and-fast-forward → cleanup); it ONLY runs in parallel mode and is removed alongside the rest of the section |
| `### Display Results (Parallel)` | DELETE (within Parallel Execution Mode) | Sub-section of the section being removed |
| `## Error Recovery -- Parallel Mode` | DELETE (whole section) | Top-level section for parallel error recovery; entire block removed |
| `## Task Status Intent` — example bullet at line 522 | SURGICAL EDIT (single bullet removal) | Remove the "Crash" example bullet whose reason names "Subagent crash during generator wave: timeout" |
| `## Continuation Logic` — Rule 3 at lines 602-603 | SURGICAL EDIT (single rule removal) | Remove "Intra-phase continuation (parallel mode only)" bullet; renumber remaining rules accordingly |
| `## What You Do NOT Do` — git command bullets at lines 641-642 | SURGICAL EDIT (two bullets removed) | Remove the parallel-mode git command variants (worktree commits + main-worktree progress-index update) |

### Sections NOT to TOUCH (verbatim — preserve every byte)

- YAML frontmatter (lines 1–8 — `name`, `description`)
- `## Session Start: Task Selection` and ALL sub-sections (`### 1. Read…`, `### 2. Priority order`, `### 3. Confirm…`, etc.)
- `## Pipeline Execution` and ALL sub-sections (Static context, Dynamic context, Resolved model, Launching agent, Verifying handoff, etc.)
- `### Optional steps`
- `## Task Status Intent` — section heading and prose are preserved; ONLY the specific example bullet at line 522 is removed. The `task_status_intent:` schema block, the heading, the framing sentence, and the other example bullets (Clean pass, Three-failures guardrail) remain verbatim.
- `## Task Completion` and ALL sub-sections (Pass success intent…, Rogue-commit recovery check, etc.)
- `## Continuation Logic` — section heading is preserved; Rule 3 is removed (Rules 4-5 renumbered to 3-4); the intro framing sentence has "or the aggregate summary in parallel mode" removed (iteration 2 surgical edit per SC6-M1 finding).
- `### Rule 5 means proceed, not pause` — preserved, but renamed to `### Rule 4 means proceed, not pause` after Rule 3 is removed (the rule it describes shifts position; the prose stays the same).
- `### \`requires_human_review\` is a post-hoc flag, not a pre-dispatch gate` — preserved verbatim
- `## Failure Handling` and ALL sub-sections
- `## What You Do NOT Do` — section heading and the first prose paragraph + the "git commands you execute directly are:" intro are preserved; ONLY the two parallel-mode git-command list items are removed. The remaining list item (`git add -A && git commit` for sequential mode) stays. The final "You do not read handoff artifact content…" sentence stays verbatim.

---

## File 2 — `.frameworks/praxis/diagrams/orchestrator-control-flow.md`

The current line count is 289.

### Sections to TOUCH

| Block | Edit kind | Rationale |
|---|---|---|
| YAML frontmatter `changelog:` | SURGICAL EDIT | Add a 2026-05-13 changelog entry naming this task ("Excise parallel mode from orchestrator diagram"); preserve existing entries verbatim |
| Intro paragraph (line 20) | SURGICAL EDIT | Rewrite from "both sequential and parallel" to "sequential" — drop the parallel-mode framing without otherwise altering the paragraph |
| `subgraph parallel_exec ["Parallel Execution Mode"]` block (currently lines 146-221) | DELETE (whole subgraph) | Entire parallel-mode subgraph including `wt_setup`, `wave_dispatch`, `seq_merge`, `post_merge` sub-subgraphs |
| `GO_PARALLEL --> INIT_REGISTRY` edge (currently line 223) | DELETE (single edge) | Cross-edge into the deleted subgraph |
| `WAS_PARALLEL{...}` decision node + its `RECHECK_PHASE`, `NEW_BATCH` companions (currently lines 232-243) | DELETE (decision branch + edges) | Parallel-mode re-scan branch in Continuation Logic; replace with a direct `CHECK_ALL_COMPLETE -->|No| CHECK_PHASE_DONE` edge so the flow remains connected |
| `classDef parallel …` line (currently line 265) | DELETE (style class) | CSS class only applied to deleted parallel nodes |
| `class INIT_REGISTRY,CREATE_WORKTREES,…,PAR_RESULTS parallel` assignment (currently line 271) | DELETE (style assignment) | All nodes named in this class-assignment are deleted; the assignment line is now dead |
| `class … decision` and `class … action` assignment lines (currently lines 269-270) | SURGICAL EDIT (Cut D9b — dynamic anchor) | Two assignment lines enumerate parallel-mode node identifiers (e.g., `AGENT_CRASH`, `CHECK_OOO_PAR`, `CHECK_3F_PAR`, `MORE_WAVES`, `CONFLICT`, `VAL_FAIL`, `MORE_TASKS_MERGE`, `WAS_PARALLEL`, `NEW_BATCH`, `MARK_FAILED`, `JUMP_BACK`) that become orphans after upstream cuts delete those nodes. Sweep orphan identifiers from each line; preserve all surviving identifiers verbatim. Anchor is dynamic — captured at runtime by reading the live file after upstream cuts land. |
| `PAR_RESULTS --> CHECK_BLOCK_CONT` cross-edge (currently line 254) | DELETE (single edge) | Cross-edge into the deleted subgraph |
| `STOP_CONFLICT(["STOP: Merge conflict"])` end-node + `STOP_VAL_FAIL(["STOP: Validation failure"])` end-node (currently lines 257-258) | DELETE (two terminal nodes) | These terminal nodes are reached ONLY from the deleted Sequential Merge subgraph; orphaned after deletion |
| Key Design Decisions bullets at lines 277-289 (parallel-mode rationale) | DELETE (six bullets) | Bullets describing script-managed worktrees, full cleanup via scripts, retry candidates bypass parallelism, wave-based parallel dispatch, conservative error recovery — all parallel-mode-specific |
| Key Design Decisions remaining bullets (Generator/evaluator feedback loop, No /review suggestion) | PRESERVE VERBATIM | Mode-agnostic; remain in place |

### Sections NOT to TOUCH (verbatim — preserve every byte)

- YAML frontmatter `title:`, `type:`, `status:`, `created:`, `updated:`, `spec:`, `tasks:` fields (only `changelog:` adds an entry; other frontmatter fields stay)
- `# Work-Next Orchestrator: Full Control Flow` H1
- `## Control Flow` H2 + the ` ```mermaid` and ` ```` fences
- `subgraph session_start ["Session Start"]` block and its body (Read tasks/index.yaml)
- `subgraph task_selection ["Task Priority Evaluation"]` block and its full body (all priority logic — retry, blocked, pending, deps-met decisions; the next_task fast-path)
- `subgraph exec_mode ["Execution Mode Decision"]` block — the `GO_PARALLEL` dead-end node and `COUNT_ELIGIBLE` node + their edges are removed (iteration 2 surgical edit per SC6-M2 finding); `GO_PARALLEL` identifier also removed from `class … action` assignment and `COUNT_ELIGIBLE` removed from `class … decision` assignment
- `subgraph sequential_exec ["Sequential Execution"]` block and its full body
- `subgraph continuation ["Continuation Logic"]` block — header and CHECK_BLOCK_CONT / CHECK_ALL_COMPLETE / CHECK_PHASE_DONE / SELF_ASSESS / CONTINUE nodes remain; ONLY the WAS_PARALLEL / RECHECK_PHASE / NEW_BATCH branch within this subgraph is removed
- `START`, `STOP_BLOCKED`, `STOP_DONE`, `STOP_DEPS` end-nodes (sequential-mode terminal nodes)
- All `classDef` lines other than `parallel` (`startEnd`, `decision`, `action`, `stop`, `context`)
- All `class` assignment lines other than the one assigning to `parallel`
- Key Design Decisions H3 heading + the bullets for Generator/evaluator feedback loop and No /review suggestion (mode-agnostic content)

The `subgraph continuation` block has internal cross-references — when WAS_PARALLEL/RECHECK_PHASE/NEW_BATCH are removed, the remaining edges must reconnect cleanly. Specifically: `CHECK_ALL_COMPLETE -->|No| WAS_PARALLEL` rewires to `CHECK_ALL_COMPLETE -->|No| CHECK_PHASE_DONE`. Verify no dangling `-->` references remain after the deletions.
