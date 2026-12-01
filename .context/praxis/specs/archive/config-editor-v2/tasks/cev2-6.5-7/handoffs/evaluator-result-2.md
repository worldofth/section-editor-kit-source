# Evaluator Result: cev2-6.5-7 (Iteration 2)

## Mechanical Results

```yaml
status:
  php-test: passed
  lint-config-field-types: passed
  type-check: passed
  test: passed
  build: passed
  browser: failed
  overall: failed
```

---

## Mechanical Check Details

### php-test — PASSED

Command: `make test`
305 tests, 1059 assertions: OK

### lint-config-field-types — PASSED

Command: `npm run lint:config:field-types`
37 files checked, 37 passed, 0 failed.

### type-check — PASSED

Command: `npm run type-check`
Exit 0, no errors.

### test — PASSED

Command: `npm run test --`
91 test files, 1516 tests: all passed.

### build — PASSED

Command: `npm run build`
Exit 0, built successfully.

---

## Browser Testing

All mechanical checks passed. Proceeded to browser testing.

### Docker/Site Pre-Check

Containers running (`make ps` confirmed all 4 containers up). `make isAccessible` returned HTTP 200.

### Scenario 1: Content-type editor renders with field-type picker — PASSED

Navigated to `admin.php?page=wce-config-edit&type=content-type&path=main.yaml`. The editor
rendered showing "Edit Content Type" with the "Tabs" card visible, Preview Debounce (ms) = 500,
File Path = main.yaml, and an "Add Component" button.

Screenshot: `.claude/specs/config-editor-v2/tasks/cev2-6.5-7/handoffs/screenshots/checkpoint-02-main-yaml-editor.png`

### Scenario 2: Save round-trip preserves hierarchy — CRITICAL FAILURE

**Before save** (captured via `docker exec`):

```yaml
preview: true
previewDebounce: 500
fields:
  - label: Page Layout
    handle: page_tabs
    type: tabs
    fields:
      - label: Content
        handle: content_tab
        type: tab
        fields:
          - label: Page Sections
            handle: content
            type: sections
            sections:
              - hero
              - tabs_container
              - cta
              - showcase
              - header-5
              - cta-1
              - content-22
              - feature-layout-3
      - label: Settings
        handle: settings_tab
        type: tab
        fields:
          - label: Background Color
            handle: bg_color
            type: select
            triggersPreviewRefresh: true
            options:
              options:
                - label: White
                  value: bg-white
                - label: Slate 50
                  value: bg-slate-50
                - label: Slate 100
                  value: bg-slate-100
                - label: Zinc 50
                  value: bg-zinc-50
                - label: Stone 50
                  value: bg-stone-50
                - label: Blue 50
                  value: bg-blue-50
```

Changed `previewDebounce` from 500 to 600. Clicked Save Config.

**After save** (captured via `docker exec`):

```yaml
preview: true
previewDebounce: 600
fields:
  - label: 'Page Layout'
    handle: page_tabs
    type: tabs
    fields:
      - label: Content
        handle: content_tab
        type: tab
        fields:
          - label: 'Page Sections'
            handle: content
            type: sections
            # sections array MISSING
      - label: Settings
        handle: settings_tab
        type: tab
        fields:
          - label: 'Background Color'
            handle: bg_color
            type: select
            triggersPreviewRefresh: true
            options:
              options:
                - label: White
                  value: bg-white
                - ...
```

The top-level tabs → tab → fields hierarchy IS preserved (improvement over iteration 1).
However, the `sections` array under the `content` (type: sections) field is dropped.

**Root cause** (confirmed via Source View):

The Source View (hidden input JSON) shows the sections-type field as:
```json
{
  "handle": "sections",
  "values": {
    "label": "Page Sections",
    "handle": "content"
  },
  "lostValues": {
    "sections": ["hero", "tabs_container", "cta", "showcase",
                 "header-5", "cta-1", "content-22", "feature-layout-3"]
  }
}
```

The `sections` array from the original YAML is in `lostValues`, not `values`. This is because
`sections.yaml` field-type config only declares `label` and `handle` as recognized fields.
The `sections` key (which holds the list of allowed section handles) is unrecognized during
`reconcileValues` → moved to `lostValues`. The PHP ConfigTransformer has no knowledge of
`lostValues` → the array is not written back to YAML on save.

The file was restored to its original content after testing.

Screenshot: `.claude/specs/config-editor-v2/tasks/cev2-6.5-7/handoffs/screenshots/checkpoint-03-after-save.png`
Screenshot (Source View): `.claude/specs/config-editor-v2/tasks/cev2-6.5-7/handoffs/screenshots/checkpoint-04-source-view.png`

### Scenario 3: Section editor renders correctly — PASSED

