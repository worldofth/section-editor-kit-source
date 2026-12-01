# Feature: Compound Fields

**Status**: Ready — reviewed after layout-and-fields spec completed (19/19 tasks passed). Infrastructure dependencies (tabs, showWhen, repeater, JSON string storage pattern) are all in place.

## Problem Statement

The editor's field types all produce simple string values. Real-world WordPress components need fields that represent structured data: a link isn't just a URL but a label, target, type selector, and type-specific destination; block padding isn't a single number but a per-breakpoint pair of top/bottom values chosen from presets or typed freeform; an address is a structured location resolved via Google Places autocomplete; and a map pin picker captures latitude and longitude coordinates with optional reverse geocoding to an address.

This spec introduces compound field types that build on the infrastructure from layout-and-fields. All compound fields follow the established JSON string encoding pattern where the component owns parse/serialize internally and is transparent to the rest of the data layer. The select combobox variant (select with freeform input) is introduced as a reusable building block. The link field implements its own internal conditional rendering for sub-field switching rather than relying on the config-level showWhen system. The block padding field is a bespoke component with its own purpose-built UI rather than a generic repeater consumer.

## Epistemic Humility

### What We Know (HIGH confidence)

All compound fields store their values as JSON-stringified strings, following the established pattern from RangeField (comma-separated), DateRangeField, multi-select, and the repeater field. The component owns parse/serialize internally via `TextFieldProps` (string value, string onChange). Empty state is `''` or a sensible JSON default like `'[]'` or `'{}'`. This pattern was validated extensively during layout-and-fields: the repeater field proves that parse/serialize at the component boundary keeps the data layer completely unaware of internal structure.

Adding a new field type requires only an import and one entry in the `FIELD_COMPONENTS` registry map in FieldRenderer, plus a new variant in the `SectionConfigField` discriminated union and `FieldType` string literal union. No switch cases, no exhaustiveness checking beyond the type system.

The `@vis.gl/react-google-maps` library is the Google-backed React wrapper for Maps JS API. It provides `Map` (with `onClick` giving `latLng`), `AdvancedMarker` (with `draggable` and `onDragEnd`), `useMapsLibrary('places')` for autocomplete, and `useMapsLibrary('geocoding')` for reverse geocoding. See `.claude/context/research/google-maps-react.md` for full research.

The legacy `google.maps.places.Autocomplete` is unavailable to new customers as of March 2025. New projects must use `AutocompleteSuggestion.fetchAutocompleteSuggestions()` and build custom dropdown UI — which suits us since we want shadcn-styled autocomplete.

The block padding field manages a JSON array of entries where each entry has a breakpoint (selected from a FieldOption list), a padding-block-start value, and a padding-block-end value. The padding values are selectable from preset FieldOption options but also allow freeform typed input. The config provides default entries. This is a bespoke component with its own UI, not a generic repeater consumer — the repeater's entry-card structure (collapsible headers, dnd-kit drag handles) is too heavy for what is essentially a compact grid of breakpoint rows.

The link field renders its sub-fields internally and manages its own conditional visibility (showing/hiding the url, page, or anchor input based on the selected link type). It does not use the config-level `showWhen` system since its sub-fields are internal to the compound field, not real sibling fields in the section config. The link field does not need validation — most sub-fields are selects that constrain options, and the URL input is intentionally freeform. File as a link type is deferred to a WordPress-specific spec.

The select combobox variant (preset dropdown with freeform text input) is modeled as a display variant of the existing select field, conceptually similar to how `display: 'transfer'` is a variant of multi-select. The value is always a string. The user can pick from presets or type any value.

### What We're Assuming (MEDIUM confidence)

The `@vis.gl/react-google-maps` library will integrate cleanly with Vite's build pipeline and the existing shadcn/Radix component ecosystem. The library loads Google Maps JS API lazily via `APIProvider`, which should not conflict with other scripts.

Building a custom Places autocomplete dropdown using `fetchAutocompleteSuggestions()` with a cmdk-based or shadcn-styled combobox will provide a good UX. The new Places API returns `PlacePrediction` objects that can be resolved to full place details via `toPlace().fetchFields()`.

The map component can be rendered inside an accordion card field without layout issues. The map needs a fixed height (likely 300-400px) since Google Maps requires explicit dimensions.

API keys stored in `.env` as `VITE_GOOGLE_MAPS_KEY` and accessed via `import.meta.env` will work for both dev harness and WordPress production builds. The WordPress build pipeline will need to inject this env variable.

### What We Don't Know (Questions to resolve)

