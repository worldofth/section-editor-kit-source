# Feature: Basic Field Types

## Problem Statement

The wp-component-editor v1 ships with three field types: text, email, and children. While this proves the architecture, real-world component definitions need a much richer vocabulary of inputs. Content editors building pages with hero sections, feature grids, call-to-action blocks, and similar components need number inputs, textareas, selection controls, color pickers, date pickers, and icon pickers to express the full range of component configuration.

This spec adds 16 new field types to the editor while preserving the existing architecture's core invariants: all field values are strings, validation is non-blocking, and the data layer remains untouched. The new types extend the system horizontally — each follows the same pattern of config definition, component rendering, and string value storage.

## Epistemic Humility

### What We Know (HIGH confidence)

The field type extension pattern is proven and mechanical. Adding a new type requires expanding the `FieldType` union, creating a component, and adding a case to `FieldRenderer` (with TypeScript exhaustive checking enforcing completeness). The existing state management, validation provider, hidden input sync, reconciliation, and `createEmptyValues` all work with string values without modification.

The `react-colorful` library (2.8 KB gzipped, zero dependencies) integrates naturally with shadcn/ui via Popover wrapping. shadcn/ui's Calendar component (built on react-day-picker v9) supports single date and date range selection natively. The OpenStatus time-picker is a copy-paste component designed for shadcn/ui integration.

Tier 1 fields (number, password, url, textarea, range) are essentially HTML-native inputs with config-driven attributes. Tier 2 fields (select, radio, checkbox, switch, button group) introduce an `options` concept but follow standard form patterns. These two tiers carry minimal risk.

### What We're Assuming (MEDIUM confidence)

Storing multi-value fields (checkboxes, multi-select, date range) as serialized strings within the existing `Field = string | Section[]` union will work cleanly at the template rendering boundary. Blade templates or other consumers will need to parse these strings, but the format is straightforward.

The OpenStatus time-picker component, being a copy-paste single-file component rather than a maintained npm package, is stable enough for production use and won't require significant modification to meet testing standards.

SVG sprite loading for the icon picker and button group will perform well when loaded via standard fetch/XMLHttpRequest, with icon sets capped at roughly 80 symbols per sprite.

The `react-colorful` HSLA picker provides a sufficient freeform color selection experience without needing a more opinionated solution.

Dual-handle range sliders can be implemented with a standard HTML range input approach or a lightweight library without introducing significant bundle size.

### What We Don't Know (Questions to resolve)

Will the community time-picker component need significant adaptation to match the project's testing and accessibility standards, or can it be used largely as-is?

How should the datetime picker compose the calendar and time components — inline side-by-side, or calendar in a popover with time selection below it? The UX needs to be validated during implementation.

For dual-handle range sliders, is there a lightweight solution that works with Tailwind, or will custom styling be needed? Standard HTML range inputs only support single handles.

How will shadcn/ui's Calendar component behave when wrapped in the editor's accordion pattern — are there z-index or overflow issues with popovers inside accordions?

### How We'll Learn

Build Tier 1 fields first as a low-risk validation that the extension pattern works smoothly at scale. If any friction emerges in the type system or FieldRenderer, it surfaces early with the simplest fields.

Build one Tier 2 field (select) before the others, since it establishes the options pattern that radio, checkbox, and button group all depend on.

Build the calendar picker before time and datetime, since the datetime picker composes calendar and time together.

Test each field type with realistic YAML configs in the dev harness before moving to the next, catching integration issues early.

