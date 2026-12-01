# Generator: Modal Selection Border Clipping Fix

You are a generator fixing a CSS clipping issue in the ComponentSelectorModal. When items are selected in the multi-select mode, their `ring-2` selection border is clipped by the parent scroll container's `overflow-y-auto`.

## Problem

In `src/components/ComponentSelectorModal.tsx` (line ~205), the scrollable container has:

```tsx
<div className="h-80 overflow-y-auto mt-3">
```

Selected items receive a ring border (from `ComponentGridItem.tsx` line ~41 and `ComponentListItem.tsx` line ~39):

```tsx
isSelected && 'ring-2 ring-primary bg-primary/5 border-primary/30 focus-visible:ring-ring'
```

The `ring-2` utility creates a box-shadow that extends outside the element's bounds. The `overflow-y-auto` on the parent container clips this shadow, cutting off the blue selection ring on items at the edges (particularly the top, bottom, left, and right edges of the scrollable area).

## What to Implement

Add padding to the scrollable container to provide space for the ring shadow. Change:

```tsx
<div className="h-80 overflow-y-auto mt-3">
```

to:

```tsx
<div className="h-80 overflow-y-auto mt-3 p-1">
```

The `p-1` (4px padding) provides enough space for the `ring-2` (2px) shadow plus its offset. This is a minimal, targeted fix.

Verify the fix doesn't break the grid or list layout by checking that the items still render correctly with the added padding.

### Acceptance Criteria

- Selected items in the modal show their full ring border without clipping
- Both grid and list view modes look correct with the padding
- No visual regression in the unselected state

## Output

Write your handoff to the path provided by the orchestrator. Follow the generator result format.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md`.