How should the combined address + map field work? Options: (a) single `type: 'location'` field that shows both an address input and map, (b) separate `type: 'address'` and `type: 'map'` fields that can optionally be linked via config, (c) a compound field with both sub-components always present. The answer depends on whether WordPress templates typically need address and coordinates together or separately.

What Google Maps API libraries need to be enabled in the Google Cloud Console for this to work? At minimum: Maps JavaScript API, Places API (new), and Geocoding API. Are there cost implications for the WordPress site owner?

What is the ideal visual layout for block padding entries? A compact table-like grid of rows, a stacked card layout per breakpoint, or something else? This will be iterated on during implementation.

### How We'll Learn

The select combobox variant is built first as a reusable building block, since both the block padding field and the link field's anchor sub-field need it.

The block padding field is the first compound field built, as it has no external API dependencies. Its implementation validates the JSON string encoding pattern for array-of-objects structured data, the bespoke compound field UI approach, and the select combobox variant.

The link field follows, validating internal conditional rendering within a compound field (type switching between url, page, and anchor sub-fields).

The Google Maps fields come last, as they require external API setup and have the most uncertainty. Building address first (text-based autocomplete) before the map picker (visual component) incrementally reduces risk.

Browser screenshots at each phase verify the visual integration.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | @vis.gl/react-google-maps integrates with Vite | Assumed (medium confidence) | Pending | Google Maps phase | Install and build | - |
| A2 | Custom Places autocomplete with fetchAutocompleteSuggestions works | Assumed (medium confidence) | Pending | Address field phase | Implement and test with real API key | - |
| A3 | Map renders inside accordion card | Assumed (medium confidence) | Pending | Map field phase | Browser test | - |
| A4 | Select combobox variant works for preset-or-freeform input | Assumed (high confidence) | Pending | Block padding phase | Build and visually verify | - |
| A5 | .env API key works in both dev harness and WP build | Assumed (high confidence) | Pending | Google Maps phase | Test both environments | - |
| A6 | JSON string encoding pattern scales to compound fields | Known (high confidence) | Validated | layout-and-fields | Repeater field uses same pattern successfully | Validated — repeater stores JSON.stringify([...]) as string, data layer is unaware |
| A7 | Bespoke block padding UI is better than generic repeater | Assumed (high confidence) | Pending | Block padding phase | Build bespoke component, compare with repeater UX | - |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Select Combobox Variant | Add combobox display variant to select field — preset dropdown with freeform text input. Reusable building block for block padding and link anchor. | pending | - | - |
| 2 | Block Padding Field | Bespoke compound field type with per-breakpoint padding entries. Each entry: breakpoint selector, start value (combobox), end value (combobox). JSON array string storage. Config provides defaults. | pending | 1 | - |
| 3 | Link Field | Compound field with internal conditional rendering. Type selector (url/page/anchor), label, target, type-specific destination fields. Page picker uses dummy data. JSON object string storage. | pending | 1 | - |
| 4 | Google Maps Setup | Install @vis.gl/react-google-maps, configure .env API key, create shared GoogleMapsProvider for lazy API loading | pending | - | - |
| 5 | Address Field | Google Places autocomplete with custom dropdown UI using fetchAutocompleteSuggestions. Stores structured address as JSON string (formatted address, lat, lng, place ID). | pending | 4 | - |
| 6 | Map Pin Picker Field | Interactive map with click-to-place and draggable AdvancedMarker. Stores lat/lng as JSON string. Optional reverse geocoding to display address. | pending | 4 | - |
| 7 | Combined Location Field | Combined address + map field where selecting an address centers the map and placing a pin populates the address. Bidirectional sync. | pending | 5,6 | - |
| 8 | Final Testing & Validation | Full test suite, type-check, lint, build, browser audit of all compound fields | pending | 1,2,3,5,6,7 | - |

## Requirements

### Select Combobox Variant

A new display variant for the select field that combines a dropdown of preset options with a freeform text input. Conceptually similar to an HTML `<datalist>` — the user can pick from known options or type any value. The value is always a string. This is a single-select pattern (not multi-select).

The implementation adds a `'combobox'` option to `SelectFieldOptions.display`. When `display: 'combobox'`, the select renders as a text input with a dropdown trigger. The dropdown shows the configured `options` list, filtered by the current input text. Selecting an option fills the input. Typing a value not in the list is allowed and sets the value directly.

The combobox uses a shadcn Popover with a Command (cmdk) list for the dropdown, similar to the existing multi-select's search pattern but for single values with freeform input.

Example YAML:

```yaml
- label: Font Size
  handle: fontSize
  type: select
  options:
    display: combobox
    options:
      - label: Small
        value: 14px
      - label: Medium
        value: 16px
      - label: Large
        value: 20px
```