Review after Tier 1 complete (Phase 4), after Tier 2 complete (Phase 9), and after Tier 3 complete (Phase 15).

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Multi-value string serialization works for template consumers | Assumed (medium confidence) | Pending | During WordPress integration | Test Blade template parsing of JSON strings | - |
| A2 | OpenStatus time-picker is stable for production use | Assumed (medium confidence) | Pending | Phase 12 | Component testing and accessibility audit | - |
| A3 | react-colorful HSLA picker provides sufficient UX | Assumed (medium confidence) | Pending | Phase 10 | User testing with color selection tasks | - |
| A4 | SVG sprite icon picker performs well with ~80 icons | Assumed (high confidence) | Pending | Phase 15 | Performance testing with 80-icon sprite | - |
| A5 | Popovers inside accordions render without z-index issues | Assumed (medium confidence) | Pending | Phase 10 | Visual testing in dev harness | - |
| A6 | Dual-handle range slider achievable without heavy library | Assumed (medium confidence) | Pending | Phase 4 | Implementation exploration | - |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Type system expansion | Add all new FieldType variants, per-type option interfaces as discriminated union, BaseFieldConfig refactor, new ValidationRuleType entries (minLength, maxLength) | pending | - | complete |
| 2 | Number, password, url fields | Three TextField-like components with different input types and config-driven HTML attributes (min, max, step for number) | pending | 1 | complete |
| 3 | Textarea field | Textarea component with sensible default height, y-direction resize handle, minLength/maxLength validation warnings | pending | 1 | complete |
| 4 | Range field | Range slider supporting single handle and dual handle modes via config, with default value options | pending | 1 | complete |
| 5 | Select and multi-select | Select component with options from config, single value and multiple value (array) modes | pending | 1 | complete |
| 6 | Radio buttons | Radio group component rendering options as radio inputs, single value storage | pending | 1 | complete |
| 7 | Checkboxes | Checkbox group component rendering options as checkboxes, array value storage | pending | 1 | complete |
| 8 | Switch | Toggle switch component storing "true"/"false" strings | pending | 1 | complete |
| 9 | Button group | Button group with icon/text/icon-text display modes, optional SVG sprite for icons, single (radio) and multi (checkbox) selection modes | pending | 1 | complete |
| 10 | Color picker | react-colorful integration with swatch mode, freeform HSLA mode, or both, wrapped in shadcn Popover, hex output | pending | 1 | complete |
| 11 | Calendar picker | shadcn Calendar in Popover, ISO date string output, configurable display format | pending | 1 | complete |
| 12 | Time picker | Time picker component, ISO time string output, configurable display format | pending | 1 | complete |
| 13 | Datetime picker | Combined calendar and time picker composing Phases 11 and 12, ISO datetime string output | pending | 11, 12 | complete |
| 14 | Date range picker | shadcn Calendar with mode="range", comma-separated ISO date string storage, configurable display format | pending | 11 | complete |
| 15 | Icon picker | SVG sprite loader, grid display with keyword search toggle, popover UI, stores symbol ID string | pending | 1 | complete |
| 16 | Dev configs and harness | Example YAML configs exercising all 16 new field types with realistic component definitions | pending | 2-15 | complete |
| 17 | Testing | Unit and component tests for all new fields, integration tests for new workflows, validation tests for minLength/maxLength | pending | 2-16 | complete |

## Requirements

### Field Types

This spec adds 16 new field types organized in three tiers.

#### Tier 1: HTML-Native Inputs

**Number** renders a single-line input with `type="number"`. The config can specify `min`, `max`, and `step` attributes which are applied directly to the HTML input element. The value is stored as a string (e.g., `"42"`). An empty number field stores as empty string `""`.

**Password** renders a single-line input with `type="password"` that masks the entered characters. No special config options beyond the base field properties. Value stored as a string.

**URL** renders a single-line input with `type="url"`. No special validation beyond `required` — pattern validation is deliberately omitted to avoid interfering with content population workflows. Value stored as a string.

**Textarea** renders a multi-line text input with a sensible default height and a resize handle in the y-direction only. The config can specify `minLength` and `maxLength` which surface as non-blocking validation warnings (not preventing input or saving). Value stored as a string.

**Range** renders a slider input. When `dual` is `false` or omitted, it renders a single-handle slider storing a single string value (e.g., `"50"`). When `dual` is `true`, it renders a dual-handle slider for selecting a range, storing as comma-separated values (e.g., `"10,50"`). The config specifies `min`, `max`, `step`, and can provide default values via `defaultValue` (single) or `defaultMin`/`defaultMax` (dual).

#### Tier 2: Options-Based Fields

All options-based fields receive their choices as an `options` array of `{label, value}` pairs defined in the YAML config. Some types add an optional `icon` property on each option for visual display.

**Select** renders a dropdown select input. When `multiple` is `false` or omitted, it stores a single value string. When `multiple` is `true`, it stores a comma-separated string of selected values. An empty selection stores as empty string `""`.

**Radio buttons** render a group of radio inputs, one per option. Always single-select, storing the selected option's value as a string.

**Checkboxes** render a group of checkbox inputs, one per option. Always multi-select, storing selected values as a comma-separated string. An empty selection stores as `""`.

**Switch** renders a toggle switch. No options list needed. Stores `"true"` when on and `"false"` when off. The component treats an empty string value as `"false"` (off).

