# Generator: Section Metadata Editing

You are a generator implementing section metadata editing for the config editor. Currently, when editing a section config (e.g., `content-22.yaml`), the editor only renders the `fields` array. Top-level properties like `label`, `handle`, `templatePath`, `category`, and `icon` are not editable in the UI despite being fully supported by the ConfigTransformer round-trip.

## Predecessor Output

The section editor works as follows:

- **PHP side** (`site/web/app/plugins/wp-component-editor/includes/AdminPages.php`, `renderEditorPage()` around line 236): For section editing, PHP constructs a `metaConfigData` object with a single `fields` entry containing field-type configs. This is passed as a `data-config` JSON script tag. The existing YAML data is transformed via `ConfigTransformer::configToEditor()` and placed in the `wce_config_data` hidden input.

- **ConfigTransformer** (`site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php`):
  - `configToEditor()` (line 102): Already extracts `label`, `handle`, `templatePath`, `category`, `icon`, `image`, `description` from the YAML and passes them through to the editor JSON (lines 107-112).
  - `editorToConfig()` (line 36): Already writes these back to the YAML config if present (lines 41-46).
  - The round-trip is complete — the transformer handles metadata. The UI just doesn't render it.
  - **Verify this claim**: Read `ConfigTransformer.php` lines 36-46 and 102-112 before implementing to confirm the round-trip is indeed already handled. If not, you'll need to add it.

- **React side** (`src/main.tsx`): The section editor mounts `App` with `config` (the meta-config defining the form structure) and `initialValues` (the current YAML values parsed from the hidden input). `App` renders `TopLevelFields`, which iterates `config.fields` and renders each through `FieldRenderer`. The metadata properties are in `initialValues` but there's no corresponding entry in `config.fields` for them.

- **Example section YAML** (`site/web/app/themes/sage/resources/views/blocks/content-22.yaml`):
  ```yaml
  label: Content with Meta Tags
  handle: content-22
  templatePath: blocks.content-22
  category: content
  icon: file-text
  fields:
    - label: Heading
      handle: heading
      type: text
      ...
  ```

## What to Implement

Add editable metadata fields to the section editor so users can edit `label`, `handle`, `templatePath`, `category`, and `icon` when editing a section config.

### Approach

The section editor uses the existing `App` → `TopLevelFields` → `FieldRenderer` pipeline. The metadata fields need to appear above the existing fields list. The cleanest approach:

1. **Modify the PHP meta-config construction** in `AdminPages.php` `renderEditorPage()`. Currently the `metaConfigData` only contains the `content` field (sections field-type picker). Add metadata fields at the top level of the meta-config's `fields` array, BEFORE the `content` sections field:

   ```php
   $metaConfigData = [
       'fields' => [
           ['label' => 'Label', 'handle' => 'label', 'type' => 'text'],
           ['label' => 'Handle', 'handle' => 'handle', 'type' => 'text'],
           ['label' => 'Template Path', 'handle' => 'templatePath', 'type' => 'text'],
           ['label' => 'Category', 'handle' => 'category', 'type' => 'text'],
           ['label' => 'Icon', 'handle' => 'icon', 'type' => 'text'],
           [
               'label'    => 'Fields',
               'handle'   => 'content',
               'type'     => 'sections',
               'sections' => $fieldTypeConfigs,
           ],
       ],
   ];
   ```

   This way `TopLevelFields` will render the metadata inputs automatically via `FieldRenderer` without any React changes. The `initialValues` from the hidden input already contain these properties (the ConfigTransformer passes them through).

2. **Verify the round-trip**: The ConfigTransformer `editorToConfig()` already reads `label`, `handle`, `templatePath`, `category`, `icon` from the editor JSON (lines 41-46). The editor state is synced to the hidden input via `HiddenInput` component. So the existing save flow should pick up the metadata values without any React-side changes.

3. **Update PHP tests** in `AdminPagesTest.php` to verify the meta-config now includes the metadata field definitions.

4. **Write or update React tests** if needed to verify that the metadata fields render and their values appear in the hidden input sync.

### Key Constraint

The metadata fields must appear ABOVE the "Fields" sections picker in the form, providing a natural visual hierarchy: section identity first, then field configuration.

### Acceptance Criteria

- When editing an existing section, the metadata fields (label, handle, templatePath, category, icon) appear pre-populated with the current YAML values
- Changing a metadata field and saving produces correct YAML output with the updated value
- The fields list (sections picker) still appears below the metadata fields
- Creating a new section also shows the metadata fields (empty)
- All existing tests continue to pass

## Lessons

Read `.claude/lessons/acceptance-criteria.md` and apply it: ensure the acceptance criteria above actually verify the stated goals, not just "tests pass".

## Output

Write your handoff to the path provided by the orchestrator. Follow the generator result format: what was implemented, files changed, deviations, lessons applied.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md`.
