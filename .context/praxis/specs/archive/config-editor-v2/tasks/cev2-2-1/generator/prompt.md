# Generator: Add field-type loading and update AdminPages

You are a generator implementing PHP infrastructure to discover and load field-type YAML files from the plugin's bundled `configs/field-types/` directory, and updating AdminPages to pass these configs to the React editor for section config editing.

## Predecessor Output

Phase 1 created 34 field-type YAML files in `site/web/app/plugins/wp-component-editor/configs/field-types/`. Each follows the SectionConfig shape with top-level keys: `label`, `handle`, `icon`, `description`, `category`, and `fields` (array of field definitions). The common fields block (label, handle, description, showWhen, validation repeater, adornment tabs, triggersPreviewRefresh) is byte-for-byte identical across all 34 files. Type-specific options use direct handles (e.g., `min` not `numberMin`).

Read `site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml` as the canonical reference for the shape. Read a more complex example like `select.yaml` to see type-specific options.

No deviations from plan occurred in Phase 1 — all files match the planned structure exactly.

## What to Build

### 1. Field-Type Loader

Add a method to load all field-type YAML files from the plugin's `configs/field-types/` directory. This method should:

- Discover all `.yaml` and `.yml` files in `configs/field-types/` (non-recursive — field-type YAMLs are flat in this directory, no subdirectories)
- Parse each file using `Symfony\Component\Yaml\Yaml::parseFile()`
- Skip files that fail to parse or return non-array results (silent skip, matching the ConfigFileManager::listSections pattern)
- Return an array of parsed configs (each element is the full parsed YAML array)

The loader reads from the **plugin** directory (`dirname(__DIR__) . '/configs/field-types/'`), NOT the theme directory. This is different from ConfigFileManager which is theme-scoped. Use `plugin_dir_path()` or `dirname(__DIR__)` relative to the includes directory.

**Placement decision**: Add the loader as a private method on AdminPages (e.g., `loadFieldTypes(): array`) rather than creating a new class. The method is only called from `renderEditorPage()` and has no reuse need outside AdminPages. If you find a compelling reason to place it elsewhere during implementation, note the deviation.

### 2. Update renderEditorPage() — Section Branch

Modify the section branch of `renderEditorPage()` (currently at line 200: `$metaConfigData = Yaml::parseFile(dirname(__DIR__) . '/configs/meta/section.yaml')`) to load field-type configs instead of the meta-config.

The current flow for sections is:
1. Load `configs/meta/section.yaml` as `$metaConfigData`
2. JSON-encode it as `$metaConfig`
3. Output it in the `<script type="application/json" data-config>` tag

The new flow for sections should:
1. Load all field-type configs via the new loader method
2. Wrap them in a PageTypeConfig-compatible structure that the React editor expects
3. JSON-encode and output in the same `<script data-config>` tag

The React editor (ConfigContext) reads the `data-config` script tag and expects a PageTypeConfig shape — an object with a `fields` array containing field definitions. For section editing, the top-level config needs a single field of `type: sections` whose `sections` array holds the field-type configs. This is the same shape used when the content editor renders sections.

The wrapper structure should look like:

```php
$pageConfig = [
    'fields' => [
        [
            'label' => 'Fields',
            'handle' => 'content',
            'type' => 'sections',
            'sections' => $fieldTypeConfigs, // array of parsed field-type YAMLs
        ],
    ],
];
```

The content-type branch (line 197) should remain unchanged — it still loads `configs/meta/content-type.yaml` and calls `injectSectionOptions()`.

### 3. Update renderEditorPage() — Initial Values for Section Edit

The existing edit flow (lines 207-218) loads existing section data via `configFileManager->readFile()` and transforms it via `transformer->configToEditor()`. This must continue to work for sections — the transformer hasn't been updated yet (Phase 5), so `configToEditor()` will produce editor JSON using the old meta-config handle layout. This is expected and acceptable for now. The editor will mount with whatever initial values the transformer returns, and the form will render using the new field-type config structure.

Do NOT modify the `configToEditor` / initial values flow. Leave lines 207-218 as-is for now.

### 4. Tests

Add PHPUnit tests in `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` covering:

- **Field-type loading success path**: The loader discovers and parses YAML files from the field-types directory. Since the actual field-type YAMLs exist in the plugin directory, you can test against real files. Verify the returned array contains entries with the expected shape (label, handle, icon, description, category, fields).

- **Field-type loading resilience**: The loader handles an empty directory or missing directory gracefully (returns empty array).

- **renderEditorPage section branch**: The rendered output for section editing contains a `data-config` script tag whose JSON includes the field-type configs wrapped in the PageTypeConfig structure. The test should verify the JSON contains a `fields` array with a `sections`-type field whose `sections` array has entries.

Follow the existing test patterns in `AdminPagesTest.php`. The test class uses a `TestableAdminPages` subclass that overrides `terminate()`. The `configFileManager` is mocked via `createMock()`.

To test the private `loadFieldTypes()` method, either test it indirectly through `renderEditorPage()` output, or use `ReflectionMethod` to make it accessible (follow whichever pattern already exists in the test file).

To capture `renderEditorPage()` output (which echoes HTML), use `ob_start()` / `ob_get_clean()`.

## Files to Read Before Starting

Read the current state of these files before making changes — do not assume original contents:

- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — the class being modified
- `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` — `listSections()` pattern for YAML discovery (lines 82-126)
- `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` — existing test patterns
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php` — plugin bootstrap, how AdminPages is instantiated (line 31)
- `site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml` — canonical field-type YAML shape

## What You Do NOT Do

You do not modify the ConfigTransformer. That is Phase 5.

You do not modify any React/TypeScript code. The React editor already knows how to render a PageTypeConfig with sections — no frontend changes are needed.

You do not modify the content-type branch of renderEditorPage. Only the section branch changes.

You do not create new PHP class files unless you have a compelling reason (explained above — prefer a private method on AdminPages).

## Boundaries

You do not run tests or validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits.

You do not spawn sub-agents. You are a leaf-level specialist.

## Output Format

When you finish, write the generator result handoff to `handoffs/generator-result.md` following the format in `.claude/templates/handoff/generator-result.md`:

1. What was implemented — concise description of the changes
2. Files changed — list of file paths with brief descriptions
3. Deviations — whether you deviated from the task plan, and why
4. Lessons applied — for each prescribed lesson, how it influenced your decisions

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.
