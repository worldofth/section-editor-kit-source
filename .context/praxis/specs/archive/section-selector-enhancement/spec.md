# Feature: Section Selector Enhancement

## Problem Statement

Content editors choosing sections from the "Add Component" modal currently see only an icon, label, and category badge. This is sufficient for power users who already know the available sections, but insufficient for editors who are browsing unfamiliar sections or onboarding onto a new site. Adding optional description and image metadata to section configs, alongside a list view alternative to the existing card grid, gives editors the context they need to make informed choices without leaving the modal.

## Epistemic Humility

### What We Know (HIGH confidence)

- `SectionConfig` is the single type flowing from YAML through PHP (as associative arrays) through JSON into the React modal. Adding optional properties propagates cleanly without PHP changes since the `ConfigLoader` forwards all YAML keys without whitelisting.
- The JSON schema is generated from TypeScript types via `scripts/generate-schema.js`, not hand-maintained. Updating the TypeScript type and running the generator is the complete schema workflow.
- The HTML `popover="hint"` attribute renders elements in the browser's top layer, escaping `overflow: hidden` containers. It can be shown/hidden programmatically via `showPopover()`/`hidePopover()` on mouseenter/mouseleave and will not dismiss the parent Radix Dialog.
- No `localStorage` usage exists anywhere in the app yet. This will be the first instance.
- Nested sections (inside `children` fields) use the same `SectionConfig` type and the same `ComponentSelectorModal`, so they automatically gain description/image support.

### What We're Assuming (MEDIUM confidence)

- The `popover="hint"` attribute and Radix Dialog's React portal coexist without conflict. Both use the top layer but through different mechanisms (browser-native vs React portal). We expect no z-index or stacking issues.
- A 180x180 image container in the list view and ~70% modal-width expanded popover will feel visually right at the current `max-w-2xl` (672px) modal size. These are judgement calls that may need adjustment once we see them rendered.
- Object-fit contain on square containers will look acceptable for source images of various aspect ratios, with the surrounding whitespace being tolerable.

### What We Don't Know (Questions to resolve)

- Whether the popover needs CSS anchor positioning for precise placement relative to the hovered thumbnail, or whether the browser's default top-layer positioning is sufficient.
- Whether the list view's vertical density (~2.5 visible items in the current `h-80` scroll area) feels right or whether the scroll area needs to grow.
- How the expanded image popover interacts with touch devices. Popovers have no natural hover trigger on mobile. This may need a tap-to-preview fallback in a future iteration.

### How We'll Learn

- Browser testing after Phase 2 (grid enhancement) to reality-test the popover behaviour and image sizing.
- Browser testing after Phase 3 (list view) to validate density and scroll feel.
- If popover positioning is awkward, add CSS anchor positioning in a follow-up.
- Touch device behaviour is explicitly out of scope for v1 — revisit when mobile usage is a priority.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Popover hint coexists with Radix Dialog portal | Assumed (medium confidence) | Pending | - | Browser testing Phase 2 | - |
| A2 | 180x180 container + 70% popover sizing feels right | Assumed (medium confidence) | Pending | - | Browser testing Phase 3 | - |
| A3 | Object-fit contain on varied aspect ratios is acceptable | Assumed (medium confidence) | Pending | - | Dev harness with mixed picsum sizes | - |
| A4 | List view density at h-80 shows ~2.5 items comfortably | Assumed (medium confidence) | Pending | - | Browser testing Phase 3 | - |

**Status Lifecycle:**
- **Assumed (low/medium/high confidence)** → Initial state
- **Confirmed** → Evidence supports assumption
- **Challenged** → Evidence questions assumption but not conclusive
- **Invalidated** → Evidence contradicts assumption, requires plan change
- **Refined** → Assumption partially true, needs qualification

**Update Frequency:**
- Review during contemplative pauses (every N tasks)
- Update when deviations occur that relate to assumptions
- Review during `/review-spec` invocations
- Final review at project completion

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Data layer | Add `description` and `image` to `SectionConfig` type, regenerate JSON schema, update dev and theme YAML configs with picsum URLs (varied aspect ratios) and descriptions | pending | - | - |
| 2 | Grid view enhancement | Render image at icon size instead of icon when `config.image` is present in `ComponentGridItem`, add shared hover-to-expand popover using `popover="hint"` | pending | 1 | - |
| 3 | List view and toggle | Build `ComponentListItem` with 180x180 image container and description, add grid/list toggle next to search bar, persist view preference to localStorage | pending | 1 | - |
| 4 | Testing and polish | Unit tests for new components, integration test for toggle persistence, browser testing in dev harness, fix visual issues | pending | 2, 3 | - |

