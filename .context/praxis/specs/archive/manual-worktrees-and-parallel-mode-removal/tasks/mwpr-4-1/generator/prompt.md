You are a generator implementing `mwpr-4-1` — the targeted excision of parallel-mode content from `.frameworks/praxis/routes/work-next/SKILL.md` and the matching rewrite of `.frameworks/praxis/diagrams/orchestrator-control-flow.md`. After this task, parallel mode must be undetectable in either file.

This task adapts the praxis-route-update generator template (the SKILL.md edit) and extends the same surgical-diff discipline to the diagram file as collateral. Your working directory is `/data/projects/wp-component-editor/`.

## Read First

Before writing any Edit, read these files in this order:

1. `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-4-1/generator/sections-to-touch.md` — the formal Sections-To-TOUCH / Sections-NOT-To-TOUCH enumeration. The evaluator's surgical-diff scope-containment phase greps `git diff` against this list; any hunk against a Sections-NOT-To-TOUCH heading is a finding.
2. `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-4-1/generator/cut-list.md` — the verbatim opening + closing anchor sentences for every deletion (nine SKILL.md cuts, eleven diagram cuts including D9b's dynamic-anchor class-assignment sweep). The anchor sentences are your stable identifiers when line numbers shift across deletions; the dynamic-anchor cut (D9b) is constructed at runtime by reading the live diagram after upstream cuts land.
3. `.context/praxis/templates/generator/praxis-route-update.md` — the source template you are inheriting; pay particular attention to its Sections-To-TOUCH discipline, the Phase Po skip rationale (five clauses), and the Acceptance Reasoning enumeration spec.
4. `.context/praxis/lessons/handoff-runtime-read.md` — the lesson driving the reverse-order discipline. Line numbers drift across sequential edits to the same file; anchor sentences are stable.
5. `.context/praxis/lessons/sweep-table-in-handoff.md` — the lesson driving the required sweep table in your generator handoff.
6. `.context/praxis/templates/handoff/generator-result.md` — your output schema. The Acceptance Reasoning section is load-bearing for this task; treat it as the canonical evaluator-facing contract.
7. `.context/praxis/templates/handoff/process-reflection.md` — your process-reflection-generator schema.

Then, immediately before applying each Edit, runtime-read the live target file with the `Read` tool. The cut-list.md anchors were captured at task-creation time against a 644-line SKILL.md and a 289-line diagram; if predecessor work has further drifted these line numbers, re-anchor by sentence (the anchors in cut-list.md are byte-stable).

## What You Are Doing

### Two files. Two surfaces. One coherent excision.

**File 1**: `.frameworks/praxis/routes/work-next/SKILL.md` — currently 644 lines. Six contiguous line-range deletions remove the parallel-execution surface (`## Parallel Execution Mode` and `## Error Recovery -- Parallel Mode` plus all their sub-sections). Three surgical edits remove single-bullet-or-list-item references to parallel mode in otherwise-preserved sections (the crash example bullet at line 522, Rule 3 in Continuation Logic at lines 602-603, the two parallel-mode git-command bullets at lines 641-642). Post-edit target: approximately 330 lines (±50).

**File 2**: `.frameworks/praxis/diagrams/orchestrator-control-flow.md` — currently 289 lines. The Mermaid diagram has a `parallel_exec` subgraph (lines 146-221), a `WAS_PARALLEL` decision branch in the `continuation` subgraph (lines 232-243), a `classDef parallel …` line plus its `class … parallel` assignment line, two further `class … decision` and `class … action` assignment lines that enumerate parallel-mode node identifiers among their members, and six parallel-mode bullets in Key Design Decisions. All of these are removed or surgically swept (Cut D9b sweeps orphan identifiers from the `class … decision` and `class … action` assignment lines using a dynamic anchor constructed at runtime); the diagram's connectivity must be preserved (a direct `CHECK_ALL_COMPLETE -->|No| CHECK_PHASE_DONE` edge replaces the WAS_PARALLEL branch). The intro paragraph (line 20) is rewritten to drop "(both sequential and parallel)"; a changelog entry is added at the top of `changelog:`.

Both files MUST end with parallel mode undetectable. The acceptance checks in `cut-list.md` § Post-edit verification checklist are the canonical pass conditions.

## Reverse-Order Discipline (per `handoff-runtime-read`)

Apply the SKILL.md cuts in **reverse order — highest line range first**. This keeps unaffected line numbers stable for each subsequent Edit. The cut order is:

1. Cut 3 — Surgical edit at lines 641-642 (`## What You Do NOT Do`)
2. Cut 2 — Surgical edit at lines 602-603 (Continuation Logic Rule 3, plus renaming `### Rule 5 means proceed…` to `### Rule 4 means proceed…` and updating the inline rule-number references)
3. Cut 1 — Surgical edit at line 522 (Task Status Intent crash example bullet)
4. Cut 4 — Delete lines 447-507 (Error Recovery — Parallel Mode)
5. Cut 5 — Delete lines 432-445 (Display Results — Parallel)
6. Cut 6 — Delete lines 318-430 (Sequential Merge + sub-sub-sections)
7. Cut 7 — Delete lines 289-317 (Parallel Dispatch)
8. Cut 8 — Delete lines 218-288 (Worktree Lifecycle)
9. Cut 9 — Delete lines 181-217 (Parallel Execution Mode + Parallel Batch Identification)

The order does NOT need to be mechanically followed if you find it more practical to apply the deletions top-down WITH a fresh Read between each Edit — both approaches are valid as long as every Edit's `old_string` matches the live file byte-for-byte. The reverse-order discipline is the cheap default for skipping the re-read step; the runtime-read-between-edits discipline is the safer default if the file has drifted. Pick one and document the choice in your process-reflection.

For the diagram (File 2), the cuts are mostly localised surgical edits rather than contiguous line ranges — order them by reverse line number for the same reason, but the line-shift risk is lower because most cuts are independent of each other.

## Sweep Table (per `sweep-table-in-handoff`)

Your `handoffs/generator-result-1.md` MUST include a sweep table with this exact shape:

```markdown
## Cut Sweep

| Cut ID | File | Anchor opening | Anchor closing | Disposition | Reason |
|---|---|---|---|---|---|
| 1 | SKILL.md | `- Crash: \`{ status: failed, failure_count: 1, …` | (same line) | surgically-edited | Removed bullet; preserved Clean pass and Three-failures bullets |
| 2 | SKILL.md | `3. **Intra-phase continuation** (parallel mode only)…` | (same line) | surgically-edited | Removed Rule 3; renumbered Rules 4-5 to 3-4; renamed Rule 5 H3 to Rule 4 |
| 3 | SKILL.md | `- \`git -C [worktree-path] add -A && git -C [worktree-path] commit\` for worktree commits (parallel mode)` | `- \`git -C <main-worktree-path> add ... && git -C <main-worktree-path> commit\` for the progress index update (parallel mode)` | surgically-edited | Removed two parallel-mode bullets; preserved sequential-mode bullet |
| 4 | SKILL.md | `## Error Recovery -- Parallel Mode` | `Action required: resolve conflicts manually, then re-run /work-next.` | deleted | Entire H2 section + body |
| 5 | SKILL.md | `### Display Results (Parallel)` | `After displaying results, proceed to the Continuation Logic section to determine what happens next.` | deleted | Entire H3 sub-section |
| 6 | SKILL.md | `### Sequential Merge` | `Narrate: \`Cleaned up worktrees for [N] tasks.\`` | deleted | Entire H3 sub-section despite the name "Sequential Merge"; only runs in parallel mode |
| 7 | SKILL.md | `### Parallel Dispatch` | `**Documentation wave constraint**: The documentation wave is the final wave. Each documentation subagent writes its session …` | deleted | Entire H3 sub-section |
| 8 | SKILL.md | `### Worktree Lifecycle` | `Narrate: \`Nginx reloaded. [N] browser site(s) ready.\`` | deleted | Entire H3 sub-section including all nested H4s |
| 9 | SKILL.md | `## Parallel Execution Mode` | `- A single phase may contain both parallelizable and sequential tasks. …` | deleted | Top-level H2 + first H3 sub-section body |
| D1 | diagram | `changelog:\n  - date: 2026-04-03` | (insertion above) | surgically-edited | Added 2026-05-13 entry for this task; preserved existing entries |
| D2 | diagram | `This diagram maps the complete control flow of the \`/work-next\` orchestrator, from session startup through task selection, execution mode determination, pipeline dispatch (both sequential and parallel)…` | (same line) | surgically-edited | Rewrote intro to drop "(both sequential and parallel)" |
| D3 | diagram | `    subgraph parallel_exec ["Parallel Execution Mode"]` | `        MORE_TASKS_MERGE -->|No| UPDATE_PROGRESS\n    end` | deleted | Entire parallel_exec subgraph |
| D4 | diagram | `    GO_PARALLEL --> INIT_REGISTRY` | (same line) | deleted (or surgically-edited) | Orphan cross-edge into deleted subgraph; verify GO_PARALLEL itself has no other uses |
| D5 | diagram | `WAS_PARALLEL{"Was parallel<br/>batch?"}` | `WAS_PARALLEL -->|No| CHECK_PHASE_DONE` and `NEW_BATCH -->|No| CHECK_PHASE_DONE` | surgically-edited | Replaced WAS_PARALLEL / RECHECK_PHASE / NEW_BATCH branch with direct CHECK_ALL_COMPLETE --> CHECK_PHASE_DONE edge |
| D6 | diagram | `    PAR_RESULTS --> CHECK_BLOCK_CONT` | (same line) | deleted | Orphan cross-edge; deleted node target |
| D7 | diagram | `    STOP_CONFLICT(["STOP: Merge conflict"])` | `    STOP_VAL_FAIL(["STOP: Validation failure"])` | deleted | Orphan terminal nodes; only reachable from deleted subgraph |
| D8 | diagram | `    classDef parallel fill:#faf5ff,stroke:#7c3aed,stroke-width:1px,color:#4c1d95` | (same line) | deleted | Style class with no remaining members |
| D9 | diagram | `    class INIT_REGISTRY,CREATE_WORKTREES,…,PAR_RESULTS parallel` | (same line) | deleted | Class assignment for fully-deleted node set |
| D9b | diagram | (dynamic — captured at runtime after Cuts D3/D5/D7 land) | (dynamic — `class … decision` and `class … action` lines with orphan identifiers removed) | surgically-edited | Swept orphan identifiers from the surviving `class … decision` and `class … action` assignment lines; cite per-line which deleted identifiers were removed and which surviving identifiers were preserved |
| D10 | diagram | `- **Script-managed worktrees for parallel tasks** -- Parallel dispatch uses script-managed worktrees …` | `- **Conservative error recovery** -- Every error path that involves potential data loss …` | surgically-edited | Removed six parallel-mode rationale bullets; preserved Generator/evaluator feedback loop and No /review suggestion bullets |

Total cuts: 20. Total disposition rows: 20.
```

If a cut becomes a no-op at runtime (e.g., the anchor sentence is not present, indicating a prior task already removed it), the row's disposition is `skipped` and the reason cites why. Findings that the cut-list lists 20 entries but the sweep table only enumerates 19 of them is exactly the failure mode `sweep-table-in-handoff` targets.

**Special handling for Cut D9b**: this cut's `old_string` and `new_string` are constructed dynamically at runtime by reading the live diagram after Cuts D3, D5, and D7 land. The Disposition column is still `surgically-edited`; the Anchor opening / Anchor closing columns cite the live-file text the generator captured at execution time; the Reason column enumerates which deleted identifiers were removed from each of the two affected `class …` lines and which surviving identifiers were preserved. The post-edit verification command 4 (orphan-identifier grep) gates the outcome: 0 matches confirms Cut D9b landed correctly.

## Sections-NOT-To-TOUCH — Surgical-Diff Scope-Containment

Every byte outside the Sections-To-TOUCH list in `sections-to-touch.md` is preserved verbatim. The evaluator's surgical-diff scope-containment phase greps `git diff` for hunks against each Sections-NOT-To-TOUCH heading and reports any hit as a finding. Specifically:

- **YAML frontmatter** of both files: unchanged except for the changelog entry in the diagram (Cut D1).
- **`description:` field's trigger phrases in SKILL.md**: NOT updated. Trigger-phrase updates are a separate concern (a future task).
- **Sequential-mode prose in SKILL.md**: unchanged. The Pipeline Execution, Task Completion, Failure Handling, and surviving What-You-Do-NOT-Do bullets are all sequential-mode content already; they remain verbatim.
- **Sequential-execution Mermaid subgraphs in the diagram**: `session_start`, `task_selection`, `mode_eval` (if present), `sequential_exec` — all preserved verbatim.

If you find yourself wanting to "improve clarity" or "fix a typo" in a Sections-NOT-To-TOUCH heading's body, stop. Those edits are out-of-scope findings even when they are improvements.

## Frontmatter and Trigger-Phrase Discipline

The YAML frontmatter of `work-next/SKILL.md` (lines 1-8) is preserved verbatim. The `name:` and `description:` fields stay byte-identical. The `description:` field's trigger phrases (e.g., "work next", "run next task", "start working", "continue working", "pick up where we left off") are NOT updated even though the route's underlying behaviour is changing — that is a separate concern, separate task.

If you discover during the edit that the targeted excision logically REQUIRES a frontmatter change (e.g., the `argument-hint:` field cites a parallel-mode flag), STOP and flag this as a Deviation in your handoff. Do not absorb the frontmatter change into this task autonomously.

## Phase Po Skip Rationale (verbatim, for citation in Acceptance Reasoning)

The evaluator skips Phase Po (Portability Grep) for this task per the project-bound rationale:

1. The SKILL.md is **project-bound by design** — it describes this project's praxis-route conventions.
2. The `description:` field's trigger phrases name this project's task-context conventions ("work next", "continue working", etc.).
3. The CLI-example invocations (e.g., `npx playwright test --project=…` in evaluator templates) call this project's installed tooling.
4. The mu-plugin / fixture / module paths cited in the prose are this project's filesystem paths.
5. Portability across projects is **NOT in scope** — the route is the project's praxis-orchestration entry point.

Cite this rationale in your Acceptance Reasoning. The evaluator re-cites it from your handoff.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-1.md` Acceptance Reasoning section must enumerate:

1. **Each cut from the Cut Sweep table**, with:
   - The disposition (deleted / surgically-edited / skipped)
   - The line range in the live file at edit-application time (cite the line range BEFORE the edit lands; line numbers shift across cuts so the cite is the "pre-edit anchor")
   - Confirmation that the cut's `old_string` matched byte-for-byte (no `Edit` retries due to mismatch)
2. **Sections-NOT-To-TOUCH integrity**:
   - The output of `git diff .frameworks/praxis/routes/work-next/SKILL.md | rg '^@@'` showing hunk locations; manually verify each hunk's `@@` context names a Sections-To-TOUCH heading
   - The same `git diff` against the diagram file
3. **Post-edit verification commands** (per the cut-list § Post-edit verification checklist) — all seven, with the observed result
4. **Frontmatter / trigger-phrase no-change confirmation**: the output of `git diff` against the first 8 lines of `work-next/SKILL.md` is empty (no hunks)
5. **Phase Po skip rationale** — cite the five clauses verbatim
6. **Lessons-applied confirmation**: for each prescribed lesson (`handoff-runtime-read`, `sweep-table-in-handoff`), state the lesson ID, what discipline you applied, and where in the deliverable the application is verifiable

Each enumerable claim must be a fact the evaluator can spot-check. Generic claims like "all cuts landed cleanly" are findings.

## Process Reflection

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on:

- Which Edit calls succeeded byte-for-byte on first try vs which needed re-anchoring
- Whether the reverse-order discipline (or top-down with fresh Reads) was the right choice for this surface
- Whether the cut-list's anchor sentences were sufficient or whether the live files had drifted from the captured anchors
- Any new deviations surfaced (e.g., the diagram's `class … decision` / `class … action` lines containing identifiers that have been deleted — beyond the documented Cut D8/D9 — that need additional surgical edits to remove the dangling references)

The `predecessor_reads:` field in the process-reflection schema is empty for this task (Phase 4 declared independent of Phases 1-3 — no cross-phase predecessor handoff was read).

## What You Do NOT Do

- Do NOT modify the YAML frontmatter of SKILL.md under any circumstance — flag as a Deviation if the targeted edit appears to require frontmatter change.
- Do NOT modify Sections-NOT-To-TOUCH — even to "improve clarity" or "fix a typo". Out-of-scope edits are findings.
- Do NOT add new trigger phrases to the `description:` field — separate concern, separate task.
- Do NOT introduce portability-friendly placeholders into either file — both are project-bound by design.
- Do NOT run smoke tests against the live orchestrator (`/work-next` invocation) — runtime smoke-test verification is the human's post-merge responsibility per the spec's Testing Strategy.
- Do NOT touch `.context/praxis/lessons/parallel-mode-debt.md`, `.context/praxis/lessons/worktree-test-sync.md`, `.context/praxis/lessons/index.yaml`, or `.frameworks/praxis/routes/audit/categories/lessons-compliance.md` — those are the surface of `mwpr-4-2` (the next task in this phase).
- Do NOT touch `MEMORY.md` — that is the surface of `mwpr-5-1` (Phase 5).

## Output Files

When all edits land cleanly, your deliverable is:

- `.frameworks/praxis/routes/work-next/SKILL.md` — approximately 330 lines, zero matches for `parallel|worktree|wt-|praxis/task-` in non-frontmatter prose.
- `.frameworks/praxis/diagrams/orchestrator-control-flow.md` — `parallel_exec` subgraph excised, `WAS_PARALLEL` branch replaced, parallel CSS class removed, parallel-rationale bullets removed, changelog entry added. Zero matches for `parallel|worktree|wt-|WAS_PARALLEL`.
- `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-4-1/handoffs/generator-result-1.md` — the schema'd handoff including the Cut Sweep table and Acceptance Reasoning section.
- `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-4-1/handoffs/process-reflection-generator.md` — the process reflection.

The orchestrator handles `git add` and `git commit` after the documentation step completes. You do not commit.