### Block Padding Field

New `type: 'block-padding'` field. A bespoke compound field that manages a JSON array of breakpoint padding entries. Each entry has a breakpoint (select from FieldOption list configured in field options), a padding-block-start value (combobox select from preset FieldOption list or freeform CSS value), and a padding-block-end value (same). The config provides `defaults` — an array of pre-populated entries so the field starts with sensible values rather than empty.

The component has its own purpose-built UI for managing entries (add, remove, display). The visual layout should be compact since entries have a fixed three-column schema. This is not a generic repeater — it does not use dnd-kit reordering or collapsible entry cards. The specific UI design will be iterated on during implementation.

Config options interface:

```typescript
interface BlockPaddingFieldOptions {
  breakpoints: FieldOption[]    // e.g. [{label: 'Mobile', value: 'mobile'}, ...]
  presets: FieldOption[]        // e.g. [{label: 'None', value: '0'}, {label: 'Small', value: '8px'}, ...]
  defaults?: BlockPaddingEntry[] // pre-populated entries
}

interface BlockPaddingEntry {
  breakpoint: string  // must match a breakpoints value
  start: string       // CSS value
  end: string         // CSS value
}
```

Stored value: `JSON.stringify(BlockPaddingEntry[])`

Example YAML:

```yaml
- label: Block Padding
  handle: blockPadding
  type: block-padding
  options:
    breakpoints:
      - label: Mobile
        value: mobile
      - label: Tablet
        value: tablet
      - label: Desktop
        value: desktop
    presets:
      - label: None
        value: "0"
      - label: XS
        value: 8px
      - label: SM
        value: 16px
      - label: MD
        value: 24px
      - label: LG
        value: 32px
      - label: XL
        value: 48px
    defaults:
      - breakpoint: mobile
        start: 16px
        end: 16px
      - breakpoint: desktop
        start: 32px
        end: 32px
```

### Link Field

New `type: 'link'` compound field. Sub-fields: label (text input), type (select: url/page/anchor), url (text input, shown when type=url), page (select with dummy options, shown when type=page), anchor (combobox select with freeform, shown when type=anchor), target (select: _self/_blank), isExternal (switch, shown when type=url).

The link field component renders its sub-fields internally (not via FieldRenderer) since it manages the JSON parse/serialize boundary. Sub-field visibility is handled by the component's own conditional rendering based on the current link type value — this is internal logic, not the config-level `showWhen` system. No validation is applied — selects constrain their own options, and the URL input is intentionally freeform. The file link type is deferred to a WordPress-specific spec.

Config options interface:

```typescript
interface LinkFieldOptions {
  types?: FieldOption[]       // override default link types
  pages?: FieldOption[]       // dummy page options (replaced by WP data later)
  anchors?: FieldOption[]     // available anchors (optional)
  targets?: FieldOption[]     // override default targets
}
```

Stored value: `JSON.stringify({ label, type, url, page, anchor, target, isExternal })`

Default link types: `[{label: 'URL', value: 'url'}, {label: 'Page', value: 'page'}, {label: 'Anchor', value: 'anchor'}]`

### Address Field

New `type: 'address'` field. Google Places autocomplete input with custom-built dropdown (not the legacy Autocomplete widget). Uses `useMapsLibrary('places')` and `fetchAutocompleteSuggestions()`. On selection, resolves place to full details via `toPlace().fetchFields()`.

Stored value: `JSON.stringify({ formatted: string, lat: number, lng: number, placeId: string, components?: {...} })`

The field renders as a text input with search-as-you-type dropdown. Results show formatted address with place type icons. Selecting a result populates the full structured value. The input displays the formatted address.

Requires `VITE_GOOGLE_MAPS_KEY` in `.env`.

### Map Pin Picker Field

New `type: 'map'` field. Interactive Google Map with click-to-place pin. The AdvancedMarker is draggable for fine-tuning position. Optional reverse geocoding on pin placement (controlled by `reverseGeocode: boolean` option).

Config options interface:

```typescript
interface MapFieldOptions {
  defaultCenter?: { lat: number; lng: number }  // defaults to London or similar
  defaultZoom?: number                           // defaults to 12
  reverseGeocode?: boolean                       // show address on pin placement
  height?: number                                // map height in px, defaults to 350
}
```

Stored value: `JSON.stringify({ lat: number, lng: number, address?: string })`

### Combined Location Field

New `type: 'location'` field that renders both an address autocomplete input and a map. Bidirectional sync: selecting an address centers the map and places a pin, placing/dragging a pin reverse-geocodes and updates the address. Single combined JSON value.

