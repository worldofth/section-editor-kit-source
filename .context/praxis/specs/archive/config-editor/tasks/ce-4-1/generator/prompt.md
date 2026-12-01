# Generator: Author content-type meta-config with dynamic section population

You are a generator implementing the content-type meta-config — a `PageTypeConfig` YAML that describes how to edit content-type configs (like `main.yaml` and `post.yaml`) using the existing React editor. You also wire PHP glue so the transfer-list field gets populated with discovered section handles at render time.

## Context Loading

Read these files before starting:

1. `site/web/app/themes/sage/config/post-types/main.yaml` — a real content-type config with tabs, preview settings, and a sections field. This is the data shape your meta-config must describe.
2. `site/web/app/themes/sage/config/post-types/post.yaml` — a simpler content-type config with just a flat sections field. Your meta-config must handle both shapes.
3. `site/web/app/plugins/wp-component-editor/configs/meta/section.yaml` — the section meta-config from Phase 3. Use this as a pattern reference for YAML structure, showWhen usage, and handle naming conventions.
4. `src/types/index.ts:1172-1180` — the `PageTypeConfig` TypeScript definition. Your meta-config's fields must produce JSON that maps to this shape.
5. `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — the existing admin pages class. You will modify `renderEditPage()` to detect config type and load the appropriate meta-config.
6. `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` — provides `listSections()` for discovering section handles.
7. `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` — JSON schema reference for field type option definitions.

Also read any lessons provided by the orchestrator.

## Implementation

### Part 1: Author the content-type meta-config YAML

Create `site/web/app/plugins/wp-component-editor/configs/meta/content-type.yaml`.

Structure it as a `PageTypeConfig` with these fields:

**Top-level fields:**

- `preview` — type: switch. Allows toggling live preview on/off.
- `previewDebounce` — type: number, with `showWhen: { field: preview, value: "true" }`. Controls the debounce interval. Note: switch fields store values as strings, so the showWhen value must be the string `"true"`, not a boolean.

**Content structure fields:**

The content-type config's primary purpose is defining which sections are available. Content-type configs support two patterns:

1. **Flat pattern** (`post.yaml`): a single `sections` type field at the top level listing available section handles.
2. **Tabbed pattern** (`main.yaml`): a `tabs` type field wrapping multiple tabs, where one or more tabs contain a `sections` type field plus optional additional fields.

The meta-config must support both patterns. The approach: include a `fields` repeater (type: repeater) that lets the developer define the content-type's field structure. Each entry in the repeater has base properties (label, handle, type) and showWhen-gated type-specific options. The relevant types for content-type configs are:

- `sections` — needs a `sections` property: a transfer-list select displaying discovered section handles. PHP populates the options dynamically at render time.
- `tabs` — needs a nested fields array for tab definitions (each tab has label, handle, type: tab, and its own fields). Use a simplified inner repeater matching the approach from the section meta-config.
- `tab` — needs a nested fields array.
- `select` — options repeater (for settings fields like `bg_color` in `main.yaml`).
- Other field types used in content-type settings tabs (text, switch, number, etc.) — include the common types a developer might use in a settings tab.

You do not need to support all 32+ field types the way the section meta-config does. Content-type configs use a much smaller subset. Focus on the types that actually appear in real content-type configs: sections, tabs, tab, select, text, switch, number, textarea. If additional types are trivial to include (no type-specific options beyond the base properties), include them.

**Handle naming convention:** Follow the same `{typeName}{PropertyName}` camelCase pattern established by the section meta-config.

**showWhen rules:** All type-conditional fields must be siblings of the `type` select within the repeater entry. Do not nest them deeper. The `showWhen` mechanism only supports single field=value conditions on sibling fields.

### Part 2: PHP glue for dynamic section population

Modify `AdminPages::renderEditPage()` to:

1. Detect whether the current page is editing a section config or a content-type config. Use the page slug or a query parameter to distinguish.
2. Load the appropriate meta-config YAML: `configs/meta/section.yaml` for sections, `configs/meta/content-type.yaml` for content types.
3. When loading the content-type meta-config, find the transfer-list select field for sections and inject its `options` array dynamically. For each discovered section (via `ConfigFileManager::listSections()` or the existing `ConfigLoader`), create an option entry: `{ label: section.label, value: section.handle }`.
4. The option injection must happen after parsing the meta-config YAML and before encoding it as JSON for the config script tag. Walk the parsed meta-config array, find the field(s) with handle matching the sections transfer-list, and set the `options.options` array.

Write PHPUnit tests for the option injection logic in the existing `AdminPagesTest.php` or a new test file if the existing one doesn't accommodate it. Test that:
- Section handles are correctly transformed into transfer-list options
- The meta-config JSON includes the populated options
- Empty section list produces empty options array (no errors)

### Part 3: Verify integration

Ensure that `AdminPages` correctly routes to the content-type meta-config when navigating to a content-type edit page. The edit link from the content-types data table should pass the correct parameters so `renderEditPage()` knows to use the content-type meta-config.

## Boundaries

You do not run tests or validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits.

You do not spawn sub-agents.

## Output Format

When you finish, return a summary following the generator result handoff format (`handoffs/generator-result.md`):

1. **What was implemented** — concise description of the changes
2. **Files changed** — list of file paths with brief descriptions
3. **Deviations** — whether you deviated from the task plan, and why
4. **Lessons applied** — for each prescribed lesson, how it influenced your decisions

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.