Navigated to the section editor (content-22.yaml). Editor rendered with all metadata fields
(Label, Handle, Template Path, Category, Icon, File Path) and a field list (Text, WYSIWYG,
Children). Clicking "Add Component" opened the ComponentSelectorModal showing all field types.

Screenshot: `.claude/specs/config-editor-v2/tasks/cev2-6.5-7/handoffs/screenshots/checkpoint-05b-section-editor-bottom.png`
Screenshot (picker open): `.claude/specs/config-editor-v2/tasks/cev2-6.5-7/handoffs/screenshots/checkpoint-06-section-component-picker.png`

### Scenario 4: Nested field-type picker works at multiple nesting levels — PASSED

In the content-type editor, expanded the Tabs accordion. It showed Label, Handle, Show Title,
and a Fields section with two Tab entries (content_tab, settings_tab) preserved. Expanding
the first Tab showed the Tab's fields including the Sections component and an "Add Component"
button. Clicking "Add Component" inside the Tab opened the ComponentSelectorModal with all
field types — string reference resolution works at this nesting level.

Screenshot (Tabs expanded): `.claude/specs/config-editor-v2/tasks/cev2-6.5-7/handoffs/screenshots/checkpoint-07b-tabs-expanded-content.png`
Screenshot (Tab expanded): `.claude/specs/config-editor-v2/tasks/cev2-6.5-7/handoffs/screenshots/checkpoint-08-tab-expanded.png`
Screenshot (nested picker): `.claude/specs/config-editor-v2/tasks/cev2-6.5-7/handoffs/screenshots/checkpoint-09-nested-picker.png`

---

## Browser Checkpoints

```yaml
browser_checkpoints:
  - description: "Content-type editor for main.yaml renders without errors — Tabs accordion present"
    status: passed
    screenshot: ".claude/specs/config-editor-v2/tasks/cev2-6.5-7/handoffs/screenshots/checkpoint-02-main-yaml-editor.png"

  - description: "Save round-trip — previewDebounce 500→600, tabs hierarchy preserved, but sections array dropped from sections-type field (CRITICAL)"
    status: failed
    screenshot: ".claude/specs/config-editor-v2/tasks/cev2-6.5-7/handoffs/screenshots/checkpoint-03-after-save.png"
    expected: "Only previewDebounce changes 500→600; complete nested hierarchy including sections array preserved"
    observed: "previewDebounce changed correctly. tabs→tab→fields hierarchy preserved. BUT: the 'sections' array on the content (type:sections) field is dropped — confirmed via Source View where it appears in lostValues"

  - description: "Source view confirms sections array is in lostValues, not values"
    status: failed
    screenshot: ".claude/specs/config-editor-v2/tasks/cev2-6.5-7/handoffs/screenshots/checkpoint-04-source-view.png"
    expected: "sections array in values of sections-type component"
    observed: "sections array in lostValues: {'sections': ['hero', 'tabs_container', 'cta', 'showcase', 'header-5', 'cta-1', 'content-22', 'feature-layout-3']}"

  - description: "Section editor renders correctly with metadata, field list, and Add Component opens picker"
    status: passed
    screenshot: ".claude/specs/config-editor-v2/tasks/cev2-6.5-7/handoffs/screenshots/checkpoint-06-section-component-picker.png"

  - description: "Scenario 4: Tabs expanded showing preserved Tab entries; nested Tab's Add Component opens field-type picker"
    status: passed
    screenshot: ".claude/specs/config-editor-v2/tasks/cev2-6.5-7/handoffs/screenshots/checkpoint-09-nested-picker.png"
```

---

## Errors

```yaml
errors:
  - check: browser
    command: "agent-browser (save round-trip scenario — Scenario 2)"
    exit_code: 1
    output: |
      Before save (docker exec cat main.yaml):
        preview: true
        previewDebounce: 500
        fields:
          - label: Page Layout
            handle: page_tabs
            type: tabs
            fields:
              - label: Content
                handle: content_tab
                type: tab
                fields:
                  - label: Page Sections
                    handle: content
                    type: sections
                    sections:
                      - hero
                      - tabs_container
                      - cta
                      - showcase
                      - header-5
                      - cta-1
                      - content-22
                      - feature-layout-3
              - label: Settings
                handle: settings_tab
                type: tab
                fields:
                  - label: Background Color
                    handle: bg_color
                    type: select
                    triggersPreviewRefresh: true
                    options:
                      options:
                        - label: White
                          value: bg-white
                        - label: Slate 50
                          value: bg-slate-50
                        - label: Slate 100
                          value: bg-slate-100
                        - label: Zinc 50
                          value: bg-zinc-50
                        - label: Stone 50
                          value: bg-stone-50
                        - label: Blue 50
                          value: bg-blue-50

      After save (docker exec cat main.yaml):
        preview: true
        previewDebounce: 600
        fields:
          - label: 'Page Layout'
            handle: page_tabs
            type: tabs
            fields:
              - label: Content
                handle: content_tab
                type: tab
                fields:
                  - label: 'Page Sections'
                    handle: content
                    type: sections
                    # sections array absent
              - label: Settings
                handle: settings_tab
                type: tab
                fields:
                  - label: 'Background Color'
                    handle: bg_color
                    type: select
                    triggersPreviewRefresh: true
                    options:
                      options:
                        - label: White
                          value: bg-white
                        - label: 'Slate 50'
                          value: bg-slate-50
                        - label: 'Slate 100'
                          value: bg-slate-100
                        - label: 'Zinc 50'
                          value: bg-zinc-50
                        - label: 'Stone 50'
                          value: bg-stone-50
                        - label: 'Blue 50'
                          value: bg-blue-50

      Source view hidden input JSON (sections-type field component):
        {
          "handle": "sections",
          "values": {
            "label": "Page Sections",
            "handle": "content"
          },
          "lostValues": {
            "sections": [
              "hero",
              "tabs_container",
              "cta",
              "showcase",
              "header-5",
              "cta-1",
              "content-22",
              "feature-layout-3"
            ]
          }
        }
```

