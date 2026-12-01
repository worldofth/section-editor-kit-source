# Generator Result — ifm-4-2 — Iteration 2

## What was fixed

Two issues identified by the evaluator in iteration 1 were fixed:

### Fix 1 — `showWhen` boolean mismatch in `useFieldVisibility`

**Root cause**: `useFieldVisibility` used strict `===` equality when comparing a live field value against `showWhen.value`. `AdminPages.php` passes `'value' => false` (PHP boolean → JS `false`), but `RepeaterField.addEntry` initialises all sub-field values to `''` (empty string). `'' === false` is `false`, so the `to` (migration-path) field was hidden immediately on every newly added repeater entry and never became visible until the `delete` switch was manually toggled off.

**Fix applied**: Two files updated:

1. `src/types/index.ts` — widened `BaseFieldConfig.showWhen.value` from `string` to `string | boolean`.
2. `src/hooks/useFieldVisibility.ts` — replaced bare `=== watchValue` comparisons with a `matchesCondition(fieldValue, expectedValue)` helper. For boolean expected values, the helper uses falsy/truthy matching: `!expectedValue ? !fieldValue : !!fieldValue`. For string expected values, it falls back to strict equality (preserving all existing behaviour). The same helper is used in both the initial state computation and the subscribe callback.

This means `showWhen: { field: 'delete', value: false }` now correctly shows the `to` field when `delete` is `''` (uninitialised) or `false`, and hides it when `delete` is `true` — matching the intended UX.

`ValidationContext.tsx` uses `showWhen` for validation-gating with string-only expected values; it was not changed since no boolean conditions appear in the validation path and the evaluator did not flag it.

### Fix 2 — Layer 3 reload assertions added to scenarios 1, 2, and 3

**Root cause**: Only scenario 4 navigated back to the editor after saving to assert the UI reflected the saved state. Scenarios 1, 2, and 3 stopped at Layer 2 (disk readback).

**Fix applied**: `tests/e2e/free/migrations-editor.spec.ts` — added a Layer 3 block after Layer 2 in each of the three scenarios:

- **Scenario 1** (section editor, from+to): reload → `waitFor From` → `toHaveValue('heading')` → `toHaveText('body')` on the combobox.
- **Scenario 2** (content-type editor, from+to): reload → `waitFor From` → `toHaveValue('title')` → `toHaveText('subtitle')` on the combobox.
- **Scenario 3** (section editor, delete-rule): reload → `waitFor From` → `toHaveValue('old_field')` → assert `to` combobox `not.toBeVisible()` (delete switch re-loaded as on, so `to` is hidden).

Pattern matches scenario 4 exactly: `visitAdminPage` → `waitFor` → `expect toHaveValue/toHaveText`.

## Schema regeneration

The `BaseFieldConfig.showWhen.value` type change (`string` → `string | boolean`) required schema regeneration. Ran `npm run generate:schema` after the type change; `npm run check:schema` confirmed freshness. Updated schemas:

- `site/web/app/plugins/wp-component-editor/schemas/component.schema.json`
- `site/web/app/plugins/wp-component-editor/schemas/post-type.schema.json`

## Validation results

All gates passed in order:

| Gate | Result |
|------|--------|
| `npm run type-check` | PASSED (0 errors) |
| `npm run lint` | PASSED (0 warnings) |
| `npm run test --` | PASSED — 120 files, 1857 tests |
| `npm run generate:schema && npm run check:schema` | PASSED — schemas up to date |
| `make test` | PASSED — 404 free + 166 premium PHP tests |
| `npm run build:free` | PASSED — `main-CKBfn4s1.js` rebuilt at 11:06 |
| Playwright `migrations-editor.spec.ts` | PASSED — 5/5 tests, 17 s wall-clock |

## Files changed in iteration 2

- `src/types/index.ts` — `showWhen.value: string` → `string | boolean`
- `src/hooks/useFieldVisibility.ts` — `matchesCondition` helper; boolean falsy/truthy matching
- `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` — regenerated
- `site/web/app/plugins/wp-component-editor/schemas/post-type.schema.json` — regenerated
- `tests/e2e/free/migrations-editor.spec.ts` — Layer 3 reload assertions added to scenarios 1, 2, and 3
