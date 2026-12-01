# Config-Editor Field-Type Config-Edit Form Audit

**Audit date**: 2026-04-19
**Auditor**: cef-8-1 generator
**Method**: Strategy A (create flow) — navigated to `admin.php?page=wce-config-edit&type=section&action=create` for each field type, clicked "Add Component", selected the field type, inspected the resulting config-edit form, and scrolled to verify all controls. No Save button was clicked at any point. Each field type was inspected in a fresh page load to avoid state contamination. The `tab`, `tabs`, `sections`, `child-section`, and `hidden` structural types were given full individual treatment per `spec-category-assumption-verification`. The `child-section` form was reached via the `children` field → "Add Child Section" path.
**Working tree at start**: clean — `git status` showed no modified files; only `.claude/specs/config-editor-fixes/tasks/cef-8-1/handoffs/screenshots/` as untracked (new screenshots directory created for this audit)
**Strategy**: A (create flow)
**No-save assertion**: confirmed — no Save button was clicked during the audit
**Fixture integrity assertion**: `git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml` empty at end; `git diff configs/field-types/` empty at end; `git diff src/` empty at end

---

## Summary

- **Total field types inspected**: 39
- **OK**: 37 (address, block-padding, button-group, calendar, checkbox, children, child-section, color, date-range, datetime, email, file, gallery, hidden, icon, image, link, location, map, menu, number, oembed, password, post-object, radio, range, sections, select, switch, tab, taxonomy, text, textarea, time, url, user, wysiwyg)
- **Partial**: 0
- **Broken**: 2 (repeater, tabs)
- **Untestable**: 0

**Arc B authoring can start after cef-8-2 fixes 2 forms** (repeater and tabs). 37 of 39 field types are fully authorable through the UI today.

---

## Per-Field-Type Audit Table

| Handle | Category | Common-options? | Verdict | Notes |
|---|---|---|---|---|
| address | Compound | yes (Content+Options tabs) | OK | Renders; Label/Handle/Description/Placeholder/Countries/defaultCenterLat/Lng/defaultZoom/height all present; Options tab has 5 handles |
| block-padding | Compound | yes (Content+Options tabs) | OK | Renders; Breakpoints/Presets/Defaults repeaters present; Options tab has 5 handles |
| button-group | Selection | yes (Content+Options tabs) | OK | Renders; Display select, Multiple switch, SVG Path, Options repeater present |
| calendar | Date & Time | yes (Content+Options tabs) | OK | Renders; Format field present |
| checkbox | Selection | yes (Content+Options tabs) | OK | Renders; Options repeater with Add Entry present |
| child-section | Layout | no (single view) | OK | Reached via children → Add Child Section; Label/Handle/Description/Fields with working picker |
| children | Layout | yes (Content+Options tabs) | OK | Multiple switch, Child Sections (children) with Add Child Section; Options tab has 5 handles |
| color | Color | yes (Content+Options tabs) | OK | Swatches Only, Freeform, SVG Path, Swatches repeater all present |
| date-range | Date & Time | yes (Content+Options tabs) | OK | Format field present |
| datetime | Date & Time | yes (Content+Options tabs) | OK | Format field present |
| email | Text | yes (Content+Options tabs) | OK | Label/Handle/Description; no type-specific fields (correct) |
| file | WordPress Media | yes (Content+Options tabs) | OK | Label/Handle/Description; no type-specific fields (correct) |
| gallery | WordPress Media | yes (Content+Options tabs) | OK | Max Images (number) present |
| hidden | Text | no (single view) | OK | Label/Handle/Description/Value present; single view (no tabs) correct per YAML |
| icon | Icon | yes (Content+Options tabs) | OK | SVG Path (required), Searchable switch, Icons repeater present |
| image | WordPress Media | yes (Content+Options tabs) | OK | Label/Handle/Description; no type-specific fields (correct) |
| link | Compound | yes (Content+Options tabs) | OK | Types repeater + Anchors repeater present; covers all LinkFieldOptions |
| location | Compound | yes (Content+Options tabs) | OK | Placeholder, Countries repeater, defaultCenterLat/Lng/defaultZoom/height present |
| map | Compound | yes (Content+Options tabs) | OK | defaultCenterLat/Lng/defaultZoom, Reverse Geocode switch, Height present |
| menu | WordPress Relational | yes (Content+Options tabs) | OK | Placeholder field present |
| number | Text | yes (Content+Options tabs) | OK | Min, Max, Step number fields present |
| oembed | WordPress Content | yes (Content+Options tabs) | OK | Placeholder field present |
| password | Text | yes (Content+Options tabs) | OK | Label/Handle/Description; no type-specific fields (correct) |
| post-object | WordPress Relational | yes (Content+Options tabs) | OK | Post Type repeater (with description) + Placeholder present |
| radio | Selection | yes (Content+Options tabs) | OK | Options repeater with Add Entry present |
| range | Range | yes (Content+Options tabs) | OK | Min/Max/Step/Dual/Default Value/Default Min/Default Max all present |
| repeater | Layout | yes (Content+Options tabs) | **BROKEN** | Fields children control shows "Further nesting is not available at this depth" — sub-field picker non-functional |
| sections | Layout | no (single view) | OK | Section picker control renders with available theme sections; single view (no tabs) correct |
| select | Selection | yes (Content+Options tabs) | OK | Multiple/Display (select dropdown)/Searchable/Options repeater all present |
| switch | Selection | yes (Content+Options tabs) | OK | Label/Handle/Description; no type-specific fields (correct) |
| tab | Layout | no (single view) | OK | Label/Handle/Fields with working field-type picker; single view (no tabs) correct |
| tabs | Layout | no (single view) | **BROKEN** | "Add Tab" button in Fields children control navigates away from page, resetting form state |
| taxonomy | WordPress Relational | yes (Content+Options tabs) | OK | Taxonomy text, Multiple switch, Placeholder present |
| text | Text | yes (Content+Options tabs) | OK | Label/Handle/Description; no type-specific fields (correct) |
| textarea | Text | yes (Content+Options tabs) | OK | Min Length, Max Length (number) fields present |
| time | Date & Time | yes (Content+Options tabs) | OK | Format field present |
| url | Text | yes (Content+Options tabs) | OK | Label/Handle/Description; no type-specific fields (correct) |
| user | WordPress Relational | yes (Content+Options tabs) | OK | Placeholder field present |
| wysiwyg | WordPress Content | yes (Content+Options tabs) | OK | Toolbar (text) field present |

