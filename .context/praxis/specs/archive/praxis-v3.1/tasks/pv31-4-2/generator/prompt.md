# Task: Author the create-next-task skill — core prompt authoring flow

## Goal
Create the new `create-next-task` skill for phase-at-a-time task prompt authoring with full freedom to adapt template catalogue patterns.

## What to Do

Create `.claude/skills/create-next-task/SKILL.md` with proper YAML frontmatter (name, description).

### Context Loading
The skill loads on startup:
1. Task index (`tasks/index.yaml`) — identify the target phase's tasks
2. Spec (`spec.md`) and plan (`project-plan.md`) — understand requirements and task descriptions
3. Template catalogue (`templates/composition-diagram.md`) — available patterns to draw from
4. Task-creation-result handoffs from prior phases (if any) — continuity and lessons from prior prompt authoring
5. Lessons index and relevant lesson detail files
6. Config (`config/commands.json`) — validation commands available

### Core Flow (per phase)
For each task in the target phase:

1. **Create task folder structure**: `tasks/{id}/` with subdirectories for each pipeline step (`generator/`, `evaluator/`, `documentation/`) and `handoffs/`. Create `handoffs/index.yaml` (empty entries). Create `index.yaml` following task-folder-schema.md. Create `manifest.yaml` following manifest-schema.md.

2. **Craft step prompts**: For each pipeline step, write the prompt file by drawing from the template catalogue. The skill has full freedom to adapt, combine, or depart from catalogue patterns. When adapting, note what was changed and why. When departing, explain the reasoning. The prompt should be specific to this task's needs, not a generic template copy.

3. **Determine validations array**: Assess what checks are relevant based on what the task actually touches. Consider: does a type-check config exist for this content type? Does a lint config cover these files? Are there tests to run? Is a build necessary? Is browser testing needed? Write the array into the task's index.yaml entry in the global task index.

4. **Write static context files**: If the task needs specific context files (architecture notes, pattern examples, related code references), place them in the task folder.

5. **Produce task-creation-result handoff**: For each task, write `tasks/{id}/handoffs/task-creation-result.md` following the handoff format template. Record the entry in the handoff index.

### Conversational Nature
This skill is conversational — it presents choices to the human as it works:
- Show the proposed prompt structure for each task before writing it
- Ask for feedback on prompt design choices
- Present the validations array rationale
- Note when creating new patterns not in the catalogue

### Template Catalogue Guidance
Include guidance on when to create new template patterns vs adapting existing ones:
- If you find yourself writing similar prompt structures for 3+ tasks, consider proposing a new catalogue pattern
- If an existing pattern needs significant modification for a task, note this in the task-creation-result — it may indicate the catalogue needs updating
- New patterns identified during authoring should be noted for the phase review

### Examples of Adapting, Combining, and Departing from Catalogue Patterns

Include these examples in the skill to illustrate what "full freedom" looks like in practice:

**Combining patterns** — A task like "Refactor FieldRenderer from switch/case to registry map" needs both `refactor.md`'s "delete old approach, verify removed" discipline and `react-component.md`'s guidance on hook patterns, prop interfaces, and test rendering. Rather than picking one template (the current rigid system says refactor takes priority), the prompt pulls the removal checklist from refactor and the component architecture section from react-component, producing a hybrid that neither template alone would give. The task-creation-result notes which sections came from which template and why both were needed.

**Departing entirely** — A task like "Write a shell script for WordPress site provisioning" has no matching template — none of the four generator templates (skill-implementation, react-component, refactor, general) address shell scripting concerns. The prompt is authored from scratch with shell-specific guidance: error handling patterns, idempotency, environment variable validation, no hardcoded credentials. The task-creation-result notes the departure and proposes a `generator/shell-script.md` catalogue pattern if similar tasks recur.

**Adapting a template** — A task like "Create the evaluator-first pipeline YAML" (pv31-6-1) is praxis infrastructure, so `skill-implementation.md` is the closest match. But the template's guidance on YAML frontmatter, conversational flow, and role statements doesn't apply to a pipeline YAML file. The prompt strips those irrelevant sections and substitutes pipeline-specific guidance: step ordering conventions, handoff chain correctness, conditional step flags. The task-creation-result notes what was kept, what was dropped, and why.

## Pattern References
Read `.claude/skills/create-tasks/SKILL.md` for frontmatter and structural conventions.
Read `.claude/skills/create-spec/SKILL.md` for conversational flow patterns.
Read `.claude/references/task-folder-schema.md` for the task folder index format.
Read `.claude/references/manifest-schema.md` for the manifest format.

## Validation
Read the new skill and verify it covers: folder creation, prompt authoring, validations specification, task-creation-result handoff production, and conversational interaction with human.

## Lessons to Apply
- `yaml-frontmatter`: Ensure correct frontmatter for Claude Code integration.
- `conversational-vs-autonomous`: The skill is conversational (dialogue with human) but the prompt authoring itself is the skill's direct output, not delegated to a subagent.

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
