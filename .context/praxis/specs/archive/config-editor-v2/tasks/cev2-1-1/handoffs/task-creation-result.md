# Task Creation Result: cev2-1-1

## Task overview

Task cev2-1-1 creates six field-type YAML files for the Text category (text, email, url, password, number, textarea) in `site/web/app/plugins/wp-component-editor/configs/field-types/`. This is the first task in the config-editor-v2 spec and establishes the common fields block pattern that all subsequent field-type authoring tasks (cev2-1-2 through cev2-1-4) will replicate. The task also adds an `npm run lint:config:field-types` script and registers it in `commands.json` so the field-types directory has a dedicated lint command going forward.

The common fields block is the most important output — it defines label, handle, description, showWhen, validation repeater, adornment tabs, and triggersPreviewRefresh as the base configuration form shared by every field type. Getting this right is critical because three subsequent tasks copy it verbatim.

## Template catalogue patterns referenced

The generator prompt adapts `generator/general.md` for YAML authoring work. The template's coding guidance (surgical edits, batching operations, minimal changes) was retained because it applies equally to YAML file creation. The template's sections on retry behaviour, process reflection, and boundaries were kept verbatim. The sections on cross-cutting capability changes and build steps were stripped as irrelevant to YAML authoring.

The major addition is the round-trip verification checklist section, which adapts the general template's principle ("enumerate every field + option combination") specifically for this task's three reference sources: the meta section.yaml, the showcase YAML, and the TypeScript interfaces. This section was custom-authored rather than drawn from any catalogue pattern, because no existing template covers meta-config authoring against multiple reference sources.

The evaluator prompt adapts `evaluator/prompt.md` by stripping all mechanical checks except lint-config validation. The standard type-check, lint, test, and build phases are not applicable to YAML-only output. The qualitative review section was replaced with three YAML-specific verification passes: structure verification (SectionConfig shape compliance), type-specific options verification (cross-referenced against TypeScript interfaces), and showcase coverage verification (ensuring every real example is expressible through the authored forms).

The documentation prompt follows `documentation/standard.md` with minimal adaptation — just pre-filled task-specific context values.

## Validations rationale

The validations array contains `lint-config` only. The `lint-config` command runs the project's existing `lint-config.js` script against the field-types directory using the `component` schema, which validates SectionConfig shape compliance. The generator is instructed to create an `npm run lint:config:field-types` script and register it as `lint-config-field-types` in `commands.json`, since the existing `lint:config` script only covers theme-directory configs (blocks and post-types), not plugin-directory field-type YAMLs.

Type-check, lint, test, and build are excluded because this task creates YAML files and makes a trivial `package.json` edit — no TypeScript source is modified.

## Prompt design choices

The prompt is optimised for common-block correctness. The generator needs to produce a common fields block that exactly matches the existing meta-config's field definitions while applying the handle naming convention change (direct handles for type-specific options, prefixed handles retained for adornment sub-fields and validation sub-fields within nested structures).

Three reference files are specified as context because each provides a different lens on the same data:

The meta `section.yaml` shows the current form structure including showWhen gating, validation sub-repeaters, and adornment tabs — the generator needs this to know what fields exist and how they're structured. The showcase YAML shows real examples of field types in their output format — the generator needs this to verify that every feature visible in the output is expressible through the config form. The TypeScript `index.ts` shows the per-type option interfaces — the generator needs this to ensure type-specific options are complete and correctly named.

The prompt explicitly calls out the handle naming convention change because it's the most likely source of error: the generator might reflexively copy the namespace-prefixed handles from section.yaml without realising they should be direct handles in the new per-type forms.

## Concerns and risks

The main risk is schema compatibility. The `lint-config.js` script validates against a `component` schema that was designed for section configs in the theme directory. Field-type YAMLs follow the same SectionConfig shape, so the schema should work — but if the schema has path-based assumptions or requires fields that field-type YAMLs don't have (like `templatePath`), the lint will fail and the generator will need to investigate. The prompt does not pre-diagnose this because the schema validation is best discovered by running it.

A secondary concern is that the common fields block is specified in prose rather than provided as a literal YAML snippet. This was deliberate — the generator should derive the block from the actual section.yaml file to avoid the prompt drifting out of sync with the source — but it means the generator must read and interpret section.yaml correctly rather than copy-pasting a reference.