**Button group** renders a row of buttons that can display icons only, text only, or icons with text, controlled by the `display` option (`'icon'`, `'text'`, or `'icon-text'`). Icons come from an SVG sprite file specified by `svgPath` in the config — this is optional and only needed when `display` includes icons. Each option's `icon` property references a symbol ID in that sprite. When `multiple` is `false` or omitted, it behaves like radio buttons (single value). When `multiple` is `true`, it behaves like checkboxes (comma-separated values).

#### Tier 3: Widget Fields

**Color picker** renders a color selection interface with two modes controlled by config. Swatch mode displays a grid of preset colors defined as `FieldOption` entries in the `swatches` array — each swatch has a label, a hex value, and an optional icon (SVG sprite symbol ID, with `svgPath` pointing to the sprite file). Freeform mode displays an HSLA color picker powered by `react-colorful`. Both modes can be active simultaneously (the default), or either can be used alone by setting `swatchesOnly: true` (hides freeform) or `freeform: false` (hides freeform, though this is equivalent to `swatchesOnly`). The picker opens in a shadcn Popover triggered by a button showing the current color. Output is always a hex string (e.g., `"#ff5733"`).

**Calendar picker** renders a date selection interface using shadcn/ui's Calendar component in a Popover. The selected date is stored as an ISO 8601 date string (`"2026-02-07"`). A `format` option controls the display format shown on the trigger button (the stored value is always ISO regardless of display format).

**Time picker** renders a time selection interface. The selected time is stored as an ISO time string (`"14:30"`). A `format` option controls display format (e.g., 12-hour vs 24-hour presentation).

**Datetime picker** composes the calendar and time picker into a single field. Stored as an ISO datetime string (`"2026-02-07T14:30:00"`). A `format` option controls display.

**Date range picker** renders a dual-calendar date range selection interface using shadcn/ui's Calendar with `mode="range"`. Stored as comma-separated ISO date strings (`"2026-02-07,2026-02-14"`). A `format` option controls display.

**Icon picker** renders a grid of icons loaded from an SVG sprite file. The `svgPath` config property points to the sprite file (in WordPress this lives in the theme, for standalone dev it lives in `public/`). The `icons` array defines which symbols to show, as `{label, value}` pairs where `value` is the symbol ID in the sprite. An optional `searchable` flag (defaulting to `true`) enables keyword search filtering by label. The picker opens in a popover. The stored value is the selected symbol ID string.

### Validation

Two new validation rule types are added: `minLength` and `maxLength`. These apply to textarea fields and follow the existing non-blocking pattern — they surface inline warnings but never prevent saving. All other field constraints (number min/max/step, range bounds) are handled via HTML input attributes and do not produce validation errors.

The existing `required` rule works for all new field types by checking for empty string.

### Value Storage

All new field types store values as strings, preserving the existing `Field = string | Section[]` union. No changes to the data layer, state management, hidden input serialization, or reconciliation logic are needed.

Multi-value fields (checkbox, multi-select, multi button group, date range) use comma-separated format. Components parse on mount and serialize on change. An empty multi-value field stores as `""`.

## Architecture Overview

### Type System

The `SectionConfigField` interface is refactored from a single flat interface to a discriminated union. A `BaseFieldConfig` interface holds the properties shared by all field types (label, handle, description, validation). Each field type then extends this base with its own `options` interface:

```typescript
interface BaseFieldConfig {
  label: string
  handle: string
  description?: string
  validation?: ValidationRule[]
}

type SectionConfigField =
  | BaseFieldConfig & { type: 'text' }
  | BaseFieldConfig & { type: 'email' }
  | BaseFieldConfig & { type: 'children'; sections?: SectionConfig[]; multiple?: boolean }
  | BaseFieldConfig & { type: 'number'; options?: NumberFieldOptions }
  | BaseFieldConfig & { type: 'password' }
  | BaseFieldConfig & { type: 'url' }
  | BaseFieldConfig & { type: 'textarea'; options?: TextareaFieldOptions }
  | BaseFieldConfig & { type: 'range'; options?: RangeFieldOptions }
  | BaseFieldConfig & { type: 'select'; options: SelectFieldOptions }
  | BaseFieldConfig & { type: 'radio'; options: RadioFieldOptions }
  | BaseFieldConfig & { type: 'checkbox'; options: CheckboxFieldOptions }
  | BaseFieldConfig & { type: 'switch' }
  | BaseFieldConfig & { type: 'button-group'; options: ButtonGroupFieldOptions }
  | BaseFieldConfig & { type: 'color'; options?: ColorFieldOptions }
  | BaseFieldConfig & { type: 'calendar'; options?: CalendarFieldOptions }
  | BaseFieldConfig & { type: 'time'; options?: TimeFieldOptions }
  | BaseFieldConfig & { type: 'datetime'; options?: DatetimeFieldOptions }
  | BaseFieldConfig & { type: 'date-range'; options?: DateRangeFieldOptions }
  | BaseFieldConfig & { type: 'icon'; options: IconFieldOptions }
```

