# Feature: Field Refinements

## Problem Statement

The basic-field-types spec delivered 19 working field types, but real-world usage reveals visual bugs, UX shortcomings, and missing polish. Date picker buttons are cramped, the icon picker's selection ring clips, checkbox spacing is too tight, and the multi-select shows raw comma-separated text instead of removable chips. Several fields use custom or native implementations where shadcn/Radix primitives would provide better accessibility, keyboard navigation, and visual consistency. Additionally, text-like fields lack input adornments (icons and unit labels) that help users understand what to enter, and the character limit indicator needs graduated color feedback.

This spec addresses four themes: visual bug fixes with browser testing verification, component primitive upgrades (Slider, ToggleGroup), a multi-select overhaul with chips and a new transfer-list variant, and input adornments with improved character limit UX.

## Epistemic Humility

### What We Know (HIGH confidence)

The shadcn Slider component wraps Radix's Slider primitive and natively supports multiple thumbs via `number[]` values, `min`/`max`/`step`/`minStepsBetweenThumbs` props, and full keyboard accessibility. It is a direct replacement for the current native `<input type="range">` approach in RangeField. The value conversion layer is thin: parse string to number array on mount, serialize back on change.

The shadcn ToggleGroup wraps Radix's ToggleGroup primitive with `type="single"` (string value) and `type="multiple"` (string array). It provides roving focus, keyboard navigation, and `data-state="on"/"off"` attributes for styling. The current ButtonGroupField's SVG sprite icon rendering via `useSvgSprite` can be preserved inside ToggleGroupItem children.

The checkbox spacing bug is caused by missing `space-y-*` class on the group container div in CheckboxField.tsx. The icon picker ring clipping is caused by `overflow-y-auto` on the grid container combined with `ring-2` extending outside the button bounds. These are confirmed from code review.

The project already has `@dnd-kit/core`, `@dnd-kit/sortable`, and `@dnd-kit/utilities` installed for drag-and-drop. Lucide React is installed and an icon registry exists at `src/lib/iconRegistry.ts`.

### What We're Assuming (MEDIUM confidence)

The shadcn-ui-expansions Multiple Selector component (~500 lines, copy-paste) will integrate cleanly with the existing field architecture. It requires `cmdk` as the only new dependency (~4.5KB gzipped). Adding dnd-kit sortable wrapping around the badge/chip list should be ~30-50 lines of additional code.

The transfer-list component can be built as a variant of the select field (`type: select` with `multiple: true` and `display: 'transfer'`), sharing the same value storage format (comma-separated strings) and config shape.

Input adornments can be added to text-like fields via an `adornment` config property without breaking existing field configs (optional property, backward compatible).

### What We Don't Know (Questions to resolve)

How will the shadcn-expansions Multiple Selector behave inside the editor's accordion pattern? Popovers inside accordions have had z-index issues before (noted in basic-field-types spec).

What is the exact root cause of the date picker "cramped buttons" and "broken calendar styling"? Code review suggests possible issues with `--cell-size` CSS variable and padding, but browser testing is needed to confirm.

How complex will the transfer-list keyboard interactions be (shift-click multi-selection, shift+arrow transfer between lists)? This is the most uncertain implementation in the spec.

Will the `cmdk` dependency introduce any bundle size or compatibility issues with the existing build pipeline?

### How We'll Learn

Each implementation phase includes an agent-browser test that saves screenshots to `.claude/specs/field-refinements/screenshots/`. A human review follows each browser test to verify visual correctness before moving on.

Phase 1 (browser audit) establishes the baseline by documenting all visual issues with screenshots before any code changes. This prevents fixing symptoms without understanding root causes.

The transfer-list component (Phase 8) is deliberately placed late so lessons from the multi-select chip work (Phase 6-7) inform its implementation.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | shadcn Slider is drop-in replacement for native range | Assumed (high confidence) | Pending | Phase 3 | Implement and verify dual-thumb mode | - |
| A2 | shadcn ToggleGroup preserves SVG sprite icon rendering | Assumed (high confidence) | Pending | Phase 4 | Implement with existing useSvgSprite hook | - |
| A3 | shadcn-expansions Multiple Selector integrates cleanly | Assumed (medium confidence) | Pending | Phase 6 | Copy-paste component, verify in accordion context | - |
| A4 | cmdk dependency has no build/bundle issues | Assumed (medium confidence) | Pending | Phase 6 | Install and build | - |
| A5 | Transfer-list keyboard interactions are achievable | Assumed (medium confidence) | Pending | Phase 8 | Prototype shift-click and shift-arrow | - |
| A6 | Input adornments config is backward compatible | Assumed (high confidence) | Pending | Phase 9 | Add optional adornment prop, verify existing configs unchanged | - |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Browser audit | agent-browser screenshots of all field types in Field Showcase, documenting current visual state and confirming reported bugs | pending | - | - |
| 2 | Visual bug fixes | Fix checkbox spacing, icon picker ring clipping, date picker layout, and any other issues confirmed in Phase 1 | pending | 1 | - |
| 3 | Slider upgrade | Replace RangeField native inputs with shadcn Slider, supporting single and dual-thumb modes | pending | - | - |
| 4 | ToggleGroup upgrade | Replace ButtonGroupField custom buttons with shadcn ToggleGroup, preserving SVG sprite icons | pending | - | - |
| 5 | Character limit UX | Graduated color feedback on textarea character count: orange at limit to 10% over, red beyond 10% over | pending | - | - |
| 6 | Multi-select chips | Install cmdk, integrate shadcn-expansions Multiple Selector, replace current multi-select dropdown with removable chip UX | pending | - | - |
| 7 | Multi-select sortable | Add dnd-kit sortable wrapping to multi-select chips for drag-to-reorder | pending | 6 | - |
| 8 | Transfer-list variant | New dual-list display mode for multi-select: available items on left, selected on right, drag between lists, shift-arrow keyboard transfer, optional search | pending | 7 | - |
| 9 | Input adornments | Add pre/post adornment support to text-like fields with Lucide icons and text labels, smart defaults for email and url | pending | - | - |
| 10 | Testing and final validation | Unit tests for all changed components, integration tests for new multi-select variants, full browser test pass | pending | 2-9 | - |

