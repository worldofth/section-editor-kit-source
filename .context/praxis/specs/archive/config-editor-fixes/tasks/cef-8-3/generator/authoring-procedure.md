# Authoring Procedure — cef-8-3

Runbook for authoring the kitchen-sink-arc-b section through the WCE config-editor UI.

## Repository-specific paths

- **Target save path** — `site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml` (does not exist at start; created by the config editor's Save action)
- **Arc-A reference fixture** — `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml` (READ-ONLY — do not modify)
- **Arc-A Blade consumer** — `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` (READ-ONLY)
- **Config-editor create URL** — `https://<domain>/wp/wp-admin/admin.php?page=wce-config-edit&type=section&action=create` where `<domain>` is `wordpress.domain` from `.claude/config/commands.json`
- **Main content-type config** — `site/web/app/plugins/wp-component-editor/configs/content-types/main.yaml` (may need registration entry for the new section; verify before editing)
- **Field-type YAMLs** — `site/web/app/plugins/wp-component-editor/configs/field-types/` (read-only during this task)
- **Login flow** — `.claude/config/commands.json` → `browser-testing.wp-login-flow`

## Step 0 — Prerequisites

1. `git status` shows a clean working tree (aside from expected untracked task-folder items).
2. Docker running — `make ps`; if not, `make up` then `make isAccessible`.
3. Record the clean-working-tree assertion in the deliverable's Method section.
4. Confirm `kitchen-sink-arc-b.yaml` does NOT already exist at `site/web/app/themes/sage/resources/views/blocks/` (`ls` it; expected: no match). If it does exist from a prior failed iteration, STOP and surface — do NOT delete silently; the human needs to know.
5. Confirm `kitchen-sink.yaml` matches HEAD (`git diff kitchen-sink.yaml` is empty). If dirty, surface.

## Step 1 — Build the field coverage checklist

Read `kitchen-sink.yaml` (Arc A fixture). Enumerate every field's `handle` and `type`. This becomes the coverage checklist for Arc B. Typical shape (from cef-7-2):

```
sectionId (hidden)
ksText, ksEmail, ksUrl, ksPassword, ksNumber (text variants)
ksTextarea, ksWysiwyg, ksOembed (content-long variants)
ksSelect, ksSelectMultiple, ksRadio, ksCheckbox, ksSwitch, ksButtonGroup (selection)
ksColor (color)
ksCalendar, ksDateRange, ksTime, ksDatetime (date-time)
ksRangeSingle, ksRangeDual (range)
ksIcon (icon)
ksImage, ksFile, ksGallery (media)
ksLink (compound)
ksAddress, ksMap, ksLocation (Maps-dependent — may be Untestable per cef-8-1)
ksBlockPadding (compound)
ksRepeater, ksTabs, ksSections, ksChildren (layout / container)
```

Cross-reference cef-8-1's audit: for each handle, note the verdict (OK / Partial / Broken / Untestable). For Broken fields that cef-8-2 did not repair, mark as "skip; blocked".

## Step 2 — Open a fresh config-editor create-section flow

1. `agent-browser --help` — refresh CLI knowledge.
2. `agent-browser set viewport 1280 900` — avoid overlay clipping.
3. `agent-browser open <login-url>`.
4. `agent-browser snapshot -i` — capture login form refs.
5. Fill username + password from `wordpress.credentials`. Submit.
6. Navigate directly: `agent-browser navigate https://<domain>/wp/wp-admin/admin.php?page=wce-config-edit&type=section&action=create`.
7. `agent-browser snapshot -i` — confirm the empty section-create form loaded.
8. Take screenshot: `handoffs/screenshots/01-empty-section.png`.

## Step 3 — Fill the section-level meta

The section itself has fields (label, handle, category, templatePath, image/icon, etc.). Fill:

- **label**: `Kitchen Sink (Arc B)`
- **handle**: `kitchen-sink-arc-b` (must match the file name, hyphen-lowercase)
- **category**: `examples` (matches Arc A's category per cef-7-2)
- **templatePath**: `blocks.kitchen-sink` (REUSE Arc A's Blade; cef-8-4 will verify both fixtures render through the same Blade, exposing any UI-path defect that the file-authored Arc A did not catch)
- **icon** / **image**: optional; use defaults

Confirm via `snapshot -i`. Any required field that the UI does not expose is a finding.

## Step 4 — Author each field in the coverage checklist

For each handle in Step 1's list that was NOT marked "skip":

1. Click "Add field" (or the equivalent UI element).
2. In the field-type picker, select the field's `type`.
3. `snapshot -i` to capture the new controls.
4. Fill:
   - **label**: a short display string (e.g., "Phase 8 Text Value")
   - **handle**: the handle from the checklist, optionally prefixed `arcB` if you want to distinguish from Arc A (e.g., `arcBKsText` vs `ksText`). Recommended: keep the same handle as Arc A so the existing `kitchen-sink.blade.php` reads the field without Blade changes. Verify with the Arc-A Blade before deciding.
   - **value** (for `hidden` field only): `kitchen-sink-arc-b-section-id` — Arc-A's equivalent was `kitchen-sink-section-id`; using a distinguishable value lets cef-8-4 verify the saved YAML's `value:` key independently.
   - Any type-specific sub-keys (e.g., `select` needs `options`; `repeater` needs nested fields; `children` needs `childrenSections`; `tabs` needs `tabs`; `sections` needs inline sections). Take care with compound fields — populate enough sub-keys to exercise the stored shape.
5. For at least 3 non-structural field types across the section, populate common-option handles:
   - `showWhen` — e.g., a dependency on another field's value
   - `validation` — e.g., `required: true` or `minLength: 1`
   - `adornment` — e.g., a `pre` icon
   - `triggersPreviewRefresh` — e.g., `true`
   Track in the authoring-notes which fields received which common-options.
6. Take a screenshot: `handoffs/screenshots/03-fields-populated.png` at the end of all authoring (not per-field unless a bug surfaces).
7. If a field blocks authoring (crash, unresponsive form, missing required control):
   - Take `handoffs/screenshots/05-<handle>-bug.png`
   - Record the bug in the authoring-notes "Bugs surfaced" section with detail per the deliverable structure
   - Remove the field (if the editor allows) and continue; otherwise reload and re-author from scratch, skipping that field

Order the fields roughly alphabetically by handle (or by Arc-A order — pick one and stay consistent in your notes). This makes cross-referencing Arc A ↔ Arc B straightforward.

## Step 5 — Save

Once every authorable field is populated:

1. `snapshot -i` — capture the final form state.
2. Locate the Save button via `@ref` from the snapshot. NEVER use label text.
3. Click it.
4. Wait for the save success notice. `snapshot -i` again to confirm.
5. Screenshot: `handoffs/screenshots/04-save-success.png`.

The PHP YAML writer now creates `site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml`. Confirm:

```bash
ls site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml
cat site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml
```

The file should exist and contain the section meta + every field you authored.

## Step 6 — Structural comparison against Arc A

Run:

```bash
diff <(sort site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml) \
     <(sort site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml) \
  > /tmp/kitchen-sink-ab-diff.txt
```

Or a manual side-by-side if sort-diff is too lossy. You are looking for:

- **Missing fields in Arc B** — any handle present in Arc A but missing in Arc B (either because cef-8-1 classified it Broken and cef-8-2 didn't fix it, or because authoring was blocked)
- **Missing sub-keys** — fields where Arc A has sub-keys (like `options`, `validation`, `adornment`) that Arc B lacks
- **Shape drift** — fields where Arc A stores a compound shape and Arc B stores a flat one (or vice versa)
- **Key-ordering differences** — cosmetic, log and group

Record the differences in the deliverable's "Structural comparison" section. Arc B is NOT expected to be byte-identical — YAML key-ordering, quote style, comment loss, etc. are fine. But structural equivalence (same fields, same storage shapes, same sub-keys) IS expected unless a blocker is explicitly documented.

## Step 7 — main.yaml registration (if required)

cef-8-4 will need to author a content page using the kitchen-sink-arc-b section. Check whether the section is reachable:

- From the WCE sections admin list (`admin.php?page=wce-config`)
- From the Gutenberg section picker on a new page

If the section appears without main.yaml registration, skip this step. If it does NOT appear, register it by adding an entry to `main.yaml`. The entry shape is whatever the existing kitchen-sink registration uses — read `main.yaml` first, mirror the shape.

Record in authoring-notes whether registration was required and, if so, what was added.

## Step 8 — Close the browser

`agent-browser close`.

## Step 9 — Verify scope containment

```bash
git status
git diff --stat
git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml  # must be empty
git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php  # must be empty
git diff src/  # must be empty
git diff site/web/app/plugins/wp-component-editor/configs/field-types/  # must be empty
```

The only files that should show up in `git status` / `git diff --stat`:

- `site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml` (NEW file)
- `site/web/app/plugins/wp-component-editor/configs/content-types/main.yaml` (modified, ONLY if Step 7 registered the section)
- `.claude/specs/config-editor-fixes/tasks/cef-8-3/handoffs/*` (notes, screenshots, result)

If anything else appears, STOP — investigate before writing the handoff.

## Step 10 — Write the deliverable

Follow `generator/deliverable-structure.md` for the required sections of `arc-b-authoring-notes.md`.

## Step 11 — Self-check before handoff

- `kitchen-sink-arc-b.yaml` exists and is non-empty
- `kitchen-sink.yaml` is byte-identical to HEAD
- `arc-b-authoring-notes.md` has every required section
- Every surfaced bug has a screenshot and a suspected source location
- Common-option handles populated for ≥ 3 field types (tracked in notes)
- Recommendations-for-cef-8-4-and-cef-8-5 section is the formal handoff
- `git status` shows only the allowed files