This design means adding or modifying options for one field type never affects another. TypeScript enforces that you can only access `options.min` when the type is narrowed to `'number'` or `'range'`.

### Per-Type Option Interfaces

```typescript
interface FieldOption {
  label: string
  value: string
  icon?: string  // SVG sprite symbol ID, for button group
}

interface NumberFieldOptions {
  min?: number
  max?: number
  step?: number
}

interface TextareaFieldOptions {
  minLength?: number
  maxLength?: number
}

interface RangeFieldOptions {
  min?: number
  max?: number
  step?: number
  dual?: boolean
  defaultValue?: number       // single mode default
  defaultMin?: number         // dual mode default lower bound
  defaultMax?: number         // dual mode default upper bound
}

interface SelectFieldOptions {
  options: FieldOption[]
  multiple?: boolean
}

interface RadioFieldOptions {
  options: FieldOption[]
}

interface CheckboxFieldOptions {
  options: FieldOption[]
}

interface ButtonGroupFieldOptions {
  options: FieldOption[]
  multiple?: boolean
  display?: 'icon' | 'text' | 'icon-text'
  svgPath?: string  // path to SVG sprite, required when display includes icons
}

interface ColorFieldOptions {
  swatches?: FieldOption[]   // label, value (hex), optional icon (sprite symbol ID)
  swatchesOnly?: boolean
  freeform?: boolean
  svgPath?: string           // SVG sprite for swatch icons, required when swatches use icon
}

interface CalendarFieldOptions {
  format?: string
}

interface TimeFieldOptions {
  format?: string
}

interface DatetimeFieldOptions {
  format?: string
}

interface DateRangeFieldOptions {
  format?: string
}

interface IconFieldOptions {
  svgPath: string
  icons: FieldOption[]
  searchable?: boolean
}
```

### Component Architecture

Each new field type gets its own component file in `src/components/fields/`. All field components receive the same base props pattern (`config`, `path`, `value`, `errors`, `onChange`, `onBlur`) via `BaseFieldProps` or a type-narrowed variant. The `FieldRenderer` switch statement expands with one case per new type, maintaining the exhaustive `never` check in the default branch.

Tier 1 components are thin wrappers around HTML inputs. Tier 2 components render options from config and handle single vs multi value serialization. Tier 3 components wrap third-party libraries (react-colorful, shadcn Calendar, time picker) in consistent field chrome (label, description, validation errors).

### New Dependencies

Three new dependencies are needed for Tier 3 fields:

`react-colorful` (2.8 KB gzipped, zero dependencies) provides the freeform HSLA color picker. It renders a canvas-based picker that outputs color values in multiple formats, though we use hex output only.

`react-day-picker` v9 is already an indirect dependency via shadcn/ui's Calendar component. No new install needed for calendar, datetime, and date range pickers — just adding the shadcn Calendar component if not already present.

The time picker is a copy-paste component (OpenStatus pattern), not an npm dependency. It gets added directly to `src/components/ui/` following shadcn/ui conventions.

### createEmptyValues (No Changes Needed)

The `createEmptyValues` function in `sectionsDataLayer.ts` already defaults all non-children fields to `""`. No new cases are needed — the existing fallback handles all 16 new field types.

Each field component is responsible for interpreting `""` as its own sensible default at render time (e.g., SwitchField treats `""` as unchecked, RangeField treats `""` as the configured min value). This keeps the data layer type-agnostic and avoids encoding field-specific logic in `sectionsDataLayer.ts`.

## Data Models

### Updated FieldType Union

