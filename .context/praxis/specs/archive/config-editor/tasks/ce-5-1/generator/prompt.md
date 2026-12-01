# Generator: JSON↔YAML Transformation with Round-Trip Tests

You are a generator implementing a PHP transformation layer that converts between the React editor's JSON output and the YAML config file format, plus comprehensive round-trip tests proving fidelity.

## Context Loading

Read these files before starting:

1. `site/web/app/plugins/wp-component-editor/configs/meta/section.yaml` — the section meta-config. The editor produces JSON keyed by these field handles. Your transformation maps between these handles and the YAML config structure.
2. `site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php` — the form handler where transformation methods will live (or be called from). Understand the existing submission flow.
3. `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` — the file I/O class that reads/writes YAML. Your transformation sits between the form handler and this class.
4. `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` — reference for expected YAML output style (inline depth, indentation, formatting conventions).
5. `site/web/app/themes/sage/resources/views/blocks/hero.yaml` — simple section config for basic round-trip cases.
6. `site/web/app/themes/sage/resources/views/blocks/cta.yaml` — config with children fields for nested structure tests.
7. `src/types/index.ts` — read lines 1047-1085 for the `SectionConfigField` union type and lines 1141-1161 for `SectionConfig`. These define the target data shape.
8. `src/components/fields/RepeaterField.tsx` — read lines 19-32 for the `toExternalEntries` pattern. Your PHP transformation must strip `_id` UUIDs the same way.
9. `.claude/lessons/acceptance-criteria.md` — read and internalize before writing tests.
10. `.claude/config/commands.json` — validation commands for this project.

## What to Build

### Architecture Decision

Assess whether the transformation logic belongs as methods on `ConfigFormHandler` or as a dedicated `ConfigTransformer` class. Use these criteria:

- If the transformation is straightforward (largely pass-through with a few type coercions and `_id` stripping), add methods directly to `ConfigFormHandler`.
- If the transformation requires significant logic (field walking, recursive flattening, complex restructuring), create a dedicated `ConfigTransformer` class following the existing PSR-4 pattern (`WCE\` namespace in `site/web/app/plugins/wp-component-editor/includes/`).

The plan suggests evaluating this at implementation time. Make the call based on what the meta-config structure actually requires.

### editorToConfig($editorJson, $configType)

Transforms the JSON output from the editor (keyed by meta-config field handles) into the YAML config array structure.

Responsibilities:
- Map top-level fields directly (handle → handle, label → label, templatePath → templatePath, etc.)
- Transform the `fields` repeater array: each repeater entry becomes a field definition in the config's `fields` array
- **Flatten type-specific options**: fields that appear under `showWhen` groups in the editor (visible only when a certain type is selected) need to be promoted to top-level field properties in the YAML output. Examine the meta-config to understand exactly how these are grouped.
- **Type coercion**: the editor stores all text field values as strings. Convert numeric strings to integers/floats where the YAML config expects numbers (e.g., `"500"` → `500` for `min`, `max`, `step`, `previewDebounce`). Convert `"true"`/`"false"` from switch fields to boolean `true`/`false`.
- **Strip `_id` fields**: repeater entries include internal `_id` UUID strings used by React for key stability. Strip these from all repeater arrays at every nesting depth before writing to YAML. Walk recursively — repeaters can nest (fields within tabs within fields).
- **Omit empty/null optional properties**: if an optional field has no value (`null`, `""`, or empty array), omit it from the output rather than writing an explicit null or empty string. This produces cleaner YAML matching hand-authored config style.

### configToEditor($configArray, $configType)

Reverse transformation — takes a parsed YAML config array and restructures it to match the meta-config's field handle layout for pre-populating the editor.

Responsibilities:
- Map top-level config properties to the meta-config's field handles
- Transform the config's `fields` array into the repeater format expected by the editor: each field definition becomes a repeater entry with base properties and type-specific options placed under the handles the meta-config uses
- **Unflatten type-specific options**: properties that are top-level in the YAML config but appear under `showWhen`-conditional handles in the meta-config need to be placed at the correct handle paths
- **Add `_id` fields**: the editor's repeater expects `_id` on each entry. Generate UUIDs (use `wp_generate_uuid4()` or `uniqid()` — either is fine since these are ephemeral).

### Yaml::dump() Parameter Tuning

The `Yaml::dump($array, $inline, $indent, $flags)` call controls output formatting:
- `$inline`: depth at which to switch to inline YAML notation. Test values 2, 3, and 4 against existing config files. The goal is: simple arrays like `sections: [hero, cta]` stay inline, but complex objects like field definitions get expanded.
- `$indent`: use 2 (matching existing config style — check `showcase.yaml` and `hero.yaml`).
- `$flags`: use `Yaml::DUMP_MULTI_LINE_LITERAL_BLOCK_STRINGS` if available (Symfony YAML 7.x) for multi-line string handling.

Choose parameters that produce output closest in style to the hand-authored configs in `site/web/app/themes/sage/resources/views/blocks/`.

### Wire Into ConfigFormHandler

Update `ConfigFormHandler::handleSubmission()` to call `editorToConfig()` on the JSON from the hidden input before passing to `ConfigFileManager::writeFile()`. Update `AdminPages::renderEditPage()` to call `configToEditor()` on the loaded config array before encoding as JSON for the hidden input.

## Round-Trip Tests

Write PHPUnit tests in `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php` (or `tests/ConfigFormHandlerTest.php` if you added methods there — extend the existing test file).

Follow the test patterns in `tests/ConfigLoaderTest.php` and `tests/ConfigFileManagerTest.php`: `WP_UnitTestCase` base class, setUp/tearDown with temp directories, fixture data as PHP arrays.

### Required Test Cases

**Per-field-type round-trip**: For each field type that has type-specific options (number, textarea, range, select, radio, checkbox, button-group, color, calendar, icon, tabs, repeater, children, sections, block-padding, link, address, map, location, gallery, post-object, taxonomy, user, menu, wysiwyg), create a config array with that field type and its options → transform to editor JSON → transform back → assert the result is identical to the input.

**Simple field types**: text, email, password, url, switch, hidden, image, file — these have no type-specific options. A single round-trip test covering all of them is sufficient.

**Nested structures**:
- Children with inline sections (a children field referencing sections that contain their own fields)
- Tabs containing fields arrays
- Repeater containing nested fields
- For each: config → editor → config round-trip must preserve the full nested structure

**Edge cases**:
- Empty `fields` array
- Optional properties omitted (templatePath, icon, image, description absent)
- Validation rules array on a field (type, message, value)
- `showWhen` configuration on a field
- Adornment configuration (pre/post icon/text)

**Type coercion verification**: Explicitly test that numeric values survive the round-trip as integers/floats (not strings), and booleans survive as booleans (not strings).

**Yaml::dump() output style**: At least one test that dumps a representative config and asserts structural properties of the YAML output (e.g., field definitions are expanded not inlined, simple arrays are inlined).

### Acceptance Criteria Lesson

The `acceptance-criteria` lesson applies directly here. Your tests must verify actual data identity — that the output config is structurally identical to the input config after a full round-trip. Do not write tests that merely assert "no exception thrown" or "output is not null". Every round-trip test must compare the full output array against the full input array. Use `$this->assertEquals($input, $output)` or equivalent deep comparison.

If a round-trip produces a result that differs from the input in any way (different types, missing keys, extra keys, reordered arrays), that is a test failure, not an acceptable approximation.

## Boundaries

You do not run tests or validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits.

You do not spawn sub-agents.

## Output Format

Write your results to the handoff file path provided by the orchestrator, following the format in `.claude/templates/handoff/generator-result.md`.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.
