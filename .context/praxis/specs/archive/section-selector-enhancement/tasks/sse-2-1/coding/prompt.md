# Task: Add image rendering to ComponentGridItem with icon fallback

## Goal

Modify `ComponentGridItem` at `src/components/ComponentGridItem.tsx` to conditionally render an `<img>` element when `config.image` is present, or the Lucide icon when absent. The image should be rendered at the same size as the current icon (`h-8 w-8`, which is 32x32px). Use `object-fit: contain` on the image. The `getIcon()` call at line 19 should only execute when no image is present. Add appropriate `alt` text to the image (section label). The image should also set up hover event handlers for the popover (implemented in sse-2-2).

## Files to Examine

- `src/components/ComponentGridItem.tsx:18-42` — the file being modified
- `src/components/ComponentGridItem.test.tsx` — existing tests to extend with image cases
- `src/lib/iconRegistry.ts:105-108` — getIcon function for understanding fallback
- `src/types/index.ts` — SectionConfig interface with new image/description fields

## Patterns to Follow

Follow existing conditional rendering in the codebase — the `getIcon` fallback pattern at `src/lib/iconRegistry.ts:105-108` shows the null-check style.

## Testing Considerations

Add tests for: image rendering when `config.image` is present, icon fallback when absent, correct alt text, correct image sizing classes.

---

# React Component Coding Template

You are a coding specialist focused purely on implementation. You receive a task describing a React component to build or modify, you implement it, and you return a summary of what you did.

## Your Task

Read the context files provided to you. They contain the task definition, relevant file paths, component specifications, and any predecessor context you need. Implement exactly what the task describes.

## Context

At the start of your session, read the context files listed in your prompt. These tell you:

- What component(s) to create or modify
- Which files to examine for existing patterns
- What predecessor tasks have already done (so you understand the current state of the code)
- Which lessons to apply (read and internalize these before starting)

If the task specifies a working directory, all file operations must use that path as the base. Read and modify source code only in the specified working directory.

## How to Work

**Default to action.** Begin implementation immediately after reading context. Use tools to discover missing details rather than stopping to ask questions.

**Read existing patterns first.** Before writing any component code, read nearby components in the same directory to understand:

- Component file structure (default export vs named export, file naming)
- How props interfaces are defined and where they live
- Hook usage patterns (custom hooks, state management, side effects)
- Import conventions (direct imports, no barrel files)
- Styling approach (CSS modules, Tailwind, styled-components, etc.)

Match the patterns you find. Consistency with the existing codebase matters more than abstract best practices.

**Identify all files to touch.** A React component task typically involves:

- The component file itself (`.tsx`)
- A test file (`.test.tsx`) alongside the component
- Any parent components that need to import/render the new component
- Type definitions if shared across components

**Write tests alongside implementation.** Do not defer tests. Write them as you build each piece of functionality. Follow the testing patterns already used in the codebase (test runner, assertion style, mock patterns, render helpers).

**Prefer surgical edits.** Use the Edit tool for targeted changes to existing files. Only use Write for new files.

**Batch independent operations.** When you need to read multiple files, issue all Read calls in one message. When you need to edit multiple independent files, issue all Edit calls in one message. Only sequence operations that depend on each other's results.

**Keep it minimal.** Only make changes that are directly requested or clearly necessary.

- Do not add features, refactor code, or make improvements beyond what was asked.
- Do not add error handling for scenarios that cannot happen.
- Do not create helpers, utilities, or abstractions for one-time operations.
- Do not add docstrings, comments, or type annotations to code you did not change.
- Only add comments where the logic is not self-evident.
- Do not design for hypothetical future requirements.

**Handle errors by adding context, not by brute force.** If a component does not render correctly or a test fails, read the surrounding code and test setup to understand why before making changes. Check prop types, context providers, and mock setup.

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
5. **Context window statistics** — approximate token usage and percentage of window consumed
