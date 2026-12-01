# Task: Build evaluator template and handoff format

## Goal
Create the unified evaluator template and handoff format in `.claude-v3/templates/`.

## Files to Create

### 1. `.claude-v3/templates/evaluator/prompt.md`
This is the most important new template in v3. The evaluator is a single integrated assessment step that replaces both the old validation step and the old browser-testing step.

The evaluator's internal sequence:
1. Run mechanical checks in fail-fast order: type-check, lint, test, build (read commands from `config/commands.json`)
2. If the task's `validations` array includes `browser`, run browser tests using agent-browser (follow patterns from current `validation/browser.md`)
3. If all mechanical checks pass, read the code changes via `git diff` and provide qualitative feedback on code quality
4. Write a verdict: `pass` (all good), `iterate` (issues found, send back to generator), or `fail` (final iteration, issues remain)

Key rules:
- On the 3rd evaluator call (iteration 3), if issues remain the verdict MUST be `fail`, not `iterate` — do not send back to the generator
- Error output must be verbatim, never summarized
- Qualitative feedback should be targeted and actionable: what the issue is, why it matters, what to change
- The browser testing section is conditional — only run if `browser` is in the task's validations
- Report `tokens_used` only, never `window_percentage`
- Write a process reflection to `handoffs/process-reflection-evaluator.md`

### Screenshot path fix (IMPORTANT)
The current browser testing templates default to saving screenshots to `/tmp/` and the agent-browser examples reinforce this pattern. In v3, the evaluator template MUST explicitly instruct the agent to save all screenshots to `<task-folder>/handoffs/screenshots/` using explicit paths like `agent-browser screenshot <task-folder>/handoffs/screenshots/<checkpoint-name>.png`. The template should:
- Create the screenshots directory: `mkdir -p <task-folder>/handoffs/screenshots/`
- Always pass an explicit path to `agent-browser screenshot` — never use the bare command without a path (which defaults to /tmp)
- Name screenshots descriptively by checkpoint: `checkpoint-01-login.png`, `checkpoint-02-form-loaded.png`, etc.
- Reference these paths in the evaluator-result handoff so they're preserved alongside the task artifacts

Do NOT use `/tmp/` for screenshots anywhere in the evaluator template or its examples. The whole point is that screenshots are task artifacts the human wants to review.

Base the mechanical checks section on `.claude/templates/validation/full-suite.md`.
Base the browser testing section on `.claude/templates/validation/browser.md` (as a conditional section, but fix the screenshot paths as described above).
The qualitative review section is new — it reads git diff, examines the changes, and provides feedback.

### 2. `.claude-v3/templates/handoff/evaluator-result.md`
Define the evaluator's output format. Structure:

```yaml
# Mechanical Results
status:
  typecheck: passed | failed | skipped
  lint: passed | failed | skipped
  test: passed | failed | skipped
  build: passed | failed | skipped
  browser: passed | failed | skipped | not-applicable
  overall: passed | failed

# Errors (only if any check failed)
errors:
  - check: typecheck
    command: "npm run type-check"
    exit_code: 1
    output: |
      [full unedited error output]

# Qualitative Feedback (only if issues found)
feedback:
  - issue: "Brief description of the problem"
    why: "Why this matters or what it affects"
    suggestion: "What to change and how"
    files: ["src/components/Foo.tsx"]

# Verdict
verdict: pass | iterate | fail
iteration: 1

# Context
context_stats:
  tokens_used: 45000
```

Include field definitions and rules (similar to how validation-result.md is structured).

## Pattern References
- Mechanical validation: `.claude/templates/validation/full-suite.md`
- Browser testing: `.claude/templates/validation/browser.md`
- Current handoff format: `.claude/templates/handoff/validation-result.md`
- Evaluator spec: `.claude/specs/praxis-v3/spec.md` lines 63-72, 117-151
- Commands config: `.claude/config/commands.json`

---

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
