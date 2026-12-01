# Audit Procedure — cef-8-1

This is the runbook for the Phase-8 config-editor field-type config-edit form audit. It is a pure inspection audit — no fixture is mutated, no Save button is clicked, nothing is committed to disk by the config editor. The only outputs are the deliverable markdown file and screenshots under `handoffs/screenshots/`.

## Repository-specific paths

- **Field-type YAML configs** — `site/web/app/plugins/wp-component-editor/configs/field-types/` (39 YAMLs as of task-creation time; use `ls` at runtime to get the authoritative count)
- **React field components** — `src/components/fields/` (one `.tsx` per field type; the file that renders the CONTENT editor for a field of that type — the config-edit FORM is rendered in the same registry via `FieldRenderer` when the config-editor UI loads a field-type YAML as the thing being edited)
- **Field component registry** — `src/components/fields/FieldRenderer.tsx` (`FIELD_COMPONENTS` registry map)
- **Config-edit rendering integration** — `src/components/ComponentBody.tsx` and `src/components/TopLevelFields.tsx` (these are where the partition of content fields vs common-option fields lives; cef-6-2 added the Content/Options tabs here)
- **PHP admin pages** — `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (the `wce-config-edit` route handler; confirms how the config editor is reached)
- **PHP config saver** — `site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php` (what runs on POST; you will NOT trigger it in this audit)
- **Sage theme blocks dir** — `site/web/app/themes/sage/resources/views/blocks/` (where saved section YAMLs land; the kitchen-sink and showcase fixtures live here)
- **Admin URL for editing a section**: `https://<domain>/wp/wp-admin/admin.php?page=wce-config-edit&type=section&path=<fixture-name>` where `<domain>` is `wordpress.domain` from `.claude/config/commands.json`
- **Admin URL for creating a new section**: `https://<domain>/wp/wp-admin/admin.php?page=wce-config-edit&type=section&action=create`
- **Login flow**: `.claude/config/commands.json` → `browser-testing.wp-login-flow`

## Step 0 — Prerequisites

1. `git status` shows a clean working tree (aside from pre-existing untracked items like your task folder). If dirty with unrelated edits, STOP and surface to the human.
2. Docker is running — run `make ps` (the `wordpress.docker-status` command) to check; if not running, `make up` and then `make isAccessible` to verify the site is reachable.
3. Record the clean-working-tree assertion in the deliverable's Method section.
4. Confirm the kitchen-sink fixture exists (`ls site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml`) and matches HEAD (`git diff kitchen-sink.yaml` is empty). The fixture is reference-only for this audit — you will NOT use it as a save target.

## Step 1 — Create a scratch test bed (once, at the start)

To inspect the config-editor UI without corrupting shipped fixtures, you need a scratch section YAML that you can load in the config editor and never save. Two valid strategies — pick one and document which you used:

**Strategy A — load a non-shipped scratch fixture via the create flow.**

Navigate to `admin.php?page=wce-config-edit&type=section&action=create`. The config editor renders an empty section form. You will add field types one at a time, inspecting each form's contents, then navigate away without saving. No file is created on disk because you never click Save.

**Strategy B — load a throwaway copy of kitchen-sink.yaml.**

Copy the kitchen-sink fixture to a scratch path (e.g., `site/web/app/themes/sage/resources/views/blocks/audit-scratch-$(date +%s).yaml`), load it via `admin.php?page=wce-config-edit&type=section&path=audit-scratch-<ts>.yaml`, inspect the already-populated form, then DELETE the scratch YAML at the end via `rm`. Do NOT commit the scratch file. Do NOT save through the config editor against this scratch file either — saving risks triggering whatever bug you are auditing and producing inconsistent data.

Strategy A is cleaner (no file ever on disk). Strategy B is faster if you need to see an already-authored form (handy for cross-checking the cef-8-1 verdicts against Arc-A fields that already render OK).

Record which strategy you used in the Method section of the deliverable.

## Step 2 — Walk the field-type inventory

Read `.claude/specs/config-editor-fixes/tasks/cef-7-1/handoffs/render-path-audit.md`. Copy its Per-Field-Type Inventory table header to the deliverable (Handle | Category | ... ) and use it as the list of fields to audit. Do NOT skip `tab`, `tabs`, `sections`, `child-section`, or any handle that appears "structural" — per `spec-category-assumption-verification`, each has a config-edit form reachable through some path (e.g., `child-section` is reached by adding a `children` field then adding a section to its `childrenSections`). Audit every row.

For each field-type, in the config-editor UI:

