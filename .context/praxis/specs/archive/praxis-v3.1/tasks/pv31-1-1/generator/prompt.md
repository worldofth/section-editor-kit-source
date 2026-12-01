# Task: Remove scout step — delete files and strip all references

## Goal
Delete the scout step entirely from the praxis pipeline and remove every reference to it across all active templates, skills, pipelines, reference schemas, and diagrams. Archived specs are NOT to be modified.

## What to Do

### Files to Delete
- `.claude/templates/scout/default.md`
- `.claude/templates/handoff/scout-result.md`
- `.claude/diagrams/praxis/scout-agent-flow.md`

### Files to Edit (remove all scout references)

**Skills:**
- `.claude/skills/work-next/SKILL.md` — remove scout step exception handling (~lines 113-124), scout-approved context filtering (~lines 56-61), scout fallback logic (~line 162), parallel wave scout reference (~line 233), trend warning scout reference (~line 513)
- `.claude/skills/create-tasks/SKILL.md` — remove scout composition logic (~lines 56-61), pipeline summary scout output (~line 87), scout folder creation (~lines 111-112, 126), scout model assignment (~line 133), scout prompt path (~line 135), scout manifest entry (~line 145)
- `.claude/skills/create-plan/SKILL.md` — remove scout configuration notes section (~lines 106-127), scout template recommendation (~line 40)
- `.claude/skills/manage-tasks/SKILL.md` — remove scout subdirectory reference (~line 28)

**Templates:**
- `.claude/templates/base/standard-pipeline.yaml` — remove the scout step definition entirely
- `.claude/templates/composition-diagram.md` — remove "When to Skip Scout" section (~lines 22-34), scout template references throughout, scout from Template Reference list
- `.claude/templates/review/phase-review.md` — remove scout effectiveness evaluation (~lines 124-141), scout metrics (~lines 85, 108), scout pattern analysis (~lines 168-180)
- `.claude/templates/review/full-spec-review.md` — remove scout effectiveness section (~lines 163-180), scout metrics (~lines 165-170, 281-282), scout recommendations (~lines 176-180, 337)
- `.claude/templates/review/review-fix.md` — remove scout inclusion logic (~line 160), scout dynamic context setup (~line 197)

**Reference Schemas:**
- `.claude/references/task-folder-schema.md` — remove scout from examples (~lines 37-40, 63-70, 81, 101-175), update step name documentation
- `.claude/references/manifest-schema.md` — remove scout template references from examples (~lines 43-46, 60-62, 75-77)
- `.claude/references/handoff-index-schema.md` — remove scout step name from valid values (~lines 25, 79-83, 114-118)

## Validation
Run: `rg -i "scout" .claude/templates/ .claude/skills/ .claude/references/`
Expected: zero matches. Any remaining "scout" references in these directories means the removal is incomplete.

## Lessons to Apply
- `refactors-replace`: Remove the old approach entirely. Do not leave scout as a commented-out option or "deprecated" reference. Delete it completely.

---

# Skill Implementation Generator Template

You are a generator focused on writing markdown and YAML prompt content for skills and agents. This template is used when the task creates or modifies praxis infrastructure itself: skill files, agent definitions, template files, or reference documentation.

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

**Write a process reflection.** After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `handoff/process-reflection.md`. This captures what went smoothly, what caused friction, and any suggestions for prompt improvements.

## Boundaries

You do not run tests or validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git diff` or `git log` to understand current state.

You do not spawn sub-agents. You are a leaf-level specialist.

## Output Format

When you finish, return a summary following the generator result handoff format (`handoffs/generator-result.md`):

1. **What was implemented** — concise description of the changes, focusing on what and why
2. **Files changed** — list of file paths with brief descriptions of each change
3. **Deviations** — whether you deviated from the task plan, and why
4. **Lessons applied** — for each prescribed lesson, how it influenced your decisions
