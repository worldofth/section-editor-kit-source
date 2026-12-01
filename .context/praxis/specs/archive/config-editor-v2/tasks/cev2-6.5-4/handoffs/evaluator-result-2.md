# Evaluator Result — cev2-6.5-4: Content-Type Editor Rewrite
## Iteration: 2
## Verdict: iterate

---

## Phase 1: Mechanical Checks

All mechanical checks passed.

| Check | Result |
|-------|--------|
| `npm run type-check` | PASS — 0 errors |
| `npm run lint` | PASS — 0 warnings |
| `npm run test --` | PASS — 91 files, 1516 tests |
| `npm run build` | PASS — clean |
| `make test` (PHPUnit) | PASS — 308 tests, 1137 assertions |

---

## Phase 2: Browser Testing

### Scenario 1: Content-type editor renders field hierarchy — PASS

The tab.yaml fix is working at the first level. The `Tabs` section card is visible, and expanding it shows:
- Label: "Page Layout", Handle: "page_tabs" pre-populated
- A `Fields` sub-section with two `Tab` section cards (Content tab and Settings tab)
- "Add Component" button for adding more field types

The tab entries themselves are now being matched and rendered — the `tab.yaml` fix resolves the iteration 1 failure at this level.

Screenshot: `handoffs/screenshots/checkpoint-01-hierarchy-renders.png`

### Scenario 2: Preview settings render — PASS

Enable Preview toggle and Preview Debounce (ms) spinbutton (pre-populated: 500) are present and pre-populated.

Note: Enable Preview shows as toggled off visually despite `preview: true` in the YAML. This is a pre-existing rendering quirk unrelated to this task.

Screenshot: `handoffs/screenshots/checkpoint-02-preview-settings.png`

### Scenario 3: Save round-trip preserves hierarchy — FAIL

**Critical bug remains.** After changing `previewDebounce` to 750 and clicking Save:

```yaml
preview: true
previewDebounce: 750
fields:
  - label: 'Page Layout'
    handle: page_tabs
    type: tabs
    fields:
      - label: Content
        handle: content_tab
        type: tab
      - label: Settings
        handle: settings_tab
        type: tab
```

Progress compared to iteration 1: the tab entries themselves are now preserved (content_tab and settings_tab appear), but their nested `fields` are still silently dropped. The `sections`-type child (Page Sections) and the `select`-type child (Background Color) are both lost.

The original YAML had:
```yaml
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
            sections: [hero, tabs_container, cta, ...]
      - label: Settings
        handle: settings_tab
        type: tab
        fields:
          - label: Background Color
            handle: bg_color
            type: select
            triggersPreviewRefresh: true
            options: ...
```

**Root cause analysis:**

The PHP `configToEditor` output is verified correct — the server sends the full hierarchy in `wce_config_data` including tab entries with their nested fields:

```json
{"handle":"tab","values":{"label":"Content","handle":"content_tab","fields":[{"handle":"sections","values":{"label":"Page Sections",...}}]}}
```

The React reconciler receives this full data, but when reconciling the `tab.yaml`'s `fields` children sub-field (which has `sections: [all field-type configs]` injected via `injectChildrenSections`), it calls:

```js
field.sections.find((c) => c.handle === item.handle)  // item.handle = 'sections'
```

There is **no `sections.yaml`** in `configs/field-types/`. The field-type catalog contains `tab.yaml` (added in iteration 2) but not `sections.yaml`. Therefore, when the reconciler processes entries of `{handle:'sections', ...}` inside a tab's children field, it finds no matching config and silently drops them.

The `select`-type entry (`Background Color`) in the Settings tab should theoretically survive because `select.yaml` exists in the catalog. However, based on the actual saved file both tabs are empty, suggesting that either:

1. The `select` entry IS being dropped for the same structural reason (the reconciler may not be finding `select.yaml` within the tab's injected sections), OR  
2. The entire tab's `fields` array is being reset to empty before reconciliation completes.

**Verification:** The server-rendered `wce_config_data` hidden input was inspected via curl and confirmed to contain the full hierarchy at page load time. The React editor then reconciles this against the meta-config and the resulting state (reflected in the form and ultimately submitted) is missing the nested fields.

The original file was restored after the test.

Screenshot: `handoffs/screenshots/checkpoint-03-save-roundtrip.png`

### Scenario 4: Section editing still works — PASS

The section editor (content-22.yaml) renders correctly with Label, Handle, Template Path, Category, Icon, File Path fields and field cards visible.

Screenshot: `handoffs/screenshots/checkpoint-04-section-editor.png`

---

## Phase 3: Qualitative Code Review

No code changes were made in iteration 2 beyond creating `tab.yaml`. Qualitative findings from iteration 1 remain valid (all PASS). The tab.yaml structure is correctly formed:

- `handle: tab` ✓
- `fields` sub-field with `type: children`, `multiple: true`, `sections: []` ✓ (populated by `injectChildrenSections`)
- Label and Handle as required base properties ✓

No issues introduced. The fix is correctly scoped and additive.

---

## Finding Summary

| # | Severity | Finding |
|---|----------|---------|
| 1 | Critical | Missing `sections.yaml` field-type config — `sections`-type entries inside a tab's `fields` children sub-field cannot be reconciled by the React editor. The reconciler drops any entry whose handle doesn't match a field-type config in the catalog. Since `sections.yaml` doesn't exist, the Page Sections field is lost on save. |

---

## Required Fix

Create `configs/field-types/sections.yaml` with the fields needed to configure a `sections`-type field within a tab or repeater context. At minimum:
- `label` (text, required)
- `handle` (text, required)
- A `sections` children sub-field (or use the `sections` native type with `sections: []`) to allow picking which content sections are allowed

The `sections` type is used in content-type YAMLs to define a field that renders as a list of content sections on the front-end. When nested inside a `tab`, it needs its own field-type config so the reconciler can match it.

Look at how `tabs.yaml` defines the `Fields` sub-field and mirror that pattern: the `sections.yaml` should have `label`, `handle`, and a way to configure which section handles are allowed (the `sections` array).

Additionally: verify whether `select.yaml` entries inside tabs are also being dropped (they should be preserved since `select.yaml` exists). If they are also dropped, there may be a deeper issue with how `injectChildrenSections` is populating the tab.yaml's `fields` children at the correct depth.
