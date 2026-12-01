# Implementation Plan: Compound Fields

**Spec**: `.claude/specs/compound-fields/spec.md`
**Created**: 2026-02-17T14:00:00Z
**Complexity**: 16hr

## Approach

All compound fields follow the same architectural pattern already validated by the repeater field: they receive `TextFieldProps` (string value, string onChange), parse JSON internally, manage structured state, and serialize back to a JSON string on every change. The data layer, path system, and validation engine need no modifications — compound fields are transparent string fields.

We add each new field type by creating its component file, adding an options interface and SectionConfigField variant to the type union at `src/types/index.ts:39-44,225-247`, importing the component and adding a one-line registry entry to `FIELD_COMPONENTS` at `src/components/fields/FieldRenderer.tsx:37-57`, and writing colocated tests. The select combobox variant is built first as a shared building block since both block padding and link fields consume it.

The Google Maps phases introduce the only external dependency (`@vis.gl/react-google-maps@^1.7.1`), which supports React 19 (peerDependency `>=16.8.0 || ^19.0`). A lazy `GoogleMapsProvider` wrapper guards all Google Maps fields, rendering a helpful placeholder when no API key is configured.

### Alternatives Considered

For block padding, embedding a `<RepeaterField>` with a fixed breakpoint/start/end schema was considered and rejected. The repeater's generic entry-card UI (collapsible headers, dnd-kit drag handles, delete confirmation) is too heavy for what is essentially a compact three-column grid. A bespoke component allows iterating on the visual layout independently.

For the select combobox, creating a new standalone field type (`type: 'combobox'`) was considered but rejected. Conceptually it's a display variant of select (like `display: 'transfer'` is for multi-select), and modelling it that way avoids a proliferation of field types. The combobox shares the same `options: FieldOption[]` data shape and string value contract as other select variants.

For the link field's conditional sub-fields, using the config-level `showWhen` system was considered but rejected. The link's sub-fields are internal to the compound field (not real siblings in the section config), so `showWhen` doesn't apply. Simple conditional rendering inside the component (`{linkType === 'url' && <UrlInput />}`) is the right approach.

## Implementation Phases

### Phase 1: Select Combobox Variant

**Goal**: Add a `display: 'combobox'` variant to the existing select field that combines a dropdown of preset options with freeform text input. This becomes a reusable building block for phases 2 and 3.

**Complexity**: 2hr
**Dependencies**: None

**Tasks**:

1. **cf-1-1**: Add combobox display variant type and SelectField rendering branch.

   Extend `SelectFieldOptions.display` at `src/types/index.ts:118` from `'dropdown' | 'transfer'` to `'dropdown' | 'transfer' | 'combobox'`. In `SelectField.tsx`, add a rendering branch for single-mode combobox (the current single-mode path at lines 82-119 only renders a Radix Select dropdown with no freeform). The combobox variant renders a text input with a Popover dropdown containing a `Command` list (from `cmdk`, already installed at `^1.1.1`). The dropdown shows `options` filtered by input text. Selecting a preset fills the input; typing a freeform value sets it directly. Follow the `Command` usage pattern from `src/components/ui/multi-select.tsx:158-210` but for single values with free text. The Popover component exists at `src/components/ui/popover.tsx` and is currently unused.

   Files: `src/types/index.ts:118`, `src/components/fields/SelectField.tsx:82-119`
   Pattern: Follow `Command.Input` + `Command.List` + `Command.Item` pattern from `src/components/ui/multi-select.tsx:158-210`, but with Popover from `src/components/ui/popover.tsx` for positioning
   Validations: `npm run type-check`, `npm run test -- src/components/fields/SelectField`
   Tests: Selecting a preset option sets the value, typing a freeform value sets it, filtering by input text narrows options, clearing the input clears the value, blurring closes the dropdown

2. **cf-1-2**: Add combobox showcase config and browser-verify the combobox select.

   Add a combobox select example to `src/dev/configs/showcase.yaml` after the existing fields (line 446). Use a "Font Size" example with preset options (Small/14px, Medium/16px, Large/20px) that also accepts freeform CSS values. Browser-verify via `npm run dev:harness`: the combobox renders, presets appear in dropdown, selecting a preset fills the input, typing a custom value works, and the dropdown closes on selection.

   Files: `src/dev/configs/showcase.yaml:446`
   Validations: `npm run build`, browser verification via dev harness

