# Progress Session 23 — wpi-6-6 Documentation

**Date:** 2026-05-25
**Task:** wpi-6-6: ShortcodeField React component (5-touchpoint integration) + Vitest
**Type:** Deviation (architectural-latitude deviations recorded)

## Summary

wpi-6-6 ships the ShortcodeField compound field type — the first non-global-section premium compound field in the editor. The component stores `{tag, atts, content?}` and renders a tag picker, a dynamic key/value attribute editor with stable per-row UUID-based keys for correct React reconciliation, and an optional content textarea for enclosing shortcodes.

The full 5-touchpoint integration lands: `FieldType` union + `SectionConfigField` discriminated union variant + `LAZY_FIELD_COMPONENTS` feature-flag guard + `ALL_KNOWN_FIELD_TYPES` set entry + schema regeneration. `COMPOUND_FIELD_TYPES` inclusion ensures the `FieldRenderer` passes the compound value as-is without string coercion. An ambient `.d.ts` declaration for `__FEATURE_FIELD_SHORTCODE__` was added alongside the corresponding `vite.config.ts` define-block entry, completing the `feature-flag-constants-live-in-two-places` pairing that wpi-6-1 deferred.

Vitest covers 7 required scenarios plus 1 bonus loading-state test (8 total), all passing in a 130-file, 2034-test suite. Build tree-shake verification confirmed: free build excludes ShortcodeField from dist; premium build includes it as a lazy-loaded chunk (`ShortcodeField-2-btITOU.js`). The component closes the Phase 6 round-trip for in-editor authoring; wpi-6-7 will browser-verify the published frontend renders CF7 forms correctly via the `wce_text` path.

The task required two iterations. Iteration 1 had 2 evaluator findings (1 Medium: `fieldValue` referential stability; 1 Low: static `fireEvent` import). Both were fixed in iteration 2, which achieved a clean pass with zero errors and zero warnings.

## What Was Implemented

### 1. New-Field-Type 5-Touchpoint Integration

**Touchpoint 1 — `FieldType` union** (`src/types/index.ts`): Added `| 'shortcode'` to the `FieldType` union and `| BaseFieldConfig & { type: 'shortcode'; placeholder?: string }` to the `SectionConfigField` discriminated union.

**Touchpoint 2 — `SectionConfigField` variant** (`src/types/index.ts`): Discriminated union variant added, mirroring the existing `PostObjectFieldConfig`, `MenuFieldConfig`, etc. pattern.

**Touchpoint 3 — `LAZY_FIELD_COMPONENTS` entry** (`src/components/fields/FieldRenderer.tsx`): Added the feature-flag guard block:
```ts
if (__FEATURE_FIELD_SHORTCODE__) {
  LAZY_FIELD_COMPONENTS['shortcode'] = lazy(() =>
    import('./ShortcodeField').then((m) => ({ default: m.ShortcodeField }))
  )
}
```
Direct import path — no barrel re-export (`barrel-files` lesson applied).

**Touchpoint 4 — `ALL_KNOWN_FIELD_TYPES` set entry** (`src/components/fields/FieldRenderer.tsx`): `'shortcode'` appended after `'global-section'` per insertion-order convention.

**Touchpoint 5 — Schema regeneration**: `npm run generate:schema` run after FieldType union change. Both `schemas/component.schema.json` and `schemas/post-type.schema.json` regenerated.

**Bonus touchpoint — `COMPOUND_FIELD_TYPES`** (`src/components/fields/FieldRenderer.tsx`): `'shortcode'` added with comment `// Stores { tag, atts, content? } — wpi-6-6`. Ensures compound value is passed to ShortcodeField as-is without string coercion.

### 2. TS Ambient Declaration

**File:** `vite-plugins/feature-flags.d.ts` — Added `declare const __FEATURE_FIELD_SHORTCODE__: boolean` after `__FEATURE_FIELD_GLOBAL_SECTION__`.

**File:** `vite.config.ts` — Added `__FEATURE_FIELD_SHORTCODE__: 'true'` to the `define` block (dev/test default). Without this entry, all 14 Vitest test files that transitively import `FieldRenderer.tsx` fail with `ReferenceError: __FEATURE_FIELD_SHORTCODE__ is not defined`. This is the deferred `vite.config.ts` counterpart of the `.d.ts` edit; together they complete the `feature-flag-constants-live-in-two-places` pairing.

### 3. ShortcodeField Component

**File:** `src/components/fields/ShortcodeField.tsx` (246 lines)

Takes `CompoundFieldProps`. Three sub-controls:

- **Tag picker**: Uses `Select` primitive from `src/components/ui/select.tsx` (Radix Select). `src/components/ui/combobox.tsx` does NOT exist — `combobox-select.tsx` exists but is a hybrid, not a standalone combobox. Fallback to `Select` follows the prompt's Primitive-Availability-Check procedure. `SelectContent` calls `usePortalContainer()` internally; no additional `PortalContainerProvider` wrapper needed at the field level.

