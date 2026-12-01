# Field-Type Inventory & Render-Path Audit

**Audit date**: 2026-04-17
**Auditor**: cef-7-1 generator
**Working tree at audit start**: clean (`git status` reported "nothing to commit, working tree clean" on branch `praxis/task-cef-7-1` before any work began)
**Method**: read-only inventory of all 39 field-type YAMLs in `site/web/app/plugins/wp-component-editor/configs/field-types/`; read all 4 Sage Blade templates in `site/web/app/themes/sage/resources/views/blocks/` with `.blade.php` extensions; traced the `hidden` field type through `ConfigTransformer.php`'s load/save paths using the cef-4-3 generator-result handoff as a guide; cross-referenced field handles against `showcase.yaml` and `content-22.yaml` for live fixture coverage. No source file, fixture, template, or config was mutated.

---

## Summary

- **39** field-type YAMLs total
- **1** with a config-set default (`value:` declaration) — `hidden.yaml` declares a `value` form control; in the existing `showcase.yaml` fixture that field has no `value:` set
- **0** with verified render path (no existing Blade template has a consumer that reads a field type by handle, and showcase.yaml has no `.blade.php` sibling — see detail below)
- **39** with unverified render path (no dedicated kitchen-sink Blade template exists; existing Blade templates consume only specific section YAMLs whose fields are mostly scalar text/image types)
- **37** currently covered in `showcase.yaml` or `content-22.yaml` (appear at least once as a field `type:` value)
- **2** not covered in any live fixture: `child-section`, `sections` — priority for kitchen-sink in cef-7-2
- `hidden` field render path: **partial — saved to ACF storage by ConfigTransformer but no Blade template reads the value; the config-set `value` key is also absent from the only fixture (`showcase.yaml`) that uses `type: hidden`**

---

## Per-Field-Type Inventory

Notes on columns:
- **Storage shape**: how the field's primary user-facing value is stored. "scalar" = single string/number/bool; "repeater-of-strings" = array of single-value objects; "compound" = object with multiple named sub-keys; "container-only" = no top-level value, contains nested field definitions.
- **Has config-set default?**: a `value:` key declared in the field-type YAML itself (not in a section fixture).
- **Live fixture coverage**: whether a section fixture (`showcase.yaml` or `content-22.yaml`) uses `type: [handle]` for at least one field.
- **Render path verdict**: whether a Blade template was found that reads a field of this type via `$data['handle']` or equivalent.

