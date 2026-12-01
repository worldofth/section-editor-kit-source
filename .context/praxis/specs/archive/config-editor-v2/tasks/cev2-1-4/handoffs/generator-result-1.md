# Generator Result — cev2-1-4

## What was implemented

Created 16 field-type YAML definition files in `site/web/app/plugins/wp-component-editor/configs/field-types/` covering the Layout, Compound, WordPress Media, WordPress Relational, and WordPress Content categories.

Each file follows the same structure: the common block copied verbatim from `text.yaml` (base properties, conditional visibility, validation repeater, adornment tabs, misc) followed by type-specific options.

## Files changed

### Layout
- `configs/field-types/tabs.yaml` — showTitle (switch), fields (repeater with label/handle/type/description). Phase 4 will replace the plain-text type field with a recursive modal picker.
- `configs/field-types/repeater.yaml` — maxEntries (number), minEntries (number), collapsible (switch), fields (repeater with label/handle/type/description).

### Compound
- `configs/field-types/block-padding.yaml` — breakpoints (repeater: label/value), presets (repeater: label/value), defaults (repeater: breakpoint/start/end).
- `configs/field-types/link.yaml` — types (repeater: single value field per entry, with description noting the transformer collapse), anchors (repeater: label/value).
- `configs/field-types/address.yaml` — placeholder (text), countries (repeater: countryCode field per entry).
- `configs/field-types/map.yaml` — defaultCenterLat (number), defaultCenterLng (number), defaultZoom (number), reverseGeocode (switch), height (number).
- `configs/field-types/location.yaml` — placeholder (text), countries (repeater: countryCode), defaultCenterLat (number), defaultCenterLng (number), defaultZoom (number), height (number).

### WordPress Media
- `configs/field-types/image.yaml` — no type-specific options (no TypeScript interface).
- `configs/field-types/file.yaml` — no type-specific options (no TypeScript interface).
- `configs/field-types/gallery.yaml` — max (number).

### WordPress Relational
- `configs/field-types/post-object.yaml` — post_type (text, with underscore to match TS interface), placeholder (text).
- `configs/field-types/taxonomy.yaml` — taxonomy (text), multiple (switch), placeholder (text).
- `configs/field-types/user.yaml` — placeholder (text).
- `configs/field-types/menu.yaml` — placeholder (text).

### WordPress Content
- `configs/field-types/wysiwyg.yaml` — toolbar (text).
- `configs/field-types/oembed.yaml` — placeholder (text).

## Deviations

None. All structural modelling decisions followed the prompt exactly:

- `defaultCenter` for map and location types split into two separate number fields (`defaultCenterLat`, `defaultCenterLng`) — transformer reconstructs the nested object in Phase 5.
- `types` (link) and `countries` (address, location) modelled as repeaters with a single scalar-value field per entry — transformer collapses to string arrays in Phase 5.
- `post_type` handle retains underscore to match `PostObjectFieldOptions.post_type` and YAML output format.
- tabs/repeater `fields` repeater uses a plain text field for `type` — Phase 4 replaces with recursive modal picker.
- image/file have no type-specific options, matching the absence of TypeScript options interfaces for those types.

## Lessons applied

None prescribed for this task.