```typescript
export type FieldType =
  | 'text' | 'email' | 'children'
  | 'number' | 'password' | 'url' | 'textarea' | 'range'
  | 'select' | 'radio' | 'checkbox' | 'switch' | 'button-group'
  | 'color' | 'calendar' | 'time' | 'datetime' | 'date-range' | 'icon'
```

### Updated ValidationRuleType

```typescript
export type ValidationRuleType = 'required' | 'email' | 'minLength' | 'maxLength'
```

The `minLength` and `maxLength` rules take their threshold values from the field's options (TextareaFieldOptions). The validation provider reads these from the config when evaluating rules.

### Updated ValidationRule

```typescript
export interface ValidationRule {
  type: ValidationRuleType
  message?: string
  value?: number  // threshold for minLength/maxLength
}
```

### Field Value (unchanged)

```typescript
export type Field = string | Section[]
```

### Value Format Reference

| Field Type | Single Value Example | Empty Value |
|---|---|---|
| number | `"42"` | `""` |
| password | `"secret123"` | `""` |
| url | `"https://example.com"` | `""` |
| textarea | `"Long text..."` | `""` |
| range (single) | `"50"` | `""` (component uses config min) |
| range (dual) | `"10,50"` | `""` (component uses config defaults) |
| select (single) | `"option-a"` | `""` |
| select (multiple) | `"option-a,option-c"` | `""` |
| radio | `"option-b"` | `""` |
| checkbox | `"option-a,option-b"` | `""` |
| switch | `"true"` or `"false"` | `""` (component treats as off) |
| button-group (single) | `"option-a"` | `""` |
| button-group (multi) | `"option-a,option-c"` | `""` |
| color | `"#ff5733"` | `""` |
| calendar | `"2026-02-07"` | `""` |
| time | `"14:30"` | `""` |
| datetime | `"2026-02-07T14:30:00"` | `""` |
| date-range | `"2026-02-07,2026-02-14"` | `""` |
| icon | `"arrow-right"` | `""` |

### Example YAML Configs

```yaml
# Number field with constraints
- label: Price
  handle: price
  type: number
  description: Product price in dollars
  options:
    min: 0
    max: 9999
    step: 0.01
  validation:
    - type: required

# Textarea with length warnings
- label: Description
  handle: description
  type: textarea
  options:
    minLength: 10
    maxLength: 500
  validation:
    - type: required
    - type: minLength
      value: 10
      message: Description should be at least 10 characters
    - type: maxLength
      value: 500
      message: Description should not exceed 500 characters

# Range with dual handles
- label: Price Range
  handle: price_range
  type: range
  options:
    min: 0
    max: 1000
    step: 10
    dual: true
    defaultMin: 100
    defaultMax: 500

# Select with multiple
- label: Categories
  handle: categories
  type: select
  options:
    multiple: true
    options:
      - label: Technology
        value: tech
      - label: Design
        value: design
      - label: Marketing
        value: marketing

# Button group with icons
- label: Alignment
  handle: alignment
  type: button-group
  options:
    display: icon
    svgPath: /icons/editor-icons.svg
    options:
      - label: Left
        value: left
        icon: align-left
      - label: Center
        value: center
        icon: align-center
      - label: Right
        value: right
        icon: align-right

# Color picker with swatches and freeform
- label: Brand Color
  handle: brand_color
  type: color
  options:
    svgPath: /icons/color-icons.svg
    swatches:
      - label: Sunset Orange
        value: "#ff5733"
        icon: sunset
      - label: Emerald
        value: "#33ff57"
      - label: Ocean Blue
        value: "#3357ff"
        icon: ocean
      - label: Light Grey
        value: "#f0f0f0"
      - label: Dark Grey
        value: "#333333"
    freeform: true

# Calendar with format
- label: Event Date
  handle: event_date
  type: calendar
  options:
    format: MMM d, yyyy
  validation:
    - type: required

# Icon picker
- label: Feature Icon
  handle: feature_icon
  type: icon
  options:
    svgPath: /icons/feature-icons.svg
    searchable: true
    icons:
      - label: Arrow Right
        value: arrow-right
      - label: Check Circle
        value: check-circle
      - label: Star
        value: star
      - label: Heart
        value: heart

# Switch
- label: Show on Mobile
  handle: show_mobile
  type: switch
```

## Testing Strategy

### Unit Tests

Expand validation tests to cover `minLength` and `maxLength` rules, verifying they produce warnings but don't block state updates.

Test comma-separated value parsing and serialization utilities for multi-value fields (checkbox, multi-select, multi button-group, date-range). Edge cases include empty strings, single values, and values containing special characters.