**Gotchas**: The existing MultiSelect uses `cmdk`'s `Command` directly (not through a shadcn wrapper) with `shouldFilter={true}` for built-in search filtering. The combobox should also use direct `cmdk` imports. The `Command.Input` has its own internal state for search text — for the combobox, we need the input value to also serve as the field value (not just a filter), so `value` and `onValueChange` on `Command.Input` must sync with the field's `onChange`. The Radix Popover has its own focus management — ensure the text input retains focus when the dropdown opens.

---

### Phase 2: Block Padding Field

**Goal**: Build a bespoke compound field for per-breakpoint padding entries with combobox preset-or-freeform inputs for padding values.

**Complexity**: 4hr
**Dependencies**: Phase 1

**Tasks**:

1. **cf-2-1**: Add block-padding type definitions and register the field.

   Add `'block-padding'` to the `FieldType` union at `src/types/index.ts:44`. Add `BlockPaddingFieldOptions` and `BlockPaddingEntry` interfaces near the other options interfaces (around line 172). Add the `SectionConfigField` variant at line 247: `| BaseFieldConfig & { type: 'block-padding'; options: BlockPaddingFieldOptions }`. Create the component file `src/components/fields/BlockPaddingField.tsx` with a minimal skeleton that accepts `TextFieldProps` and renders a placeholder. Import and register it in `FIELD_COMPONENTS` at `src/components/fields/FieldRenderer.tsx:56`.

   Files: `src/types/index.ts:44,172,247`, `src/components/fields/BlockPaddingField.tsx` (new), `src/components/fields/FieldRenderer.tsx:25,56`
   Pattern: Follow type registration pattern from repeater at `src/types/index.ts:247` and registry entry at `src/components/fields/FieldRenderer.tsx:56`
   Validations: `npm run type-check`, `npm run test -- src/components/fields/FieldRenderer`

2. **cf-2-2**: Build the BlockPaddingField component with JSON parse/serialize and entry management.

   Implement the full component. Use the JSON parse/serialize and `internalChange` ref pattern from `src/components/fields/RepeaterField.tsx:21-38,171-183`. Parse `value` into `BlockPaddingEntry[]` on mount (adding transient `_id` for React keys). Initialize from `config.options.defaults` when value is empty. Each entry row renders: a Radix Select dropdown for breakpoint (from `config.options.breakpoints`), two combobox selects for padding-block-start and padding-block-end (from `config.options.presets`, also accepting freeform CSS values). The component uses the combobox variant built in Phase 1 internally (either by rendering it directly or by extracting the combobox UI into a shared sub-component). Include an "Add" button to append entries and a remove button per entry. The layout should be compact — a stacked card or grid rather than the repeater's heavy entry-card pattern. No dnd-kit reordering.

   Files: `src/components/fields/BlockPaddingField.tsx`
   Pattern: JSON parse/serialize from `src/components/fields/RepeaterField.tsx:21-38`, internalChange ref from `src/components/fields/RepeaterField.tsx:171-183`
   Validations: `npm run type-check`, `npm run test -- src/components/fields/BlockPaddingField`
   Tests: Empty string parses to defaults when defaults provided, valid JSON parses to entries, adding an entry appends to array and serializes, removing an entry removes from array and serializes, changing breakpoint/start/end values serializes correctly, round-trip: parse → modify → serialize → parse produces correct data

3. **cf-2-3**: Add block-padding showcase config and browser-verify.

   Add a block-padding example to `src/dev/configs/showcase.yaml` using the YAML config from the spec (breakpoints: mobile/tablet/desktop, presets: None/XS/SM/MD/LG/XL, defaults for mobile and desktop). Browser-verify via `npm run dev:harness`: entries render with correct breakpoint dropdowns and combobox padding inputs, add/remove works, and preset selection plus freeform input both function.

   Files: `src/dev/configs/showcase.yaml`
   Validations: `npm run build`, browser verification via dev harness

