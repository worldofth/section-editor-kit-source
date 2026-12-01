# Generator: Recursive nesting for tabs and repeater field types

You are a generator implementing recursive nesting for the tabs and repeater field types in the config editor. Users should be able to add a tabs or repeater field type, and within each tab or repeater, use the field-type picker modal to add nested field types.

## Predecessor Output

### cev2-4-1: Section config editing wiring

**Read the cev2-4-1 generator-result handoff** at `.claude/specs/config-editor-v2/tasks/cev2-4-1/handoffs/` (find the latest `generator-result-*.md`) to understand what was actually built and how the data flows. The plan predicted that cev2-4-1 would wire field-type configs through the existing React pipeline, but the implementation may have deviated.

**Critical**: Read the current state of these files before making changes — do not assume original contents:

- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — how field-type configs are passed to React
- `src/main.tsx` — how the editor mounts with config
- `src/contexts/ConfigContext.tsx` — how section configs are resolved
- `src/components/ComponentList.tsx` — how sections render as accordions
- `src/components/fields/SectionsField.tsx` — how sections field wraps ComponentList

## What to Implement

### 1. Understand the existing recursive nesting pattern

Read these files to understand how recursion already works in the content editor:

- `src/components/fields/ChildrenField.tsx` — the key recursive component. ChildrenField renders a ComponentList (or single ComponentBody), which renders ComponentCards, which render FieldRenderer, which can render another ChildrenField. This is the recursion loop.
- `src/components/ComponentList.tsx` — each nested ComponentList creates its own independent DndContext, preventing cross-level drag interference.
- `src/components/fields/RepeaterField.tsx` — manages internal Entry[] with `_id` identifiers, supports minEntries/maxEntries, collapsible entries.

### 2. Modify tabs and repeater field-type YAMLs

The current tabs.yaml and repeater.yaml (from Phase 1) have a placeholder `fields` repeater with basic label/handle/type text subfields. This placeholder needs to be replaced with a proper recursive structure that uses the field-type picker.

Read the current state of:
- `site/web/app/plugins/wp-component-editor/configs/field-types/tabs.yaml`
- `site/web/app/plugins/wp-component-editor/configs/field-types/repeater.yaml`

The `fields` entry in each YAML needs to change from `type: repeater` (with text subfields) to a type that triggers the recursive ComponentList/ChildrenField flow. The exact type depends on how cev2-4-1 structured the data — it may be `type: children` or `type: sections`. Read the current code to determine which type triggers the correct rendering path.

Conceptual before/after (pseudocode — verify against actual code):

```yaml
# Before (Phase 1 placeholder):
- handle: fields
  type: repeater
  fields:
    - { handle: label, type: text }
    - { handle: handle, type: text }
    - { handle: type, type: text }   # <-- plain text, no picker

# After (recursive):
- handle: fields
  type: children          # or: sections — check which triggers ComponentList
  sections: [...]         # available field-type configs for the nested picker
```

**For tabs**: The tabs field type has a special structure. Each tab needs:
- Tab label (text)
- Tab handle (text)
- A nested field list for the tab's content fields

This means tabs likely needs a repeater-like structure where each entry represents a tab, and within each tab entry there's a children/sections field for subfields. Read the existing tabs YAML and the ChildrenField/RepeaterField code to determine the best structure.

**For repeater**: Simpler than tabs — the repeater's subfield definition is a single nested field list. The repeater field-type YAML needs a children/sections field where users can define what fields each repeater entry will contain.

### 3. Verify recursive rendering works

After modifying the YAMLs, the rendering flow should be:
1. User adds a "Tabs" field type from the modal
2. Tabs accordion card renders, showing the tab definition area
3. Within the tab definition, user can add tabs (each with label, handle)
4. Within each tab, an "Add Field" button opens the field-type picker modal
5. Selecting a field type within a tab adds a nested accordion card
6. The nested accordion renders that field type's configuration form

The same pattern applies for Repeater: add a Repeater field type → its accordion shows a subfield definition area → "Add Field" opens the field-type picker → nested field types render their forms.

### 4. Key constraints

- **Independent DnD contexts**: Each nesting level must have its own DndContext. ComponentList already does this — verify it works at deeper nesting levels.
- **No new components unless necessary**: The existing ChildrenField → ComponentList → ComponentCard → FieldRenderer recursion should handle this. Only create new components if the existing pattern genuinely can't accommodate the tabs/repeater structure.
- **Don't break the content editor**: The content editor uses the same components. Changes must be backwards-compatible.
- **Don't touch the ConfigTransformer**: Save/load round-trip is Phase 5.

### 5. Tests

Write or update tests for:
- Tabs field-type rendering with nested fields
- Repeater field-type rendering with nested fields
- Verify existing ChildrenField tests still pass
- Verify existing ComponentList tests still pass

Follow existing test patterns in the same directories.

## Acceptance Criteria

1. Adding a "Tabs" field type shows the tab definition structure
2. Within each tab, the field-type picker modal can be opened and field types added
3. Nested field types render their configuration forms correctly
4. Adding a "Repeater" field type shows the subfield definition area
5. Within the repeater, field types can be added via the picker modal
6. Drag-and-drop works independently at each nesting level
7. Existing content editor functionality is not broken

## Process Reflection

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `handoff/process-reflection.md`.

## Output Format

When you finish, write your result to the handoff file path provided by the orchestrator, following the generator result format in `templates/handoff/generator-result.md`.