- **Attribute editor**: Dynamic key/value row list. Each row has a stable synthetic ID via `crypto.randomUUID()` (or `Date.now()+Math.random()` fallback) for correct React reconciliation. "Add attribute" button appends a blank row; trashcan button removes. Empty-key rows are excluded from the stored `atts` object on save.

- **Content textarea**: Unconditionally rendered. When content is empty string, the `content` key is omitted from the stored value. Otherwise `{ tag, atts, content }` is stored.

`fieldValue` initialization wrapped in `useMemo([value])` (iter-2 fix) to give a stable reference when `value` is nullish, preventing all 5 `useCallback` hooks from re-creating on every render.

### 4. ShortcodeField Test File

**File:** `src/components/fields/ShortcodeField.test.tsx` (256 lines, 8 scenarios)

1. Renders without crashing
2. Tag picker populates from mocked `useRegisteredShortcodes`
3. Selecting a tag updates `value.tag`
4. Adding an attribute row updates `value.atts`
5. Removing an attribute row removes the corresponding entry
6. Typing in the content textarea updates `value.content`
7. Empty content omits the content key
8. Shows loading placeholder when shortcodes are being fetched (bonus)

`fireEvent` imported statically at module top alongside `render`, `screen`, `waitFor` (iter-2 fix — removes dynamic `await import(...)` from scenario 6 body). `vi.hoisted`-declared `mockUseRegisteredShortcodes` per `vi-hoisted-for-vi-mock-factory` discipline. Module-level constants `MOCK_RETURN_EMPTY`, `MOCK_RETURN_LOADED`, `MOCK_RETURN_LOADING` per `mock-referential-stability` discipline.

### 5. Regenerated Schemas

**Files:** `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` and `schemas/post-type.schema.json` — Auto-regenerated (mechanical diffs, new shortcode field variant added to oneOf arrays).

### Files Changed

| # | File | Change |
|---|------|--------|
| 1 | `src/types/index.ts` | `'shortcode'` FieldType union + SectionConfigField variant |
| 2 | `src/components/fields/FieldRenderer.tsx` | LAZY + COMPOUND + ALL_KNOWN entries |
| 3 | `vite-plugins/feature-flags.d.ts` | `__FEATURE_FIELD_SHORTCODE__` ambient declaration |
| 4 | `vite.config.ts` | `__FEATURE_FIELD_SHORTCODE__: 'true'` in define block |
| 5 | `src/components/fields/ShortcodeField.tsx` | New component (246 lines) |
| 6 | `src/components/fields/ShortcodeField.test.tsx` | New test file (8 scenarios, 256 lines) |
| 7 | `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` | Auto-regenerated |
| 8 | `site/web/app/plugins/wp-component-editor/schemas/post-type.schema.json` | Auto-regenerated |

## Deviations from Plan

### Combobox → Select fallback (architectural-latitude deviation)

The plan's Primitive-Availability-Check procedure prescribed using `Combobox` if present, falling back to `Select` if not. `src/components/ui/combobox.tsx` does NOT exist; `src/components/ui/combobox-select.tsx` exists (a hybrid, not standalone combobox). The generator correctly followed the prescribed fallback: `Select` from `src/components/ui/select.tsx` was used for the tag picker. This is a pre-approved architectural-latitude deviation — either primitive satisfies the tag-picker UX requirement.

### `vite.config.ts` define-block addition (architectural-latitude deviation)

The `define` block provides default values for dev and Vitest environments (the `featureFlagsPlugin()` is conditionally applied only on `command === 'build'`). Without the default, all 14 Vitest test files that transitively import `FieldRenderer.tsx` fail with `ReferenceError`. This is the same pattern used for every other `__FEATURE_FIELD_*__` constant; the wpi-6-1 task that created the feature-flag build infrastructure should have added this entry — it is the deferred `vite.config.ts` counterpart of the `.d.ts` edit, both landing here as the first source-code consumer.

### `fireEvent.change` in scenario 6 (runtime design choice)

`fireEvent.change()` used instead of `userEvent.type()` for the content-textarea content test. `userEvent.type()` fires one `onChange` per character against the same uncontrolled-from-outside value prop — each call only carries a single character. `fireEvent.change` sets the full target value in one DOM event, matching the intended contract (a full-value change triggers `onChange` with `{ content: 'inner' }`).

## Disposition Shifts

**Reinforced patterns:**
- **5-touchpoint discipline**: All 5 touchpoints completed atomically in a single task. `COMPOUND_FIELD_TYPES` inclusion mirrors the `global-section` field established in wpi-6-1.
- **Lazy-import with feature-flag guard**: The `__FEATURE_FIELD_SHORTCODE__` block in `FieldRenderer.tsx` mirrors the `__FEATURE_FIELD_GLOBAL_SECTION__` pattern exactly. Tree-shake verified in both directions.
- **`feature-flag-constants-live-in-two-places`**: `.d.ts` ambient declaration + `vite.config.ts` define-block entry required together. First applied in wpi-6-1 for the flag creation; wpi-6-6 lands the first source-code consumer and confirms the pairing is complete.

