# MEMORY.md Section Anchors — Task-Creation-Time Snapshot

This file captures the verbatim "Parallel Worktree Execution Notes" section from `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md` as it existed at the time mwpr-5-1 was authored. The generator uses this as the `old_string` anchor for the Edit that removes the section.

## CRITICAL — Re-Read Before Use

The user's auto-memory tree is NOT git-tracked. The snapshot below could drift between task creation and task execution if the user has edited MEMORY.md in the interim (added a bullet, fixed a typo, reordered sections). **Re-Read the live MEMORY.md at runtime and confirm the section is byte-identical to the snapshot before applying the Edit.**

If the live section has drifted, the verbatim `old_string` below will not match and the Edit will fail. The correct response is:

1. Note the drift in the handoff's Deviations section, quoting both the snapshot and the live content.
2. Re-derive a correct `old_string` from the live MEMORY.md (Read the file, find the section, copy its content verbatim).
3. Apply the Edit with the corrected `old_string`.
4. Cite the drift-handling in the Acceptance Reasoning so the evaluator can verify the corrective path.

## Section To Delete

The verbatim block below — including the blank line above the heading and ending at the line before the next H2 section — is what the Edit must remove. `new_string` is empty.

```


## Parallel Worktree Execution Notes
- **All work happens in worktrees**: coding, validation, AND documentation — so each task is a single atomic commit
- Orchestrator must `git add -A && git commit` in each worktree BEFORE running `worktree-merge.sh`
- Merge script does rebase + fast-forward (not merge) — keeps linear history, no merge commits
- Documentation agents run in parallel (each in own worktree) — pre-assign session numbers to avoid collisions
- The merge script outputs `REBASE_CONFLICT` (not `MERGE_CONFLICT`) on failure
- **NEVER use `run_in_background: true` for ANY agent** — background mode auto-denies ALL permission prompts (Read, Write, Bash, Grep, Glob) because we never run with `--dangerously-skip-permissions`. Spawn agents in foreground parallel (multiple Task calls in one message, no `run_in_background` flag) so permission prompts reach the user
```

Note: the leading blank line above `## Parallel Worktree Execution Notes` is part of the `old_string`. Removing it keeps MEMORY.md's H2-separator convention (one blank line between H2 sections) intact after the deletion.

## Surrounding Context Reference

For Edit-anchor correctness verification, here is the structure of MEMORY.md around the section, captured at task-creation time:

The section appears at H2 position 6 of 7 (counting from the top — the H2 sections in order were: `Task & Progress Data (v1.6.0)`, `Validation Commands Config`, `Import Conventions`, `Agent-Browser Patterns`, `UX Preferences`, **`Parallel Worktree Execution Notes`** (to delete), `Shell Script Patterns (from reviews)`, `Conversational Task Delegation`, `Lessons System (Index + Detail Files)`, `Spec Tracking`).

After the deletion, `## UX Preferences` should be immediately followed (with one blank line separating) by `## Shell Script Patterns (from reviews)`.

## Verification After Edit

Once the Edit lands, two verifications confirm correctness:

```bash
cd /data/projects/wp-component-editor/ && rg -F '## Parallel Worktree Execution Notes' /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md
# Expected: zero matches
```

```bash
cd /data/projects/wp-component-editor/ && rg -F 'NEVER use `run_in_background: true`' /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md
# Expected: zero matches (verifies bullet 6's distinctive phrasing is gone)
```

Both must return zero. Cite both results in the generator handoff's Acceptance Reasoning section.