## Requirements

Add optional `description` (string) and `image` (string URL) properties to `SectionConfig`. These are section-level metadata defined in YAML, not user-editable content.

In the grid view, when a section has an `image`, render it at the current icon size (h-8 w-8, 32px) instead of the Lucide icon. When no image is present, render the icon as before. The `getIcon()` fallback to `Box` remains unchanged.

In the list view, each item renders a 180x180 square container on the left. When an image is present, it displays inside this container with `object-fit: contain` so no cropping occurs regardless of aspect ratio. When no image is present, the Lucide icon renders centered at 64x64 within the 180x180 container (maintaining container size for alignment). To the right of the image area: the section label, category badge, and description text.

A view toggle sits inline with the search bar (right side), consisting of two small icon buttons (grid icon, list icon). The active view is visually indicated. The selected preference persists to `localStorage` under key `wce-selector-view` with values `"grid"` or `"list"`, defaulting to `"grid"` when no preference is stored. The preference restores on next modal open.

On image hover in either view, an expanded image appears in a `popover="hint"` element sized to max ~70% of the modal width. The popover shows on mouseenter and hides on mouseleave. Sections with no image (icon-only) do not trigger the popover. A single popover element in the modal serves all items, with its content and position updated on each hover.

Search continues to filter by label and handle only — descriptions are not searched.

Clicking a section in either view adds it and closes the modal, identical to current behaviour.

## Architecture Overview

The change is localised to the selector modal subsystem. No changes to the data layer, editor state, reconciliation, accordion headers, PHP plugin, or any other subsystem.

`SectionConfig` in `src/types/index.ts` gains `description?: string` and `image?: string`. Running `scripts/generate-schema.js` regenerates the JSON schema to include these fields with intellisense and validation support.

`ComponentGridItem` gets a conditional render: `config.image` present → `<img>` at icon size; absent → Lucide icon as before.

A new `ComponentListItem` component handles the list layout with the 180x180 image/icon container and text content.

`ComponentSelectorModal` gains view state (`"grid" | "list"`), initialised from localStorage. A toggle control switches between layouts. The scrollable content area conditionally renders either the grid (`grid-cols-2 sm:grid-cols-3`) or a vertical stack of list items.

A single `<div popover="hint">` element lives in the modal. On image hover, JavaScript updates its `<img>` src and calls `showPopover()`. On mouseleave, `hidePopover()`. This keeps the DOM lightweight (one popover, not N) and the element renders in the browser's top layer, escaping the scroll container's overflow clipping.

## Data Models

```typescript
export interface SectionConfig {
  label: string
  handle: string
  templatePath?: string
  category: string
  icon?: string
  image?: string        // Static URL to a preview/screenshot image
  description?: string  // Short description of the section's purpose
  fields: SectionConfigField[]
}
```

No runtime data model changes. The `Section` type (runtime instance with user data) is unaffected. Description and image are config-level metadata only.

## Testing Strategy

Unit tests for `ComponentListItem`: renders image when present, falls back to 64x64 icon centered in 180x180 container, displays description text, shows label and category badge.

Unit tests for `ComponentGridItem` image priority: renders `<img>` when `config.image` is present, renders Lucide icon when absent.

Integration test for the view toggle: switches between grid and list layouts, writes preference to localStorage, reads preference on remount.

Integration test for the popover: appears on image hover, does not appear for icon-only sections, hides on mouseleave.

Type-checking (`npm run type-check`) and linting pass.

Schema regeneration produces valid JSON schema including `description` and `image` as optional string properties on `SectionConfig`.

Browser testing in the dev harness to validate both views visually, the hover popover behaviour, toggle persistence, and mixed image aspect ratios.

## Acceptance Criteria

All existing tests continue to pass. New unit tests cover the list item component, image priority logic, and toggle persistence. The view toggle persists across modal opens. Sections with images show the image in both views; sections without images show the icon (at 32px in grid, 64px centered in 180x180 container in list). The hover popover displays an expanded image for image-bearing sections and does not appear for icon-only sections. The JSON schema validates YAML configs that include the new fields. The dev harness demonstrates both views with picsum.photos images of varied aspect ratios.

## Review Triggers

- After Phase 2 (grid enhancement + popover) to reality-test the popover behaviour and image sizing assumptions
- After Phase 4 if browser testing reveals UX issues
- When 3+ tasks deviate from plan
- User request
