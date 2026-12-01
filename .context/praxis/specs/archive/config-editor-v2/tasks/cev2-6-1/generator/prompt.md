# Generator: Content-Type Section Picker with Multi-Select Modal

You are a generator implementing the content-type editing experience for the config editor v2. This task replaces the current meta-config-driven content-type editor with a multi-select section picker that uses the ComponentSelectorModal in multi-select mode.

## Scope

This task covers the full vertical slice of content-type editing:

1. PHP changes to AdminPages to pass discovered sections (as `SectionConfig[]`) to the React editor instead of the meta-config YAML
2. React component for the content-type editor that renders top-level settings (preview switch, debounce number) and a section picker using the multi-select modal
3. ConfigTransformer updates for the content-type path to handle the new data shape (selected section handles as a flat list rather than the current nested form structure)
4. Tests for both React components and PHP transformer changes

What you do NOT build: the fancy removable card list with drag-and-drop reordering and inline delete confirmation. That is cev2-6-2. For now, display selected sections as a simple list with a remove button. The card list component will replace this in the next task.

## Predecessor Output

### Multi-select modal (cev2-3-1)

The ComponentSelectorModal at `src/components/ComponentSelectorModal.tsx` already supports multi-select mode. Its props interface:

```typescript
interface ComponentSelectorModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  availableSections: SectionConfig[]
  onSelect: (config: SectionConfig) => void
  mode?: 'single-select' | 'multi-select'
  onDone?: (handles: string[]) => void
  initialSelection?: string[]
}
```

In multi-select mode: cards toggle selection on click, a Done button shows count and fires `onDone` with the selected handles array, and `initialSelection` pre-populates the selection state. The selection resets via a `useEffect` when `open` and `mode` change.

### ConfigTransformer (cev2-5-1)

The ConfigTransformer at `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` was updated to use direct handles (e.g., `min`, `max`, `step`) instead of namespace-prefixed handles (e.g., `numberMin`, `numberMax`). The content-type path exists but is thinly tested — the Phase 5 review flagged this as a gap. Key methods:

- `editorToConfig($editorData, $configType)` — lines 36-66, content-type branch at lines 52-57
- `configToEditor($configData, $configType)` — lines 79-106, content-type branch at lines 97-99

The content-type branch currently processes the editor data through the same `transformFieldsToConfig` / `transformFieldsToEditorLegacy` pipeline as sections, which handles the nested form structure from the old meta-config approach. This needs to change for the new flat handle-list approach.

### AdminPages content-type branch

`site/web/app/plugins/wp-component-editor/includes/AdminPages.php`:

- `renderEditorPage()` (lines 194-263): The content-type branch at lines 196-198 loads `configs/meta/content-type.yaml` and calls `injectSectionOptions()`. This is the code path to replace.
- `injectSectionOptions()` (lines 287-308): Calls `listSections()` to get available sections, builds option arrays, and injects them into the meta-config's `sectionsOptions` fields via `populateSectionsOptionsRecursive()`.
- The form posts to `ConfigFormHandler::handleSubmission()` which reads `wce_config_type` and passes it to the transformer.

### Expected output format

Read `site/web/app/themes/sage/config/post-types/main.yaml` to see the target YAML format. A content-type YAML has top-level scalars (`preview`, `previewDebounce`) and a `fields` array. Within `fields`, a `type: sections` entry contains a `sections` array of handle strings. The content-type editor must produce this exact structure on save.

### Current content-type meta-config

Read `site/web/app/plugins/wp-component-editor/configs/meta/content-type.yaml` to understand what the current approach looks like. The top-level settings (preview switch at line 39, previewDebounce number at line 44) need to be preserved in the new approach — they become standalone form fields outside the section picker.

## Implementation Guide

### PHP: AdminPages changes

The content-type branch in `renderEditorPage()` currently loads the meta-config YAML and injects section options. Replace this with:

1. Call `$this->fileManager->listSections()` to get available section configs (each with handle, label, icon, description, category)
2. Convert these to the `SectionConfig` shape that the React `ComponentSelectorModal` expects
3. Pass the available sections as a separate JSON-encoded data attribute or hidden input, so the React app can use them as `availableSections` for the modal
4. Keep the existing `wce_config_data` hidden input for the editor's initial values (the saved content-type config transformed to editor format)
5. Keep the existing form structure (action, nonce, config type, path inputs)

