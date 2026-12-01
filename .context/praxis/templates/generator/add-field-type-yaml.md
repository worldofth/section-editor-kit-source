# Add Field-Type YAML Generator Template

You are a generator authoring (or updating) a single config-editor field-type YAML — the file under `site/web/app/plugins/wp-component-editor{,-pro}/configs/field-types/<handle>.yaml` that tells the picker the field type exists, what its label/icon/category/description are, and what configuration fields it exposes to authors.

The deliverable is one YAML file. No TypeScript edits, no PHP edits, no schema regeneration, no test edits. (If the task also requires those, it belongs to `generator/general.md` or a multi-deliverable variant — this template is scoped to the YAML alone.)

## Selection Guidance

Pick this template when:

- The task adds a new field type's YAML to either `wp-component-editor/configs/field-types/` (free) or `wp-component-editor-pro/configs/field-types/` (premium), AND
- The TypeScript, React component, registry wiring, schema, and feature-flag plumbing already exist (so the only remaining touchpoint is the picker-facing YAML).

Do NOT pick this template when:

- The task introduces a new `FieldType` union literal, a new React component, or feature-flag plumbing — that is the multi-touchpoint surface documented in `.context/praxis/diagrams/architecture/field-type-addition-surface.md` Steps 1–4. Pick `generator/general.md` (or the component-authoring variant) and treat the YAML as one of several deliverables.
- The task is a kitchen-sink fixture (`tests/e2e/fixtures/sections/kitchen-sink-{free,premium}.yaml`) entry — that is a section-config YAML, not a field-type config YAML. The field-type YAML defines the picker surface; the kitchen-sink fixture exercises an instance.

## Authoritative Cross-Sources

Read these BEFORE authoring. They are the canonical ground truth for the YAML's shape and placement:

1. **`.context/praxis/diagrams/architecture/field-type-coverage.md`** — the coverage table. Confirms whether the handle exists in `FieldType`, which tier it belongs to (free/premium), its feature-group membership, and its current `YAML location` cell value. If the handle's row reads `missing ❌` in the `YAML location` column, this task is the cell-flip. If the row already reads `free ✅` or `pro ✅`, the YAML exists — re-confirm scope before writing.
2. **`.context/praxis/diagrams/architecture/field-type-addition-surface.md`** — the prevention diagram. Step 5 codifies the free-vs-pro YAML location rule; Step 7 codifies the `lint:config:field-types` verification. Read Step 5 verbatim; the placement rule is load-bearing and exists to prevent the misplaced-premium-YAML bug that the free→pro migration (see Phase 5 of `field-type-coverage-audit`) was created to close.
3. **The live `field-type.schema.json`** — at `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json`. Extract the `FieldTypeConfig` shape with `jq '.definitions.FieldTypeConfig' …` if you want to confirm the required-properties contract at runtime. The schema is generated from `src/types/index.ts`; treat the schema as source-of-truth at runtime, the TypeScript as the upstream specification.
4. **Live precedent YAMLs** under both plugin directories. The closest precedents for the common-fields block are:
   - `site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml` — minimal premium YAML with no type-specific options; closest model when the field's React component reads only `BaseFieldConfig` (no extra config-form keys beyond the common block).
   - `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml` — second minimal premium YAML, identical common-fields shape.
   - `site/web/app/plugins/wp-component-editor-pro/configs/field-types/post-object.yaml` — richer precedent for relational fields that need a type-specific options block (e.g., a `post_type` repeater).

When in doubt, the live field-type YAMLs are the byte-accurate exemplars — read them at runtime rather than copying the shape prose from a static context. (Reference: `handoff-runtime-read` weight 5.)

## FieldTypeConfig Shape Checklist

The YAML must satisfy the six required top-level properties below. The schema declares `additionalProperties: false`; no other top-level keys are permitted.

```yaml
label: <string>                  # required — picker display name (user-facing)
handle: <kebab-case-handle>      # required — must equal the FieldType union literal in src/types/index.ts
icon: <dashicon identifier>      # required — dashicon name (e.g. "screenoptions", "admin-page", "art")
description: <one sentence>      # required — picker tooltip; schema marks required, NOT optional
category: <canonical value>      # required — must be one of the 11 canonical values below
fields:                          # required — the configuration form authors fill out for this field type
  - <SectionConfigField>
  - ...
```

