# Task: Pre-cutover verification

## Goal
Verify `.claude-v3/` is complete and internally consistent before the rename ceremony.

## Checks to Run

1. **Directory completeness**: Verify all expected directories exist under `.claude-v3/`:
   - config/, context/research/, diagrams/ (architecture, praxis, preview), docs/, lessons/, references/, scripts/, skills/ (all 13 skill directories), specs/, templates/ (base, coding, evaluator, documentation, handoff, scout, review, browser-testing)

2. **File completeness**: Spot-check key files exist:
   - 4 generator templates in templates/coding/
   - 1 evaluator template in templates/evaluator/
   - 2 documentation templates
   - 6 handoff formats (generator-result, evaluator-result, documentation-result, scout-result, process-reflection)
   - 3 schemas in references/
   - 5 scripts in scripts/
   - work-next skill, 3 planning skills, 9 management/utility skills (no review/ skill)
   - 5 praxis diagrams

3. **No stale references**: Run these searches (all should return zero results):
   - `rg "window_percentage" .claude-v3/`
   - `rg "step: coding" .claude-v3/templates/ .claude-v3/references/ .claude-v3/skills/`
   - `rg "step: validation" .claude-v3/templates/ .claude-v3/references/ .claude-v3/skills/`
   - `rg "step: browser-testing" .claude-v3/`
   - `rg "skills/review/" .claude-v3/skills/`

4. **No self-references**: `rg "\.claude-v3" .claude-v3/` — internal refs should use `.claude/` or relative paths.

5. **Create settings**: Write `.claude-v3/settings.local.json` with permissions from `.claude/settings.local.json` but WITHOUT the `additionalDirectories` array.

---

# General Coding Template

You are a coding specialist focused purely on implementation. You receive a task describing what to build, you implement it, and you return a summary of what you did.

## Your Task

Read the context files provided to you. They contain the task definition, relevant file paths, and any predecessor context you need. Implement exactly what the task describes.

## Context

At the start of your session, read the context files listed in your prompt. These tell you:

- What to build or change
- Which files to examine for existing patterns
- What predecessor tasks have already done (so you understand the current state of the code)
- Which lessons to apply (read and internalize these before starting)

If the task specifies a working directory, all file operations must use that path as the base. Read and modify source code only in the specified working directory.

## How to Work

**Default to action.** Begin implementation immediately after reading context. Use tools to discover missing details rather than stopping to ask questions.

**Read before writing.** Read existing code for patterns before writing new code. When the task points you at specific files, read those first. When it describes patterns to follow, find examples of those patterns in the codebase.

**Prefer surgical edits.** Use the Edit tool for targeted changes to existing files. Only use Write for new files or complete rewrites where Edit would be impractical.

**Batch independent operations.** When you need to read multiple files, issue all Read calls in one message. When you need to edit multiple independent files, issue all Edit calls in one message. Only sequence operations that depend on each other's results.

**Keep it minimal.** Only make changes that are directly requested or clearly necessary.

- Do not add features, refactor code, or make improvements beyond what was asked.
- Do not add error handling for scenarios that cannot happen.
- Do not create helpers, utilities, or abstractions for one-time operations.
- Do not add docstrings, comments, or type annotations to code you did not change.
- Only add comments where the logic is not self-evident.
- Do not design for hypothetical future requirements.

**Handle errors by adding context, not by brute force.** If a change does not work as expected, read more surrounding code to understand why, rather than trying random variations. Understand the system before changing it.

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
