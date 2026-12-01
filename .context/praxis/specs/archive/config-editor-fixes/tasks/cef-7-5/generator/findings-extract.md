# Findings Extract — cef-7-5

## F-2 — Multi-value Field Storage Shape Mismatch (priority HIGH, fail-render)

Two fields, same root cause:

### ksSelectMultiple

- **Field**: `ksSelectMultiple` (type `select` with `options.multiple: true`)
- **Authored values**: `Alpha`, `Gamma` (two selections)
- **Actual stored value**: `"gamma,alpha"` (comma-separated string)
- **Blade expects**: array — `is_array($data['ksSelectMultiple'])` guard;
  `@foreach` iteration. Blade renders `EMPTY` because the guard is false.

### ksCheckbox

- **Field**: `ksCheckbox` (type `checkbox`, inherently multi-value)
- **Authored values**: `Feature 1`, `Feature 3`
- **Actual stored value**: `"feature-1,feature-3"` (comma-separated string)
- **Blade expects**: array — same guarded-iteration pattern as ksSelectMultiple.

## Root cause

React multi-select and checkbox fields store their value as a comma-separated
string. The file `src/components/fields/SelectField.tsx` around line 22 has
an explicit comment confirming: `"multiple mode are stored as comma-separated strings"`.
Somewhere in the contract between:

- React storage (SelectField / CheckboxField)
- Data-layer reconciliation (`reconcileValues` in `sectionsDataLayer.ts`)
- PHP save/load (`ConfigTransformer.php`)
- PHP post-meta retrieval (the block-render code that passes `$data` to Blade)

…the shape is NOT normalising to an array on the way out. Either the React
side should store arrays, or the PHP side should split strings, or the Blade
consumption path should accept both. The generator must investigate and pick
a surface to fix.

## Fix direction — generator investigation required

> **Before investigating**: read `generator/surface-map.md` in this same
> folder. It contains the starting map of system surfaces, the decision
> framework (three candidate approaches ranked), the `compound-field-
> storage` lesson's applicability, and pointers to existing tests. That
> file is your orientation document; this findings-extract names only
> the symptom.

The generator must read these files before designing the fix:

1. **React storage side**:
   - `src/components/fields/SelectField.tsx` — confirm current shape;
     understand `multiple` handling
   - `src/components/fields/CheckboxField.tsx` — same
   - Any shared TextFieldProps / field-registry code that constrains the
     value shape

2. **Data-layer side**:
   - `src/lib/sectionsDataLayer.ts` — `createEmptyValues`,
     `reconcileValues`, and how multi-value field types are treated
   - `src/types/index.ts` — SectionConfigField type for `select` and
     `checkbox`; is the value typed as string or string[]?

3. **PHP side**:
   - `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php`
     — look for `select` and `checkbox` branches in both directions
     (transformValuesToFields / transformFieldsToValues, or whatever the
     current names are)
   - `site/web/app/plugins/wp-component-editor/includes/PostMeta.php` or
     similar — what is the shape returned to the Blade context?

4. **Blade consumption side**:
   - `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`
     — the `is_array` guard is present for both fields; if storage changes
     to arrays, the guard succeeds and rendering works as-is.

## Acceptance criteria

- Stored shape: arrays (not comma-separated strings). WP-CLI `get_post_meta`
  of a saved kitchen-sink section shows `ksSelectMultiple` and `ksCheckbox`
  as JSON-encoded arrays.
- Round-trip preserves: authoring two or three values, saving, reopening the
  page editor, and confirming the React UI correctly rehydrates all
  selections from the stored array.
- Front-end render: kitchen-sink Blade `[data-handle="ksSelectMultiple"]`
  and `[data-handle="ksCheckbox"]` show non-empty `<ul>` lists with one
  `<li>` per selected value.
- Backward compatibility: any existing stored data in the dev DB that is
  still in the old string shape must load cleanly (either migrated on load
  or tolerated). Do not break existing saved pages.

## Sibling cases to sweep

While investigating, confirm whether any OTHER multi-value fields have the
same issue:

- `button-group` (multi variant?)
- `radio` (single value — unlikely to be multi, but confirm)
- `tabs` / `children` / `sections` — these are structural, different path,
  unrelated

Document the sweep in a table in the generator handoff.

## Scope fence

- React components: SelectField, CheckboxField, and any shared helpers
- Data layer: createEmptyValues / reconcileValues / serialisation helpers
- PHP transformer: select and checkbox branches
- Test fixtures: kitchen-sink.blade.php is NOT in scope (cef-7-4 owns it).
  If the Blade consumption pattern needs adjustment because of the chosen
  storage shape, the generator may edit the ksSelectMultiple / ksCheckbox
  blocks in kitchen-sink.blade.php — but ONLY those two blocks.
- Out of scope: ksFile / ksGallery / ksRepeater Blade blocks (cef-7-4),
  hidden-field value propagation (cef-7-6), ksOembed (F-9 out of phase 7
  arc A scope).
