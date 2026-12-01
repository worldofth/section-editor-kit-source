# Feature: Layout & Fields Infrastructure

## Problem Statement

The component editor supports 19 field types that produce flat string values, plus a children field for nesting sections as accordions. Real-world WordPress component building requires three capabilities that don't yet exist: organizing fields into tabbed views so complex sections can separate "Content" from "Settings" without overwhelming the user, conditionally showing or hiding fields based on other field values so related options only appear when relevant, and a repeater pattern for fields that need a variable-length list of structured entries (each entry being a group of sub-fields that together form one logical item).

These are architectural building blocks. A follow-up spec will introduce compound field types (link, block-padding, address, map picker) that depend on the conditional fields system and the repeater pattern established here.

## Epistemic Humility

### What We Know (HIGH confidence)

The Field type currently supports `string | Section[]`. Adding a `TabsValue` variant (`Record<string, Record<string, Field>>`) is a targeted expansion that affects the type system, path navigation (`navigateToPath`), reconciliation (`reconcileFields`), validation traversal (`validateSectionsRecursive`), and field config lookup (`findFieldConfigByPath`). All of these functions live in two files: `src/lib/sectionsDataLayer.ts` and `src/contexts/ValidationContext.tsx`.

The `updateField` function in `EditorStateContext` is the single chokepoint for all value mutations. Every field change flows through it. This makes it the natural integration point for a subscription-based conditional field system — no Proxy wrapping needed, just a subscriber registry that fires callbacks after each update.

The shadcn Tabs component wraps Radix's Tabs primitive with `TabsList`, `TabsTrigger`, and `TabsContent`. It provides keyboard navigation (arrow keys between tabs), roving focus, and `data-state="active"/"inactive"` styling. The project already has the shadcn CLI configured and the unified `radix-ui` package installed.

The path system currently alternates `[sectionIndex, fieldHandle, sectionIndex, fieldHandle, ...]`. Tab navigation introduces a new pattern: `[sectionIndex, tabsFieldHandle, tabHandle, fieldHandle]` where `tabHandle` is a string key into a `Record<string, Record<string, Field>>` rather than a numeric index into a `Section[]`.

All existing compound values (range dual-mode, date-range, multi-select) use string encoding with internal parse/serialize. The repeater follows this pattern: `JSON.stringify([{...}, {...}])` stored as a string Field value.

### What We're Assuming (MEDIUM confidence)

The subscription registry approach (Map of path strings to callback sets, checked in `updateField`) will perform well enough for typical section configs with 5-20 fields. No debouncing or batching should be needed for simple equality checks.

Tab auto-population during section creation (pre-filling all tab values with empty defaults, similar to how single-mode children auto-creates a section) will integrate cleanly with the existing `createEmptyValues` function in sectionsDataLayer.

The repeater field's `fields` array can reuse the existing `SectionConfigField` type, with the understanding that only string-value field types are meaningful inside a repeater (no nested children, tabs, or repeaters). This is enforced by convention and documented, not by a separate TypeScript type.

