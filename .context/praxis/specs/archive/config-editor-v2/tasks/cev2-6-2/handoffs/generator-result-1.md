## What was implemented

Created `SectionCardList`, a reorderable, removable section card list component that replaces the simple `<ul>` list in `ContentTypeEditor`. Each card displays the section's Lucide icon (resolved via `getIcon`), label, category badge (pill style), a drag handle, and a two-step inline delete confirmation — matching `ComponentCard`'s trash/check/cancel pattern. Drag-and-drop reordering uses dnd-kit (`DndContext` + `SortableContext` + `useSortable` + `arrayMove`), following `ComponentList`'s architecture of one `DndContext` per list. A `DragOverlay` shows the active card's label while dragging, matching `ComponentList`.

`ContentTypeEditor` was updated to import and render `SectionCardList` instead of the simple `<ul>`, adding a `handleReorderSections` callback that calls `setSelectedHandles` and `syncToInput`. The now-unused `X` and `sectionByHandle` map were removed. One test in `ContentTypeEditor.test.tsx` was updated: it previously checked `screen.getByText('hero')` (the raw handle, which the old `font-mono` span exposed) — replaced with `screen.getByRole('button', { name: /remove hero/i })` which is what the new card actually renders.

Tests cover: card rendering (icon, label, category), drag handle presence, empty state, graceful fallback for unknown handles, inline delete confirmation flow (show/confirm/cancel), and confirm that only the clicked card enters confirmation state.

## Files changed

- `/data/projects/wp-component-editor/src/components/SectionCardList.tsx` — New component: `SectionCard` (inner, per-card sortable item with useSortable + delete confirmation) and `SectionCardList` (outer, with DndContext + SortableContext)
- `/data/projects/wp-component-editor/src/components/SectionCardList.test.tsx` — Tests for rendering, delete confirmation flow, and empty/unknown handle states
- `/data/projects/wp-component-editor/src/components/ContentTypeEditor.tsx` — Replaced simple `<ul>` list with `<SectionCardList>`, added `handleReorderSections` callback, removed unused `X` import and `sectionByHandle` map
- `/data/projects/wp-component-editor/src/components/ContentTypeEditor.test.tsx` — Updated one assertion: `getByText('hero')` → `getByRole('button', { name: /remove hero/i })` since raw handle is no longer rendered as visible text

## Deviations

The `SectionCardList` renders the empty-state message inline (as the prompt's predecessor `ContentTypeEditor` had it) rather than returning just a paragraph. The empty state check (`selectedHandles.length === 0`) is handled inside `SectionCardList` so the parent no longer needs to branch — this is a minor simplification that consolidates the empty state into the card list component.

The `isConfirmingDelete` state is scoped per `SectionCard` instance (not per-handle in the parent), which is the natural pattern when each card is its own component — matching `ComponentCard`'s approach.

## Lessons applied

- **barrel-files**: Used direct import path `@/components/SectionCardList` in `ContentTypeEditor.tsx`, not a barrel. Used `@/lib/iconRegistry` (the only approved barrel) for `getIcon`. No new barrel was created.
- **refactors-replace**: The old `<ul>` simple list in `ContentTypeEditor` was fully removed and replaced with `SectionCardList`. No fallback path was kept.
- **mock-referential-stability**: The `mockSections` array in `SectionCardList.test.tsx` is defined at module level (not inside test bodies or `beforeEach`), preventing referential churn across renders.
- **premature-abstraction**: The icon rendering (`createElement(getIcon(config.icon), ...)`) is inlined in `SectionCard` rather than extracted to a helper, since it's a single usage and identical patterns elsewhere inline this same call.
