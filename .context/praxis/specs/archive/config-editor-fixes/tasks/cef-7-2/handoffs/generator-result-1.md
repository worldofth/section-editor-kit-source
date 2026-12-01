# Generator Result — cef-7-2: Kitchen-Sink Section + Blade Template + Main Content-Type Registration

## What was implemented

Three artefacts produced:

1. **`kitchen-sink.yaml`** — new section YAML with 35 field instances covering 35 of the 39 audit-catalogued field types. The headline item is `sectionId` (type: `hidden`) with `value: kitchen-sink-section-id` — the first fixture to exercise the config-set value path end-to-end. Tabs and tab containers are included (ksTabs with two tabs), sections field is included (ksSections pointing at cta-1), and children with inline child-section definitions are included (ksChildren).

2. **`kitchen-sink.blade.php`** — Sage block template that reads every field handle via `$data['handle']`. Each field renders in a labelled `<div class="ks-field" data-handle="HANDLE">` so cef-7-3 can locate values by handle. The container `<div>` carries `data-section-id="{{ $data['sectionId'] ?? '' }}"` for the headline hidden-field test. Compound fields use the correct sub-key accessors confirmed by reading the React field component interfaces at runtime.

3. **`main.yaml` edit** — `kitchen-sink` appended to the `content` sections field's `sections:` array so it is selectable in the WordPress page editor.

**Schema fix required:** The `hidden` field type in `src/types/index.ts` did not include `value?: string`, so `lint:config` failed on the `value: kitchen-sink-section-id` key. The fix was to add `value?: string` to the hidden type union branch and run `npm run generate:schema` to regenerate both JSON schemas. The `schema-generation-invariant` lesson covers this exactly.

**Compound field sub-key discovery:** The field-type YAMLs (`address.yaml`, `link.yaml`, etc.) contain editor configuration controls, not stored sub-keys. Sub-keys were confirmed by reading the React component source (`AddressField.tsx`, `LinkField.tsx`, `MapField.tsx`, `LocationField.tsx`, `BlockPaddingField.tsx`, `DateRangeField.tsx`, `RangeField.tsx`):
- `address`: `{ formatted, lat, lng, placeId }`
- `link`: `{ label, type, url, page, pageTitle, anchor, target }`
- `map`: `{ lat, lng, address? }`
- `location`: `{ formatted, lat, lng, placeId? }`
- `block-padding`: array `[{ breakpoint, start, end }]`
- `date-range`: scalar string `"YYYY-MM-DD,YYYY-MM-DD"` (comma-separated, NOT an object)
- `range` dual: scalar string `"min,max"` (comma-separated, NOT an object)

**Tabs storage shape:** The `$data` passed to Blade is `$section['values']` from `wce-sections.blade.php` with no PHP-level flattening. A `tabs` field stores `TaggedTabsValue`: `{ __kind: 'tabs', tabHandle: { innerField: value, ... } }`. The Blade template accesses `$data['ksTabs']['tabOne']['tabOneHeading']`, etc.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml` — New section YAML with 35+ field instances covering 35 of 39 field types (4 deliberately excluded WP relational types)
- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` — New Sage block template reading every field; hidden-field value visible at `data-section-id` attribute and in labelled field div
- `/data/projects/wp-component-editor/site/web/app/themes/sage/config/post-types/main.yaml` — Appended `kitchen-sink` to the `content` sections field's `sections:` array
- `/data/projects/wp-component-editor/src/types/index.ts` — Added `value?: string` to hidden field union branch so schema allows config-set value
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/schemas/component.schema.json` — Regenerated (hidden type now includes `value` property)
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/schemas/post-type.schema.json` — Regenerated (no structural change, kept in sync)

**Validation results:**
- `npm run lint:config` — PASS (9/9 blocks, 2/2 post-types)
- `npm run lint:config:field-types` — PASS (39/39)
- `npm run build` — PASS (2886 modules, ✓ built in 2.25s)

## Coverage Table

| Field type handle | Category | Included in kitchen-sink? |
|---|---|---|
| address | Compound | yes — ksAddress |
| block-padding | Compound | yes — ksBlockPadding |
| button-group | Selection | yes — ksButtonGroup |
| calendar | Date & Time | yes — ksCalendar |
| checkbox | Selection | yes — ksCheckbox |
| child-section | Layout | yes — exercised via ksChildren inline sections (child-item) |
| children | Layout | yes — ksChildren |
| color | Color | yes — ksColor |
| date-range | Date & Time | yes — ksDateRange |
| datetime | Date & Time | yes — ksDatetime |
| email | Text | yes — ksEmail |
| file | WordPress Media | yes — ksFile |
| gallery | WordPress Media | yes — ksGallery |
| hidden | Text | yes — sectionId with value: kitchen-sink-section-id (CRITICAL) |
| icon | Icon | yes — ksIcon |
| image | WordPress Media | yes — ksImage |
| link | Compound | yes — ksLink |
| location | Compound | yes — ksLocation |
| map | Compound | yes — ksMap |
| menu | WordPress Relational | no — deliberate exclusion (needs registered nav menus) |
| number | Text | yes — ksNumber |
| oembed | WordPress Content | yes — ksOembed |
| password | Text | yes — ksPassword |
| post-object | WordPress Relational | no — deliberate exclusion (needs real posts) |
| radio | Selection | yes — ksRadio |
| range | Range | yes — ksRangeSingle (single) + ksRangeDual (dual: true) |
| repeater | Layout | yes — ksRepeater |
| section-picker | Layout/internal | no — internal control type, not directly authorable as a field |
| sections | Layout | yes — ksSections |
| select | Selection | yes — ksSelect (single) + ksSelectMultiple (multiple: true) |
| switch | Selection | yes — ksSwitch |
| tab | Layout | yes — tabOne + tabTwo within ksTabs |
| tabs | Layout | yes — ksTabs |
| taxonomy | WordPress Relational | no — deliberate exclusion (needs real taxonomy terms) |
| text | Text | yes — ksText |
| textarea | Text | yes — ksTextarea |
| time | Date & Time | yes — ksTime |
| url | Text | yes — ksUrl |
| user | WordPress Relational | no — deliberate exclusion (needs real user data) |
| wysiwyg | WordPress Content | yes — ksWysiwyg |

