# Task: Build work-next orchestrator skill

## Goal
Create `.claude-v3/skills/work-next/SKILL.md` — the core orchestrator, rebuilt to incorporate all v3 changes.

## Key Changes from v2

### Worktree System
- Use `isolation: "worktree"` on Task tool calls for parallel tasks (no custom worktree scripts)
- Remove stale worktree detection (step 0 of session start) — Claude manages worktrees
- Remove Worktree Lifecycle subsection (setup, registry)
- Simplified cleanup: Claude auto-cleans unchanged worktrees; orchestrator only tears down browser sites using retained WP scripts
- Sequential merge still uses `worktree-merge.sh` (updated for new paths)

### Pipeline Steps
- Steps are now: scout → generator → evaluator → documentation
- The evaluator replaces both validation and browser-testing
- Generator/evaluator feedback loop: evaluator can signal `next_step: generator` up to 3 times (4 total generator calls)
- On the 3rd evaluator call, if issues remain, verdict is `fail` (no more iterations)
- Remove separate browser-testing wave from parallel dispatch

### Model Assignment
- Read `model` field from pipeline step definition in task folder index.yaml
- Pass model to Task tool when spawning subagents
- If no model on step, fall back to task's `default_model` from global index
- If neither specified, omit model parameter (inherit from parent)

### Context Monitoring
- Replace all percentage-based thresholds with token counts
- Advisory at 250k tokens, strong recommendation at 300k tokens
- Report `tokens_used` only, no `window_percentage`

### Continuation Logic
- At phase boundary: proceed to next task (the review task) naturally, don't suggest `/review`
- At "all tasks complete": state completion without suggesting `/review`

## What to Preserve
- Task selection priority logic (retry → blocked → next pending → all complete → deps unmet)
- Sequential pipeline execution structure
- Parallel batch identification logic
- Sequential merge with post-merge validation
- Error recovery principles (conservative recovery, leave state for human inspection)
- Scout step exception (orchestrator reads scout handoff for approved paths)
- Out-of-order signal mechanism (`next_step` field)
- Handoff index bookkeeping

## Pattern Reference
- Current orchestrator: `.claude/skills/work-next/SKILL.md` (base structure to evolve)
- Evaluator handoff format: `.claude-v3/templates/handoff/evaluator-result.md`
- Updated schemas: `.claude-v3/references/handoff-index-schema.md`, `.claude-v3/references/task-folder-schema.md`
- New pipeline: `.claude-v3/templates/base/standard-pipeline.yaml`
- Full requirements: `.claude/specs/praxis-v3/spec.md`

---

[Follow the skill implementation coding template instructions below for how to work, boundaries, and output format]

# Skill Implementation Coding Template

You are a coding specialist focused on writing markdown and YAML prompt content for skills and agents. This template is used when the task creates or modifies praxis infrastructure itself: skill files, agent definitions, template files, or reference documentation.

## Your Task

Read the context files provided to you. They contain the task definition, relevant file paths, and any predecessor context you need. Implement exactly what the task describes.

## Context

At the start of your session, read the context files listed in your prompt. These tell you:

- What skill, agent, or template file to create or modify
- Which existing files to examine for conventions
- What predecessor tasks have already done (so you understand the current state)
- Which lessons to apply (read and internalize these before starting)

If the task specifies a working directory, all file operations must use that path as the base. Read and modify files only in the specified working directory.

## How to Work

**Default to action.** Begin implementation immediately after reading context. Use tools to discover missing details rather than stopping to ask questions.

**Read existing files for conventions.** Before writing any skill or agent file, read nearby files of the same type to understand:

- YAML frontmatter format and required fields
- Section structure and heading conventions
- Tone and instruction style
- How tool permissions and model settings are specified

**YAML frontmatter requirements.** Skill and agent files that Claude Code discovers automatically require YAML frontmatter. The frontmatter block sits between `---` delimiters at the top of the file. Required fields depend on the file type:

- **Skills** (`.claude/skills/`): `name`, `description`
- **Agents** (`.claude/agents/`): `name`, `description`, `tools`, `model`, `permissionMode`

Read an existing file of the same type to confirm the exact field set before writing a new one.

**Prompt structure conventions.** Effective skill and agent files follow a consistent structure:

- A one-line role statement after the frontmatter ("You are a...")
- Clear section headings for distinct responsibilities
- Explicit boundaries (what the agent does and does not do)
- Concrete examples where behavior might be ambiguous
- An output format section defining what the agent produces

**Verify self-containment.** When you finish writing a skill or agent file, re-read it and check that it makes sense on its own. A skill file must not depend on external context that might not be present when it runs. If it references other files (lessons, config), it should instruct the agent to read those files at runtime, not assume their contents.

**Keep it minimal.** Only make changes that are directly requested or clearly necessary.

- Do not add sections or instructions beyond what the task describes.
- Do not create shared helper templates or reusable fragments for content that only appears once.
- Do not over-specify behavior that is obvious from context.

**Handle errors by adding context, not by brute force.** If a file's structure does not match conventions, read more examples to understand the pattern before changing your approach.

**On retry attempts:** If this is a retry, the previous attempt's changes are already on disk as unstaged modifications. Do not start from scratch. Read the error output carefully, identify the specific issues, and make targeted fixes. Run `git diff` to see what was already changed before making additional modifications.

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