**Gotchas**: The block padding field's combobox inputs are internal sub-components, not real fields in the section config. They don't go through `FieldRenderer` — the component renders them directly. This means the combobox select variant from Phase 1 needs to be usable both as a standalone field (via SelectField + `display: 'combobox'`) and as an internal UI component (imported directly). Consider extracting the combobox rendering logic from SelectField into a shared component (e.g. `src/components/ui/combobox-select.tsx`) that both SelectField and BlockPaddingField can use, to avoid duplicating the Popover + Command pattern.

---

### Phase 3: Link Field

**Goal**: Build a compound link field with internal conditional rendering for type-specific sub-fields.

**Complexity**: 2hr
**Dependencies**: Phase 1

**Tasks**:

1. **cf-3-1**: Add link type definitions and register the field.

   Add `'link'` to the `FieldType` union at `src/types/index.ts:44`. Add `LinkFieldOptions` interface near the other options interfaces. Add the `SectionConfigField` variant: `| BaseFieldConfig & { type: 'link'; options?: LinkFieldOptions }`. Create `src/components/fields/LinkField.tsx` with a skeleton. Import and register in `FIELD_COMPONENTS` at `src/components/fields/FieldRenderer.tsx`.

   Files: `src/types/index.ts:44,172,247`, `src/components/fields/LinkField.tsx` (new), `src/components/fields/FieldRenderer.tsx:25,56`
   Validations: `npm run type-check`, `npm run test -- src/components/fields/FieldRenderer`

2. **cf-3-2**: Build the LinkField component with JSON parse/serialize and conditional sub-fields.

   Implement the full component. Parse/serialize a `{ label, type, url, page, anchor, target, isExternal }` object. Default link types: URL, Page, Anchor. Render sub-fields internally (not via FieldRenderer): a text input for label, a Radix Select for link type, conditionally rendered destination field based on type (text input for url, Radix Select with dummy page options for page, combobox select with freeform for anchor), a Radix Select for target (_self/_blank), and a switch for isExternal (shown when type=url). The component manages its own conditional rendering with simple `{linkData.type === 'url' && ...}` guards. No validation. The page picker uses dummy `FieldOption[]` from `config.options.pages` (defaulting to Home/About/Contact if not provided). The anchor picker uses the combobox variant for freeform entry with optional preset anchors from `config.options.anchors`.

   Files: `src/components/fields/LinkField.tsx`
   Pattern: JSON parse/serialize from `src/components/fields/RepeaterField.tsx:21-38`
   Validations: `npm run type-check`, `npm run test -- src/components/fields/LinkField`
   Tests: Empty string parses to default link object, switching link type shows/hides correct sub-fields, changing label/url/page/anchor updates JSON, target select updates JSON, isExternal switch only visible when type=url, round-trip parse/serialize preserves all fields

3. **cf-3-3**: Add link showcase config and browser-verify.

   Add a link field example to `src/dev/configs/showcase.yaml` with dummy page options (Home, About, Contact, Blog) and anchor options (Header, Footer, Section 1). Browser-verify via `npm run dev:harness`: link field renders, switching link type shows correct destination field, all sub-fields update the JSON value, and the anchor combobox accepts both preset and freeform values.

   Files: `src/dev/configs/showcase.yaml`
   Validations: `npm run build`, browser verification via dev harness

**Gotchas**: The link field's sub-fields are rendered directly using Radix primitives (Select, Switch) and the combobox UI component, not via FieldRenderer. This means they don't participate in the path system, subscription registry, or validation engine. This is intentional — the link field is a single opaque string field from the data layer's perspective. The `isExternal` value should be stored as the string `"true"` or `"false"` (not boolean) since all field values are strings in the JSON object.

---

### Phase 4: Google Maps Setup

**Goal**: Install the Google Maps React library, configure environment variables, and create a shared provider component.

**Complexity**: 1hr
**Dependencies**: None (can run in parallel with Phases 1-3 in theory, but sequenced for simplicity)

**Tasks**:

