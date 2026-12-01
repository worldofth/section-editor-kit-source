# Task: Build planning skills (create-spec, create-plan, create-tasks)

## Goal
Create three planning skills in `.claude-v3/skills/`.

## Files to Create

### 1. `.claude-v3/skills/create-spec/SKILL.md`
Based on `.claude/skills/create-spec/SKILL.md`. Changes:
- Add `model: opus` and `effort: max` to YAML frontmatter (for extended thinking). If these frontmatter fields are not supported, document the limitation and use the best available mechanism.
- No other content changes needed (create-spec is conversational, doesn't reference step names)

### 2. `.claude-v3/skills/create-plan/SKILL.md`
Based on `.claude/skills/create-plan/SKILL.md`. Changes:
- Add `model: opus` and `effort: max` to frontmatter
- Update Template Suggestions section: "Coding Template Selection" → "Generator Template Selection" with same options
- Replace "Validation Template Selection" with "Evaluator Template Selection" — one evaluator template, selection is simpler
- Remove browser testing additive section (evaluator handles it internally)
- Update examples to show generator/evaluator naming
- Remove the composition dialogue grouping advice about cross-phase batching — present by phase only

### 3. `.claude-v3/skills/create-tasks/SKILL.md`
Based on `.claude/skills/create-tasks/SKILL.md`. Changes:
- Add `model: opus` and `effort: max` to frontmatter
- Update template selection sections: coding → generator, validation → evaluator
- Task folder creation: `generator/prompt.md` instead of `coding/prompt.md`, `evaluator/prompt.md` instead of `validation/prompt.md`, no `browser-testing/` subfolder
- Add `model` field to pipeline steps in index.yaml structure
- Add `default_model` field to task entries in global index
- Update manifest examples with generator/evaluator step names
- Update Phase 8 commit message format to `[task-id]: type - message`
- Remove the instruction about grouping similar tasks cross-phase in composition dialogue — always present by phase
- Add a new phase after the current "Phase 5: Review Task Auto-Creation": **Phase 5b: Final Tasks Auto-Creation**. This phase automatically adds two tasks after all phase review tasks:
  1. A **full-spec review task** with id `{spec-prefix}-review-full`. Uses `templates/review/full-spec-review.md` for the review step. Dependencies: all phase review task IDs (so it runs only after every phase has been reviewed). Set `requires_human_review: true`, `complexity: 2hr`, `phase: 999`.
  2. A **spec completion admin task** with id `{spec-prefix}-final`. Uses `templates/coding/general.md`. Its job: remove the spec from `active.yaml`, add it to `completed.yaml`. Dependencies: the full-spec review task. Set `complexity: 15min`, `phase: 999`.
  Both tasks go in phase 999 (after all implementation phases). This ensures every spec gets a final holistic review and clean admin closure without the user having to remember to add them manually.

## Pattern References
- Current skills: `.claude/skills/create-spec/SKILL.md`, `.claude/skills/create-plan/SKILL.md`, `.claude/skills/create-tasks/SKILL.md`
- Updated composition diagram: `.claude-v3/templates/composition-diagram.md`
- Updated schemas: `.claude-v3/references/task-folder-schema.md`, `.claude-v3/references/manifest-schema.md`
- Model tiering: `.claude/specs/praxis-v3/spec.md` lines 84-89
- Commit format: `.claude/specs/praxis-v3/spec.md` lines 182-188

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
