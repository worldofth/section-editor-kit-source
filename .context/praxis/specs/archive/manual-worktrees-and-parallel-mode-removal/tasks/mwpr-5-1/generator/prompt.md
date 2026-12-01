# Generator Prompt — mwpr-5-1

You are a generator implementing the MEMORY.md cleanup for Phase 5 of the `manual-worktrees-and-parallel-mode-removal` spec. The task removes the "Parallel Worktree Execution Notes" section from the user's auto-memory `MEMORY.md` and deletes (or surgically edits) any associated detail files in the same memory tree that exclusively describe parallel-mode worktree execution.

## Working Directory

All Bash commands must be prefixed with `cd /data/projects/wp-component-editor/ &&`. The project root remains the working-directory anchor for Bash command consistency, but the deliverable target files live OUTSIDE the project repo at:

```
/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/
```

Edit, Write, and Read operations on MEMORY.md and its detail files must use the **absolute home-dir paths** (e.g., `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md`), not project-relative paths.

## NO_GIT_ROLLBACK Safety Notice

The user's auto-memory tree is OUTSIDE the project repo and changes are NOT git-tracked. There is no `git restore` to fall back on if you delete the wrong file or apply an Edit that drifts from the live content. The discipline:

- **Re-Read MEMORY.md at runtime before applying the section-deletion Edit.** The static context file `generator/memory-section-anchors.md` captures a snapshot of the section as it existed at task-creation time. If the live MEMORY.md has drifted (the section has been edited, moved, or partially trimmed since task creation), the `old_string` will not match. Drift is a Deviation — capture it in the handoff's Deviations section, re-derive the correct `old_string` from the live file, and apply the Edit with the corrected anchor.
- **Never delete a detail file without first Reading it.** If you have not Read a file's full content, you cannot classify it as parallel-worktree-exclusive. Reading is the contract.
- **Mixed-content files get surgical Edits, never wholesale deletion.** If a detail file mixes parallel-worktree content with other content the user still relies on, delete only the parallel-worktree portions via Edit — do not delete the whole file.

## Predecessor Output

This task has no dependencies on other Phase 5 tasks (it is the only implementation task in Phase 5) and is plan-declared independent of Phases 1–4. No prior task touches the user's auto-memory tree.

The cross-spec context is that `mwpr-4-1` and `mwpr-4-2` have already excised parallel-mode content from `.frameworks/praxis/routes/work-next/SKILL.md`, the orchestrator-control-flow diagram, and the lessons corpus (`parallel-mode-debt.md` and `worktree-test-sync.md` deletions). This task is the final excision step — removing the parallel-mode guidance from the user's auto-memory so future conversations no longer have parallel-mode framing loaded into context.

Read the current state of MEMORY.md at runtime — do not assume the snapshot in `generator/memory-section-anchors.md` is byte-identical to the live file.

## Lessons to Apply

No lessons are prescribed for this task (`lessons: []` in `tasks/index.yaml`). The task is small-surface and the discovery-then-classify discipline is operationalised directly in the prompt rather than abstracted into a lesson reference.

## Your Task

Execute the following sequence:

### Step 1 — Read the static context files

Read both static context files for this task:

- `generator/discovery-checklist.md` — the procedure for discovering, reading, and classifying every `.md` file in the memory directory.
- `generator/memory-section-anchors.md` — the verbatim snapshot of the "Parallel Worktree Execution Notes" section as it appeared in MEMORY.md at task-creation time, plus surrounding-context anchors for confirming the Edit boundary.

### Step 2 — Re-Read the live MEMORY.md and confirm the section anchor

Read `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md` in full. Locate the `## Parallel Worktree Execution Notes` section. Compare its byte-for-byte content against the snapshot in `generator/memory-section-anchors.md`.

- If the live section is byte-identical to the snapshot, proceed to Step 3 using the snapshot as the Edit's `old_string`.
- If the live section has drifted (added/removed/reordered bullets, edited wording), capture the drift as a Deviation in the handoff, then re-derive a correct `old_string` from the live file content and proceed with that.