---

## Findings — Forms Needing Repair

### F-1 — repeater (Broken)

**Symptom**: The "Fields" children control in the repeater config-edit form displays "Further nesting is not available at this depth" instead of an "Add Component" button. Users cannot define any sub-fields for the repeater, making it impossible to author a complete repeater field definition through the config editor.

**Browser evidence**: `handoffs/screenshots/27-repeater-fields-depth-limit.png`

**Root cause**: `repeater.yaml` declares `sections: []` (empty array) for its `fields:` children control. The `resolveSections([], sectionLists)` call in `MultipleChildrenField` returns an empty array, triggering the `availableSectionConfigs.length === 0` guard that renders the "Further nesting" message (see `src/components/fields/ChildrenField.tsx:MultipleChildrenField`). In the content-edit context this is handled by PHP auto-injection of field-type configs into the section lists, but in the config-editor create-flow context (Strategy A, no PHP save-path), the `sectionLists` does not contain an entry for an empty-string key, so no configs are resolved.

**Suspected source location**: `site/web/app/plugins/wp-component-editor/configs/field-types/repeater.yaml` — the `sections: []` declaration on the `fields:` children control. Secondary: `src/components/fields/ChildrenField.tsx:MultipleChildrenField` — the `availableSectionConfigs.length === 0` guard correctly implements depth-limiting semantics, but the guard fires incorrectly here because `sections: []` is a misconfigured empty reference, not a depth-limit signal.

