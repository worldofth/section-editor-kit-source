# Generator: Removable Section Card List with Confirmation

You are a generator implementing a reorderable, removable section card list component for the content-type editor. This component replaces the simple section list created in cev2-6-1 with a polished card list featuring drag-and-drop reordering and inline delete confirmation.

## Scope

Create a `SectionCardList` component that:

1. Displays selected sections as cards with icon, label, category badge, and remove action
2. Supports drag-and-drop reordering using dnd-kit (matching the pattern in `ComponentList`)
3. Implements inline delete confirmation (matching the pattern in `ComponentCard`)
4. Integrates into the content-type editor built by cev2-6-1, replacing its simple list display

## Predecessor Output

### Content-type editor (cev2-6-1)

This task depends on cev2-6-1. The content-type editor component, its state management, and the section picker modal integration were built in that task. Read the actual implementation before starting — the code on disk is your source of truth, not this description.

Key things to discover from the cev2-6-1 implementation:

- Where the content-type editor component lives and how it manages selected sections state
- How sections are currently displayed (the simple list you're replacing)
- What props or callbacks the parent component exposes for updating the sections list
- How the `availableSections` array is structured (needed to resolve handles to full `SectionConfig` for display)

Run `git log --oneline -5` and `git diff HEAD~1 --stat` to see what cev2-6-1 changed. Then read the relevant files.

If the content-type editor's component structure, state management, or prop naming differs significantly from what's described in this prompt (e.g., the parent uses a reducer instead of useState, or the selected sections are managed as `SectionConfig[]` instead of `string[]`), adapt your implementation to match the actual code rather than forcing a mismatch. The prompt's component design section is a starting point — the parent component's real interface takes precedence.

## Component Design

### SectionCardList props

The component receives:

- `selectedHandles: string[]` — ordered array of section handles currently selected
- `availableSections: SectionConfig[]` — all available sections (for resolving handles to display info)
- `onReorder: (handles: string[]) => void` — callback when sections are reordered
- `onRemove: (handle: string) => void` — callback when a section is removed

Adapt these props based on what cev2-6-1 actually built. The parent component's state management dictates the interface.

### Card rendering

Each card displays:

- Section icon (Lucide icon via the icon registry, matching `ComponentGridItem`'s icon rendering)
- Section label
- Category badge (muted text with pill-style background, matching `ComponentGridItem`)
- Remove button (trash icon)

Cards are simpler than `ComponentCard` — no accordion, no drag handle visibility toggle, no field rendering, no duplicate button. Just a flat card with icon, label, category, and remove.

### Inline delete confirmation

Follow the `ComponentCard` confirmation pattern at `src/components/ComponentCard.tsx` (lines 56, 160-185):

1. `isConfirmingDelete` state per card (boolean, default false)
2. Trash button click sets `isConfirmingDelete = true`
3. Confirmation replaces the trash button with two buttons: Check (confirm removal) and X (cancel)
4. Check button calls `onRemove(handle)` and resets state
5. X button resets `isConfirmingDelete = false`

### Drag-and-drop reordering

Follow the `ComponentList` dnd-kit pattern at `src/components/ComponentList.tsx` (lines 177-216):

1. Each `SectionCardList` creates its own `DndContext` + `SortableContext`
2. Each card is wrapped in a `useSortable` hook
3. On drag end: compute new order, call `onReorder` with the reordered handles array
4. Use `DragOverlay` to show the active card's label while dragging
5. Each card gets a drag handle (grip icon or similar)

Read the actual `ComponentList.tsx` and understand its drag implementation before writing yours. The sensor configuration, collision detection, and overlay pattern should match.

### Integration

Replace the simple section list in the content-type editor with `SectionCardList`. The parent component's state management should not need changes — only the rendering of the section list changes.

Section order matters. The handle array in the YAML output is ordered. Drag-and-drop must communicate reordered handles back to the parent so the save flow produces correctly ordered output.

## Key Files to Read Before Starting

Read the current state of these files — do not assume original contents:

- The content-type editor component created by cev2-6-1 (discover its location from git log)
- `src/components/ComponentCard.tsx` — inline delete confirmation pattern (lines 56, 160-185)
- `src/components/ComponentList.tsx` — dnd-kit sortable pattern (lines 112-132 for handlers, 177-216 for JSX)
- `src/components/ComponentGridItem.tsx` — card rendering pattern (icon, label, category badge)
- `src/lib/iconRegistry.ts` — icon resolution (this is the only approved barrel export)

## Tests

Write tests for the `SectionCardList` component:

- Renders cards for each selected section with icon, label, category
- Shows inline delete confirmation when trash button is clicked
- Calls `onRemove` when confirmation check button is clicked
- Cancels delete confirmation when X button is clicked
- Handles empty section list gracefully
- Calls `onReorder` after drag-and-drop (use dnd-kit test utilities if available, or mock the drag events)

Follow the existing test patterns in the codebase for component testing (test runner, assertion style, mock patterns, render helpers).

## Boundaries

You do not modify the ComponentSelectorModal. You do not modify PHP code. You do not change the save flow or ConfigTransformer.

You do not run tests or validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits.

You do not spawn sub-agents.

## Output Format

When you finish, write your result to the handoff file following the generator result format at `.claude/templates/handoff/generator-result.md`:

1. What was implemented — concise description of the changes
2. Files changed — list of file paths with brief descriptions
3. Deviations — whether you deviated from the task plan, and why
4. Lessons applied — for each prescribed lesson, how it influenced your decisions

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.
