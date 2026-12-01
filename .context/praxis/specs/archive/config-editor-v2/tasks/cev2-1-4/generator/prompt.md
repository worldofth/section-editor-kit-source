# Generator: Create Layout + Compound + WordPress category field-type YAMLs

You are a generator creating YAML field-type definition files for the config editor v2 spec. This task creates the remaining 16 field types across the Layout, Compound, WordPress Media, WordPress Relational, and WordPress Content categories.

## What to Build

Create 16 field-type YAML files in `site/web/app/plugins/wp-component-editor/configs/field-types/`:

**Layout**: `tabs.yaml`, `repeater.yaml`
**Compound**: `block-padding.yaml`, `link.yaml`, `address.yaml`, `map.yaml`, `location.yaml`
**WordPress Media**: `image.yaml`, `file.yaml`, `gallery.yaml`
**WordPress Relational**: `post-object.yaml`, `taxonomy.yaml`, `user.yaml`, `menu.yaml`
**WordPress Content**: `wysiwyg.yaml`, `oembed.yaml`

## Context Files to Read

Before writing anything, read these files:

1. `site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml` — the common fields pattern from cev2-1-1. Copy this common block verbatim into each new file, then add type-specific options.

2. `site/web/app/plugins/wp-component-editor/configs/meta/section.yaml` — type-specific options:
   - Tabs: lines 542-648 (showTitle, tabsFields repeater with full type dropdown)
   - Repeater: lines 649-768 (maxEntries, minEntries, collapsible, repeaterFields repeater)
   - Block-padding: lines 800-843 (breakpoints, presets, defaults repeaters)
   - Link: lines 845-875 (types repeater, anchors repeater)
   - Address: lines 877-894 (placeholder, countries repeater)
   - Map: lines 896-930 (defaultCenterLat, defaultCenterLng, defaultZoom, reverseGeocode, height)
   - Location: lines 932-977 (placeholder, countries, defaultCenterLat/Lng, defaultZoom, height)
   - Gallery: lines 979-985 (max)
   - Post-object: lines 987-1008 (postType, placeholder)
   - Taxonomy: lines 1010-1030 (taxonomy, multiple, placeholder)
   - User: lines 1032-1038 (placeholder)
   - Menu: lines 1040-1046 (placeholder)
   - oEmbed: lines 1048-1054 (placeholder)
   - WYSIWYG: lines 1056-1062 (toolbar)

3. `src/types/index.ts` — TypeScript interfaces:
   - `TabsFieldOptions` (~line 541): showTitle
   - `RepeaterFieldOptions` (~line 573): maxEntries, minEntries, collapsible
   - `BlockPaddingFieldOptions` (~line 650): breakpoints, presets, defaults
   - `LinkFieldOptions` (~line 690): types, anchors
   - `AddressFieldOptions` (~line 720): placeholder, countries
   - `MapFieldOptions` (~line 748): defaultCenter (nested {lat, lng}), defaultZoom, reverseGeocode, height
   - `LocationFieldOptions` (~line 781): placeholder, countries, defaultCenter, defaultZoom, height
   - `GalleryFieldOptions` (~line 812): max
   - `PostObjectFieldOptions` (~line 838): post_type, placeholder
   - `TaxonomyFieldOptions` (~line 873): taxonomy, multiple, placeholder
   - `UserFieldOptions` (~line 897): placeholder
   - `MenuFieldOptions` (~line 916): placeholder
   - `WysiwygFieldOptions` (~line 937): toolbar
   - `OEmbedFieldOptions` (~line 958): placeholder

4. `src/dev/configs/showcase.yaml` — real examples for verification.

## Predecessor Output

cev2-1-1 created the common fields pattern in `text.yaml` and the `lint:config:field-types` npm script. Read `text.yaml` to get the exact common block to replicate.

## Handle Naming Convention