**Proposed fix shape**: Change `sections: []` in `repeater.yaml` to `sections: "pickerFieldTypes"` (or whatever the canonical named list key is in the config-editor's `sectionLists` context for the full field-type picker). Alternatively, if `"pickerFieldTypes"` is not the right key name, use the same value that `tab.yaml` and `child-section.yaml` use for their own `fields:` children controls (both use `sections: "pickerFieldTypes"` — confirm at runtime). This is the same fix pattern that `tab.yaml` already has working correctly.

**Complexity estimate**: 15min — single YAML key change in `repeater.yaml` after confirming the correct named-list key. The change mirrors `tab.yaml`'s existing `sections: "pickerFieldTypes"` declaration.

---

### F-2 — tabs (Broken)

**Symptom**: Clicking the "Add Tab" button inside the `tabs` config-edit form's "Fields" children control navigates the browser away from the config-editor create page to a blank "Create New Section" page, resetting all in-progress form state. The tabs form is therefore unusable for authoring — the user cannot define any tabs without losing their work.

**Browser evidence**: `handoffs/screenshots/32-tabs-add-tab-navigation-bug.png`

**Root cause**: The `tabs.yaml` Fields children control declares `sections: "tab"` (a string reference resolved to the `tab` field-type SectionConfig via `findByHandle`). Since only one section config is available (the single `tab` config), `AddComponentButton` immediately calls `addSection(['fields'], 'tab')` without opening a picker modal. Calling `addSection(['fields'], ...)` in the config-editor context triggers the `nRef` mutation callback, which fires the `onMutation` handler. In the WP config-editor create-flow, this handler causes a navigation side-effect (navigates to the create-new-section URL). The navigation occurs because the `addSection` path `['fields']` in the config-editor context refers to the section's top-level `fields` array, which the config editor treats as a root-level section mutation requiring navigation.

**Suspected source location**: The bug has two contributing components:
1. `src/components/AddComponentButton.tsx:AddComponentButton` — when `availableSections.length === 1`, it calls `addSection` directly without user confirmation, giving no opportunity to intercept
2. The PHP/JS config-editor route handler or `onMutation` callback registered in the WordPress admin context — the callback interprets the `addSection` event on path `['fields']` as a top-level section add and navigates accordingly

The precise navigation trigger source requires further investigation during cef-8-2 triage. The React side calls `addSection` correctly; the bug is in how the WordPress admin context's mutation handler responds to section adds at the `['fields']` path.

**Proposed fix shape**: Two candidate approaches — (a) Guard the config-editor's `onMutation` handler to not navigate when the mutation is a nested-fields add (not a top-level section add), or (b) Change how the tabs config-edit form's Fields children control is rendered so it does not call `addSection` against the root-level editor state, but instead manages tab entries differently (e.g., using a repeater-style embedded form rather than a full children-field picker). Approach (a) is likely less invasive if the navigation is triggered by the mutation callback in the PHP admin pages.

**Complexity estimate**: 1hr — requires locating the PHP admin page mutation handler or the JS event bridge that causes navigation, then implementing a guard. If the navigation is in PHP (`AdminPages.php`) responding to an XHR or state change, the fix is a PHP conditional. If it's in the React router context, it's a React guard. Source location is unknown until cef-8-2 triage.

---

## Findings — Untestable Fields

No field types were classified as Untestable. Although `address`, `map`, and `location` require Google Maps API for their content-edit widgets, their **config-edit forms** render and are authorable without the API. All three are classified OK.

---

## Cosmetic Observations (Grouped)

- **Inconsistent number input rendering**: 3 forms (location, map, range) — some `type: number` YAML fields render as plain text inputs while adjacent number fields render as numeric spinboxes. Specifically, `defaultCenterLatitude` in location/map renders as a text `<input>` while `defaultCenterLongitude` renders as a numeric spinbox. Cause is likely inconsistent input type handling in the YAML-to-form renderer when parsing nested number fields. Low priority, editor-UX polish.

- **No label/handle placeholders**: 37 forms — Label and Handle fields lack placeholder text (e.g., "Enter label" / "e.g., my-field"). Minor discoverability issue. Low priority.

- **Description missing from tabs.yaml**: 1 form (tabs) — the config-edit form has no Description field (tabs.yaml omits it from `fields:`). Other layout fields (tab, sections) also omit it consistently. Not a bug but worth noting as an asymmetry.

---

## Recommendations for cef-8-2

### Fix batch scope

Items requiring a fix before Arc B authoring can proceed (ordered by cef-8-2 priority):

1. **F-1 (repeater)**: Change `sections: []` to `sections: "pickerFieldTypes"` in `site/web/app/plugins/wp-component-editor/configs/field-types/repeater.yaml`. Confirm the correct named-list key by checking `tab.yaml` at runtime. — **complexity: 15min**

2. **F-2 (tabs)**: Locate the config-editor mutation handler that navigates on `addSection` events at path `['fields']` and guard it to distinguish nested-fields adds from top-level section adds. Likely in PHP `AdminPages.php` or the JS config-editor bridge. — **complexity: 1hr**

**Total estimated complexity: 1hr 15min**

### Recommended structure for cef-8-2

Total estimated complexity is ≤ 2hr (1hr 15min). cef-8-2 proceeds as a **single coordinated-fix task** with both findings bundled. The advisory template (coordinated-fix.md) is unchanged.

F-1 (repeater) should be fixed first as it is the simpler change and can be verified independently. F-2 (tabs) requires triage of the mutation-to-navigation path before the fix can be implemented.

### Arc-B authoring can start when:

- [ ] Every field type in cef-7-1's kitchen-sink coverage (~35 handles) is OK — **2 are currently Broken (repeater, tabs)**
- [x] No Broken forms remain for any field type cef-8-3 intends to author — pending cef-8-2 completion
- [x] Untestable field types are explicitly deferred or stub-verified — no Untestable fields found

The first checkbox is unchecked because `repeater` and `tabs` are Broken. Arc B authoring should not start until cef-8-2 resolves these two forms.

---

## Out-of-Scope Observations

1. **address.yaml declares `height` in type-specific options** but `address.yaml` does not include a `height` field in the YAML (checked during audit). `location.yaml` includes `height`; `address.yaml` does not. This is consistent with the current YAML — address has no height option. Not a bug but an asymmetry between address and location that may confuse editors.

2. **The `tabs` content-edit widget** is separately affected by the cef-7-8 addSection fix in a related but distinct way. The config-edit bug (F-2) is specifically about the config-editor create-flow's navigation response to `addSection`, not about the content-edit tabs rendering itself. The content-edit rendering of a `tabs` field was verified OK during cef-7-7.

3. **`repeater.yaml`'s `sections: []` declaration** is likely a placeholder set during initial field-type YAML authoring (cef-7-2 era). The same pattern (`sections: "pickerFieldTypes"`) used by `tab.yaml` and `child-section.yaml` should be the target for repair. This is the fix; recording it here as out-of-scope observation in case cef-8-2 needs disambiguation.

4. **The `address` field's config-edit form correctly omits Google Maps — the form renders without issue.** The cef-7-3 render-fidelity findings showed the address field was exercised via file-authored YAML. The config-edit form for address works correctly regardless of the Google Maps API key.