1. **cf-4-1**: Install @vis.gl/react-google-maps and create GoogleMapsProvider.

   Install `@vis.gl/react-google-maps@^1.7.1` (supports React `>=16.8.0 || ^19.0`, current project uses React `^19.2.0`). Add `VITE_GOOGLE_MAPS_KEY=` to `.env.example` (or create one). Create `src/components/maps/GoogleMapsProvider.tsx` that wraps children in `APIProvider` from `@vis.gl/react-google-maps` with the API key from `import.meta.env.VITE_GOOGLE_MAPS_KEY`. If no key is set, render a styled placeholder message (e.g. "Google Maps API key not configured — add VITE_GOOGLE_MAPS_KEY to .env") instead of children. Verify the package installs cleanly and the build passes with the new dependency.

   Files: `package.json`, `.env.example` (new if not exists), `src/components/maps/GoogleMapsProvider.tsx` (new)
   Validations: `npm run type-check`, `npm run build`
   Notes: Do not add the provider to the main app tree — individual map fields will wrap themselves in it. Check that Vite tree-shakes the Google Maps code when no map fields are rendered. The `@googlemaps/js-api-loader` transitive dependency should not conflict with any existing scripts.

**Gotchas**: The `APIProvider` loads the Google Maps JS API globally. If multiple address/map/location fields are on the same page, they should share one `APIProvider` instance rather than each creating their own. The `GoogleMapsProvider` should use React context to detect if it's already inside an `APIProvider` and skip wrapping in that case, or be placed once at a higher level. The simplest approach: place `GoogleMapsProvider` around each field individually and rely on `@vis.gl/react-google-maps`'s internal deduplication (it handles multiple `APIProvider` mounts gracefully).

---

### Phase 5: Address Field

**Goal**: Build a Google Places autocomplete field with custom shadcn-styled dropdown.

**Complexity**: 4hr
**Dependencies**: Phase 4

**Tasks**:

1. **cf-5-1**: Add address type definitions and register the field.

   Add `'address'` to `FieldType` union. Add `AddressFieldOptions` interface (placeholder text, country restrictions). Add `SectionConfigField` variant. Create `src/components/fields/AddressField.tsx` skeleton wrapped in `GoogleMapsProvider`. Import and register in `FIELD_COMPONENTS`.

   Files: `src/types/index.ts`, `src/components/fields/AddressField.tsx` (new), `src/components/fields/FieldRenderer.tsx`
   Validations: `npm run type-check`, `npm run test -- src/components/fields/FieldRenderer`

2. **cf-5-2**: Build the AddressField with Places autocomplete and custom dropdown.

   Implement the full component. Use `useMapsLibrary('places')` to lazy-load the Places library. Build a search-as-you-type input with a custom dropdown using Popover + Command (same pattern as combobox). On input change, call `AutocompleteSuggestion.fetchAutocompleteSuggestions({ input, ... })` with debouncing (300ms). Render suggestions in the Command list showing formatted addresses. On selection, resolve the place via `suggestion.placePrediction.toPlace()` then `place.fetchFields({ fields: ['location', 'formattedAddress', 'displayName'] })`. Store the result as `JSON.stringify({ formatted, lat, lng, placeId })`. The input displays the formatted address. Handle loading states and empty results. When no API key is configured, `GoogleMapsProvider` shows the placeholder.

   Files: `src/components/fields/AddressField.tsx`
   Pattern: JSON parse/serialize from `src/components/fields/RepeaterField.tsx:21-38`, Places API usage from `.claude/context/research/google-maps-react.md:44-48`
   Validations: `npm run type-check`, `npm run test -- src/components/fields/AddressField`
   Tests: Unit tests mock `useMapsLibrary` and `fetchAutocompleteSuggestions`. Test: empty value renders empty input, selecting a suggestion calls onChange with JSON string, clearing the input clears the value, renders placeholder when no API key. Browser testing with a real API key verifies the full flow.

