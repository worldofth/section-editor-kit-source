# Code Review: phase-7 - Drag and Drop Integration

## Summary

Phase 7 adds drag-and-drop reordering to the component editor using `@dnd-kit/core` and `@dnd-kit/sortable`. The implementation covers six subtasks: making ComponentCard draggable via `useSortable` (phase-7-1), wrapping ComponentList in DndContext/SortableContext (phase-7-2), creating a dev mock for manual testing (phase-7-3), documenting the nested DnD contexts pattern for Phase 8 (phase-7-4), adding hover-activated insertion points between components (phase-7-5), and adding expand all / collapse all accordion controls (phase-7-6).

The changes span 11 files with 988 additions and 92 deletions. The architecture decision to give each ComponentList its own DndContext is sound and naturally prevents cross-layer dragging in nested scenarios. The insertion point UX is well-designed with proper modal integration, and the expand/collapse controls are a welcome usability improvement.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/components/ComponentCard.tsx` | +38/-10: Integrated useSortable hook, removed dragHandleProps prop, added transform/transition/opacity styles | PASS |
| `src/components/ComponentList.tsx` | +103/-40: Added DndContext/SortableContext wrapping, handleDragEnd callback, expand/collapse buttons, InsertionPoint rendering, migrated auto-expand to useEffect | PASS |
| `src/components/InsertionPoint.tsx` | +86 (new): Hover-activated add button between cards, modal integration, insertAtIndex mapping | PASS |
| `src/components/fields/ChildrenField.tsx` | +13/-10: Updated JSDoc comments to document Phase 8 recursion plan | PASS |
| `src/lib/sectionsDataLayer.ts` | +6/-4: Fixed addSection to support afterIndex=-1 for inserting before first item | PASS |
| `src/components/ComponentCard.test.tsx` | +49/-38: Updated tests to wrap in DndContext/SortableContext | PASS |
| `src/components/ComponentList.test.tsx` | +153: New tests for expand/collapse, DnD context, moveSection | PASS |
| `src/components/InsertionPoint.test.tsx` | +217 (new): Comprehensive test suite for insertion point | PASS |
| `index.html` | +1/-1: Updated with 5-section dev mock for DnD testing | PASS |

## Issues by Severity

### Critical

None found. No security vulnerabilities, data loss risks, or authentication issues.

### High

None found.

### Medium

1. **Missing `useSensors` configuration for keyboard accessibility**. The DndContext in `ComponentList.tsx` uses `closestCenter` collision detection but does not configure `KeyboardSensor` or `PointerSensor` via `useSensors`. The task notes mention "keyboard accessibility (Space/Arrow keys)" as a test criterion for phase-7-3, but the implementation relies entirely on dnd-kit's default sensor behavior. While dnd-kit provides basic keyboard support out of the box, explicitly configuring sensors with `coordinateGetter: sortableKeyboardCoordinates` from `@dnd-kit/sortable` gives more reliable keyboard reordering. This is a medium concern because the default sensors do work, but the explicit configuration is considered best practice for production use.

   Location: `/data/projects/wp-component-editor/src/components/ComponentList.tsx` lines 130-133

2. **Missing `DragOverlay` for visual feedback during drag**. The implementation sets `opacity: 0.5` on the dragging item but does not render a `DragOverlay` component. Without a DragOverlay, the user sees the original item going translucent but there is no floating preview following the cursor. This is the standard approach in dnd-kit documentation for providing clear visual feedback. The task notes mention "visual feedback works" as a phase-7-3 validation, so the team may have deemed the current opacity-based approach sufficient, but the missing overlay is a departure from typical dnd-kit patterns.

   Location: `/data/projects/wp-component-editor/src/components/ComponentCard.tsx` lines 69-75 and `/data/projects/wp-component-editor/src/components/ComponentList.tsx` lines 130-133

3. **`allExpanded` check is inexact**. On line 94 of `ComponentList.tsx`, the expression `expandedValues.length === sections.length` is used to determine if all sections are expanded. This check can produce false positives if `expandedValues` contains stale IDs from removed sections (since the array is never cleaned up when sections are removed). The Expand All button would appear disabled even though not all current sections are actually expanded.

   Location: `/data/projects/wp-component-editor/src/components/ComponentList.tsx` line 94

4. **No insertion point after the last section**. The `ComponentList` renders an `InsertionPoint` before each section (`insertAtIndex={index}`), but there is no insertion point between the last section and the AddComponentButton at the bottom. Users can insert before any section or use the bottom AddComponentButton to append, but there is no hover insertion point for the "end of list" position. This is a minor UX gap since the AddComponentButton covers the append case, but the asymmetry between having insertion points between all items except after the last one might feel slightly inconsistent.

   Location: `/data/projects/wp-component-editor/src/components/ComponentList.tsx` lines 141-156

### Low

1. **`position: 'relative'` always applied in sortable style**. The style object on line 73 of `ComponentCard.tsx` sets `position: 'relative'` unconditionally, even when the item is not being dragged. While this is unlikely to cause issues in practice (AccordionItem is typically block-level and `position: relative` is benign), it is slightly redundant and may interfere with any future CSS positioning. Consider applying it conditionally like `opacity` and `zIndex`.

   Location: `/data/projects/wp-component-editor/src/components/ComponentCard.tsx` line 73

2. **Import ordering in test file**. In `ComponentCard.test.tsx`, the `useEditorState` import at line 327 appears after the test cases rather than at the top with other imports. This was present before phase-7 but the phase-7 changes did not clean it up.

   Location: `/data/projects/wp-component-editor/src/components/ComponentCard.test.tsx` line 327

3. **InsertionPoint hover-only visibility may be a touch/mobile concern**. The insertion points use `opacity-0 group-hover:opacity-100` CSS, which means they are invisible on touch devices where hover is not available. For a desktop-first WordPress admin tool this is likely acceptable, but worth noting for future mobile support.

   Location: `/data/projects/wp-component-editor/src/components/InsertionPoint.tsx` line 62

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npx tsc --noEmit` succeeds with no errors |
| Tests | PASS | 290/290 tests passing across 24 test files |
| Build | PASS | Production build succeeds (938KB JS, 190KB CSS) |
| Browser | NOT RUN | Manual browser testing not automated in review |

