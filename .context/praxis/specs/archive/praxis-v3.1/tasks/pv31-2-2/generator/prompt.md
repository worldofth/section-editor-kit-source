# Task: Remove task status writes from work-next and add failure intent passing

## Goal
Make work-next stop writing task status directly to tasks/index.yaml. Instead, it passes failure intent to the documentation step, which is now the single writer.

## What to Do

### Work-Next Skill
Edit `.claude/skills/work-next/SKILL.md`:

1. **Three-failures guardrail** (~lines 149-157): Currently marks the task as failed by writing to tasks/index.yaml. Change to: detect the failure, construct a `task_status_intent` object (`{ status: "failed", failure_count: N, reason: "Three consecutive evaluator failures" }`), and pass this as context to the documentation step. Do NOT write to tasks/index.yaml directly.

2. **Crash recovery in parallel mode** (~lines 383-394): Currently marks crashed tasks as failed in tasks/index.yaml. Change to: record the crash, pass failure intent to documentation. Same pattern as above.

3. **Task completion** (~lines 433-465): Currently has language about updating task status. Remove any direct writes. The documentation step handles all status updates. Work-next should ensure the documentation step receives the appropriate context (either success or failure intent).

4. Define the `task_status_intent` structure clearly in the skill so agents know the format:
```yaml
task_status_intent:
  status: passed | failed
  failure_count: <number>
  reason: "<description if failed, empty if passed>"
```

### Documentation Result Handoff
Update `.claude/templates/handoff/documentation-result.md` (~lines 6-9) to include a `task_status_intent_received` field that records what intent was passed by the orchestrator. This creates an audit trail.

## Validation
Run: `rg "status.*passed|status.*failed|failure_count" .claude/skills/work-next/SKILL.md`
Verify results show only reads (checking status) and intent construction, not direct writes to tasks/index.yaml.

## Lessons to Apply
- `acceptance-criteria`: Verify the failure intent is actually passed, not just documented as a concept.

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