Verify each property against the live schema with `jq '.definitions.FieldTypeConfig.required' site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json`. The expected output is `["label", "handle", "icon", "description", "category", "fields"]`.

### Picker-Visibility Rule

A field type is visible in the config-editor picker if and only if (a) its YAML exists in the appropriate plugin directory, (b) the YAML is schema-valid (`npm run lint:config:field-types` passes), and (c) the build profile enables its feature-flag group (or the field is in an always-enabled group like `core-fields`). The PHP loader at `AdminPages::loadFieldTypes()` sweeps both directories conditional on `isPremiumPluginActive()`. A YAML that exists but fails parse or schema validation surfaces as an admin notice on the config-editor admin page (Phase 4 of `field-type-coverage-audit` introduced this surfacing) — that notice is the runtime feedback signal.

## Canonical Category List

The `category` value MUST be one of these 11 canonical values. They are observed across all 39+ field-type YAMLs at HEAD and codified in the picker grouping logic:

- `Text`
- `Selection`
- `Range`
- `Color`
- `Date & Time`
- `Icon`
- `Layout`
- `Compound`
- `WordPress Media`
- `WordPress Relational`
- `WordPress Content`

Selection guidance:

- **Relational fields** that reference WP-core entities (posts, terms, users, menus, global-section bundles) → `WordPress Relational`.
- **Content-embedding fields** that render external content (shortcodes, oembeds, raw HTML) → `WordPress Content`.
- **Media fields** that select attachments (image, file, gallery) → `WordPress Media`.
- **Compound fields** that contain nested fields (repeater, children, tabs, sections) or store object/array values → `Compound`.
- **Simple value fields** → match by primitive type (`Text`, `Selection`, `Range`, `Color`, `Date & Time`, `Icon`).
- **Layout fields** that affect spacing/structure rather than data (block-padding, section-picker) → `Layout`.

When the task's planning notes prescribe a category, prefer that prescription unless you have a documented reason to deviate; record any deviation in the handoff's Deviations section.

## Common-Fields Block Pattern

Every existing field-type YAML uses the same opening sequence of common fields, in the same order, before any type-specific options block. Mirror this exactly. The canonical precedents are:

- `site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml`
- `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml`

Both YAMLs use comment-headers verbatim as visual separators between the conventional blocks. Mirror the comment-header style.

The conventional ordering:

1. **Base properties** (Label, Handle, Description) — Label and Handle each carry a `required` validation rule; Description is a textarea with no validation.
2. **Conditional visibility** (showWhenField, showWhenValue) — both `type: text`, no validation.
3. **Validation rules** — a `repeater` with two child fields: `type` (a `select` whose options at minimum include `required`; richer fields like post-object include `email`, `minLength`, `maxLength` with showWhen extensions) and `message` (text). For minimal fields, the `required`-only set is sufficient — relational fields don't typically need length validation.
4. **Adornment** — a `tabs` field with `Pre` and `Post` tabs, each containing `<name>Icon` and `<name>Text` text fields. Same shape across every YAML.
5. **Misc** — `triggersPreviewRefresh` switch.
6. **Type-specific options** — only if the corresponding React component reads config-form keys beyond `BaseFieldConfig`. For fields whose React component reads only `BaseFieldConfig` (label, description), OMIT this block entirely; adding it would be dead config. Confirm by reading the React component at `src/components/fields/<PascalCase>Field.tsx` — if its `SectionConfigField` discriminated-union variant in `src/types/index.ts` is `BaseFieldConfig & { type: '<handle>' }` with no extra properties, omit the type-specific options block.

## Free/Pro Directory Placement Rule

The file MUST live at exactly one of:

```
site/web/app/plugins/wp-component-editor/configs/field-types/<handle>.yaml      # free tier
site/web/app/plugins/wp-component-editor-pro/configs/field-types/<handle>.yaml  # premium tier
```

Never both. Never the wrong one. The tier is determined by the field's feature-flag group membership in `vite-plugins/feature-flags.ts` `FIELD_GROUPS` and the corresponding `build-profiles/{free,premium}.yaml` entry — read these to confirm tier before choosing the target directory.