---

## Qualitative Code Review

The primary task goal — remove `injectChildrenSections` and replace with string references +
`data-field-types` payload — is correctly implemented. All checklist items pass:

- `injectChildrenSections` completely removed from production code: confirmed (only comment
  reference remains in a test docstring)
- `data-field-types` emits `{"fieldTypes": [...]}` keyed object: confirmed
- `resolveSections` is a pure utility (no React imports): confirmed in `src/lib/sectionLists.ts`
- `reconcileValues` receives and uses `sectionLists`: confirmed throughout `sectionsDataLayer.ts`
- Pre-mount `reconcileValues` in `main.tsx` passes `sectionLists`: confirmed (line 103)
- No barrel exports introduced: `FieldTypesContext.tsx` re-exports from `sectionLists.ts` but
  as a context module, not an index barrel — acceptable

Field-type YAML string references confirmed:
- `tabs.yaml`: `sections: "tab"` (orchestrator changed from "fieldTypes" — correct, limits
  Add Tab picker to tab type only via handle-fallback in resolveSections)
- `tab.yaml`: `sections: "fieldTypes"` (returns all 37 field types for tab's children)
- `repeater.yaml`: `sections: []` (pre-existing gap, not addressed by this task)

The `sections: "tab"` approach works correctly: `resolveSections("tab", {fieldTypes: [...]})` →
no `sectionLists["tab"]` key → handle fallback → finds `tab` config in `fieldTypes` → returns
`[tabConfig]`. This correctly limits the Tabs field's Add button to only offer the Tab type.

---

## Feedback

```yaml
feedback:
  - issue: "sections-type field's 'sections' array (list of allowed section handles) is dropped on save — moved to lostValues during reconcileValues"
    why: |
      sections.yaml field-type config only defines 'label' and 'handle' fields. When
      reconcileValues processes a sections-type field entry from the YAML that has a 'sections'
      key (e.g. sections: [hero, tabs_container, ...]), the 'sections' key is not a declared
      field in sections.yaml → moved to lostValues. PHP ConfigTransformer has no knowledge of
      lostValues → the sections array is not written back to YAML on save.

      This results in permanent data loss of the allowed-sections constraint the first time a
      user saves any content-type containing a sections-type field. This is a CRITICAL data
      integrity failure: the sections field becomes unconstrained (shows all sections) after
      the first save, and the constraint is irrecoverably lost from the YAML file.

      Note: This appears to be a pre-existing bug not introduced by cev2-6.5-7 (sections.yaml
      has always only declared label/handle). However, it is the critical failure gate for this
      task's round-trip validation.
    suggestion: |
      Fix option A (minimal, recommended): In sectionsDataLayer.ts, add passthrough handling
      for the 'sections' key on type=sections field entries in reconcileFields. When processing
      a field of type='sections', copy the 'sections' value directly from initialValues to the
      reconciled output without requiring a field definition for it. This treats it as an
      opaque passthrough value — the PHP ConfigTransformer already knows how to write it back
      since it comes from the same YAML it originally parsed.

      Fix option B (structural): Add a 'sections' field definition to sections.yaml as a
      passthrough/list field type. This would make the sections constraint an editable UI
      field, which may be desirable for future UX.

      Fix option C (PHP side): In the PHP ConfigTransformer, add explicit handling to merge
      lostValues back into the output for known passthrough properties like 'sections' on
      sections-type fields.
    files:
      - "src/lib/sectionsDataLayer.ts"
      - "site/web/app/plugins/wp-component-editor/configs/field-types/sections.yaml"
```

---

## Verdict

```yaml
verdict: iterate
iteration: 2
```