## Requirements

### Visual Bug Fixes

The checkbox group (CheckboxField) needs vertical spacing between items. The icon picker (IconField) selected state ring must not be clipped by the grid container's overflow. The date picker (CalendarField) and datetime picker (DatetimeField) popover content needs adequate spacing for comfortable button targets, and the time section in datetime should fill the popover width. All fixes verified by agent-browser screenshots.

### Slider Upgrade

RangeField replaces native `<input type="range">` with shadcn's Slider component. Single mode passes `value={[number]}`, dual mode passes `value={[low, high]}`. The `onValueChange` callback receives `number[]` which is serialized back to string (`"50"` or `"20,80"`). Config properties `min`, `max`, `step` map directly to Slider props. Dual mode uses `minStepsBetweenThumbs` to prevent thumb overlap.

### ToggleGroup Upgrade

ButtonGroupField replaces custom `<button>` elements with shadcn's ToggleGroup and ToggleGroupItem. Single selection uses `type="single"`, multi-selection uses `type="multiple"`. The `display` config option (text, icon, icon-text) determines ToggleGroupItem content. SVG sprite icons continue to render via `useSvgSprite` hook inside ToggleGroupItem children. The `variant="outline"` style provides clear selected/unselected states.

### Character Limit UX

The textarea character count display gains graduated color feedback. When the character count exceeds `maxLength`, the count text and its background turn orange (using a warning color). When the count exceeds `maxLength` by more than 10%, the count and background turn red (using destructive color). Below the limit, the count displays in the default muted style.

### Multi-Select Chips

The multi-select variant of SelectField replaces the comma-separated text trigger with a chip-based interface. Selected items display as Badge components with an X button for removal. A search/filter dropdown (powered by cmdk) allows selecting new items. The chip list supports drag-to-reorder via dnd-kit sortable, and the reordered sequence is preserved in the comma-separated value string.

### Transfer-List Variant

A new display mode for `type: select` with `multiple: true`. Two side-by-side scrollable lists: available items on the left, selected items on the right. Items move from left to right on selection (click, or drag from left to right). Selected items can be reordered by dragging within the right list. Shift-click enables multi-item selection. Left and right arrow buttons (or shift+arrow keyboard shortcut) transfer highlighted items between lists. An optional `searchable` config flag enables keyword search filtering on each list independently.

YAML config shape:
```yaml
- label: Featured Items
  handle: featured_items
  type: select
  options:
    multiple: true
    display: transfer
    searchable: true
    options:
      - label: Item One
        value: item-1
      - label: Item Two
        value: item-2
```

### Input Adornments

Text-like fields (text, email, number, password, url) gain optional pre and post adornments. Adornments can be Lucide icons (referenced by name from the icon registry) or text strings. The config shape uses an `adornment` property:

```yaml
# Opt-in for text/number
- label: Price
  handle: price
  type: number
  adornment:
    pre: { icon: pound-sterling }
    post: { text: GBP }

# Email defaults to mail icon, overridable
- label: Email
  handle: email
  type: email
  adornment:
    pre: { icon: at-sign }  # overrides default
```

Default adornments (applied when no `adornment` config is specified): email fields get a Mail icon pre-adornment, url fields get a Link icon pre-adornment. All other text-like fields have no default adornment.

Adornments render as visually integrated input group elements — icon or text in a muted container flush against the input border, following the shadcn input-group pattern.

## Architecture Overview

### Component Changes

RangeField: remove native `<input type="range">` elements, import and use `Slider` from `@/components/ui/slider`. The shadcn Slider component needs to be added to `src/components/ui/` via `npx shadcn@latest add slider`.

ButtonGroupField: remove custom button rendering, import and use `ToggleGroup` and `ToggleGroupItem` from `@/components/ui/toggle-group`. The shadcn ToggleGroup needs to be added via `npx shadcn@latest add toggle-group`.