Test that each field component correctly handles an empty string value by rendering its own sensible default (e.g., switch renders as off, range uses configured min).

### Component Tests

Each new field component gets its own test file following the existing pattern (render, user interaction, value change, blur, validation display).

For options-based fields, test rendering with various option counts, selection and deselection, and correct value serialization.

For widget fields, test popover open/close, value selection, and correct string output. The color picker tests should cover swatch selection (with and without icons), freeform color selection, and the modes (swatches only, freeform only, both).

The icon picker tests should cover SVG sprite loading, icon grid rendering, search filtering, and selection.

The button group tests should cover all three display modes (icon, text, icon-text), single and multi selection, and SVG sprite loading for icon mode.

### Integration Tests

Test a complete workflow with a section config using several new field types: add a component, fill in a number field, select from a dropdown, pick a color, choose an icon, toggle a switch, and verify the hidden input JSON contains all values in correct string format.

Test that validation warnings appear for textarea minLength/maxLength without blocking autosave.

Test that multi-value fields round-trip correctly through add component, select multiple values, verify hidden input, and reload state.

## Acceptance Criteria

### Type System

1. All 16 new field types are defined in the `FieldType` union
2. Each field type with options has its own options interface
3. `SectionConfigField` is a discriminated union with type-safe options access
4. `FieldRenderer` has cases for all 19 types with exhaustive checking
5. `createEmptyValues` defaults all new types to `""` (no field-specific logic in data layer)
6. New `ValidationRuleType` entries for `minLength` and `maxLength` work correctly

### Tier 1 Fields

7. Number field renders with min/max/step HTML attributes from config
8. Password field masks input characters
9. URL field renders as a text-like input
10. Textarea renders with sensible default height and y-direction resize
11. Textarea minLength/maxLength validation shows non-blocking warnings
12. Range single mode renders slider storing single string value
13. Range dual mode renders dual-handle slider storing comma-separated values
14. Range respects defaultValue, defaultMin, defaultMax from config

### Tier 2 Fields

15. Select renders dropdown with options from config
16. Select multiple mode allows multi-selection, stores comma-separated
17. Radio renders group of radio inputs, stores single value
18. Checkbox renders group of checkboxes, stores comma-separated
19. Switch renders toggle, stores "true"/"false"
20. Button group renders with correct display mode (icon/text/icon-text)
21. Button group loads SVG sprite when display includes icons
22. Button group single mode stores single value
23. Button group multi mode stores comma-separated values

### Tier 3 Fields

24. Color picker swatch mode renders labeled color grid with optional icons from config
25. Color picker freeform mode renders HSLA picker via react-colorful
26. Color picker supports both modes simultaneously
27. Color picker outputs hex string
28. Calendar picker opens shadcn Calendar in popover
29. Calendar picker stores ISO date string
30. Calendar picker displays formatted date on trigger button
31. Time picker stores ISO time string
32. Time picker displays formatted time
33. Datetime picker composes calendar and time selection
34. Datetime picker stores ISO datetime string
35. Date range picker allows selecting start and end dates
36. Date range picker stores comma-separated ISO date strings
37. Icon picker loads SVG sprite from configured path
38. Icon picker renders icon grid from configured icons array
39. Icon picker keyword search filters icons by label when searchable is true
40. Icon picker stores selected symbol ID string

### Cross-Cutting

41. All new fields store values as strings (no Field union changes)
42. All new fields work with existing required validation
43. All new fields update hidden input on every change
44. All new fields display inline validation errors following existing pattern
45. All new fields work inside children fields (nested sections)
46. Dev harness includes example configs exercising all new field types
47. All component tests pass
48. All integration tests pass

## Review Triggers

Revisit this specification when:

- Tier 1 implementation reveals friction in the type system refactor from flat interface to discriminated union (after Phase 4)
- Tier 2 implementation reveals issues with comma-separated multi-value format (after Phase 9)
- Tier 3 library integrations (react-colorful, time picker) require significant adaptation (during Phases 10-15)
- Popover-based fields (color, calendar, icon) have z-index or overflow issues inside accordions (during Phases 10-15)
- Dual-handle range slider implementation proves more complex than expected (Phase 4)
- SVG sprite loading for icon picker or button group has performance or CORS issues (Phases 9, 15)
- All phases complete before final testing (pre-release review)