Stored value: `JSON.stringify({ formatted: string, lat: number, lng: number, placeId?: string })`

This may be implemented as a composition of the address and map components rather than a completely separate field, depending on how cleanly they can share state.

## Architecture Overview

### Dependency: @vis.gl/react-google-maps

New dependency added in Phase 4. Wraps the Google Maps JavaScript API with React components and hooks. The `APIProvider` component at the app root (or lazily mounted when a Google Maps field first renders) loads the Maps JS API with the configured API key.

A shared `GoogleMapsProvider` component conditionally wraps fields that need the Maps API. It checks `import.meta.env.VITE_GOOGLE_MAPS_KEY` — if no key is configured, Google Maps fields render a helpful placeholder message instead of failing.

### Compound Field Pattern

All compound fields follow the same internal pattern:

1. Receive `value: string` and `onChange: (value: string) => void` via TextFieldProps
2. Parse value with `JSON.parse` on render (handle empty string → default object)
3. Manage internal state as structured object
4. Serialize back to string via `JSON.stringify` on every internal change
5. Call `onChange` with the serialized string

This means compound fields are transparent to the rest of the system — they're just string fields that happen to store JSON. No changes to the data layer, path system, or validation engine beyond what layout-and-fields already provides. This pattern was validated by the repeater field implementation.

### Select Combobox Variant

A new display variant for SelectField. Uses a shadcn Popover with Command (cmdk) list, similar to the existing multi-select's search-and-filter pattern. The text input accepts freeform values; the dropdown provides preset options filtered by current input. Selecting a preset fills the input. The combobox is reused internally by both block padding (for start/end values) and the link field (for anchor input).

## Data Models

### Block Padding

```json
[
  { "breakpoint": "mobile", "start": "16px", "end": "16px" },
  { "breakpoint": "desktop", "start": "32px", "end": "32px" }
]
```

### Link

```json
{
  "label": "Learn more",
  "type": "url",
  "url": "https://example.com",
  "page": "",
  "anchor": "",
  "target": "_self",
  "isExternal": "false"
}
```

### Address

```json
{
  "formatted": "10 Downing Street, London SW1A 2AA, UK",
  "lat": 51.5034,
  "lng": -0.1276,
  "placeId": "ChIJcSkFEYkEdkgRbPH1P7bJABM"
}
```

### Map Pin

```json
{
  "lat": 51.5074,
  "lng": -0.1278,
  "address": "Westminster, London"
}
```

### Location (combined)

```json
{
  "formatted": "10 Downing Street, London SW1A 2AA, UK",
  "lat": 51.5034,
  "lng": -0.1276,
  "placeId": "ChIJcSkFEYkEdkgRbPH1P7bJABM"
}
```

## Testing Strategy

The select combobox variant is tested with unit tests for selecting a preset option, typing a freeform value, filtering presets by input, and clearing the value. Browser testing verifies the dropdown UX.

Block padding and link fields are tested with unit tests for JSON parse/serialize round-trips, entry add/remove (block padding), conditional sub-field rendering (link type switching), and value output format. Browser testing verifies the bespoke block padding UI and link type switching.

Google Maps fields require a valid API key for integration testing. Unit tests mock the Google Maps API. Browser testing with a real API key verifies map rendering, pin placement, autocomplete dropdown, and bidirectional sync in the location field. Screenshots capture all states.

The dev harness showcase YAML gains entries for each compound field with realistic sample data.

Validation commands from `.claude/config/commands.json`: `npm run type-check`, `npm run lint`, `npm run test`, `npm run build`.

## Acceptance Criteria

All existing tests continue to pass. The select combobox variant allows both preset selection and freeform text entry. Block padding field renders a bespoke UI with per-breakpoint entries using combobox selects for start/end values, supports add/remove, stores JSON array string, and initializes from defaults. Link field renders sub-fields internally with conditional visibility based on link type, stores JSON object string, and requires no validation. Address field provides Places autocomplete with custom dropdown, stores structured address JSON. Map field renders interactive Google Map with click-to-place draggable pin, stores lat/lng JSON. Location field bidirectionally syncs address and map. All fields gracefully handle missing API keys (Google Maps fields show placeholder). Type-check, lint, build, and full test suite pass. Browser screenshots verify all compound fields in the dev harness.

## Review Triggers

- After Phase 1 (select combobox) — verify combobox UX and reusability
- After Phase 2 (block padding) — verify bespoke UI and iterate on layout
- After Phase 3 (link) — verify internal conditional rendering
- After Phase 4 (Google Maps setup) — verify API loading and .env integration
- When 3+ tasks deviate from plan
- User request