SelectField (multi mode): replace the custom dropdown with the shadcn-expansions Multiple Selector component, placed in `src/components/ui/multi-select.tsx`. Wrap the badge/chip section with dnd-kit `SortableContext` and make each badge a sortable item.

SelectField (transfer mode): new component `TransferList` in `src/components/fields/TransferList.tsx`, rendered by SelectField when `config.options.display === 'transfer'`.

Input adornments: new shared wrapper component `InputAdornment` in `src/components/fields/InputAdornment.tsx` that wraps an input with optional pre/post elements. Used by TextField, EmailField, NumberField, PasswordField, UrlField.

### New Dependencies

`cmdk` (~4.5KB gzipped) — required by the Multiple Selector component for search/filter dropdown functionality.

### Config Type Changes

```typescript
// Add to BaseFieldConfig
interface BaseFieldConfig {
  // ...existing fields...
  adornment?: {
    pre?: { icon?: string; text?: string }
    post?: { icon?: string; text?: string }
  }
}

// Add display option to SelectFieldOptions
interface SelectFieldOptions {
  options: FieldOption[]
  multiple?: boolean
  display?: 'dropdown' | 'transfer'  // default: 'dropdown'
  searchable?: boolean  // for transfer-list search
}
```

## Data Models

No changes to the `Field` type union or value storage format. All fields continue to store values as strings. The comma-separated format for multi-value fields is unchanged.

The only type changes are additive: `adornment` property on `BaseFieldConfig` and `display`/`searchable` on `SelectFieldOptions`.

## Testing Strategy

### Browser Testing (Every Phase)

Each implementation phase concludes with an agent-browser test that opens the dev harness (via `npm run dev:harness`, then Load Sample), navigates to the Field Showcase accordion, and captures screenshots of the affected fields. Screenshots are saved to `.claude/specs/field-refinements/screenshots/` with descriptive filenames. A human review follows to verify visual correctness.

### Unit Tests

Updated test files for RangeField (Slider props), ButtonGroupField (ToggleGroup rendering), SelectField (chip rendering, sortable, transfer-list), CheckboxField (spacing), and the new InputAdornment component. Each test verifies rendering, user interaction, and correct value serialization.

### Integration Tests

A new integration test exercises the multi-select chip workflow: add a component with a multi-select field, select multiple items via the chip dropdown, reorder via drag, remove via X button, verify the hidden input JSON contains the reordered comma-separated value.

A second integration test exercises the transfer-list: add items from available to selected, reorder selected items, verify value output.

## Acceptance Criteria

### Visual Bug Fixes
1. Checkbox group has visible vertical spacing between items
2. Icon picker selected ring is not clipped
3. Date picker buttons have comfortable tap targets
4. Datetime picker time section fills the popover width
5. All fixes verified by agent-browser screenshots

### Slider Upgrade
6. Single-handle range renders as shadcn Slider with one thumb
7. Dual-handle range renders as shadcn Slider with two thumbs
8. Slider respects min/max/step from config
9. Dual thumbs cannot overlap (minStepsBetweenThumbs)
10. Value serialization unchanged ("50" single, "20,80" dual)

### ToggleGroup Upgrade
11. Button group renders as shadcn ToggleGroup
12. Single mode selects one item, multi mode selects many
13. Icon display mode renders SVG sprite icons inside ToggleGroupItem
14. Text and icon-text display modes render correctly
15. Keyboard navigation works (arrow keys, space/enter)

### Character Limit UX
16. Character count displays in default muted style when under limit
17. Character count turns orange (text + background) when over limit up to 10%
18. Character count turns red (text + background) when over limit by more than 10%

### Multi-Select Chips
19. Multi-select displays selected items as removable Badge chips
20. X button on chip removes the item
21. Search dropdown filters available options
22. Chips can be reordered via drag-and-drop
23. Reordered sequence is preserved in comma-separated value

### Transfer-List
24. Two side-by-side lists display available and selected items
25. Clicking an item moves it from available to selected
26. Selected items can be reordered by dragging
27. Shift-click selects multiple items
28. Arrow buttons (or shift+arrow) transfer highlighted items between lists
29. Optional search filters each list independently
30. Value output is comma-separated in the selected order

### Input Adornments
31. Email fields show Mail icon by default (no config needed)
32. URL fields show Link icon by default (no config needed)
33. Adornments are overridable via YAML config
34. Text/number fields support opt-in pre/post adornments
35. Adornments render as flush input-group elements

### Cross-Cutting
36. All existing tests continue to pass
37. No regressions in existing field types
38. Bundle size increase is under 10KB gzipped (cmdk is the only new dependency)
39. Agent-browser screenshots captured for every phase

## Review Triggers

Revisit this specification when:

- Phase 1 browser audit reveals visual issues not listed here
- The shadcn Slider or ToggleGroup integration requires unexpected changes to the config type system
- The cmdk dependency causes build or bundle issues
- The transfer-list keyboard interactions prove more complex than estimated
- The input adornment wrapper causes layout issues with existing field styling
- 3+ tasks deviate from plan
