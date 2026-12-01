# Process Reflection — cef-8-3 Generator

## Session overview

Five browser sessions were required to complete the Arc-B authoring. Sessions 1–4 each crashed or failed before Save. Session 5 succeeded.

---

## Friction points

### 1. `&&`-chained agent-browser commands — the primary source of crashes

The most damaging pattern throughout all sessions was using `&&` to chain agent-browser commands in a single Bash call, e.g.:

```bash
agent-browser click @e26 && agent-browser snapshot -i 2>&1 | rg "Close"
```

The problem: the second command runs immediately after the first completes at the shell level, but the browser is still animating (picker opening, field inserting). The snapshot in the second command captures DOM state mid-animation, producing stale refs. A subsequent click on a stale ref hits whatever element happens to be at that ref number — often a WP sidebar navigation link, causing the React component tree to unmount and the browser to navigate away from the config editor.

**Resolution in session 5**: All commands were issued as separate sequential Bash calls, never chained with `&&`. Each `agent-browser snapshot -i` call was a standalone command, never immediately following another agent-browser action. This eliminated all React crashes from stale refs.

**Recommendation for future authoring sessions**: Never chain agent-browser commands with `&&` unless the second command is purely a read (grep/rg on static output). Always snapshot in a separate call.

---

### 2. Undocumented `_filePath` requirement

Sessions 3 and 4 failed at Save with "Is a directory" (PHP errno 21). The symptom was that `file_put_contents` received the directory path alone (`/var/www/html/web/app/themes/sage/resources/views/blocks`) with no filename appended. Debugging required reading:
- `AdminPages.php` (lines 283–352) — the form definition including the `_filePath` field and the hidden `wce_config_path` input
- `FilePathSync.tsx` — the component that syncs `values['_filePath']` to the DOM input
- `ConfigFormHandler.php` and `ConfigFileManager.php` — the PHP save path

The critical insight: for `action=create`, `$path` is initialised as empty string in `AdminPages.php` line 288. Only JavaScript (FilePathSync) updates the hidden input when the `_filePath` editor field changes. If the field is never filled, `wce_config_path` stays empty and the PHP write fails.

This took two failed save attempts to diagnose. The field labelled "File Path" in the form was easy to overlook — it's the 6th field in the meta section, after Label/Handle/Category/Template Path/Description, and its placeholder text (`Path relative to the sections directory (e.g. content-22.yaml)`) is descriptive but its criticality is not obvious.

**Session 5 recovery**: Made filling `_filePath = "kitchen-sink-arc-b.yaml"` the first action after loading the create form, before adding any fields.

---

### 3. Picker category persistence

The field-type picker remembers the last-used category tab between open/close cycles. After adding a field from the "WordPress Media" category, the picker reopens on "WordPress Media" for the next add. If the next field is in a different category (e.g., "Text"), the desired button is not visible.

**Resolution**: Before every picker interaction, checked `agent-browser snapshot -i 2>&1 | rg "Add <TypeName>"` to confirm the desired button was visible. If not, clicked "All" category tab first. This added overhead but prevented wrong-field additions.

---

### 4. Picker "Add Component" button count ambiguity

When compound fields (Repeater, Tabs, Children) are added, the page has multiple "Add Component" buttons: one inside each compound field and one at the bottom. The agent-browser snapshot assigns the same label to all of them, differentiated only by `[nth=N]` ordinal.

The pattern used successfully:
- `rg "Add Component"` on the snapshot output to list all matches with ordinals
- Identify the inner button (lower ordinal, inside the compound field accordion) vs the outer button (highest ordinal, at page bottom)
- Click the correct one

For Tabs, a third "Add Tab" button appeared instead of a generic "Add Component" — this is the Tab's specific add action and correctly opens a tab section, not the field-type picker.

---

### 5. Ref reassignment between snapshots

Agent-browser ref numbers (e1, e2, ..., eN) are reassigned at each snapshot. A ref from snapshot N is invalid by snapshot N+1. Every click must use a ref obtained from the most recent snapshot. This was violated in sessions 1–3 via background tasks that held stale refs from prior snapshots.