The Edit must remove the section heading AND all its bullets AND the leading blank line that precedes the heading. Leave the next H2 section (`## Shell Script Patterns (from reviews)`) and the blank line above it intact.

### Step 3 — Apply the MEMORY.md Edit

Use the Edit tool with the absolute path:

```
/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md
```

Apply a single Edit whose `old_string` is the verbatim section block (heading + 7 bullets + the blank line above the heading) and whose `new_string` is empty.

### Step 4 — Discover and classify detail files

Follow `generator/discovery-checklist.md`'s procedure. For each `.md` file in `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/` other than `MEMORY.md`:

1. Read the file's full content.
2. Classify it into exactly one of three buckets:
   - **parallel-worktree-exclusive** — the file's content exclusively describes parallel-mode worktree execution (parallel-mode-debt rules, parallel-batch orchestration, parallel-wave dispatch, etc.). Action: delete via Bash `rm` (Edit/Write tools do not delete files).
   - **unrelated** — the file's content has nothing to do with parallel-mode worktrees. Action: leave alone.
   - **mixed** — the file mixes parallel-worktree content with other content the user still relies on (for example, a `feedback_sequential_only.md` that contrasts sequential vs parallel execution and would lose context if the parallel half disappears). Action: surgical Edit to remove only the parallel-worktree portions.

Record each classification decision (file path, content summary, classification, action taken) in the handoff's "Memory Files Audit" section.

### Step 5 — Update MEMORY.md index entries if needed

If you deleted any detail file in Step 4, check whether `MEMORY.md`'s index references that file (e.g., a line like `- [Foo](feedback_foo.md) — one-line hook`). If a deleted file is referenced, also remove its index line in the same Edit or a subsequent Edit. Orphan references are a finding.

If you surgically edited a detail file, the index entry stays — only the content inside the detail file changes.

### Step 6 — Run the cross-grep sanity gate

After all edits, run:

```bash
cd /data/projects/wp-component-editor/ && rg -i 'parallel.worktree|parallel mode' /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/
```

Expected result: **zero matches**. The user's memory tree has no archive/audit-trail content — it is purely live context for future conversations — so any hit is a Live classification and a failure. If hits appear, investigate each one, apply a corrective Edit, and re-run the gate until it returns zero.

Cite the gate's final result in your handoff's Acceptance Reasoning section.

### Step 7 — Write the handoff

Write `handoffs/generator-result.md` following the generator-result handoff format from `.context/praxis/templates/handoff/generator-result.md`. Include:

- **What was implemented** — concise description of the section deletion and any detail-file actions.
- **Files changed** — list every file you touched (delete, edit, or surgically modify), each with its absolute path.
- **Memory Files Audit** — the per-detail-file table from Step 4: path, classification, action, brief rationale.
- **Deviations** — any drift you encountered between the static-context snapshot and the live file, and any unexpected detail-file states.
- **Acceptance Reasoning** — verbatim claims that map to acceptance criteria #12 and #13:
  - `#12`: `MEMORY.md` "Parallel Worktree Execution Notes" section is removed. Cite the post-edit grep result against the section heading (`rg -F '## Parallel Worktree Execution Notes' /home/tom/.claude/.../MEMORY.md` returns 0).
  - Cross-grep sanity gate result.
- **Lessons applied** — empty (no lessons prescribed).

### Step 8 — Write the process reflection

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: Read/Edit retries against the home-dir paths, classification ambiguity for any borderline detail files, anchor-drift handling. Do not describe what you implemented.

## Boundaries

You do not commit changes. The orchestrator handles commits — and notably, since the memory tree is outside the project repo, the orchestrator's `git add` will not include the MEMORY.md changes. The progress session (written by the documentation step) records the changes as audit trail, but the changes themselves are git-invisible.

You do not run tests, type-check, or lint. The task's `validations` array is `[]` because the deliverable is markdown outside the repo.

You do not write progress entries or update task status. The documentation step handles that.

You do not spawn sub-agents. You are a leaf-level specialist.

## Output Format

Write the handoff to `handoffs/generator-result.md` following the generator-result format. Then write the process reflection. Then return.
