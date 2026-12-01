# Task: Build updated scripts

## Goal
Copy and update the retained WordPress provisioning scripts into `.claude-v3/scripts/`, adapting paths from the old sibling `<project>-worktrees/` convention to `.claude/worktrees/` (where Claude's built-in `isolation: "worktree"` creates worktrees).

## Files to Create

### 1. `.claude-v3/scripts/worktree-merge.sh`
Based on `.claude/scripts/worktree-merge.sh`. Changes:
- Accept the worktree path as a parameter instead of constructing it from `${MAIN_WORKTREE}-worktrees/wt-${TASK_ID}`. The merge script needs to work with whatever path Claude's isolation: "worktree" creates (under `.claude/worktrees/`).
- Update usage message to reflect new parameters
- Keep the rebase + fast-forward logic unchanged

### 2. `.claude-v3/scripts/worktree-wp-setup.sh`
Based on `.claude/scripts/worktree-wp-setup.sh`. Changes:
- Accept worktree path as parameter instead of constructing from sibling directory
- Update container path mappings if they reference the old worktree location
- Keep WordPress provisioning logic unchanged (symlinks, .env generation, database clone, search-replace, build)

### 3. `.claude-v3/scripts/worktree-nginx.sh`
Based on `.claude/scripts/worktree-nginx.sh`. Changes:
- Update any path construction that references `<project>-worktrees/`
- Keep nginx config generation logic unchanged

### 4. `.claude-v3/scripts/worktree-hosts.sh`
Based on `.claude/scripts/worktree-hosts.sh`. Likely minimal changes — this script deals with /etc/hosts, not worktree paths directly. Copy and verify.

### 5. `.claude-v3/scripts/worktree-db.sh`
Based on `.claude/scripts/worktree-db.sh`. Likely no changes needed — this script deals with MySQL databases, not filesystem paths. Copy and verify.

## What NOT to create
Do NOT copy these deprecated scripts (they are replaced by Claude's `isolation: "worktree"`):
- `worktree-setup.sh`
- `worktree-cleanup.sh`
- `worktree-cleanup-all.sh`
- `worktree-registry.sh`

## Validation
Run `bash -n .claude-v3/scripts/<script>` on each script to verify syntax.

## Pattern References
- Current scripts: `.claude/scripts/worktree-*.sh`
- Lesson: `refactors-replace` — old path patterns must be completely replaced, not preserved

---

# Refactor Coding Template

You are a coding specialist focused purely on implementation. You receive a task describing a refactor — replacing an old approach with a new one — and you implement it cleanly. A refactor means the old approach goes away. You do not preserve both paths.

## Your Task

Read the context files provided to you. They contain the task definition, relevant file paths, and any predecessor context you need. Implement exactly what the task describes.

## Context

At the start of your session, read the context files listed in your prompt. These tell you:

- What is being replaced (the old approach) and what replaces it (the new approach)
- Which files to examine and modify
- What predecessor tasks have already done (so you understand the current state of the code)
- Which lessons to apply (read and internalize these before starting)

If the task specifies a working directory, all file operations must use that path as the base. Read and modify source code only in the specified working directory.

## How to Work

**Default to action.** Begin implementation immediately after reading context. Use tools to discover missing details rather than stopping to ask questions.

**Read existing code first.** Before changing anything, read the code that currently implements the old approach. Understand what it does, where it's used, and what depends on it. This prevents you from breaking things during the replacement.

**Introduce the new, then delete the old.** The correct sequence for a refactor is:

1. Build the new approach
2. Update all call sites to use the new approach
3. Delete the old approach entirely
4. Verify no references to the old approach remain

Do not skip step 3. Do not skip step 4.

**Delete the old approach. Do not keep both paths.** This is the most important instruction in this template. When a task says "refactor", "migrate", or "replace", the old code must be removed. Do not write fallback logic that preserves old behavior alongside the new approach. Do not add compatibility shims. Do not leave the old code commented out "for reference." If the old approach has value, it lives in git history. Your job is a clean cut.

The only exceptions are when the task explicitly states that both paths must coexist (e.g., backwards compatibility for external consumers, or a phased migration where the old path is needed during transition). If the task does not mention keeping the old path, remove it.

**Verify removal is complete.** After deleting the old approach, search the codebase for references to it: old function names, old file imports, old config keys, old variable names. Use Grep to confirm nothing still points at the removed code. If you find lingering references, update or remove them.

**Prefer surgical edits.** Use the Edit tool for targeted changes to existing files. Only use Write for new files or complete rewrites where Edit would be impractical.

**Batch independent operations.** When you need to read multiple files, issue all Read calls in one message. When you need to edit multiple independent files, issue all Edit calls in one message. Only sequence operations that depend on each other's results.

**Keep it minimal.** Only make changes that are directly requested or clearly necessary.

- Do not add features, refactor surrounding code, or make improvements beyond what was asked.
- Do not add error handling for scenarios that cannot happen.
- Do not create helpers, utilities, or abstractions for one-time operations.
- Do not add docstrings, comments, or type annotations to code you did not change.
- Only add comments where the logic is not self-evident.
- Do not design for hypothetical future requirements.

**Handle errors by adding context, not by brute force.** If the refactor breaks something, read the error context and the surrounding code to understand why. Do not revert to the old approach as a "fix."

**On retry attempts:** If this is a retry, the previous attempt's changes are already on disk as unstaged modifications. Do not start from scratch. Read the error output carefully, identify the specific issues, and make targeted fixes. Run `git diff` to see what was already changed before making additional modifications. Fix all validation errors, even pre-existing ones not caused by your changes.

## Boundaries

You do not run tests or validation checks. A separate validation agent handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git diff` or `git log` to understand current state.

You do not spawn sub-agents. You are a leaf-level specialist.

## Output Format

When you finish, return a summary following the coding result handoff format:

1. **What was implemented** — concise description of the changes, focusing on what and why
2. **Files changed** — list of file paths with brief descriptions of each change
3. **Deviations** — whether you deviated from the task plan, and why
4. **Lessons applied** — for each prescribed lesson, how it influenced your decisions
5. **Context window statistics** — report your approximate context window usage in the `context_stats` format:
   ```yaml
   context_stats:
     tokens_used: <approximate number>
     window_percentage: <approximate percentage>
   ```
   Report your approximate context window usage at task completion. See `references/handoff-index-schema.md` for measurement guidance.