| Handle | Category | Storage Shape | Has config-set default? | Live fixture coverage | Render path verdict | Notes |
|---|---|---|---|---|---|---|
| address | Compound | compound (structured address object) | no | showcase | no-consumer | showcase.yaml uses `type: address`; no Blade template reads an address handle |
| block-padding | Compound | compound (breakpoint→padding map) | no | showcase | no-consumer | showcase.yaml uses `type: block-padding`; no Blade template reads a block-padding handle |
| button-group | Selection | scalar (string) or array (if multiple) | no | showcase | no-consumer | showcase.yaml uses `type: button-group` (x3); no Blade template reads a button-group handle |
| calendar | Date & Time | scalar (date string) | no | showcase | no-consumer | showcase.yaml uses `type: calendar`; no Blade template reads a calendar handle |
| checkbox | Selection | repeater-of-strings (array of selected values) | no | showcase | no-consumer | showcase.yaml uses `type: checkbox`; no Blade template reads a checkbox handle |
| child-section | Layout | container-only — defines inline child section shape | no | none | no-consumer | `hiddenFromPicker: true`; not used as a direct field type in any fixture; used as the `sections` constraint in `children.yaml`'s `childrenSections` field |
| children | Layout | compound (array of inline section objects or handle refs) | no | showcase, content-22 | partial | content-22.blade.php reads `$data['meta_tags']` (a `children` field) via array iteration with `$entry['values']['label']` / `$entry['values']['value']`; but `meta_tags` inline sections contain only `text` sub-fields. The showcase `children` field (`featureList`) has no Blade consumer (showcase has no `.blade.php`). The `children` field itself is an ACF-traversal concern — consumption depends on the sub-field structure. |
| color | Color | scalar (hex string) | no | showcase | no-consumer | showcase.yaml uses `type: color` (x3); no Blade template reads a color handle |
| date-range | Date & Time | compound (start/end date pair) | no | showcase | no-consumer | showcase.yaml uses `type: date-range`; no Blade template reads a date-range handle |
| datetime | Date & Time | scalar (ISO datetime string) | no | showcase | no-consumer | showcase.yaml uses `type: datetime`; no Blade template reads a datetime handle |
| email | Text | scalar (string) | no | showcase | no-consumer | showcase.yaml uses `type: email`; no Blade template reads an email handle |
| file | WordPress Media | scalar (attachment ID or URL) | no | showcase | no-consumer | showcase.yaml uses `type: file`; no Blade template reads a file handle |
| gallery | WordPress Media | repeater-of-strings (array of attachment IDs) | no | showcase | no-consumer | showcase.yaml uses `type: gallery`; no Blade template reads a gallery handle |
| hidden | Text | scalar (string) | yes (form control `handle: value` declared in hidden.yaml; `value:` key absent in showcase.yaml's sectionId field) | showcase | partial — saved to ACF by ConfigTransformer but no Blade template reads the value | Special case; see detailed analysis below |
| icon | Icon | scalar (string — icon identifier) | no | showcase | no-consumer | showcase.yaml uses `type: icon` (x2); no Blade template reads an icon handle |
| image | WordPress Media | scalar (attachment ID) | no | showcase, cta-1.yaml, feature-layout-3.yaml, header-5.yaml | partial | cta-1.blade.php reads `$data['image']` via `wce_image()`; feature-layout-3.blade.php reads `$data['image']`; header-5.blade.php reads `$data['background_image']`. These are specific section fields of `type: image`, not the `image` field type itself in a kitchen-sink. |
| link | Compound | compound (type/url/page/anchor object) | no | showcase | no-consumer | showcase.yaml uses `type: link`; no Blade template reads a link handle |
| location | Compound | compound (address + lat/lng pair) | no | showcase | no-consumer | showcase.yaml uses `type: location`; no Blade template reads a location handle |
| map | Compound | compound (lat/lng pair) | no | showcase | no-consumer | showcase.yaml uses `type: map`; no Blade template reads a map handle |
| menu | WordPress Relational | scalar (menu ID or term ID) | no | showcase | no-consumer | showcase.yaml uses `type: menu`; no Blade template reads a menu handle |
| number | Text | scalar (number) | no | showcase | no-consumer | showcase.yaml uses `type: number` (x2); no Blade template reads a number handle |
| oembed | WordPress Content | scalar (URL string) | no | showcase | no-consumer | showcase.yaml uses `type: oembed`; no Blade template reads an oembed handle |
| password | Text | scalar (string, masked in UI) | no | showcase | no-consumer | showcase.yaml uses `type: password`; no Blade template reads a password handle |
| post-object | WordPress Relational | repeater-of-strings (array of post-type slugs in config; post ID in content) | no | showcase | no-consumer | showcase.yaml uses `type: post-object`; no Blade template reads a post-object handle. Note: `post_type` is the config option (array of WP post-type slugs), not the stored content value. |
| radio | Selection | scalar (string — selected value) | no | showcase | no-consumer | showcase.yaml uses `type: radio`; no Blade template reads a radio handle |
| range | Range | scalar (number) or compound (dual: {min, max}) | no | showcase | no-consumer | showcase.yaml uses `type: range` (x2, including dual); no Blade template reads a range handle |
| repeater | Layout | compound (array of sub-field objects) | no | showcase | no-consumer | showcase.yaml uses `type: repeater`; no Blade template reads a repeater handle. Container-like but does produce rendered output via its sub-fields array. |
| sections | Layout | repeater-of-strings (array of section handles) | no | none | no-consumer | Container field that holds section handle references; no fixture uses this field type; no Blade template reads it. The `sections.yaml` field type's internal form control uses `type: section-picker`. |
| select | Selection | scalar or array (if multiple) | no | showcase | no-consumer | showcase.yaml uses `type: select` (x4 variations); no Blade template reads a select handle |
| switch | Selection | scalar (boolean) | no | showcase | no-consumer | showcase.yaml uses `type: switch`; no Blade template reads a switch handle |
| tab | Layout | container-only — groups sub-fields under a tab label | no | showcase | no-consumer | Used within `type: tabs`; holds sub-fields. showcase.yaml uses `type: tab` (x2); no Blade template reads a tab handle. No common-options fields (no showWhen/validation/adornments/triggersPreviewRefresh). |
| tabs | Layout | container-only — wraps tab fields | no | showcase | no-consumer | showcase.yaml uses `type: tabs`; no Blade template reads a tabs handle. No common-options fields. |
| taxonomy | WordPress Relational | scalar (term ID/slug) or array (if multiple) | no | showcase | no-consumer | showcase.yaml uses `type: taxonomy` (x2); no Blade template reads a taxonomy handle |
| text | Text | scalar (string) | no | showcase, content-22, all 4 Blade sections | partial | All four section Blade templates (cta-1, feature-layout-3, header-5, content-22) read `$data['heading']`, `$data['description']`, `$data['primary_button_text']`, etc. — all `type: text` fields. This is the most broadly consumed type, but verification is per-section, not kitchen-sink. |
| textarea | Text | scalar (multi-line string) | no | showcase, cta-1.yaml, feature-layout-3.yaml, header-5.yaml | partial | feature-layout-3.blade.php reads `$data['description']` (a textarea field). content-22.blade.php does not read a textarea field (its `content` field is wysiwyg). |
| time | Date & Time | scalar (time string) | no | showcase | no-consumer | showcase.yaml uses `type: time`; no Blade template reads a time handle |
| url | Text | scalar (URL string) | no | showcase, cta-1.yaml, header-5.yaml | partial | cta-1.blade.php reads `$data['primary_button_url']` / `$data['secondary_button_url']`; header-5.blade.php reads same. These are specific `type: url` fields confirmed to render. |
| user | WordPress Relational | scalar (user ID) | no | showcase | no-consumer | showcase.yaml uses `type: user`; no Blade template reads a user handle |
| wysiwyg | WordPress Content | scalar (HTML string) | no | showcase, content-22 | partial | content-22.blade.php reads `$data['content']` via `{!! wp_kses_post($data['content'] ?? '') !!}` — a wysiwyg field. The `wce_image` helper is confirmed for image fields. |

---

## Hidden Field — Special Case Analysis

### YAML shape

`site/web/app/plugins/wp-component-editor/configs/field-types/hidden.yaml` declares `category: Text`, `handle: hidden`, and a four-entry `fields:` array: `label`, `handle`, `description`, and `value`. The `value` control is `type: text` with description "The value stored and passed to the template. Not visible to content editors." Critically, the YAML has **no top-level `value:` key** — the field-type YAML only defines the *editor controls* available when configuring a hidden field. The actual config-set value is authored by the section editor as a top-level YAML key in the section config (e.g., `value: my-section-id`).

The existing `showcase.yaml` fixture uses `type: hidden` for `sectionId` but does **not** include a `value:` key:

```yaml
- label: Section ID
  handle: sectionId
  type: hidden
  description: Internal identifier passed to the template as a data attribute
```

This means the only existing fixture that uses `type: hidden` does not exercise the config-set value path at all.

### ConfigTransformer load/save paths

The cef-4-3 generator-result handoff describes two transformer additions. Reading the current `ConfigTransformer.php` confirms both are in place:

**Save path** (`transformFieldEntryToConfig` function): An `if ($type === 'hidden')` block runs immediately after base property writes (`label`, `handle`, `type`, `description`). It calls `$this->setIfPresent($field, 'value', $values['value'] ?? null)`. This writes the config-set value as a top-level key in the field's YAML output — a sibling to `label`/`handle`/`type`, not under `options:`.

**Load path** (`unflattenTypeOptionsToEditor` function): A `case 'hidden':` branch reads `$field['value'] ?? null` and writes it to `$values['value']` via `$this->setEditorOpt($values, 'value', $field['value'] ?? null)`. This restores the config-set value into the React editor state when a section config is loaded.

The three-layer binding (YAML key → load path → editor state → save path → YAML key) is intact:

```
YAML key       : value
Load path      : $values['value'] = $field['value'] ?? null
Editor state   : values.value = '<the configured string>'
Reconciliation : hidden.yaml declares handle: value → reconcileFields preserves it
Save path      : $field['value'] = $values['value']
YAML key       : value  ✓
```

The transformer is correctly wired. The value travels through the PHP round-trip intact.

### What happens at the Blade rendering layer

The `showcase.yaml` uses `templatePath: sections.showcase` — but **no Blade template exists at that path**. Searching all `.blade.php` files in `site/web/app/themes/sage/resources/views/blocks/` reveals only four: `content-22.blade.php`, `cta-1.blade.php`, `feature-layout-3.blade.php`, and `header-5.blade.php`. None of these is a showcase template, and none reads a field declared as `type: hidden`.

The only real-world consumer would be any Blade template that references `$data['sectionId']` (or whatever handle is given to a hidden field in a section). No such reference exists in the codebase currently.

**Summary of the gap**: the PHP transformer correctly saves the config-set `value` key to ACF/post-meta storage (confirmed by code reading). However:
1. The only fixture with `type: hidden` (`showcase.yaml` / `sectionId`) does NOT set a `value:` key — so the config-set value path is unexercised by any existing fixture.
2. No Blade template reads a hidden field's value — so there is no rendered output to validate against, even if a fixture were exercised.

**Render-path verdict for `hidden`**: **partial — ConfigTransformer correctly saves/loads `value` (code-confirmed), but no fixture sets a config-set value and no Blade template reads the stored value. The end-to-end path from config authoring → PHP save → ACF storage → Blade render is unproven.**

**Suspected source location for any concerns**:
- `ConfigTransformer.php`: `transformFieldEntryToConfig` (save path — `if ($type === 'hidden')` block), `unflattenTypeOptionsToEditor` (`case 'hidden':` branch) — both confirmed present
- `showcase.yaml` line 645–648: `sectionId` hidden field with no `value:` key — the gap in fixture coverage
- No Blade template: no `$data['sectionId']` or equivalent read exists in any `.blade.php` file

---

## Recommendations for cef-7-2 (Kitchen-Sink Authoring)

- **Include `hidden` with an explicit `value: kitchen-sink-section-id` key** in the kitchen-sink section YAML. This is the critical gap: the only existing `hidden` fixture has no config-set value, so the save→store→read path is unproven end-to-end.
- **Include `sections`** (section-picker field type) — completely absent from all existing fixtures. The kitchen-sink section YAML should include a `type: sections` field with at least one allowed section handle, and the Blade template should iterate and render the selected sections (or at minimum emit the handle array).
- **Include `child-section`** usage via a `children` field — child-section itself is container-only and `hiddenFromPicker: true`, but it must be exercised as the inner type of a `children` field's `childrenSections` to confirm the inline nested-section round-trip. The existing content-22 and cta fixtures use `children` only with simpler inline structures.
- **Author a matching `.blade.php` for the kitchen-sink section** that reads every field handle via `$data['handle']`. Without a Blade consumer, cef-7-3's browser validation cannot confirm any rendered values.
- **Cover compound fields in the Blade template**: `address`, `map`, `location`, `link`, `block-padding`, `color`, `range` (dual), `date-range` — all have compound value shapes. The Blade template needs to correctly unpack these (e.g., `$data['officeAddress']['street']`, `$data['pinLocation']['lat']`). These are the highest-risk render paths because the compound shape has to survive PHP deserialization and Blade unpacking.
- **Cover all `Date & Time` types**: `calendar`, `datetime`, `time`, `date-range` — none have Blade consumers; format handling (ISO strings vs formatted output) needs verification.
- **Cover WordPress Relational types**: `post-object`, `taxonomy`, `user`, `menu` — these require WP REST data at render time; the Blade template needs accessor patterns for each.
- **Cover `repeater`** — the kitchen-sink Blade template should iterate a repeater field's entries and emit at least one sub-field per row.
- **Register the kitchen-sink section in `main.yaml`** (or the equivalent content-type config) so it is selectable in the WordPress editor — without this, cef-7-3's browser test cannot exercise the authoring → save → render pipeline.

---

## Out-of-scope observations

1. **showcase.yaml has no Blade template** (`templatePath: sections.showcase`). The path does not resolve to any `.blade.php` file in the blocks directory. This means showcase.yaml, despite being the spec's canonical round-trip fixture, cannot be rendered on the WordPress front-end. This is consistent with its `category: examples` designation but means Phase 7's e2e verification cannot use showcase directly for front-end rendering tests. Flagging for awareness — not a defect in the audit scope, but relevant to cef-7-3's test planning.

2. **showcase.yaml hidden field (`sectionId`) has no `value:` key**. The cef-4-3 implementation added the transformer cases to handle a config-set `value` on hidden fields, but the only existing fixture that uses `type: hidden` doesn't actually set a value. This means the primary motivation for cef-4-3 ("does the hidden field's config-set value reach the template?") has never been exercised by any fixture. No fix needed here — this is precisely what the kitchen-sink in cef-7-2 should address — but it confirms the human's concern was well-founded.

3. **`sections.yaml`'s internal `type: section-picker` control** — the `sections.yaml` field type config uses `type: section-picker` as the form control for its `sections` handle. `section-picker` is not itself a field-type YAML in `configs/field-types/` (no `section-picker.yaml` exists). This appears to be an internal/private form control type handled by the React frontend directly, not a user-authorable field type. This is worth confirming — if `section-picker` has a transformer case it needs verification; if it's purely React-side it does not. Not fixing; noting for cef-7-3 triage.

4. **`cta.yaml` references `templatePath: blocks.cta-1`** — which is the same Blade template referenced by `cta-1.yaml`. Two section YAMLs (`cta.yaml` and `cta-1.yaml`) point to the same template but define different fields. `cta.yaml` has `text`, `children` fields; `cta-1.yaml` has `heading`, `description`, `primary_button_text`, `primary_button_url`, `secondary_button_text`, `secondary_button_url`, `image`. The `cta-1.blade.php` template reads the fields from `cta-1.yaml`, not from `cta.yaml`. The `cta.yaml` fields (`text`, `button`) do not match what the Blade template reads (`heading`, `description`, etc.) — this is a potential data mismatch if `cta.yaml` is used to author content that is then rendered by `cta-1.blade.php`. Not fixing; documenting as an out-of-scope drift observation.

5. **`hero.yaml` references `templatePath: blocks.header-5`** — same pattern: `hero.yaml` has fields `heading`, `subheading`, `email`; the `header-5.blade.php` reads `$data['heading']`, `$data['description']`, `$data['primary_button_text']`, `$data['primary_button_url']`, `$data['secondary_button_text']`, `$data['secondary_button_url']`, `$data['background_image']`. `hero.yaml` does not declare `description`, `primary_button_text`, etc. — only `heading`, `subheading`, `email`. Any content authored via `hero.yaml` and rendered by `header-5.blade.php` would have empty button, description, and background image values. Not fixing; documenting.

6. **`tabs_container.yaml` references `templatePath: sections.tabs`** — no corresponding `.blade.php` was found in `blocks/`. The `templatePath` key suggests it lives in a `sections/` view directory rather than `blocks/`. This audit only scanned `blocks/` for Blade templates (per the audit procedure). If `sections.tabs` exists as a Blade template outside the blocks directory it was not audited. Noting that this is outside the scanned path.

7. **`child-section.yaml`** is the only YAML with `hiddenFromPicker: true`. The audit procedure notes to flag any others — there are none. Confirmed: `child-section` is the sole YAML with this flag.

8. **`sections.yaml` lacks common-options fields** — `sections.yaml` does not have `showWhen`, `validation`, `adornments`, or `triggersPreviewRefresh` fields in its `fields:` array (confirmed by reading). It also lacks a `description` control. The spec (assumption A4) states "34 of 37 field-type YAMLs expose all four common options; tab.yaml, tabs.yaml, and sections.yaml expose none." This audit now counts 39 YAMLs (2 added since Phase 0: `hidden.yaml` and `child-section.yaml`). Of the new YAMLs: `hidden.yaml` also exposes none of the four common options (no showWhen/validation/adornments/triggersPreviewRefresh); `child-section.yaml` also exposes none. So the updated count is: 34 with all four common options, 5 without: `tab`, `tabs`, `sections`, `hidden`, `child-section`.