3. **cf-5-3**: Add address showcase config and browser-verify.

   Add an address field example to `src/dev/configs/showcase.yaml`. Browser-verify via `npm run dev:harness` with a valid `VITE_GOOGLE_MAPS_KEY` in `.env`: typing shows autocomplete suggestions, selecting a suggestion populates the structured value, and the formatted address displays in the input. Also verify the placeholder renders when no key is set.

   Files: `src/dev/configs/showcase.yaml`
   Validations: `npm run build`, browser verification via dev harness

**Gotchas**: The new Places API (`fetchAutocompleteSuggestions`) requires the Places API (New) to be enabled in Google Cloud Console, not the legacy Places API. The `sessionToken` parameter should be used to group autocomplete requests for billing purposes — create a token on focus and pass it with each request until a selection is made. The `toPlace().fetchFields()` call is a separate billable request. Debounce the input to avoid excessive API calls. The `useMapsLibrary('places')` hook returns `null` until the library is loaded — handle this loading state gracefully.

---

### Phase 6: Map Pin Picker Field

**Goal**: Build an interactive Google Map field with click-to-place draggable pin.

**Complexity**: 2hr
**Dependencies**: Phase 4

**Tasks**:

1. **cf-6-1**: Add map type definitions and register the field.

   Add `'map'` to `FieldType` union. Add `MapFieldOptions` interface (defaultCenter, defaultZoom, reverseGeocode, height). Add `SectionConfigField` variant. Create `src/components/fields/MapField.tsx` skeleton wrapped in `GoogleMapsProvider`. Import and register in `FIELD_COMPONENTS`.

   Files: `src/types/index.ts`, `src/components/fields/MapField.tsx` (new), `src/components/fields/FieldRenderer.tsx`
   Validations: `npm run type-check`, `npm run test -- src/components/fields/FieldRenderer`

2. **cf-6-2**: Build the MapField with click-to-place and draggable marker.

   Implement the full component. Render `<Map>` from `@vis.gl/react-google-maps` with explicit height from `config.options.height ?? 350` (Google Maps requires explicit dimensions). Parse value as `{ lat, lng, address? }`. On `Map.onClick`, place an `AdvancedMarker` at the clicked position. The marker is `draggable` with `onDragEnd` updating the position. On pin placement or drag, serialize `{ lat, lng }` to onChange. If `config.options.reverseGeocode` is true, use `useMapsLibrary('geocoding')` to create a `Geocoder`, call `geocoder.geocode({ location: { lat, lng } })`, and include `address: result.results[0].formatted_address` in the serialized value. Display the address as a small text label below the map when available. Default center is `config.options.defaultCenter ?? { lat: 51.5074, lng: -0.1278 }` (London). Default zoom is `config.options.defaultZoom ?? 12`.

   Files: `src/components/fields/MapField.tsx`
   Pattern: Map + AdvancedMarker pattern from `.claude/context/research/google-maps-react.md:26-36`, reverse geocoding from `.claude/context/research/google-maps-react.md:53-57`
   Validations: `npm run type-check`, `npm run test -- src/components/fields/MapField`
   Tests: Unit tests mock `@vis.gl/react-google-maps` components. Test: renders map container with correct height, clicking the map calls onChange with lat/lng JSON, dragging the marker calls onChange with updated lat/lng, renders placeholder when no API key. Browser testing with a real API key verifies the visual map interaction.

3. **cf-6-3**: Add map showcase config and browser-verify.

   Add a map field example to `src/dev/configs/showcase.yaml` with default center on London and reverse geocoding enabled. Browser-verify via `npm run dev:harness`: map renders at correct height, clicking places a pin, dragging the pin updates the value, and reverse geocoding displays an address.

   Files: `src/dev/configs/showcase.yaml`
   Validations: `npm run build`, browser verification via dev harness

**Gotchas**: The `Map` component requires a `mapId` prop for `AdvancedMarker` to work (AdvancedMarker requires a Map ID from Google Cloud Console, or use the legacy `Marker` instead). Check whether `AdvancedMarker` works without a mapId in development — if not, the MapFieldOptions may need to accept a `mapId` config option, or we fall back to the basic `Marker` component. The map container needs explicit width (100% of parent) and height — if rendered inside an accordion card, ensure the parent has no `overflow: hidden` that clips the map. The `AdvancedMarker` `onDragEnd` event provides `latLng` on the event detail, not directly — check the exact event shape from the library docs.