**New pattern — first non-global-section premium compound field:**
ShortcodeField is the first field type other than `global-section` to exercise the cross-plugin field-type discovery infrastructure end-to-end (wpi-6-2 REST endpoint → wpi-6-5 hook → wpi-6-6 component). This validates the premium compound field architecture for future field additions.

**Challenged pattern:** `userEvent.type()` is inappropriate for compound-value fields whose `value` prop is externally controlled (controlled from test harness, not internally from state). `fireEvent.change` is the correct tool for asserting final-value contract on controlled inputs.

## Lessons Applied

### barrel-files (weight 3, prescribed)

`import('./ShortcodeField').then(m => ({default: m.ShortcodeField}))` — direct path, no barrel re-export. FieldRenderer.tsx has zero `from './'` or `from './index'` imports for ShortcodeField.

### feature-flag-constants-live-in-two-places (weight 4)

Added `__FEATURE_FIELD_SHORTCODE__` to BOTH `vite-plugins/feature-flags.d.ts` AND `vite.config.ts` define block. Without both, Vitest ReferenceError surfaces across 14 test files.

### schema-generation-invariant (weight 3)

Ran `npm run generate:schema` after FieldType union change. Both schema files regenerated. Confirmed with `rg -F '"shortcode"' schemas/component.schema.json` returning 1 match.

### vi-hoisted-for-vi-mock-factory (weight 2)

`vi.hoisted(() => ({ mockUseRegisteredShortcodes: vi.fn() }))` pattern in test — prevents ReferenceError in `vi.mock()` factory closure from variable-not-yet-declared at hoisting time.

### mock-referential-stability (weight 3)

`MOCK_RETURN_EMPTY`, `MOCK_RETURN_LOADED`, `MOCK_RETURN_LOADING` declared as module-level constants. Prevents inline object literals creating new references per assertion.

### handoff-runtime-read (weight 5)

`FieldRenderer.tsx`, `GlobalSectionField.tsx`, `MenuField.tsx`, and `MenuField.test.tsx` read at runtime before implementing. Canonical patterns (lazy registration guard shape, CompoundFieldProps interface, test structure) confirmed against actual code, not spec description alone.

### agent-git-discipline (weight 5, universal)

No git commit performed. All 8 modified/new files scoped to expected deliverables. Orchestrator handles all git ops.

### test-failures-never-out-of-scope (weight 5, universal)

Fixed `ReferenceError: __FEATURE_FIELD_SHORTCODE__ is not defined` across 14 test files (caused by missing `vite.config.ts` define entry) before declaring iteration 1 work complete.

## Assumption Validation Log Detail

### A4 — NOW CONFIRMED

**Row:** A4 (`Premium feature-flag system gates new field types the same way existing premium fields are gated`)

**Evidence:** This task exercises the `__FEATURE_FIELD_SHORTCODE__` gate end-to-end:
1. `vite-plugins/feature-flags.ts` generates the constant in the `wordpress-shortcodes` group
2. `vite.config.ts` define block substitutes the value
3. `FieldRenderer.tsx` `LAZY_FIELD_COMPONENTS` guard uses the constant
4. `npm run build:free` → `rg -F 'ShortcodeField' dist/assets/*.js` → **ZERO MATCHES** (correctly tree-shaken)
5. `npm run build:premium` → `ShortcodeField-2-btITOU.js` present in premium dist

This is identical to the `__FEATURE_FIELD_GLOBAL_SECTION__` pattern. **A4 confirmed.**

**Action:** Spec.md A4 row updated: Current Status → Confirmed; Validated When → Phase 6 (wpi-6-6); Validation Method → "Tree-shake check after npm run build:free shows ShortcodeField absent from dist; build:premium shows it present. Same pattern as the existing global-section flag."; Outcome → "Confirmed — the premium feature-flag system gates ShortcodeField identically to how it gates GlobalSectionField. Free build tree-shakes the component out; premium build includes it as a lazy-loaded chunk."

### A6 — STILL PENDING

**Row:** A6 (`Freeform key/value attribute editor is sufficient v1 UX for shortcode field`)

**Status:** The component ships with the freeform key/value editor, but live-UX validation happens in wpi-6-7's browser test (CF7 round-trip on premium site). Left Pending. Note: "Re-evaluate on wpi-6-7 close after CF7 round-trip browser verification."

## Iteration Summary

| Iteration | Verdict | Findings |
|---|---|---|
| Iteration 1 | iterate | Medium: `fieldValue` inline object literal causes 5 useCallback re-creates on every render (5 ESLint warnings); Low: `fireEvent` dynamically imported inside test body |
| Iteration 2 | pass | Both findings resolved — `useMemo([value])` wrapping + static `fireEvent` import. Zero errors, zero warnings. |

---

**Mechanical Results Summary (iteration 2):**
- Vitest: 130/130 test files pass, 2034/2034 tests passing
- Type-check: Passed (zero errors)
- Lint: Passed (zero errors, zero warnings — 5 react-hooks/exhaustive-deps warnings from iter 1 gone)
- Build free: Passed (ShortcodeField absent from dist)
- Build premium: Passed (ShortcodeField-2-btITOU.js present)
- Overall status: **PASSED** (failure_count: 1)
