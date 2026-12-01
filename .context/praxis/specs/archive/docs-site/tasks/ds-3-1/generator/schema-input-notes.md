# Schema-input notes — the verified shape of `section.schema.json` for the field-reference generator

This is a static context snapshot captured at task-creation time (verified against the live
schema on the authoring date). It exists because the schema file is ~4,900 lines and cannot be
read whole with the Read tool — use it to orient, but treat the **live schema as authoritative**
and re-extract exact shapes with `jq` at runtime (line numbers drift; the schema regrows on every
upstream `npm run generate:schema`).

Input file (read-only, do not edit — it is owned upstream):
`site/web/app/plugins/section-editor-kit/schemas/section.schema.json`

## The union is `oneOf`, keyed by `type.const`

The field-type union is at `.definitions.SectionConfigField`, and it is a **`oneOf`** (NOT `anyOf`
— a generator keyed on `anyOf` finds nothing; this is the plan's headline gotcha). It has **43
arms** at authoring. Each arm is an object schema whose discriminator is
`.properties.type.const` (e.g. the select arm has `properties.type.const == "select"`).

Extract the arms at runtime with, e.g.:

```
jq -r '.definitions.SectionConfigField.oneOf[] | .properties.type.const' \
  site/web/app/plugins/section-editor-kit/schemas/section.schema.json
```

The 43 `type.const` values (verified at authoring — re-enumerate at runtime, do not trust this
list as the completeness source; it is a floor, per the `enumerate-then-reconcile` lesson):

```
text  email  children  number  password  url  textarea  range  select  radio  checkbox
switch  button-group  color  calendar  time  datetime  date-range  icon  tabs  null
repeater  block-padding  link  address  map  location  image  file  gallery  post-object
taxonomy  user  menu  wysiwyg  oembed  hidden  auto-uuid  sections  section-picker
global-section  migration-path  shortcode
```

Cross-check this set against the runtime `SectionConfigField.oneOf` enumeration AND against
`ALL_KNOWN_FIELD_TYPES` in `src/components/fields/FieldRenderer.tsx` (the completeness contract:
every distinct arm must reconcile to exactly one emitted fragment). Note `tab` appears in
`ALL_KNOWN_FIELD_TYPES` as a layout sub-type but is NOT a top-level `SectionConfigField` arm (it
is nested inside `tabs`); reconcile that difference explicitly rather than silently dropping it.

## The common-property ("BaseFieldConfig") subtraction set — READ THIS CAREFULLY

Every arm inlines a shared set of base properties. Subtract these before emitting an arm's
options table. The **schema property names** are:

```
handle  label  description  type  showWhen  adornment  triggersPreviewRefresh  validation
```

- `type` is the discriminator (the `const`), not a documented option — always drop it.
- `handle`, `label`, `description` are the universal identity/help props.
- `showWhen` is a single object `{ field, value }` (conditional visibility).
- `adornment` is a nested `{ pre, post }` object.
- `triggersPreviewRefresh` is a boolean.
- `validation` is an array of `ValidationRule`.

**Caveat — do NOT subtract by `COMMON_OPTION_HANDLES`.** `FieldRenderer.tsx` exports
`COMMON_OPTION_HANDLES = ['showWhenField','showWhenValue','validation','adornment',
'triggersPreviewRefresh']`. Those are **editor-FORM field handles** (the flattened control names
the Config Editor renders — note `showWhenField`/`showWhenValue`, two flattened controls), and
they do **not** match the schema property names (`showWhen`, one object). Subtracting the schema
props by that list would leave `showWhen`/`handle`/`label`/`description` in the tables and try to
strip handles that do not exist as schema props. Derive the subtraction set from the **schema
property names** above (ideally computed as the set of properties present across (nearly) all
arms, so the generator stays correct if the base set grows upstream), and confirm it against the
live schema. The plan's citation of `COMMON_OPTION_HANDLES:166-172` "for props to subtract" is the
imperfect part of the brief — this note is the correction.

## Two option shapes per arm

1. **`options`-bearing arms** carry a `properties.options.$ref` pointing at a per-type options
   definition (e.g. `select` → `#/definitions/SelectFieldOptions`). Walk the `$ref` target's
   `properties` for the option rows (name, type, enum values if any, required flag from the
   target's `required` array, and the `description` string). There are per-type `*FieldOptions`
   definitions under `.definitions` (Select, Radio, Checkbox, Number, Range, Color, Calendar,
   Datetime, DateRange, Time, Icon, Link, Address, Map, Location, Gallery, PostObject, Taxonomy,
   User, Menu, Wysiwyg, OEmbed, Repeater, Tabs, ButtonGroup, BlockPadding, Textarea, …).

2. **Non-`options` config arms** carry configuration *outside* an `options` object — extra
   sibling properties beyond the base set. Confirmed examples: `children` (adds `sections`,
   `multiple`), and per the plan also `sections`, `hidden`, `shortcode`, `tabs`, `repeater`. Do
   NOT follow `options.$ref` alone — you would miss these inline props. Walk each arm's full
   `properties`, subtract the base set, and treat whatever remains (whether under `options.$ref`
   or as inline siblings) as that type's documented config.

## Optionless types

Roughly eleven arms carry no options and no extra config props beyond the base set (e.g.
`text`, `email`, `password`, `url`, `hidden`, `auto-uuid`, `null`, …). These emit a **header-only
fragment** (the type name, and an arm-level description only if the schema carries one — see
"Descriptions" below; zero option rows). The hand-authored page carries them with prose; the
generated fragment is intentionally table-less, not missing.

## Descriptions — where they actually live (verified at authoring)

Spec Data Models describes a fragment as "the field-type name, its type-level description, and a row
per config option". Verify against the live schema before relying on a **type-level** description:
at authoring, **none of the 43 arms** carried an arm-level `.description`, and none carried a
`.properties.type.description`. The only descriptions the schema actually holds are **per-option**
(on the option properties inside the `*FieldOptions` definitions, e.g.
`SelectFieldOptions.properties.options.description`) and a per-arm `description` **property** — but
that property is the field-instance *help text* (`"Optional help text displayed below the field
input."`) and is part of the base set you SUBTRACT, not a description of what the field type is.

Consequences for the generator:
- **Option rows** carry their per-option `description` (real — the `select` unit test asserts it).
- The **fragment header** is the **type name**, plus an arm-level `.description` **only if the
  committed schema provides one** (it does not today, but `ts-json-schema-generator` would emit one
  upstream if a `FieldType` union member gained a JSDoc block, so read it defensively and include it
  when present rather than hardcoding its absence). Do NOT invent a type-level description, and do
  NOT reach for the TS `FieldType` JSDoc — the docs build only has the committed schema, not the TS
  toolchain. The "what this field type is" prose is **hand-authored** on the page (ds-3-2 and the
  content phases), not generated — which is exactly the spec's page template (hand intro prose +
  the generated options table beneath).

## Edition-awareness (premium allowlist)

`global-section` is **already an arm in the committed schema** (the schema is generated from the
full premium `FieldType` union upstream). Edition-awareness is therefore a **one-entry allowlist**
`['global-section']` that marks that arm's fragment as belonging to the premium download — NOT a
second input source. Do not read the Pro plugin's `global-section.yaml` as a schema source; it is
editor-form config (hand-prose material for later content phases only). The premium marker is a
product-tier label; the fragment must not describe build flags, feature-flag groups,
`global.yaml` gating, cross-plugin mechanics, or a licensing layer.

## Pattern sources to mirror (read at runtime)

- `scripts/generate-tokens.mjs` — the pure-module + `import.meta.url` main-guard discipline
  (exported pure functions, guarded standalone entry). Mirror the *shape*, not the token logic.
- `scripts/check-schema-freshness.js` — the freshness-check *structure*: regenerate to a temp
  dir, deep-compare (key-sorted normalise), `exit(1)` on drift, `exit(2)` on generation failure.
  Your docs freshness check compares the emitted `_generated` fragments against a fresh generation
  from the committed `section.schema.json` — it does NOT re-run upstream `generate:schema`
  (schema freshness is owned upstream by `npm run check:schema`).