---

### Phase 7: Combined Location Field

**Goal**: Build a combined address + map field with bidirectional sync.

**Complexity**: 2hr
**Dependencies**: Phases 5 and 6

**Tasks**:

1. **cf-7-1**: Add location type definitions and register the field.

   Add `'location'` to `FieldType` union. Add `LocationFieldOptions` interface (combining address and map options: placeholder, defaultCenter, defaultZoom, height). Add `SectionConfigField` variant. Create `src/components/fields/LocationField.tsx` skeleton. Import and register in `FIELD_COMPONENTS`.

   Files: `src/types/index.ts`, `src/components/fields/LocationField.tsx` (new), `src/components/fields/FieldRenderer.tsx`
   Validations: `npm run type-check`, `npm run test -- src/components/fields/FieldRenderer`

2. **cf-7-2**: Build the LocationField with bidirectional address/map sync.

   Implement as a composition of the address autocomplete and map components. The location field stores a single JSON value `{ formatted, lat, lng, placeId? }`. Render the address autocomplete input above the map. Bidirectional sync: selecting an address centers the map and places/moves the pin; clicking/dragging the map pin reverse-geocodes and updates the address input. Use internal shared state (not two separate parse/serialize cycles). The map uses `reverseGeocode: true` always. Consider extracting reusable hooks or sub-components from AddressField and MapField to avoid duplicating the Places autocomplete and map rendering logic. Wrap in a single `GoogleMapsProvider`.

   Files: `src/components/fields/LocationField.tsx`, potentially refactoring shared logic from `src/components/fields/AddressField.tsx` and `src/components/fields/MapField.tsx` into shared hooks in `src/components/maps/`
   Validations: `npm run type-check`, `npm run test -- src/components/fields/LocationField`
   Tests: Selecting an address updates lat/lng and centers map, placing a pin updates address and formatted text, dragging a pin updates address, round-trip: address selection → pin placement → drag → all stay in sync, empty state renders both empty input and map at default center

3. **cf-7-3**: Add location showcase config and browser-verify.

   Add a location field example to `src/dev/configs/showcase.yaml` with London as default center. Browser-verify via `npm run dev:harness`: address autocomplete works, selecting an address places the pin on the map, clicking the map updates the address input, dragging the pin updates the address.

   Files: `src/dev/configs/showcase.yaml`
   Validations: `npm run build`, browser verification via dev harness

**Gotchas**: Bidirectional sync can cause infinite update loops if not carefully guarded. When the address autocomplete triggers a map update, the map's position change should not trigger a reverse geocode that overwrites the just-selected address. Use a flag (similar to the `internalChange` ref in RepeaterField at `src/components/fields/RepeaterField.tsx:171-183`) to distinguish user-initiated map interactions from programmatic updates. The reverse geocoding API call on pin drag should be debounced to avoid rapid API calls during drag.

---

### Phase 8: Final Testing & Validation

**Goal**: Full validation suite, comprehensive browser audit, and cross-feature integration verification.

**Complexity**: 1hr
**Dependencies**: Phases 1, 2, 3, 5, 6, 7

**Tasks**:

1. **cf-8-1**: Run full validation suite and fix any issues.

   Run all four validation commands: `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run build`. Fix any failures. Ensure all existing tests (from layout-and-fields and earlier) still pass alongside the new compound field tests.

   Validations: `npm run type-check && npm run lint && npm run test -- --run && npm run build`

2. **cf-8-2**: Browser audit of all compound fields in dev harness.

   Load the dev harness (`npm run dev:harness`), click Load Sample, and systematically verify each compound field in the showcase: combobox select (preset selection + freeform), block padding (add/remove entries, combobox presets, freeform CSS values), link field (type switching, all sub-fields, anchor combobox), address (autocomplete + selection), map (click-to-place + drag), location (bidirectional sync). Take screenshots at each verification point.

   Validations: Browser verification via dev harness, screenshot documentation

