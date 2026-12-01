# Task: Add shared image hover popover to ComponentSelectorModal

## Goal

Add a single `<div popover="hint">` element to `ComponentSelectorModal` at `src/components/ComponentSelectorModal.tsx`. This element contains an `<img>` whose `src` is updated dynamically on hover. The popover is sized to max ~70% of the modal width (`max-w-[70%]` of the dialog content). When the user hovers over an image thumbnail (in either grid or list view), JavaScript calls `showPopover()` and updates the img src. On mouseleave, `hidePopover()` is called. Sections without images do not trigger the popover.

## Implementation Approach

Create a ref for the popover element and an `onImageHover`/`onImageLeave` callback pair. Pass these down to `ComponentGridItem` (and later `ComponentListItem` in Phase 3). The popover element should be positioned via CSS to appear centered within the modal area. Use `popover="hint"` so it renders in the top layer without dismissing the dialog.

The popover should contain the image with `object-fit: contain` inside a container sized relative to the modal. Add a subtle border/shadow for visual separation. The popover element must have an `id` attribute for accessibility (use `id="image-preview-popover"`).

## Files to Examine

- `src/components/ComponentSelectorModal.tsx:72-119` — the modal being enhanced
- `src/components/ComponentSelectorModal.test.tsx` — existing modal tests (321 lines, comprehensive)
- `src/components/ComponentGridItem.tsx` — receives hover callbacks
- `src/components/ComponentGridItem.test.tsx` — grid item tests to extend

## Patterns to Follow

The popover API uses `element.showPopover()`/`hidePopover()` — in React, use a `useRef<HTMLDivElement>` for the popover element and `useRef<HTMLImageElement>` for the inner img to update src dynamically.

## Testing Considerations

Testing the popover in jsdom may be limited since `showPopover()`/`hidePopover()` are browser APIs. Unit tests can verify the popover element exists and has the correct attribute; browser testing validates the actual visual behaviour.

## Notes

The `popover="hint"` attribute is Baseline 2024 (April 2024). All modern browsers support it. The `hint` variant specifically doesn't dismiss `auto` popovers, which matters since the Radix Dialog may use auto-popover behaviour internally.

---

# React Component Coding Template

You are a coding specialist focused purely on implementation. You receive a task describing a React component to build or modify, you implement it, and you return a summary of what you did.

## Your Task

Read the context files provided to you. They contain the task definition, relevant file paths, component specifications, and any predecessor context you need. Implement exactly what the task describes.

## How to Work

**Default to action.** Begin implementation immediately after reading context.

**Read existing patterns first.** Before writing any component code, read nearby components to understand component file structure, props interfaces, hook usage, import conventions, and styling approach.

**Identify all files to touch.** Component file, test file, parent components, shared type definitions.

**Write tests alongside implementation.** Do not defer tests.

**Prefer surgical edits.** Use Edit for targeted changes, Write for new files only.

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
