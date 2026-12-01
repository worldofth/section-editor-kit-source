# Generator Result — cef-7-5: Fix F-2 Multi-Value Fields (Array Storage)

## What was implemented

Multi-value fields (`checkbox`, `select[multiple]`, `button-group[multiple]`) previously stored their values as comma-separated strings (e.g. `"gamma,alpha"`, `"feature-1,feature-3"`). The kitchen-sink Blade template wraps these fields in `is_array()` guards before iterating — so the comma-string representation caused both `ksSelectMultiple` and `ksCheckbox` to render as empty.

The fix follows Approach 1: React stores real arrays (`string[]`), and PHP handles them natively — JSON-decoded arrays from JavaScript are already PHP arrays, so no PHP changes are required.

The implementation has four layers:

**Type system**: `Field` union in `src/types/index.ts` extended with `string[]` to reflect the new storage format. The JSON schema was regenerated after this change (schema-generation-invariant lesson applied).

**Data layer**: `sectionsDataLayer.ts` gained two additions: the exported `isMultiValueField(field)` predicate that identifies which fields use array storage, and updated `reconcileFields` / `createEmptyValues` logic. `reconcileFields` migrates any legacy comma-strings it finds to arrays at load time — backward compat is authoritative here so downstream components can assume they always receive `string[]` for multi-value fields. `createEmptyValues` now defaults multi-value fields to `[]` rather than `''`.

**FieldRenderer dispatch**: A multi-value branch was added before the generic string-coercion path. When `isMultiValueField(config)` is true, the renderer normalises the incoming value to `string[]` (with a comma-string fallback for defensive belt-and-braces coverage), then routes to the component with the `MultiValueFieldProps` signature (`value: string[]`, `onChange: (string[]) => void`). This means the downstream components receive typed arrays; no join/split in the component is needed.

**Field components**: All three components (`SelectField`, `CheckboxField`, `ButtonGroupField`) were updated to call `(onChange as unknown as (v: string[]) => void)(arr)` instead of `onChange(arr.join(','))` in their multi-value paths. Internal `selected` derivation was updated with `Array.isArray` guards plus comma-string migration fallback for belt-and-braces coverage. Single-mode paths are untouched.

The Blade template required no changes — `is_array()` guards that previously failed now succeed because the stored values are genuine arrays.

## Files changed

- `/data/projects/wp-component-editor/src/types/index.ts` — Extended `Field` type to include `string[]`; updated `CheckboxFieldOptions` JSDoc to reflect array storage

- `/data/projects/wp-component-editor/src/lib/sectionsDataLayer.ts` — Added `MULTI_VALUE_ARRAY_TYPES` set, exported `isMultiValueField()` predicate, updated `reconcileFields` with migration branch and `createEmptyValues` with `[]` default for multi-value fields

- `/data/projects/wp-component-editor/src/components/fields/types.ts` — Added `MultiValueFieldProps` interface (`value: string[]`, `onChange: (string[]) => void`)

- `/data/projects/wp-component-editor/src/components/fields/FieldRenderer.tsx` — Added multi-value dispatch branch that normalises value to `string[]` and routes with `MultiValueFieldProps`; added `isMultiValueField` import

- `/data/projects/wp-component-editor/src/components/fields/SelectField.tsx` — Multi-mode `selected` derivation uses `Array.isArray` guard; `onChange` calls pass arrays not joined strings

- `/data/projects/wp-component-editor/src/components/fields/CheckboxField.tsx` — Same pattern: array-first derivation with comma-string fallback; `onChange` passes arrays

- `/data/projects/wp-component-editor/src/components/fields/ButtonGroupField.tsx` — Multi-mode `selected` derivation updated; multi-mode `onValueChange` passes arrays; single mode unchanged

- `/data/projects/wp-component-editor/src/lib/sectionsDataLayer.test.ts` — Removed `checkbox_field` from "defaults string fields to empty string" test; added "defaults multi-value fields to empty array" test; added full `describe('multi-value field reconciliation and migration')` block (8 tests)

- `/data/projects/wp-component-editor/src/components/fields/SelectField.test.tsx` — Multi-select tests pass `string[]` values; `onChange` assertions expect arrays; added backward-compat legacy comma-string migration test

- `/data/projects/wp-component-editor/src/components/fields/CheckboxField.test.tsx` — Same pattern: `string[]` values, array assertions, added legacy migration test

- `/data/projects/wp-component-editor/src/components/fields/ButtonGroupField.test.tsx` — Two multi-selection tests updated to pass `string[]` values and expect array `onChange` calls

- `/data/projects/wp-component-editor/src/schemas/` (generated) — Both `section-config.schema.json` and `post-type-config.schema.json` regenerated after `Field` type change

## Sweep Table

The `fix-all-errors` lesson was prescribed. All multi-value field types were evaluated:

| Candidate site | Decision | Reason |
|---|---|---|
| `CheckboxField.tsx` — comma-join in onChange | fix | Root case of F-2; always multi-value |
| `SelectField.tsx` multi-mode — comma-join in onChange | fix | Multi-select has same bug; `multiple: true` path |
| `ButtonGroupField.tsx` multi-mode — comma-join in onChange | fix | Same bug class; `multiple: true` path swept in same change |
| `SelectField.tsx` single-mode | skip | Single select returns a plain string; correct behaviour |
| `ButtonGroupField.tsx` single-mode | skip | Single toggle returns a plain string; correct behaviour |
| `ConfigTransformer.php` | skip | Config editor for YAML round-trips, not runtime section data; no role in value storage |
| `kitchen-sink.blade.php` | no change needed | Already uses `is_array()` guards; fix was in React layer |
| `RadioField.tsx` | skip | Radio is single-value by definition; not a multi-value field type |

## Deviations

None. The implementation follows Approach 1 as described in the task. The decision not to change PHP was confirmed by verifying that `ConfigTransformer.php` operates on YAML config round-trips, not on runtime section data — JSON-decoded arrays from JavaScript arrive as PHP arrays automatically.

The one extension beyond the core task was adding the belt-and-braces comma-string migration fallback inside each component's internal `selected` derivation in addition to the authoritative migration in `reconcileFields`. This is defensive coverage: if a legacy value somehow bypasses `reconcileFields` (e.g. in a test that constructs props directly), the component still renders correctly.

## Lessons applied

**schema-generation-invariant**: Applied. After adding `string[]` to the `Field` union in `src/types/index.ts`, ran `npm run generate:schema` before running the test suite. The schema-freshness test in `scripts/lint-config.test.ts` would have failed otherwise (and it was the first error that surfaced when the regeneration step was initially omitted).

**reconciliation-awareness**: Applied. Migration from comma-strings to arrays is performed in `reconcileFields` at load time, not only at the component boundary. This means any value that enters the React state tree via the authoritative load path is already normalised to `string[]` — components receive arrays and never need to split.

**fix-all-errors**: Applied. The sweep covered all three multi-value field types (`checkbox`, `select[multiple]`, `button-group[multiple]`) in a single change set. Button-group multi mode was the third case; it had the identical bug and was fixed without being listed in the original finding.