3. **cf-8-3**: Cross-field integration tests.

   Write integration tests verifying that compound fields work correctly alongside existing field types in the same section: a section with a mix of text, select, block-padding, link, and address fields renders correctly, updates independently, and produces correct output values. Also verify that compound fields work inside tabs and with showWhen conditions. Verify that reconciliation handles compound fields gracefully (existing values preserved, new compound fields get empty defaults, removed compound fields go to lostValues).

   Files: `src/components/fields/__tests__/CompoundFieldIntegration.test.tsx` (new) or extend `src/lib/sectionsDataLayer.test.ts`
   Validations: `npm run test -- --run`

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase
  - JSON parse/serialize: `src/components/fields/RepeaterField.tsx:21-38`
  - InternalChange ref: `src/components/fields/RepeaterField.tsx:171-183`
  - FIELD_COMPONENTS registry: `src/components/fields/FieldRenderer.tsx:37-57`
  - Type union: `src/types/index.ts:39-44` (FieldType), `src/types/index.ts:225-247` (SectionConfigField)
  - SelectFieldOptions: `src/types/index.ts:115-120`
  - Command/cmdk pattern: `src/components/ui/multi-select.tsx:158-210`
  - Popover component: `src/components/ui/popover.tsx`
  - Showcase YAML: `src/dev/configs/showcase.yaml:446` (append point)
  - createEmptyValues: `src/lib/sectionsDataLayer.ts:351-386` (falls through to `''` for string fields)

- [x] No placeholders or TODOs in implementation steps
  - Each task specifies exact files, patterns to follow, and what to build

- [x] Every task has executable validation command
  - All tasks include specific `npm run test -- <path>` or `npm run build` commands
  - Browser verification tasks specify `npm run dev:harness` + Load Sample

- [x] Integration points mapped to specific files
  - Type registration: `src/types/index.ts:44,118,247`
  - Component registry: `src/components/fields/FieldRenderer.tsx:25,56`
  - Showcase config: `src/dev/configs/showcase.yaml:446`
  - Data layer: `src/lib/sectionsDataLayer.ts:351-386` (no changes needed — falls through to `''`)

- [x] Gotchas documented with mitigation strategies
  - Command.Input value sync for combobox
  - APIProvider deduplication for multiple map fields
  - AdvancedMarker mapId requirement
  - Bidirectional sync infinite loop prevention
  - Places API billing sessionToken
  - Debouncing for autocomplete and reverse geocode

- [x] External dependencies have versions specified
  - `@vis.gl/react-google-maps@^1.7.1` (React `>=16.8.0 || ^19.0`, deps: `@googlemaps/js-api-loader@^2.0.2`, `@types/google.maps@^3.54.10`, `fast-deep-equal@^3.1.3`)

- [x] Edge cases listed with test approaches
  - Empty/invalid JSON → defaults or empty state
  - No API key → placeholder message
  - Bidirectional sync → internalChange ref guard
  - Multiple map fields on same page → APIProvider deduplication
  - Places API loading state → null from useMapsLibrary

## Codebase Patterns Identified

The field component architecture uses a `FIELD_COMPONENTS` registry at `src/components/fields/FieldRenderer.tsx:37-57` mapping type strings to components, all sharing the `TextFieldProps` interface (string value/onChange). Special cases (tabs, children) are handled before the registry lookup. Adding a new field type = one import + one map entry + one SectionConfigField variant + one FieldType literal.

Compound values use JSON string encoding with the `parseEntries`/`serializeEntries` pattern from `src/components/fields/RepeaterField.tsx:21-38`. The `internalChange` ref at line 171-183 prevents infinite re-parse loops when `onChange` triggers an external state update that flows back as a new `value` prop.

The `cmdk` library (v1.1.1) is already installed and used by `src/components/ui/multi-select.tsx` for search-and-filter dropdowns. The Popover component exists at `src/components/ui/popover.tsx` wrapping Radix Popover but is currently unused — available for the combobox pattern.

Tests are colocated (`.test.tsx` next to `.tsx`), use Vitest + @testing-library/react, and follow a config → render → interact → assert pattern. Compound field tests verify JSON round-trips.

## Diagram Impact