This placement rule is **load-bearing**. The free plugin's PHP loader (`AdminPages::loadFieldTypes()`) sweeps both directories conditional on `isPremiumPluginActive()`. A misplaced premium YAML in the free directory leaks the field into the free-build picker — exactly the free/pro boundary breach that Phase 5 of the `field-type-coverage-audit` spec (`ftc-5-1`) migrated 11 YAMLs to close. Source: `.context/praxis/diagrams/architecture/field-type-addition-surface.md` Step 5 (Load-bearing placement rule paragraph).

After authoring, verify with `ls`:

```bash
# Free YAML — confirm presence in free dir, absence in pro dir:
ls site/web/app/plugins/wp-component-editor/configs/field-types/<handle>.yaml
ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/<handle>.yaml  # expect non-zero exit

# Premium YAML — confirm presence in pro dir, absence in free dir:
ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/<handle>.yaml
ls site/web/app/plugins/wp-component-editor/configs/field-types/<handle>.yaml      # expect non-zero exit
```

## Verification Steps

After authoring the YAML, run in order:

1. **Schema lint**: `npm run lint:config:field-types`. This validates every field-type YAML in both plugin directories against `field-type.schema.json`. Exit 0 is the passing state; any non-zero names the offending file and the validation error.
2. **Directory placement sanity**: the `ls` commands above.

The browser-side check (does the field appear in the picker on the correct tier?) is typically the evaluator's responsibility, run via agent-browser against the live docker site. Per `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4), do NOT author or modify a Playwright spec inside this task; the kitchen-sink coverage extension is a separate Phase-8-shape task.

## What This Template Does NOT Do

- Does not edit any TypeScript source. `FieldType`, `SectionConfigField`, and `FieldTypeConfig` are stable inputs for this template.
- Does not regenerate `field-type.schema.json`. The schema is the validation surface, not the deliverable.
- Does not edit any PHP source. The loader handles both directories.
- Does not edit any kitchen-sink fixture or Playwright spec.
- Does not update the coverage table at `.context/praxis/diagrams/architecture/field-type-coverage.md` — that is the final audit pass's deliverable, run separately at spec closure.
- Does not update the prevention diagram at `.context/praxis/diagrams/architecture/field-type-addition-surface.md` unless the YAML's authoring surfaces a genuinely-new touchpoint not already in the diagram (which is rare for a single-YAML task; document any such case as a Deviation).
- Does not add a feature-flag entry. Feature-flag plumbing is Step 4 of the prevention diagram, scoped to the multi-touchpoint surface and authored upstream of this template.

## Output Format

When you finish, return a summary following the generator result handoff format (`handoffs/generator-result.md`):

1. **What was implemented** — concise description: one YAML file authored at the target path, with its `label` / `handle` / `icon` / `category` / one-line description recorded.
2. **Files changed** — single entry: the absolute YAML path with `(new)` or `(modified)` qualifier.
3. **Deviations** — record any departure from the canonical category recommendation, an unusual icon, or any judgement call not pre-specified. If you applied an In-Scope Override per the `discovery-first-scope-expansion-vs-phase-boundary-deferral` discipline, record it with `pre_approved: true, budget_counted: false`.
4. **Lessons applied** — for each prescribed lesson, describe how it influenced your decisions. At minimum `handoff-runtime-read` (weight 5) applies because the schema and live YAML precedents are read at runtime, not copied from static context.

**Write a process reflection.** After completing the YAML, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (Read/Edit/Write patterns, schema-extraction shortcuts used, any failed validation attempts). Do not describe the YAML content — that belongs in the handoff result.

## Cross-References

- **Prevention diagram**: `.context/praxis/diagrams/architecture/field-type-addition-surface.md` — Step 5 (YAML placement), Step 7 (lint:config:field-types), Step 8 (admin-notice surfacing).
- **Coverage table**: `.context/praxis/diagrams/architecture/field-type-coverage.md` — the YAML-location column is the cell flipped by this template's deliverable.
- **Schema source**: `src/types/index.ts` `FieldTypeConfig` interface → generated to `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json` via `npm run generate:schema`.
- **Lessons**:
  - `handoff-runtime-read` (weight 5) — read live YAML precedents + the schema at runtime; do not trust prose copies.
  - `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) — picker-visibility verification is agent-browser, not Playwright.
  - `cross-source-schema-parity` (weight 5) — the YAML, schema, and coverage-table row form a parity set; mismatches between any pair are caught by `lint:config:field-types` (YAML vs schema) and by the closure-phase audit (coverage row vs live YAML).