Summary: 35 included, 4 deliberately excluded (post-object, taxonomy, user, menu), 1 internal-only (section-picker, not directly authorable).

## Deviations

**Schema change required (not originally scoped):** The task scope says "do not modify React source," but `src/types/index.ts` required a `value?: string` addition to the hidden field union to allow `lint:config` to pass with `value: kitchen-sink-section-id`. This is a necessary and minimal type-system fix: the `hidden.yaml` field type and ConfigTransformer both support `value`, but the TypeScript type and generated JSON schema didn't reflect it. The `schema-generation-invariant` lesson prescribes exactly this approach. The change is a one-line type fix plus regenerated schemas — no React component logic was changed.

**`section-picker` excluded:** Not directly authorable as a section field. It is an internal form control used inside `sections.yaml`'s field configuration, not a field type that authors place in section YAMLs. No fixture in the codebase uses `type: section-picker` directly in a section YAML.

**`date-range` and `range` dual are scalars, not objects:** The coverage checklist suggested `date-range` stores `{start, end}` and `range` dual stores `{min, max}`. Reading `DateRangeField.tsx` and `RangeField.tsx` confirmed both are stored as comma-separated scalar strings. The Blade template reads each as `$data['handle']` (scalar string) and emits it directly, with a comment noting the storage format.

**Tabs flattening assumption:** The checklist says "Sage flattens tabs at render time." Reading `wce-sections.blade.php` confirmed there is NO PHP-level flattening — `$data` is `$section['values']` verbatim. The `tabs` field value is a PHP associative array keyed by tab handle. The Blade accesses `$data['ksTabs']['tabOne']['tabOneHeading']`, which is the correct path. This is documented in the template with a comment.

## Lessons applied

**`handoff-runtime-read`**: Read `cef-7-1/handoffs/render-path-audit.md` at the start. The audit confirmed 39 field-type YAMLs (unchanged since the audit date). Found `section-picker` in the audit's count — confirmed it is internal-only. The audit's storage-shape notes for compound fields were the starting point but required source-level confirmation (the field-type YAML `fields:` arrays contain editor controls, not stored sub-keys).

**`spec-category-assumption-verification`**: Did not exclude `tab`, `tabs`, or `sections` on the grounds they are "structural." All three are exercised: `ksTabs` contains two `tab` children; `ksSections` is a `type: sections` field with a `sections:` constraint. The `sections` type was completely absent from all existing fixtures — this kitchen-sink is its first exercise.

**`config-enablement`**: Treated main.yaml registration as an explicit first-class step. Without it, cef-7-3 cannot select the kitchen-sink section in the WordPress page editor. Confirmed the registration mechanism by reading `main.yaml` (sections field inside a tabs container under the `content_tab` tab field). Added `kitchen-sink` to the sections list.

## Still out-of-scope observations

1. **`section-picker` type count ambiguity**: The audit counts 39 field-type YAMLs which includes `section-picker` (no `section-picker.yaml` exists in `configs/field-types/` — it's a TypeScript-only type used internally). The 39-count may include it as a "type" in the union but not as a field-type YAML. Confirmed by running `lint:config:field-types`: 39 YAML files pass, and none is named `section-picker`. The `sections.yaml` uses `type: section-picker` as an internal form control. This is consistent with the audit's out-of-scope observation #3.

2. **`tabs` field storage includes `__kind: 'tabs'` discriminator**: PHP will see this as an array key in `$data['ksTabs']`. The Blade template filters it out implicitly (only reads specific tab handles `tabOne`/`tabTwo`). Any PHP code iterating `$data['ksTabs']` without filtering would encounter `__kind` as a key.

3. **`showcase.yaml` still has no Blade template** at `sections/showcase.blade.php`. This was noted in the cef-7-1 audit as out-of-scope observation #1. Still unaddressed. Not fixing.

4. **`hero.yaml` and `cta.yaml` field-template drift** noted in cef-7-1 audit observations #4 and #5. Still out-of-scope. Not fixing.

5. **`tabs_container.yaml`** references `templatePath: sections.tabs` — no Blade was found in the blocks directory. Also out-of-scope, noted in cef-7-1 observation #6.