1. Click "Add field" (or the equivalent UI element on the section form).
2. Open the field-type picker. Snapshot the picker with `snapshot -i` and capture the list of handles it offers. Note any handle MISSING from the picker (e.g., a YAML exists but the picker doesn't show it) — that is itself a finding (category: Broken, suspected cause: picker filter misconfiguration).
3. Select the field type. Snapshot again. The config-edit form for this field type now renders.
4. Read the form. Tick off each criterion in the per-field row of the deliverable's audit table:
   - **Can the user set the field's `label`?** (required for every field)
   - **Can the user set the field's `handle`?** (required for every field)
   - **Can the user set every stored sub-key the React component emits?** Cross-check against `src/components/fields/<FieldName>Field.tsx` — read the exported prop interface or the `TextFieldProps` import plus any compound-specific sub-key declarations. For compound fields (`address`, `link`, `location`, `map`, `repeater`, `children`, `sections`, `tabs`, `block-padding`), this is the highest-risk check.
   - **Do common-option handles render (`showWhen`, `validation`, `adornment`, `triggersPreviewRefresh`)?** — these should appear under the Options tab (cef-6-2 wired this). Only fields that declare these in their YAML should show them; `tab`, `tabs`, `sections` declare none and should render single-view with no Options tab.
   - **Does the form render without crashing or rendering blank?** A crash or blank panel is verdict Broken; a missing sub-key control is verdict Partial.
5. Take a screenshot of the config-edit form to `handoffs/screenshots/<handle>.png` — zero-padded name, descriptive suffix: e.g., `screenshots/01-address.png`, `screenshots/02-block-padding.png`, … Use the field-type alphabetical order from `ls`.
6. Remove the added field (click Delete / Remove) to reset for the next type, OR refresh the page — either works; pick one and stay consistent.

Batch the inspections. You can keep the browser session open and iterate through all 39 types in one pass. Re-snapshot after scroll or refresh because refs invalidate.

## Step 3 — Record each verdict

Verdicts, per field-type:

- **OK** — form renders, every required sub-key has a control, common-option handles appear under Options (or are correctly absent for `tab`/`tabs`/`sections`), no console errors.
- **Partial** — form renders but is missing at least one control a user would need to emit correct YAML. Record the specific missing controls.
- **Broken** — form crashes, renders blank, a required control is present but non-functional, or the field type is missing from the picker. Capture the browser console error if one is visible.
- **Untestable** — form requires external infrastructure not available in this environment (Google Maps API for `address`/`map`/`location` counts here). Mark as Untestable and record which dependency is missing.

For each non-OK verdict, cite the suspected source location:
- React component file + function name (`src/components/fields/LinkField.tsx:LinkField`)
- Field-type YAML (`configs/field-types/link.yaml`) if the cause appears to be an incorrect `fields:` declaration
- PHP transformer case (`ConfigTransformer::buildTypeOptionsForConfig case 'link'`) if the cause appears to be a save-path shape mismatch

Cite by stable symbol rather than line number.

## Step 4 — Write the deliverable

Create `handoffs/cef-8-authoring-audit.md` using the structure defined in `generator/deliverable-structure.md` (read that file now if you haven't). One row per field type in the audit table; one subsection per non-OK finding in the Findings section; a grouped summary of cosmetic / minor observations; a Recommendations-for-cef-8-2 section that is the formal scope handoff.

Assert in the Method section:
- Clean working tree at start (`git status` output hash or file count at start)
- Which test-bed strategy was used (A or B)
- That no Save button was clicked during the audit
- That `git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml` was empty at the end
- That `git diff site/web/app/plugins/wp-component-editor/configs/field-types/` was empty at the end

## Step 5 — Restore the working tree

If you used Strategy A (create flow), there is nothing on disk to restore — just confirm `git status` is clean except the deliverable + screenshots + handoffs.

If you used Strategy B (scratch copy), `rm` the scratch YAML and re-check `git status`.

Run `git diff` on the key paths you suspect the config-editor could have touched:

```bash
git diff site/web/app/themes/sage/resources/views/blocks/
git diff site/web/app/plugins/wp-component-editor/configs/
git diff src/
```

All three must produce empty output. If any produces a diff, STOP — something mutated tracked state unexpectedly. Investigate before restoring; do not silently `git checkout --` multiple files without understanding what happened.

## Step 6 — agent-browser close

`agent-browser close` to terminate the session. The evaluator will re-open its own session if it needs to verify browser-side evidence.

## Step 7 — Self-check before handoff

- The deliverable exists, is non-empty, and has the sections `generator/deliverable-structure.md` requires.
- Every non-OK finding has a "Suspected source location" line.
- The per-type audit table has exactly 39 rows (match against `ls configs/field-types/ | wc -l` at runtime).
- Cosmetic observations are grouped with counts, not per-row bullets.
- The Recommendations-for-cef-8-2 section aggregates complexity estimates and gives a total.
- `git status` shows only the deliverable + screenshots + handoff files.
- `git diff` against source paths is empty.

If any check fails, fix the deliverable (never source code) and re-check.