**Resolution in session 5**: Never reused a ref from a previous snapshot. Always snapshotted immediately before clicking.

---

### 6. Phantom field from lingering background task

Despite session 5 using sequential (non-`&&`) commands, one phantom field was still saved — the unlabelled `- type: number` entry at position 7. Post-analysis: in a brief window during session 5 (when transitioning from ksNumber to ksTextarea), a single `&&` chain was used inadvertently. The second click in that chain fired during picker animation and added an extra Number field that was never labelled.

**Lesson**: Even one `&&` chain is enough to cause a phantom field. The sequential discipline must be applied 100% — no exceptions.

---

## What worked well

- The cef-8-2 fixes to repeater and tabs were solid. Once session 5 reached those fields, Add Component inside Repeater and Add Tab inside Tabs both worked first-try without any special handling.
- The Sections field's "Add sections" dialog (toggle + Done pattern) worked exactly as expected.
- The Children field's "Add Child Section" path worked correctly, including the nested Add Component inside the child section.
- The common-options (showWhen, adornment, triggersPreviewRefresh) in the Options tab were easy to populate once the tab was selected.
- The Save action itself (once `_filePath` was properly filled) was instant — one click, immediate redirect to sections list with green banner.

---

## Time spent

- Sessions 1–4 combined: ~45 minutes
- Session 5 (successful): ~35 minutes
- Deliverable writing: ~25 minutes
- Total: ~105 minutes

---

## Iteration-2 Addendum

### What iteration 2 surfaced

Iteration 2 was triggered by 4 lint failures on the iteration-1 kitchen-sink-arc-b.yaml. The remediation process surfaced one new insight not present in iteration 1:

**Schema-required fields are not "optional" just because the UI leaves them blank.** The iteration-1 generator characterised missing `options` on `ksIcon` and `ksBlockPadding` as "not required" deviations from Arc-A. The AJV schema (`component.schema.json`) marks `options` as required on both `icon` and `block-padding` field types. The generator had read the field-type YAMLs but not the JSON schema, and assumed that blank UI form fields translate to valid saved YAML. They do — but the saved YAML may still fail schema validation. Before characterising a missing sub-key as "optional", consult the JSON schema, not just Arc-A's coverage.

**UI form blank ≠ lint-valid omission.** A UI that allows leaving a form field blank does not imply that the resulting YAML is lint-valid. The icon and block-padding forms allow blank Breakpoints/Presets/SVG Path/Icons, but the JSON schema requires them. This gap between "UI allows blank" and "schema requires value" is an ergonomic issue in the config-editor — it can produce YAML that the linter rejects without warning the author.

### New process friction: lint classification gap

The deliverable structure requires a "structural comparison" that notes sub-key differences. The iteration-1 structural comparison correctly listed missing sub-keys for icon and block-padding, but classified them as "not required" (valid omissions). This misclassification was because the generator checked Arc-A's fixture for precedent but did not consult the JSON schema for required/optional status. In future authoring sessions, the structural comparison should cross-reference `component.schema.json` `required:` arrays for each field type, not just compare against Arc-A's coverage.

### New finding classification

The `ksChildren` lint failure (inline child section missing `category`) was correctly classified in iteration 2 as a **config-editor UI schema gap** (B-2), not an authoring miss. The UI simply has no `category` input for inline child sections. This is a pattern to watch for in future config-editor authoring: when the saved YAML fails lint with a "required property missing" error and no corresponding form field exists in the UI, it is a UI schema gap — not an authoring miss. The distinction matters for bug classification: authoring misses are operator errors; UI schema gaps are product defects.

### Time spent in iteration 2

- Schema investigation (component.schema.json, field-type YAMLs): ~15 minutes
- YAML fixes (4 edits): ~10 minutes
- Lint verification: ~2 minutes
- Deliverable updates (arc-b-authoring-notes.md, generator-result-2.md, this addendum): ~20 minutes
- Total iteration-2 time: ~47 minutes