The `recursive-nesting.md` diagram is explicitly marked as outdated and does not reflect field types added after phase 1. It will need updating once compound fields are in place to show the new rendering paths, though this is a pre-existing gap (tabs and repeater are also missing from it). The `reconciliation-flow.md` and `validation-flow.md` diagrams are unlikely to need changes since compound fields are transparent string fields to the data layer. The `overall-architecture.md` diagram requires no changes.

| Diagram | File | Impact |
|---------|------|--------|
| recursive-nesting | `.claude/diagrams/architecture/recursive-nesting.md` | Pre-existing outdated status; compound fields add to the gap but don't change the update approach |
| reconciliation-flow | `.claude/diagrams/architecture/reconciliation-flow.md` | No impact — compound fields are string values |
| validation-flow | `.claude/diagrams/architecture/validation-flow.md` | No impact — compound fields don't add validation rules |
| overall-architecture | `.claude/diagrams/architecture/overall-architecture.md` | No impact |
| crud-operations | `.claude/diagrams/architecture/crud-operations.md` | No impact |

## Deviation Budget

**Expected deviations**: 5-7 across 22 tasks (roughly 2.5 per 10)

The first three phases (combobox, block padding, link) should have low deviation rates since they build on well-established patterns (JSON parse/serialize, registry-based field addition). The Google Maps phases (4-7) carry more uncertainty due to the external dependency, API behavior, and bidirectional sync complexity. The most likely deviation areas are: the combobox UX requiring iteration on focus/blur behavior, the AdvancedMarker mapId requirement potentially changing the approach, and the bidirectional sync in the location field needing more careful state management than anticipated.

## Dependencies & Integration Points

**External dependencies**:
- `@vis.gl/react-google-maps@^1.7.1`: Google Maps React wrapper. React 19 compatible. Installed in Phase 4.

**Integration points**:
- `src/types/index.ts:39-44`: Add `'block-padding' | 'link' | 'address' | 'map' | 'location'` to FieldType
- `src/types/index.ts:115-120`: Add `'combobox'` to SelectFieldOptions.display
- `src/types/index.ts:225-247`: Add five new SectionConfigField variants
- `src/components/fields/FieldRenderer.tsx:37-57`: Add five new FIELD_COMPONENTS entries
- `src/components/fields/SelectField.tsx:82-119`: Add combobox rendering branch
- `src/dev/configs/showcase.yaml:446`: Append showcase entries for all compound fields
- `src/lib/sectionsDataLayer.ts:351-386`: No changes needed (compound fields fall through to `''`)

## Risk Assessment

**High risk areas**: The Google Maps `AdvancedMarker` requires a Map ID from Google Cloud Console for advanced features. If it doesn't work without one in development, the map field may need to fall back to the legacy `Marker` component or require a `mapId` config option. Mitigation: test early in Phase 6 and adapt.

The bidirectional sync in the location field (Phase 7) can cause infinite update loops if address selection → map update → reverse geocode → address update creates a cycle. Mitigation: use an `internalChange` ref pattern (proven in RepeaterField) to distinguish user actions from programmatic updates.

**Unknown complexity**: The Places API `fetchAutocompleteSuggestions` is relatively new and documentation may be sparse. The research at `.claude/context/research/google-maps-react.md` covers the basics but real-world usage may surface edge cases around session tokens, rate limiting, or response format differences. Mitigation: build incrementally, test with real API key, handle gracefully when API is unavailable.

## Success Criteria

- [ ] All existing tests continue to pass (no regressions)
- [ ] Select combobox variant allows preset selection and freeform text input
- [ ] Block padding renders bespoke UI with breakpoint rows and combobox padding inputs
- [ ] Link field switches sub-fields based on link type with internal conditional rendering
- [ ] Address field provides Places autocomplete with custom styled dropdown
- [ ] Map field renders interactive Google Map with click-to-place draggable pin
- [ ] Location field bidirectionally syncs address and map
- [ ] All fields gracefully handle missing API keys
- [ ] Type-check, lint, build, and full test suite pass
- [ ] Browser screenshots verify all compound fields in dev harness