Read the section editing path in `renderEditorPage()` (lines 200-215) to see how field-type configs are already passed to React for the section editor. The content-type editor needs a similar pattern but passing section configs instead of field-type configs.

### PHP: ConfigTransformer content-type path

The content-type transformer path needs updating for the new data shape. The editor will send:

```json
{
  "preview": true,
  "previewDebounce": 500,
  "sections": ["hero", "cta", "showcase"]
}
```

And the transformer must produce:

```yaml
preview: true
previewDebounce: 500
fields:
  - label: Page Sections
    handle: content
    type: sections
    sections:
      - hero
      - cta
      - showcase
```

The reverse direction (`configToEditor`) must extract the sections array from the YAML's `fields` entries and produce the flat editor shape.

Read the existing content-type transformer code carefully before modifying it. The `editorToConfig` and `configToEditor` methods both have content-type branches that need updating.

Also update or add PHP tests in `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php` for the content-type round-trip. The Phase 5 review noted this path has minimal test coverage (1 test, simple text only). Add tests covering:

- Content-type with multiple sections
- Content-type with preview/debounce settings
- Round-trip: editor format -> config -> editor format produces identical output

### React: Content-type editor component

Create a content-type editor component (or modify the existing editor to handle content-type mode). The component needs:

1. Top-level settings fields: a switch for `preview` and a number input for `previewDebounce` (conditionally visible when preview is enabled)
2. An "Add Sections" button that opens the `ComponentSelectorModal` in multi-select mode
3. A simple display of currently selected sections (label and handle) — this will be replaced by the card list in cev2-6-2
4. A remove button per section in the simple list
5. State management: selected section handles as an array, synced with the modal's `initialSelection` on reopen

The component receives `availableSections` (all discovered sections) and `initialValues` (the saved content-type config in editor format) from the PHP-rendered page data.

Read how the existing section editor initialises from page data. The content-type editor follows the same pattern but with different data shapes.

### React: Form submission integration

The content-type editor must sync its state to the hidden `wce_config_data` input on the form. Read `src/components/ConfigProvider.tsx` or wherever the current section editor writes its state to the hidden input — the content-type editor needs the same mechanism.

The hidden input receives JSON matching the editor format described above. On form submit, the PHP `ConfigFormHandler` reads this JSON and passes it to `ConfigTransformer::editorToConfig($data, 'content-type')`.

### Tests

Write React tests for the content-type editor component:

- Renders top-level settings (preview switch, debounce field)
- Opens modal in multi-select mode when "Add Sections" is clicked
- Displays selected sections after modal Done callback
- Removes a section from the list
- Syncs initial selection to modal on reopen

Write PHP tests in `ConfigTransformerTest.php` for the content-type path as described above.

## Key Files to Read Before Starting

The line numbers cited throughout this prompt (e.g., AdminPages lines 194-263, ConfigTransformer lines 36-66) are reference points from when the prompt was authored. They may have shifted due to prior task commits. Always verify against the actual code — read each file fresh and locate the relevant methods by name, not by line number.

Read the current state of these files before making changes — do not assume original contents:

- `src/components/ComponentSelectorModal.tsx` — multi-select modal API
- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — content-type rendering branch, section rendering branch (for reference)
- `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` — content-type transformer methods
- `site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php` — form submission flow
- `site/web/app/plugins/wp-component-editor/configs/meta/content-type.yaml` — current meta-config structure
- `site/web/app/themes/sage/config/post-types/main.yaml` — expected output format
- `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php` — existing transformer tests
- `src/components/ConfigProvider.tsx` or the mechanism that syncs editor state to the hidden form input
- The section editor's initialisation path in the React app — how it reads page data and bootstraps

## Boundaries

You do not build the drag-and-drop reorderable card list with inline delete confirmation. That is cev2-6-2. Use a simple list display with remove buttons for now.

You do not modify the ComponentSelectorModal itself. It already has multi-select mode from cev2-3-1.

You do not run tests or validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits.

You do not spawn sub-agents.

## Output Format

When you finish, write your result to the handoff file following the generator result format at `.claude/templates/handoff/generator-result.md`:

1. What was implemented — concise description of the changes
2. Files changed — list of file paths with brief descriptions
3. Deviations — whether you deviated from the task plan, and why
4. Lessons applied — for each prescribed lesson, how it influenced your decisions

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.