Type-specific options use **direct handles** (not namespace-prefixed). Use `showTitle` not `tabsShowTitle`, `maxEntries` not `repeaterMaxEntries`, `placeholder` not `addressPlaceholder`, etc.

## Structural Modelling Decisions

Several TypeScript interfaces use data structures that YAML forms cannot directly express. The meta section.yaml has already solved these with intermediate representations. Follow the same patterns:

**Nested objects (map/location defaultCenter)**: The TypeScript `MapFieldOptions.defaultCenter` is `{lat: number, lng: number}`. YAML forms can't express nested objects as a single field. Use two separate number fields: `defaultCenterLat` and `defaultCenterLng`. The Phase 5 transformer will reconstruct the nested object.

**String arrays (link types, address/location countries)**: The TypeScript `LinkFieldOptions.types` is `string[]`. Model as a repeater with a single `value` text field per entry. The transformer will collapse `[{value: "url"}, {value: "page"}]` into `["url", "page"]`. Same pattern for countries.

**post_type**: The TypeScript `PostObjectFieldOptions.post_type` is `string | string[]`. In practice within a single config file, it's always a single string (the editor uses one file per post type). Model as a simple text field. The section.yaml already does this with a note explaining the simplification.

## Type-Specific Options

### tabs.yaml (category: Layout)

After the common block:

- `showTitle` (switch) — displays the tabs field label above the tab bar
- `fields` (repeater) — placeholder for subfield definition. Each entry has: label (text), handle (text), type (text), description (textarea). This is a simplified placeholder — the recursive field-type picker integration happens in Phase 4.

Note: The meta section.yaml's tabs repeater includes a full type dropdown with all field types. For this Phase 1 YAML, use a plain text field for type since the recursive modal picker (Phase 4) will replace this. Keep the repeater simple: label, handle, type (text), description.

Verify against `TabsFieldOptions`: showTitle.

### repeater.yaml (category: Layout)

After the common block:

- `maxEntries` (number) — maximum entries the user can add
- `minEntries` (number) — minimum entries required
- `collapsible` (switch) — entries can be collapsed
- `fields` (repeater) — placeholder for subfield definition, same structure as tabs: label (text), handle (text), type (text), description (textarea).

Verify against `RepeaterFieldOptions`: maxEntries, minEntries, collapsible.

### block-padding.yaml (category: Compound)

After the common block:

- `breakpoints` (repeater) — each entry has: label (text), value (text)
- `presets` (repeater) — each entry has: label (text), value (text)
- `defaults` (repeater) — each entry has: breakpoint (text), start (text), end (text)

Verify against `BlockPaddingFieldOptions`: breakpoints, presets, defaults.

### link.yaml (category: Compound)

After the common block:

- `types` (repeater) — one entry per allowed link type. Each entry has a single value (text) field. The transformer collapses this to a string array.
  Add description: "One entry per allowed link type (url, page, anchor)."
- `anchors` (repeater) — each entry has: label (text), value (text)

Verify against `LinkFieldOptions`: types, anchors.

### address.yaml (category: Compound)

After the common block:

- `placeholder` (text) — placeholder in the autocomplete input
- `countries` (repeater) — ISO 3166-1 alpha-2 country codes. Each entry has: countryCode (text).
  Add description: "ISO 3166-1 alpha-2 country codes to restrict results (e.g., gb, us)."

Verify against `AddressFieldOptions`: placeholder, countries.

### map.yaml (category: Compound)

After the common block:

- `defaultCenterLat` (number) — initial center latitude
- `defaultCenterLng` (number) — initial center longitude
- `defaultZoom` (number) — initial zoom level
- `reverseGeocode` (switch) — reverse-geocode pin coordinates to address
- `height` (number) — map container height in pixels

Verify against `MapFieldOptions`: defaultCenter (as two fields), defaultZoom, reverseGeocode, height.

### location.yaml (category: Compound)

After the common block:

- `placeholder` (text) — placeholder in the autocomplete input
- `countries` (repeater) — ISO country codes, same structure as address
- `defaultCenterLat` (number) — initial center latitude
- `defaultCenterLng` (number) — initial center longitude
- `defaultZoom` (number) — initial zoom level
- `height` (number) — map container height in pixels

Verify against `LocationFieldOptions`: placeholder, countries, defaultCenter (as two fields), defaultZoom, height.

### image.yaml (category: WordPress Media)

After the common block:

No type-specific options. Image has no TypeScript options interface — it uses the WordPress media picker with no configurable options.

### file.yaml (category: WordPress Media)

After the common block:

No type-specific options. File has no TypeScript options interface.

### gallery.yaml (category: WordPress Media)

After the common block:

- `max` (number) — maximum images allowed

Verify against `GalleryFieldOptions`: max.

### post-object.yaml (category: WordPress Relational)

After the common block:

- `post_type` (text) — WordPress post type to search. Keep the handle as `post_type` (with underscore) to match the TypeScript interface and YAML output format.
  Add description: "WordPress post type slug (e.g., posts, pages)."
- `placeholder` (text) — placeholder in the search input

Verify against `PostObjectFieldOptions`: post_type, placeholder.

### taxonomy.yaml (category: WordPress Relational)

After the common block:

- `taxonomy` (text) — WordPress taxonomy slug (e.g., category, post_tag)
- `multiple` (switch) — allows selecting more than one term
- `placeholder` (text) — placeholder in the search input

Verify against `TaxonomyFieldOptions`: taxonomy, multiple, placeholder.

### user.yaml (category: WordPress Relational)

After the common block:

- `placeholder` (text) — placeholder in the search input

Verify against `UserFieldOptions`: placeholder.

### menu.yaml (category: WordPress Relational)

After the common block:

- `placeholder` (text) — placeholder in the menu selector

Verify against `MenuFieldOptions`: placeholder.

### wysiwyg.yaml (category: WordPress Content)

After the common block:

- `toolbar` (text) — TinyMCE toolbar preset name

Verify against `WysiwygFieldOptions`: toolbar.

### oembed.yaml (category: WordPress Content)

After the common block:

- `placeholder` (text) — placeholder in the URL input

Verify against `OEmbedFieldOptions`: placeholder.

## Icon Assignments

Use Lucide icon handles:

- tabs: `columns`
- repeater: `repeat`
- block-padding: `move`
- link: `external-link`
- address: `map-pin`
- map: `map`
- location: `locate`
- image: `image`
- file: `file`
- gallery: `images`
- post-object: `file-text`
- taxonomy: `tags`
- user: `user`
- menu: `menu`
- wysiwyg: `text`
- oembed: `play-circle`

## Category Assignments

- tabs, repeater: `Layout`
- block-padding, link, address, map, location: `Compound`
- image, file, gallery: `WordPress Media`
- post-object, taxonomy, user, menu: `WordPress Relational`
- wysiwyg, oembed: `WordPress Content`

## Round-Trip Verification

Before declaring completion, verify each file against its TypeScript interface. For the 16 field types, confirm every option property has a corresponding field. Pay special attention to:

- block-padding's three repeaters (breakpoints, presets, defaults) — each has different sub-field structures
- link's types repeater (single value field per entry, not label/value)
- address/location countries repeater (single countryCode field)
- map/location defaultCenter modelled as two separate lat/lng fields
- post_type handle keeping its underscore (matching the TS interface)
- tabs/repeater having a placeholder `fields` repeater for Phase 4

## Boundaries

You do not run tests or validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits.

You do not spawn sub-agents.

## On Retry

If this is a retry, the previous attempt's changes are already on disk. Read error output, run `git diff`, make targeted fixes.

## Process Reflection

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.

## Output Format

Return a summary following the generator result handoff format:

1. **What was implemented** — concise description of the YAML files created
2. **Files changed** — list of file paths with brief descriptions
3. **Deviations** — whether you deviated from this prompt, and why
4. **Lessons applied** — none prescribed for this task
