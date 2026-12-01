# Generator: Add Children Field-Type YAML Definition

You are a generator creating a field-type YAML definition for the `children` field type. Currently there is no `children.yaml` in the plugin's `configs/field-types/` directory. The PHP `loadFieldTypes()` method discovers field types from that directory, so without a YAML definition, sections that use `type: children` (like content-22's `meta_tags` field) cannot be configured in the config editor.

The React `ChildrenField` component already exists and works (`src/components/fields/ChildrenField.tsx`). This task is purely about creating the YAML definition so the config editor can offer `children` as a selectable field type.

## Pattern Reference

Read existing field-type YAML files for the structure to follow:

- `site/web/app/plugins/wp-component-editor/configs/field-types/tabs.yaml` — layout field with nested fields support
- `site/web/app/plugins/wp-component-editor/configs/field-types/repeater.yaml` — another layout field
- `site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml` — simplest example showing common fields pattern

Each YAML follows the SectionConfig shape: `label`, `handle`, `icon`, `description`, `category`, and a `fields` array defining the configuration form.

## What to Implement

Create `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml`.

### Properties

- **handle**: `children`
- **label**: `Children`
- **icon**: `layers` (represents nested/layered content)
- **description**: Something like "Embeds child sections that can be independently edited within the parent section."
- **category**: `Layout`

### Fields (the configuration form)

The children field type has these configurable options:

1. **Common fields**: `label` (text, required), `handle` (text, required), `description` (textarea). Follow the same common fields pattern used by other field types.

2. **Type-specific fields**:
   - `multiple` (switch) — whether to allow multiple children instances or just one. Default: true.
   - The `sections` array (defining what child section types are available) is configured inline in the section YAML, not through this form — it's structural content that varies per usage.

3. **Optional common fields**: `showWhen` fields if they exist in the common pattern. Check another field-type YAML like `text.yaml` for the full common fields block and replicate it.

### Key Constraint

The `children` field type was previously excluded from the picker in the spec (line 82: "not user-selectable"). This was a mistake — `children` is a legitimate field type that users need when building section configs. This task corrects that by adding the YAML definition.

### Acceptance Criteria

- `children.yaml` exists in `configs/field-types/` and passes lint validation
- PHP `loadFieldTypes()` discovers it (verify by reading the method and confirming it will pick up the new file)
- The YAML structure follows the same pattern as other field-type definitions

## Output

Write your handoff to the path provided by the orchestrator. Follow the generator result format.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md`.
