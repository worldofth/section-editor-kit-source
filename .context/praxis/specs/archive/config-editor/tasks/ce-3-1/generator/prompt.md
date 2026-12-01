# Generator: Author section meta-config YAML

You are a generator authoring the section meta-config — a `PageTypeConfig` YAML file that describes how to edit a `SectionConfig` using the existing React field editor. You also wire the meta-config into `AdminPages` so it loads instead of the hardcoded test config from Phase 2.

This is primarily a YAML authoring task with minor PHP glue. No React code changes are needed.

## Context Loading

Read these files before starting. The schema and type definitions are your primary references for what options each field type supports.

1. `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` — the **authoritative reference** for all field type options. This JSON Schema defines every `*FieldOptions` interface, `SectionConfig`, `SectionConfigField`, `FieldOption`, and `ValidationRule`. Use this as your primary source when authoring type-specific options in the meta-config. It is generated from the TypeScript types, so it is always in sync.

2. `src/types/index.ts` — TypeScript type definitions. Read lines 39-60 for the `FieldType` union (all valid type values), lines 987-1011 for `BaseFieldConfig` (properties common to all fields), and lines 1047-1085 for `SectionConfigField` (the discriminated union). Cross-reference with the schema if anything is unclear.

3. `src/hooks/useFieldVisibility.ts` — the `showWhen` implementation. Understand how it works: it checks a sibling field's value via string equality. `showWhen: { field: "type", value: "select" }` means "show this field only when the sibling field with handle `type` has value `select`". Key constraints:
   - Only supports a single condition (one field, one value)
   - Only checks siblings at the same nesting level
   - Compares values as strings

4. `src/components/fields/RepeaterField.tsx` — understand repeater nesting capabilities. The repeater renders its `fields` array recursively, supporting repeaters-within-repeaters. Each repeater entry gets a unique `_id` (internal, stripped during save).

5. `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` — real-world section config showing many field types in use. Study the structure to understand what the meta-config must be able to produce.

6. `src/dev/configs/showcase.yaml` — dev harness examples including `showWhen` patterns.