Limiting `showWhen` to same-section scope (the watched field must be a sibling in the same section's fields array) is sufficient for all planned use cases. Cross-tab and cross-section conditions are not needed in v1.

### What We Don't Know (Questions to resolve)

How will the shadcn Tabs component behave inside the accordion cards? The accordion already uses Radix primitives, and nesting Radix components (accordion containing tabs) could have focus management edge cases.

Should the repeater's entries be collapsible (mini-accordions within the field) or always expanded? Collapsible is better for many entries but adds UI complexity. The right answer depends on the visual density of typical repeater entry schemas, which we won't know until we build the block-padding field in the follow-up spec.

When a field is hidden by `showWhen`, should its value be cleared or preserved? Preserving means switching back shows previous data (better UX for toggling), but means "hidden" fields still carry potentially stale values in the output JSON. Clearing is cleaner for output but destructive for UX.

### How We'll Learn

Phase 1 (type system + data layer) establishes the foundation with unit tests that verify path navigation, reconciliation, and validation through tab structures. If the path system changes break existing tests, we'll know immediately.

Phase 2 (tabs UI) will be verified with browser screenshots showing tabs within accordion cards, testing the Radix nesting assumption.

Phase 3 (conditional fields) can be validated with a simple showcase config that has a select field controlling the visibility of other fields.

Phase 4 (repeater) will be tested with unit tests for the JSON parse/serialize pattern and browser screenshots for the add/remove/reorder UI.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Subscription registry in updateField is performant | Assumed (medium confidence) | Pending | Phase 3 | Implement and test with showcase config | - |
| A2 | Radix Tabs nests cleanly inside Radix Accordion | Assumed (medium confidence) | Pending | Phase 2 | Browser test tabs inside accordion card | - |
| A3 | Tab auto-population works with existing createEmptyValues | Assumed (high confidence) | Pending | Phase 1 | Unit test empty section creation with tab fields | - |
| A4 | Same-section showWhen scope is sufficient | Assumed (medium confidence) | Pending | Phase 3 | Implement link field conditions in follow-up spec | - |
| A5 | Repeater fields array works with SectionConfigField subset | Assumed (high confidence) | Pending | Phase 4 | Build repeater and test with multi-field entries | - |
| A6 | showWhen hidden fields should preserve values | Assumed (medium confidence) | Pending | Phase 3 | UX testing with toggle scenarios | - |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Type System & Data Layer | Expand Field type, add tabs/tab to SectionConfigField, update path navigation, reconciliation, validation, and config lookup to handle tab structures | pending | - | - |
| 2 | Tabs UI | Install shadcn Tabs, build TabsField component, integrate with FieldRenderer and ComponentBody, add showcase config and browser screenshots | pending | 1 | - |
| 3 | Conditional Fields | Build field subscription registry in EditorStateContext, implement showWhen on BaseFieldConfig, create useFieldVisibility hook, update validation to skip hidden fields, add showcase config and browser screenshots | pending | 1 | - |
| 4 | Repeater Field | Build RepeaterField component with JSON string storage, entry add/remove/reorder, sub-field rendering, tests and browser screenshots | pending | 1 | - |
| 5 | Final Testing & Validation | Full test suite, type-check, lint, build, comprehensive browser audit | pending | 2,3,4 | - |

## Requirements

### Tabs Layout

The `type: 'tabs'` field contains a `fields` array where every entry must be `type: 'tab'`. Each tab field has its own `fields` array containing regular field configs. The tabs field accepts an `options` object with `showTitle: boolean` (defaults to true) controlling whether the tabs field's own label is displayed. Tab content renders using the same FieldRenderer dispatch as ComponentBody. The tabs field's runtime value is a `TabsValue` (`Record<string, Record<string, Field>>`) keyed by tab handle. Tab values are auto-populated with empty defaults when a section is created. Reconciliation walks into tab values by handle, preserving data and tracking lost values the same way it does for children sections.

Example YAML config:

```yaml
fields:
  - label: Tabs
    handle: tabs
    type: tabs
    options:
      showTitle: false
    fields:
      - label: Content
        handle: content
        type: tab
        fields:
          - label: Heading
            handle: heading
            type: text
          - label: Description
            handle: description
            type: textarea
      - label: Settings
        handle: settings
        type: tab
        fields:
          - label: Background Color
            handle: bgColor
            type: color
```

Example runtime value:

```json
{
  "tabs": {
    "content": {
      "heading": "Welcome",
      "description": "Hello world"
    },
    "settings": {
      "bgColor": "#ffffff"
    }
  }
}
```

Example path: `[0, 'tabs', 'content', 'heading']` — section 0, tabs field, content tab, heading field.

### Conditional Fields (showWhen)

A new optional `showWhen` property on `BaseFieldConfig` with shape `{ field: string, value: string }`. When present, the field is only visible when the sibling field identified by `field` has a current value equal to `value`. Hidden fields do not render and do not produce validation errors. Hidden field values are preserved in the data (not cleared) so toggling back restores previous input.

The implementation uses a subscription registry pattern. `EditorStateContext` maintains a `Map<string, Set<(value: unknown) => void>>` mapping serialized paths to subscriber callbacks. After `updateField` sets the new state, it checks the registry for subscribers on the changed path and fires them with the new value. A `useFieldVisibility(showWhen, sectionPath)` hook subscribes to `[...sectionPath, showWhen.field]` on mount, evaluates `currentValue === showWhen.value`, and returns a boolean. FieldRenderer wraps each field's render in the visibility check.

The validation system (`validateSectionsRecursive`) checks `showWhen` before evaluating rules: if the condition is not met, the field is skipped entirely.

Example:

```yaml
fields:
  - label: Link Type
    handle: linkType
    type: select
    options:
      options:
        - label: URL
          value: url
        - label: Page
          value: page
  - label: URL
    handle: url
    type: url
    showWhen:
      field: linkType
      value: url
  - label: Page
    handle: page
    type: select
    showWhen:
      field: linkType
      value: page
    options:
      options:
        - label: Home
          value: home
        - label: About
          value: about
```

### Repeater Field

A new `type: 'repeater'` field that stores a JSON-stringified array of objects. The config defines the entry schema via a `fields` array containing standard field configs (string-value types only — no children, tabs, or nested repeaters). Each entry renders as a row with the schema's fields, plus remove button and drag handle for reorder. An "Add" button appends a new entry with empty defaults. The stored string value is `JSON.stringify([...])` where each array element is a `Record<string, string>` keyed by field handle.

The repeater field accepts an `options` object with optional `maxEntries: number` (hides the add button when reached), `minEntries: number` (prevents removing below this count), and `collapsible: boolean` (whether entries can be collapsed, defaults to false). Drag-to-reorder uses the existing dnd-kit installation.

Example config:

```yaml
- label: Social Links
  handle: socialLinks
  type: repeater
  options:
    maxEntries: 5
  fields:
    - label: Platform
      handle: platform
      type: select
      options:
        options:
          - label: Twitter
            value: twitter
          - label: GitHub
            value: github
    - label: URL
      handle: url
      type: url
```

Example stored value: `'[{"platform":"twitter","url":"https://twitter.com/example"},{"platform":"github","url":"https://github.com/example"}]'`

## Architecture Overview

### Type System Changes

```typescript
// New type for tab runtime values
type TabsValue = Record<string, Record<string, Field>>

// Expanded Field union
type Field = string | Section[] | TabsValue

// New field types added to FieldType
type FieldType = ... | 'tabs' | 'tab' | 'repeater'

// New config variants in SectionConfigField union
| BaseFieldConfig & { type: 'tabs'; options?: TabsFieldOptions; fields: TabFieldConfig[] }
| BaseFieldConfig & { type: 'tab'; fields: SectionConfigField[] }
| BaseFieldConfig & { type: 'repeater'; options?: RepeaterFieldOptions; fields: SectionConfigField[] }

// New option interfaces
interface TabsFieldOptions { showTitle?: boolean }
interface RepeaterFieldOptions {
  maxEntries?: number
  minEntries?: number
  collapsible?: boolean
}

// showWhen on BaseFieldConfig
interface BaseFieldConfig {
  ...existing properties...
  showWhen?: { field: string; value: string }
}
```

Note: `TabFieldConfig` is an alias or narrowed type ensuring that only `type: 'tab'` entries appear in the tabs field's `fields` array. Whether this is a separate type or enforced by documentation depends on implementation complexity.

### Path Navigation Updates

`navigateToPath` in sectionsDataLayer currently handles two patterns: numeric index (array access) and string handle (values property access into Section[] or string). Tab navigation adds a third pattern: string handle into a `TabsValue` (Record), where the next string handle accesses the tab's fields Record.

The key insight is that the function needs to distinguish between a string key that resolves to a `Section[]` (children field), a string key that resolves to a `string` (regular field), and a string key that resolves to a `TabsValue` (tabs field). This can be determined by checking the type of the resolved value: `Record` with string keys that are themselves Records indicates tabs.

### Subscription Registry

```
updateField(path, value)
  → Immer produce (new state)
  → setState(newState)
  → Check registry: does path have subscribers?
    → Yes: fire each callback with new value
    → No: nothing extra

useFieldVisibility(showWhen, sectionPath)
  → Compute watchPath = [...sectionPath, showWhen.field]
  → On mount: register callback in registry for watchPath
  → Callback: setState(newValue === showWhen.value)
  → On unmount: deregister callback
  → Return: isVisible boolean
```

### FieldRenderer Updates

FieldRenderer gains three new dispatch paths. `type: 'tabs'` renders TabsField (a new special case like ChildrenField, since it handles its own field iteration). `type: 'tab'` is never rendered directly by FieldRenderer — it's consumed internally by TabsField. `type: 'repeater'` is registered in FIELD_COMPONENTS but needs special handling since it receives string value/onChange but internally manages structured data.

Before rendering any field, FieldRenderer checks `config.showWhen`. If present, it calls `useFieldVisibility` and returns null when hidden.

## Data Models

### Tab Runtime Data

Within a section's `values` object, a tabs field is stored as:

```
values: {
  title: "Hello",              // string field
  tabs: {                      // TabsValue
    content: {                 // tab handle → Record<string, Field>
      heading: "Welcome",
      body: "Lorem ipsum"
    },
    settings: {
      bgColor: "#fff",
      padding: "16px"
    }
  },
  children: [...]              // Section[] (children field, unchanged)
}
```

### Repeater Runtime Data

A repeater field's value in `section.values`:

```
values: {
  socialLinks: '[{"platform":"twitter","url":"https://twitter.com/example"}]'
}
```

The component parses this on mount and serializes on change. Empty state is `'[]'` or `''`.

### Subscription Registry

Held as a ref (not state) in the subscription provider to avoid re-renders:

```
registry: Map<string, Set<(value: unknown) => void>>

Key format: serialized path string, e.g. "0.linkType"
Value: set of callback functions
```

## Testing Strategy

Unit tests for the type system and data layer changes (Phase 1) cover the most critical surface area: path navigation through tabs, reconciliation of tab values, validation traversal into tabs, and createEmptyValues with tab field configs. These should be added to the existing sectionsDataLayer test suite and ValidationContext test suite.

The TabsField component (Phase 2) needs tests for rendering the correct tab UI, switching between tabs, and verifying that field values are scoped to their respective tabs. Browser testing verifies that Radix Tabs nests correctly inside the existing Radix Accordion cards.

Conditional fields (Phase 3) need tests for: fields hidden when condition not met, fields shown when condition met, validation skipping hidden fields, value preservation when toggling visibility, and subscription lifecycle (register on mount, deregister on unmount).

The repeater field (Phase 4) needs tests for: JSON parse/serialize round-trip, adding entries, removing entries (respecting minEntries), maxEntries enforcement, drag reorder updating the JSON string, and rendering sub-fields per entry.

Browser testing validates the visual integration of all three features in the dev harness Field Showcase.

Validation commands from `.claude/config/commands.json`: `npm run type-check`, `npm run lint`, `npm run test`, `npm run build`.

## Acceptance Criteria

All existing 599+ tests continue to pass. The Field type union includes TabsValue. Tabs render as horizontal tab navigation within accordion cards, with keyboard arrow-key switching between tabs. Each tab's fields correctly read from and write to their scoped path in the values object. The path system navigates through tab structures for updates, validation, and config lookup. showWhen conditionally hides fields based on a sibling field's value, hidden fields produce no validation errors, and toggling back restores previous values. The repeater field stores a JSON-stringified array, supports add/remove/reorder of entries, and each entry renders its schema fields. Browser screenshots verify tabs, conditional visibility, and repeater in the dev harness. Type-check, lint, and build all pass.

## Review Triggers

- After Phase 1 (type system) — verify data layer changes don't break existing functionality
- After Phase 2 (tabs) — browser review of tabs inside accordion cards
- When 3+ tasks deviate from plan
- After Phase 3 (conditional fields) — verify subscription lifecycle is clean (no memory leaks)
- After Phase 5 (final) — full visual review comparing with field-refinements baseline
- User request
