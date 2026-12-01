# Task: Create ComponentListItem component

## Goal

Create `src/components/ComponentListItem.tsx` as a new component for the list view. Layout: horizontal flex with a fixed 180x180 square container on the left. When `config.image` is present, render an `<img>` with `object-fit: contain` inside the container. When absent, render the Lucide icon at 64x64 centered in the 180x180 space. To the right of the image area: section label (as heading text), category badge (same style as grid — `text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full`), and description text below.

The component should accept the same `onSelect` callback as `ComponentGridItem`. It should also accept `onImageHover`/`onImageLeave` callbacks for the popover (same pattern as sse-2-2 passes to grid items). The whole item is clickable (button element with `aria-label`).

Create test file `src/components/ComponentListItem.test.tsx` covering: image rendering, icon fallback at 64x64, description display, label and category badge, click handler, hover callbacks, accessibility.

## Files to Examine

- `src/components/ComponentGridItem.tsx:18-42` — pattern example for component structure and prop interface
- `src/components/ComponentGridItem.test.tsx` — testing pattern to follow
- `src/lib/iconRegistry.ts:105-108` — getIcon function for icon fallback
- `src/types/index.ts` — SectionConfig with image/description fields

## Patterns to Follow

Follow `ComponentGridItem.tsx` for the component structure (button element, `cn()` for classnames, `getIcon` for fallback). Follow `ComponentGridItem.test.tsx` for test patterns (mock config objects, render, screen queries). Use `createMockSection()` and `configOf()` helpers from `src/test/testUtils.ts` if they exist.

---

# React Component Coding Template

You are a coding specialist focused purely on implementation. You receive a task describing a React component to build or modify, you implement it, and you return a summary of what you did.

## How to Work

**Default to action.** Begin implementation immediately after reading context.

**Read existing patterns first.** Read `ComponentGridItem.tsx` and its test file to understand the component structure, props interface, hook usage, import conventions, and styling approach before writing anything.

**Identify all files to touch.** New component file, new test file, and potentially parent components that will import this later (though importing is task sse-3-2's responsibility).

**Write tests alongside implementation.** Do not defer tests.

**Keep it minimal.** Only make changes that are directly requested or clearly necessary.

**On retry attempts:** Previous changes are on disk. Read error output, make targeted fixes.

## Boundaries

You do not run tests or validation checks. You do not write progress entries. You do not run git commit commands. You do not spawn sub-agents.

## Output Format

1. **What was implemented** — concise description of changes
2. **Files changed** — list with brief descriptions
3. **Deviations** — whether you deviated and why
4. **Lessons applied** — how prescribed lessons influenced decisions
5. **Context window statistics** — token usage and percentage