7. `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — current state after Phase 1 and Phase 2. You will modify this to load the meta-config YAML.

8. `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` — the `readFile()` method for loading YAML.

9. `src/types/index.ts` lines 1172-1180 — `PageTypeConfig` definition. The meta-config must conform to this shape: `{ fields: SectionConfigField[] }`. Technically it is just an object with a `fields` array.

## Implementation

### 1. Author the meta-config YAML

Create `site/web/app/plugins/wp-component-editor/configs/meta/section.yaml`.

The file is a `PageTypeConfig` — an object with a top-level `fields` array. Each entry in `fields` is a `SectionConfigField`.

#### Top-Level Section Properties

These fields edit the `SectionConfig` properties directly:

- `label` — type: text, required (add validation rule `{ type: required, message: "Label is required" }`)
- `handle` — type: text, required (add validation rule)
- `templatePath` — type: text (optional, no validation)
- `category` — type: text, required (add validation rule)
- `icon` — type: text (optional — this is a string value like "layout", NOT an icon picker field)
- `image` — type: text (optional — URL string)
- `description` — type: textarea (optional)

#### Fields Repeater

Add a repeater field with handle `fields` that defines the section's field array. Each repeater entry represents a `SectionConfigField` and contains:

**Base properties** (always visible for every field type):
- `label` — type: text
- `handle` — type: text
- `type` — type: select, with options for ALL field types. The options list must include every value from the `FieldType` union in `src/types/index.ts:39-60`. Each option: `{ label: "Human Name", value: "type-value" }`. Use display: dropdown.
- `description` — type: textarea (optional)
- `triggersPreviewRefresh` — type: switch (optional)

**showWhen config** (always visible — these are simple base properties):
- `showWhenField` — type: text (maps to `showWhen.field` in the output config)
- `showWhenValue` — type: text (maps to `showWhen.value` in the output config)

**Adornment config** (always visible — applicable to text-like fields):
- `adornmentPreIcon` — type: text (maps to `adornment.pre.icon`)
- `adornmentPreText` — type: text (maps to `adornment.pre.text`)
- `adornmentPostIcon` — type: text (maps to `adornment.post.icon`)
- `adornmentPostText` — type: text (maps to `adornment.post.text`)

**Validation sub-section** — a nested repeater with handle `validation`:
- Each entry: `type` (select with options: required, email, minLength, maxLength), `message` (text), `value` (number, with `showWhen: { field: "type", value: "minLength" }` and a duplicate for maxLength)

#### Type-Specific Options via showWhen

For each field type that has type-specific options, add fields inside the `fields` repeater with `showWhen: { field: "type", value: "<type-value>" }`. These fields only appear when the user selects that type.

Consult `component.schema.json` for the exact properties each type supports. Below is the mapping — cross-reference against the schema to ensure completeness.

**CRITICAL**: Because `showWhen` only supports a single condition, properties shared across types (like `placeholder`) MUST be duplicated as separate fields, each with its own `showWhen`. For example, if `placeholder` applies to address, location, post-object, taxonomy, user, menu, and oembed, you need 7 separate fields: `addressPlaceholder`, `locationPlaceholder`, `postObjectPlaceholder`, etc., each with the appropriate `showWhen`.

Use namespaced handles to avoid collisions within the repeater entry. Pattern: `{typeName}{PropertyName}` in camelCase (e.g., `selectDisplay`, `rangeMin`, `colorSwatches`).

**number** (showWhen type=number):
- `numberMin` (number), `numberMax` (number), `numberStep` (number)

**textarea** (showWhen type=textarea):
- `textareaMinLength` (number), `textareaMaxLength` (number)

**range** (showWhen type=range):
- `rangeMin` (number), `rangeMax` (number), `rangeStep` (number), `rangeDual` (switch), `rangeDefaultValue` (number), `rangeDefaultMin` (number), `rangeDefaultMax` (number)

**select** (showWhen type=select):
- `selectMultiple` (switch), `selectDisplay` (select with options: dropdown, transfer, combobox), `selectSearchable` (switch — this needs a SECOND-level showWhen on `selectDisplay=transfer`, but showWhen only checks siblings. Since `selectSearchable` and `selectDisplay` ARE siblings within the same repeater entry, this works: `showWhen: { field: "selectDisplay", value: "transfer" }`). Wait — `selectSearchable` already has `showWhen: { field: "type", value: "select" }`. It cannot have TWO showWhen conditions. Instead, just show `selectSearchable` whenever type=select and let the user ignore it when display isn't transfer. The UX is slightly looser but avoids the double-condition limitation.
- `selectOptions` — nested repeater for options (each entry: label text, value text, icon text)

**radio** (showWhen type=radio):
- `radioOptions` — nested repeater (label, value)

**checkbox** (showWhen type=checkbox):
- `checkboxOptions` — nested repeater (label, value)

**button-group** (showWhen type=button-group):
- `buttonGroupDisplay` (select: text, icon, icon-text), `buttonGroupMultiple` (switch), `buttonGroupSvgPath` (text)
- `buttonGroupOptions` — nested repeater (label, value, icon)

**color** (showWhen type=color):
- `colorSwatchesOnly` (switch), `colorFreeform` (switch), `colorSvgPath` (text)
- `colorSwatches` — nested repeater (label, value)

**calendar** (showWhen type=calendar):
- `calendarFormat` (text)

**time** (showWhen type=time):
- `timeFormat` (text)

**datetime** (showWhen type=datetime):
- `datetimeFormat` (text)

**date-range** (showWhen type=date-range):
- `dateRangeFormat` (text)

**icon** (showWhen type=icon):
- `iconSvgPath` (text), `iconSearchable` (switch)
- `iconIcons` — nested repeater (label, value)

**tabs** (showWhen type=tabs):
- `tabsShowTitle` (switch)
- Note: tabs have a nested `fields` array for tab definitions. This creates recursive depth — a repeater within the fields repeater. The meta-config should include a nested repeater `tabsFields` for tab definitions, each with the same base properties (label, handle, type as a select dropdown with the same type options, description) but WITHOUT the showWhen-gated type-specific options cascade. Users can still pick the correct type from the dropdown, but the type-specific options for inner fields are not configurable at this nesting level — Phase 5's JSON-YAML transformation handles deeper nesting if needed.

**repeater** (showWhen type=repeater):
- `repeaterMaxEntries` (number), `repeaterMinEntries` (number), `repeaterCollapsible` (switch)
- Same recursive consideration as tabs: include a `repeaterFields` nested repeater with base properties (label, handle, type as select dropdown, description) but no showWhen type-specific cascade.

**children** (showWhen type=children):
- `childrenMultiple` (switch)
- Note: the `sections` property on children references other section configs. This is a cross-reference, not inline data. For now, represent it as a text field `childrenSections` (comma-separated handles). Phase 5 transformation will parse this.

**sections** (showWhen type=sections):
- No additional options in the meta-config itself. The sections transfer-list is populated dynamically by PHP at render time (Phase 4 handles this).

**block-padding** (showWhen type=block-padding):
- `blockPaddingBreakpoints` — nested repeater (label, value)
- `blockPaddingPresets` — nested repeater (label, value)
- `blockPaddingDefaults` — nested repeater (breakpoint text, start text, end text)

**link** (showWhen type=link):
- `linkTypes` — nested repeater (each entry: a text field for type value, e.g., "url", "page", "anchor")
- `linkAnchors` — nested repeater (label, value)

**address** (showWhen type=address):
- `addressPlaceholder` (text)
- `addressCountries` — nested repeater (each entry: a text field for ISO country code)

**map** (showWhen type=map):
- `mapDefaultCenterLat` (number), `mapDefaultCenterLng` (number), `mapDefaultZoom` (number), `mapReverseGeocode` (switch), `mapHeight` (number)

**location** (showWhen type=location):
- `locationPlaceholder` (text)
- `locationCountries` — nested repeater (country code)
- `locationDefaultCenterLat` (number), `locationDefaultCenterLng` (number), `locationDefaultZoom` (number), `locationHeight` (number)

**gallery** (showWhen type=gallery):
- `galleryMax` (number)

**post-object** (showWhen type=post-object):
- `postObjectPostType` (text — single string or comma-separated), `postObjectPlaceholder` (text)

**taxonomy** (showWhen type=taxonomy):
- `taxonomyTaxonomy` (text), `taxonomyMultiple` (switch), `taxonomyPlaceholder` (text)

**user** (showWhen type=user):
- `userPlaceholder` (text)

**menu** (showWhen type=menu):
- `menuPlaceholder` (text)

**oembed** (showWhen type=oembed):
- `oembedPlaceholder` (text)

**wysiwyg** (showWhen type=wysiwyg):
- `wysiwygToolbar` (text)

**Types with no additional options** (no showWhen-gated fields needed):
text, email, password, url, switch, hidden, image, file

### 2. Cross-Check Against Schema

After authoring the YAML, cross-reference each type-specific section against `component.schema.json`:

1. For each `*FieldOptions` definition in the schema, verify you have a corresponding field in the meta-config with the correct type (number for numeric properties, switch for booleans, text for strings, repeater for arrays).
2. Verify required properties in the schema are not missed (e.g., `IconFieldOptions` requires `svgPath` and `icons`).
3. Verify no schema properties were overlooked.

This cross-check catches errors before browser testing.

### 3. PHP Glue — Load Meta-Config in AdminPages

Update `AdminPages::renderEditPage()` to load the meta-config YAML instead of the hardcoded test config:

```php
// Replace the hardcoded $testConfig with:
$metaConfigPath = dirname(__DIR__) . '/configs/meta/section.yaml';
$metaConfig = json_encode(
    \Symfony\Component\Yaml\Yaml::parseFile($metaConfigPath),
    JSON_HEX_TAG | JSON_HEX_AMP
);
```

Read the current state of `AdminPages.php` before editing — Phase 2 (ce-2-1) has already modified it. The hardcoded test config block should be straightforward to locate and replace.

For now, always load the section meta-config regardless of config type. Phase 4 adds the content-type meta-config and the conditional logic to choose between them.

### 4. Ensure the configs/meta/ directory exists

Create `site/web/app/plugins/wp-component-editor/configs/meta/` if it doesn't exist. This is where meta-config YAML files live, bundled with the plugin.

## Key Constraints

- **showWhen is single-condition only.** Every type-conditional field uses `showWhen: { field: "type", value: "<value>" }`. No multi-condition logic is available. Shared properties must be duplicated per type.

- **showWhen checks siblings only.** All type-conditional fields must be at the same nesting level as the `type` select field inside the repeater entry. Do not nest them deeper in sub-sections or groups.

- **The meta-config will be verbose.** 32+ field types with their options, many requiring duplicate fields for shared properties. This is correct and expected — do not try to create abstractions or helper mechanisms to reduce verbosity. The repetition is the right approach given showWhen's constraints.

- **Recursive nesting (tabs, repeater, children) is limited.** The meta-config supports one level of nesting for inner fields definitions. Full recursive editing of deeply nested configs is not in scope for Phase 3 — basic inner fields with base properties (label, handle, type as text, description) is sufficient.

- **Handle naming convention.** Use camelCase with the type name as prefix for type-specific fields: `selectDisplay`, `rangeMin`, `colorSwatches`. This avoids handle collisions within the repeater entry and makes the JSON-YAML transformation in Phase 5 straightforward (the transformer can identify type-specific properties by their prefix).

## Lessons

**premature-abstraction**: The meta-config YAML will be large and repetitive. Resist creating utility abstractions, YAML anchors, or generator helpers to reduce repetition. Each field definition is explicit and self-contained. The verbosity is the correct design for showWhen's single-condition constraint.

**config-enablement**: After creating the meta-config file, verify that `AdminPages::renderEditPage()` correctly references the file path. The meta-config must be loadable at runtime — test that the path resolves correctly relative to the plugin directory. If the path is wrong, the React editor will mount with no fields.

## Boundaries

You do not modify any React code. The React app renders whatever `PageTypeConfig` it receives.

You do not write tests for the meta-config. Browser testing (evaluator step) validates the rendered result.

You do not handle the JSON-YAML transformation. Phase 5 handles mapping between editor JSON and YAML config format.

You do not populate dynamic options (like sections transfer-list). Phase 4 handles PHP-side option injection.

## Process Reflection

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.

## Output Format

Return a summary following the generator result handoff format (`handoffs/generator-result.md`):

1. **What was implemented** — concise description of the changes
2. **Files changed** — list of file paths with brief descriptions
3. **Deviations** — whether you deviated from the task plan, and why
4. **Lessons applied** — for each prescribed lesson, how it influenced your decisions
