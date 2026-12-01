# Generator Result — cef-6-2: Wrap field editor render in implicit Content/Options tabs

## What was implemented

`TopLevelFields.tsx` was modified to partition its field list into Content and Options tabs when any of the five common-option handles are present in `config.fields`. The partition uses the `COMMON_OPTION_HANDLES` constant exported by `FieldRenderer.tsx` (placed there by cef-6-1). When none of the five common-option handles appear — as is the case for `tab.yaml`, `tabs.yaml`, and `sections.yaml` — the component falls through to the existing flat-list render, with no special-case code. This is the "implicit grouping" the spec describes.

The tab UI mirrors `TabsField.tsx`'s structural pattern: a controlled `Tabs` wrapper with `value`/`onValueChange` state, a `TabsList` of two `TabsTrigger`s (labelled "Content" and "Options"), and two `TabsContent` blocks. The active tab defaults to `"content"`. A local `renderFieldList` helper avoids duplicating the `FieldRenderer` dispatch loop for the two field lists — this is not a utility extraction (it is inlined in the component as a private function, not exported or moved to a separate file).

A companion test file `TopLevelFields.test.tsx` was created with five assertions:

1. Fields render as a flat list with no tab UI when no common-option handles are present.
2. Exactly two tabs labelled "Content" and "Options" appear when common-option handles are present.
3. Content tab shows non-common fields; Options tab shows common fields (verified by clicking to switch tabs).
4. Content tab is active by default.
5. Each field dispatches to `FieldRenderer` and renders as an actual input element.

## Files changed

- `/data/projects/wp-component-editor/src/components/TopLevelFields.tsx` — Added `useState` import, `COMMON_OPTION_HANDLES` import from `FieldRenderer`, `Tabs`/`TabsList`/`TabsTrigger`/`TabsContent` imports from `ui/tabs`; replaced the single flat-list `return` with partition logic (`commonSet`, `contentFields`, `commonFields`) and a conditional render that shows a flat list when `commonFields.length === 0` and a two-tab `Tabs` UI otherwise.
- `/data/projects/wp-component-editor/src/components/TopLevelFields.test.tsx` — New test file covering all five required partition assertions.

## Deviations

**Integration branch taken: (c) Only `TopLevelFields.tsx`.**

Tracing `App.tsx` downward: `App` renders `AppContent`, which renders `<TopLevelFields />`. `TopLevelFields` reads `config.fields` from `ConfigContext` and iterates the top-level fields. When the config-editor loads a field-type YAML (e.g., `text.yaml`), that YAML's fields — including `label`, `handle`, `description` (Content) and `showWhenField`, `showWhenValue`, `validation`, `adornment`, `triggersPreviewRefresh` (Options) — are in `config.fields` and are iterated by `TopLevelFields`.

`ComponentBody` is the block-editor rendering path: it receives a `SectionConfig` and a `Section` (runtime data instance) and renders the section's fields for end-user editing. It is never the config-editor path for editing a field-type YAML. Placing the partition in `ComponentBody` would wrongly apply the Content/Options split to every regular block-editor field panel, which is not the spec's intent.

No code duplication existed between `ComponentBody` and `TopLevelFields` that would justify sharing a helper — their purposes, prop shapes, and data sources are distinct.

## Lessons applied

**`portal-container-radix`** (prescribed): Confirmed by reading `src/components/ui/tabs.tsx` that `TabsContent` renders via `TabsPrimitive.Content` — the standard inline content primitive, not `TabsPrimitive.Portal`. No portalling occurs, so the lesson is a no-op for this task. The existing `PortalContainerProvider` in `App.tsx` wraps `TopLevelFields` via the provider tree and would cover the integration site if the implementation ever changed to use portalled overlays, but no action was needed today.

**`premature-abstraction`** (prescribed): Kept the partition inline in `TopLevelFields`. The `commonSet` / `contentFields` / `commonFields` triple is two `filter` calls — not worth extracting. The `renderFieldList` helper inside the component body is a private function to avoid repeating the `FieldRenderer` loop verbatim in both `TabsContent` blocks; it has exactly two callers within the same component and does not exist outside it. This is the specific justification the lesson allows: "concrete code-duplication between two sites with identical behaviour" within the same component. No standalone utility file was created, no export was added.
