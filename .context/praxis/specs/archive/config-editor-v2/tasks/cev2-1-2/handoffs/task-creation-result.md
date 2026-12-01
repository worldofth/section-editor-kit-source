# Task Creation Result: cev2-1-2

## Task overview

Task cev2-1-2 creates six field-type YAML files for the Selection and Range categories: select, radio, checkbox, switch, button-group, and range. These are placed in `site/web/app/plugins/wp-component-editor/configs/field-types/`. The task depends on cev2-1-1 because it replicates the common fields block established in `text.yaml` rather than re-deriving it from section.yaml.

Select is the most complex field type in this batch — it has four type-specific options including a nested options repeater with three sub-fields (label, value, icon) and three display variants (dropdown, transfer, combobox). Button-group is similarly complex with its own display variants, SVG path support, and options repeater. Range has seven type-specific options covering single and dual-handle slider modes.

## Template catalogue patterns referenced

The generator prompt adapts `generator/general.md` for YAML authoring, following the same adaptation pattern as cev2-1-1. The key difference is the Predecessor Output section — this prompt instructs the generator to read `text.yaml` as the canonical common block source rather than re-deriving from section.yaml. This reduces the risk of common-block drift between tasks.

The evaluator adapts `evaluator/prompt.md` the same way as cev2-1-1: lint-config-field-types as the only mechanical check, with qualitative review cross-referencing TypeScript interfaces for all six types.

The documentation prompt follows `documentation/standard.md` with pre-filled task context.

## Validations rationale

The validations array contains `lint-config` only, matching cev2-1-1. The `lint-config-field-types` npm script (created by cev2-1-1) validates all YAML files in the field-types directory against the component schema. No TypeScript source is modified, so type-check, lint, test, and build are excluded.

Note that lint-config validates all files in the directory, not just the six new ones — so if cev2-1-1's files have issues, the lint will catch those too. This is a feature, not a concern.

## Prompt design choices

The prompt is optimised for type-specific options completeness. Each field type's options section is spelled out explicitly with field names, types, and the corresponding TypeScript interface to verify against. This redundancy is intentional — the generator needs a clear checklist to avoid missing options, especially for select (four options) and range (seven options).

The prompt references text.yaml as the common block source rather than section.yaml. This is a deliberate design choice: text.yaml is the executed output of cev2-1-1 and represents the actual common block pattern, while section.yaml is the old meta-config that uses different handle conventions. Pointing at text.yaml eliminates the risk of the generator accidentally using namespace-prefixed handles for the common block.

Context files include section.yaml (for type-specific option structure), the TypeScript interfaces (for option completeness verification), and the showcase YAML (for round-trip coverage verification). Text.yaml is the most critical context file — if it's wrong, all subsequent tasks will replicate the error.

## Concerns and risks

The main risk is options repeater structure. The old meta-config's options repeaters use handles like `selectOptions`, `radioOptions`, `buttonGroupOptions` to distinguish them. In the per-type forms, they all just need `options` as the handle — but the generator might reflexively copy the prefixed handles from section.yaml for the repeater itself while correctly using direct handles for scalar options. The prompt explicitly calls out the direct-handle convention, but the options repeater handle is the most likely place for a slip.

Select's display variants interact with searchable (only meaningful for transfer/combobox) — the prompt includes the description from section.yaml to communicate this, but there's no showWhen gating on it because showWhen on display variant would add complexity to the form definition. The evaluator should not flag the absence of showWhen on searchable as an issue.