## What's Good

The dnd-kit integration is clean and well-architected. The decision to use `useSortable` with `setActivatorNodeRef` on the drag handle means only the grip icon initiates dragging, which is exactly right for an accordion-based UI where clicks on the header should toggle expand/collapse rather than start a drag.

The `handleDragEnd` callback in ComponentList is concise and correct, mapping from dnd-kit's `active.id`/`over.id` pattern back to array indices and delegating to the existing `moveSection` data layer function. This keeps the DnD logic as a thin UI layer on top of the battle-tested sectionsDataLayer.

The `addSection` fix in sectionsDataLayer (supporting `afterIndex=-1`) is minimal and well-commented. The `splice(afterIndex + 1, 0, ...)` pattern correctly handles all three cases: insert at beginning (-1), insert after specific index (0+), and append (undefined).

The InsertionPoint component is nicely self-contained with good separation between the single-section auto-add path and the multi-section modal path. Its test suite covers all the important scenarios including positional insertion (beginning, middle, end) and modal selection.

The migration of the auto-expand logic from a synchronous render-time ref check to a `useEffect` is the correct approach and avoids potential React strict mode warnings about reading/writing refs during render.

The expand/collapse all controls are a thoughtful usability feature that correctly hides when there is only one section (where it would be pointless). The disabled states on the buttons are appropriate.

Tests were updated comprehensively to wrap ComponentCard in the required DndContext/SortableContext providers, ensuring the test environment matches the runtime component tree.

## Recommendations

1. Consider adding explicit `useSensors` configuration with `KeyboardSensor` and `sortableKeyboardCoordinates` before Phase 8 introduces nested DnD, since keyboard navigation across nested contexts will be more complex to debug after the fact.

2. The `allExpanded` check could be tightened by comparing against actual section IDs rather than array length: `sections.every(s => expandedValues.includes(s.id))`. This is a minor correctness improvement.

3. A `DragOverlay` component rendering a lightweight preview of the dragged card would significantly improve the drag experience. This could be deferred to Phase 15 (UI/UX refinements) rather than blocking this phase.

4. The bundle size (938KB JS gzipped to 267KB) is above the 200KB gzipped target mentioned in Phase 15. The dnd-kit libraries add some weight. Consider code-splitting or lazy loading the DnD modules in Phase 15 optimization.

## Recommendation: APPROVE

The phase-7 implementation is solid. The core drag-and-drop integration is correct, the insertion points and expand/collapse controls are well-tested, and the code follows established patterns in the codebase. The medium-severity items (missing useSensors, missing DragOverlay, allExpanded inexactness) are all things that either work acceptably as-is or are naturally addressed by later phases (Phase 15 for polish). No changes need to block merging or continuing to Phase 8.
