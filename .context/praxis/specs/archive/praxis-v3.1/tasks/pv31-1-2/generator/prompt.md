# Task: Remove token tracking — strip context_stats and monitoring from all templates, skills, and diagrams

## Goal
Remove all token tracking infrastructure from the praxis pipeline. This includes context_stats fields in handoff templates, "Context Window Statistics" sections in generator/evaluator templates, monitoring thresholds in work-next, self-assessment logic, review template token analysis, diagram token references, and the /context command reference. Archived specs are NOT to be modified.

## What to Do

### Handoff Templates (remove context_stats fields and sections)
- `.claude/templates/handoff/generator-result.md` — remove "Context window statistics" section (~lines 27-36)
- `.claude/templates/handoff/evaluator-result.md` — remove context_stats fields (~lines 51 and 107)
- `.claude/templates/handoff/documentation-result.md` — remove context_stats section (~lines 42-45) and example (~line 70)
- `.claude/templates/handoff/process-reflection.md` — remove any context_stats section

### Generator Templates (remove "Context Window Statistics" sections)
- `.claude/templates/generator/general.md` (~lines 64-68)
- `.claude/templates/generator/react-component.md` (~lines 80-85)
- `.claude/templates/generator/refactor.md` (~lines 78-83)
- `.claude/templates/generator/skill-implementation.md` (~lines 78-83)

### Evaluator Template
- `.claude/templates/evaluator/prompt.md` — remove context_stats in result format (~lines 49-51)

### Documentation Templates
- `.claude/templates/documentation/standard.md` — remove context_stats report section (~lines 148-152)
- `.claude/templates/documentation/deviation.md` — remove context_stats report section (~lines 171-175)

### Review Templates
- `.claude/templates/review/review-fix.md` — remove context_stats report (~lines 533-536)

### Work-Next Skill (remove monitoring and self-assessment)
- `.claude/skills/work-next/SKILL.md` — remove context monitoring section (~lines 486-553): per-step threshold checks, session-level trend tracking, parallel batch summary, orchestrator self-assessment

### Diagrams (remove token-related content)
- `.claude/diagrams/praxis/orchestrator-control-flow.md` — remove 250k/300k threshold nodes (~lines 136-138), self-assessment node (~line 242), monitoring note (~line 289)
- `.claude/diagrams/praxis/task-execution-pipeline.md` — remove "Context checkpoint" notes (~lines 57, 73, 91, 120, 143, 161), monitoring description (~line 179)
- `.claude/diagrams/praxis/feedback-loop.md` — remove context_stats reference (~line 32), token threshold sizing (~line 79), context stats analysis note (~line 131)

### Reference Schema
- `.claude/references/handoff-index-schema.md` — remove the /context command reference (~line 57), remove context_stats field documentation (~lines 47-57), remove context_stats from examples (~lines 84-86, 91-93, 98-100, 105-107, 119-120, 134-135, 148-149, 155-156)

## Validation
Run: `rg -i "context_stats|tokens_used|token.threshold|/context" .claude/templates/ .claude/skills/ .claude/references/ .claude/diagrams/praxis/`
Expected: zero matches.

## Lessons to Apply
- `refactors-replace`: Remove entirely. No "deprecated" markers or aspirational comments about future token tracking.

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
5. **Context window statistics** — report your approximate context window usage in the `context_stats` format:
   ```yaml
   context_stats:
     tokens_used: <approximate number>
   ```
   Report your approximate context window usage at task completion.
