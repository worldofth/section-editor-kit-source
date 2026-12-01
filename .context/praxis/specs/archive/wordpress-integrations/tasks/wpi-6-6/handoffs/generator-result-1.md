# Generator Result — wpi-6-6: ShortcodeField React component + 5-touchpoint integration

## What Was Implemented

### 1. New-Field-Type 5 Touchpoints

**Touchpoint 1 — `FieldType` union in `src/types/index.ts`**
Added `| 'shortcode'` to the `FieldType` union.

**Touchpoint 2 — `SectionConfigField` discriminated union variant**
Added `| BaseFieldConfig & { type: 'shortcode'; placeholder?: string }` to the `SectionConfigField` union. The `placeholder` field mirrors the existing pattern used by `PostObjectFieldConfig`, `MenuFieldConfig`, etc.

**Touchpoint 3 — `LAZY_FIELD_COMPONENTS` entry in FieldRenderer.tsx**
Added after the `__FEATURE_FIELD_GLOBAL_SECTION__` block:
```ts
if (__FEATURE_FIELD_SHORTCODE__) {
  LAZY_FIELD_COMPONENTS['shortcode'] = lazy(() =>
    import('./ShortcodeField').then((m) => ({ default: m.ShortcodeField }))
  )
}
```
Direct import path — no barrel re-export (`barrel-files` lesson applied).

**Touchpoint 4 — `ALL_KNOWN_FIELD_TYPES` set entry**
Added `'shortcode'` to the set, appended after `'global-section'` (consistent with insertion-order convention).

**Touchpoint 5 — Schema regeneration**
Ran `npm run generate:schema`. Both `schemas/component.schema.json` and `schemas/post-type.schema.json` were regenerated. Confirmed with `rg -F '"shortcode"' schemas/component.schema.json`.

### 2. Bonus Touchpoint — `COMPOUND_FIELD_TYPES`
Added `'shortcode'` to the `COMPOUND_FIELD_TYPES` set with comment `// Stores { tag, atts, content? } — wpi-6-6`. This ensures the compound `{tag, atts, content?}` value is passed to ShortcodeField as-is without string coercion.

### 3. TS Ambient Declaration — `vite-plugins/feature-flags.d.ts`
Added `declare const __FEATURE_FIELD_SHORTCODE__: boolean` after `__FEATURE_FIELD_GLOBAL_SECTION__`. This is the deferred wpi-6-1 `.d.ts` edit per the `feature-flag-constants-live-in-two-places` lesson.

**Critical fix discovered:** The `vite.config.ts` `define` block also needed `__FEATURE_FIELD_SHORTCODE__: 'true'` for dev/test mode. Without this, all Vitest tests that transitively import `FieldRenderer.tsx` failed with `ReferenceError: __FEATURE_FIELD_SHORTCODE__ is not defined`. Added the entry after `__FEATURE_FIELD_GLOBAL_SECTION__: 'true'`.

### 4. New Component — `src/components/fields/ShortcodeField.tsx`

Takes `CompoundFieldProps`. Three sub-controls:

- **Tag picker**: Uses `Select` primitive (Radix Select) since `src/components/ui/combobox.tsx` does NOT exist (see Deviations). Populated from `useRegisteredShortcodes()`. Includes "None" option for clearing the tag.
- **Attribute editor**: Dynamic key/value row list. Each row has stable synthetic IDs (via `crypto.randomUUID()` or `Date.now()+Math.random()` fallback) for correct React reconciliation. "Add attribute" button appends a blank row; trashcan button removes. Empty-key rows are excluded from the stored `atts` object.
- **Content textarea**: Unconditionally rendered. When content is empty string, the `content` key is omitted from the stored value. Otherwise `{ tag, atts, content }` is stored.

The `Select` primitive's `SelectContent` component already calls `usePortalContainer()` internally and passes the portal container to `SelectPrimitive.Portal`. No additional `PortalContainerProvider` wrapper is needed at the field level — portal scoping is handled inside the primitive.

### 5. New Test File — `src/components/fields/ShortcodeField.test.tsx`

8 named scenarios (7 required + 1 bonus loading-state test):
1. Renders without crashing
2. Tag picker populates from mocked `useRegisteredShortcodes`
3. Selecting a tag updates `value.tag`
4. Adding an attribute row updates `value.atts`
5. Removing an attribute row removes the corresponding entry
6. Typing in the content textarea updates `value.content`
7. Empty content omits the content key
8. Shows loading placeholder when shortcodes are being fetched (bonus)

**Note on scenario 6:** Used `fireEvent.change()` instead of `userEvent.type()` because `type` fires one `onChange` per character against the same uncontrolled-from-outside value prop — each call only carries the single character, not the accumulated string. `fireEvent.change` sets the full value in one event, matching the actual browser behaviour when the component is mounted in a controlled context.

---

## 5-Touchpoint Verification Sweep Results

```
rg -F "'shortcode'" src/types/index.ts
  → 2 matches (FieldType union + SectionConfigField variant) ✓

rg -F '__FEATURE_FIELD_SHORTCODE__' src/components/fields/FieldRenderer.tsx
  → 1 match (lazy registration guard) ✓

rg -F "'shortcode'" src/components/fields/FieldRenderer.tsx
  → 3 matches (LAZY_FIELD_COMPONENTS key, COMPOUND_FIELD_TYPES entry, ALL_KNOWN_FIELD_TYPES entry) ✓

rg -F '__FEATURE_FIELD_SHORTCODE__' vite-plugins/feature-flags.d.ts
  → 1 match ✓

rg -F '"shortcode"' site/web/app/plugins/wp-component-editor/schemas/component.schema.json
  → 1 match (const: "shortcode") ✓
```

### Build Tree-Shake Verification

- `npm run build:free` → `rg -F 'ShortcodeField' dist/assets/*.js` → **ZERO MATCHES** (correctly tree-shaken) ✓
- `npm run build:premium` → `ShortcodeField-HNbbwr0s.js` generated; `rg -F 'ShortcodeField' dist/assets/*.js` → **at least 1 match** ✓

### Lazy-Import Discipline

- `rg -F "from './ShortcodeField'" src/components/fields/FieldRenderer.tsx` → **ZERO** (FieldRenderer only has a `lazy(() => import('./ShortcodeField')...)` call) ✓

### Test Suite

- `npx vitest run` → **130 test files passed, 2034 tests passed** ✓
- `npx tsc --noEmit` → **clean** ✓

---

## Files Changed

1. `src/types/index.ts` — Added `'shortcode'` to `FieldType` union; added `shortcode` variant to `SectionConfigField` discriminated union.
2. `src/components/fields/FieldRenderer.tsx` — Added `__FEATURE_FIELD_SHORTCODE__` lazy registration, `COMPOUND_FIELD_TYPES` entry, `ALL_KNOWN_FIELD_TYPES` entry.
3. `vite-plugins/feature-flags.d.ts` — Added `declare const __FEATURE_FIELD_SHORTCODE__: boolean`.
4. `vite.config.ts` — Added `__FEATURE_FIELD_SHORTCODE__: 'true'` to the `define` block (dev/test default).
5. `src/components/fields/ShortcodeField.tsx` — New component (246 lines).
6. `src/components/fields/ShortcodeField.test.tsx` — New test file (8 scenarios, 256 lines).
7. `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` — Auto-regenerated (large diff, mechanical).
8. `site/web/app/plugins/wp-component-editor/schemas/post-type.schema.json` — Auto-regenerated (large diff, mechanical).

---

## Deviations

### Combobox → Select fallback

**Decision:** Used `Select` primitive from `src/components/ui/select.tsx`.

**Reason:** `src/components/ui/combobox.tsx` does NOT exist. `src/components/ui/combobox-select.tsx` exists (a shadcn variant) but it is a select+combobox hybrid, not a standalone combobox. The prompt's Primitive-Availability-Check procedure was followed: `ls src/components/ui/combobox.tsx` returned MISSING. The fallback to `Select` was prescribed.

### `vite.config.ts` define block addition

**Decision:** Added `__FEATURE_FIELD_SHORTCODE__: 'true'` to the Vite `define` block.

**Reason:** The `define` block provides default values for dev and Vitest environments (the `featureFlagsPlugin()` is conditionally applied only on `command === 'build'`). Without the default, all 14 Vitest test files that transitively import `FieldRenderer.tsx` would fail with `ReferenceError`. This is the same pattern used for every other `__FEATURE_FIELD_*__` constant; the wpi-6-1 task that created the feature-flag build infrastructure should have added this — it is the deferred vite.config.ts counterpart of the `.d.ts` edit, both landing here as the first source-code consumer.

### `fireEvent.change` in scenario 6

**Decision:** Used `fireEvent.change()` instead of `userEvent.type()` for the content-textarea content test.

**Reason:** `userEvent.type()` fires one `onChange` per character against the same value prop (which is uncontrolled from outside in unit tests). Each call only carries a single character. `fireEvent.change` sets the full target value in one DOM event. The final-call assertion `content === 'inner'` would always fail with `userEvent.type` unless the component maintains internal controlled state and the prop is also updated. Using `fireEvent.change` tests the intended contract (a full-value change triggers `onChange` with `{ content: 'inner' }`).

---

## Lessons Applied

| Lesson | Application |
|--------|-------------|
| `barrel-files` (weight 3) | `import('./ShortcodeField').then(m => ({default: m.ShortcodeField}))` — direct path, no barrel re-export |
| `feature-flag-constants-live-in-two-places` | Added `__FEATURE_FIELD_SHORTCODE__` to BOTH `vite-plugins/feature-flags.d.ts` AND `vite.config.ts` define block |
| `schema-generation-invariant` | Ran `npm run generate:schema` after FieldType union change |
| `vi-hoisted-for-vi-mock-factory` | `vi.hoisted(() => ({ mockUseRegisteredShortcodes: vi.fn() }))` pattern in test |
| `mock-referential-stability` | `MOCK_RETURN_EMPTY`, `MOCK_RETURN_LOADED`, `MOCK_RETURN_LOADING` declared as module-level constants |
| `handoff-runtime-read` | Read FieldRenderer.tsx, GlobalSectionField.tsx, MenuField.tsx, MenuField.test.tsx at runtime before implementing |
| `agent-git-discipline` | No git commit performed; orchestrator handles all git ops |
| `test-failures-never-out-of-scope` | Fixed `ReferenceError: __FEATURE_FIELD_SHORTCODE__ is not defined` in 14 test files (caused by missing define entry) before declaring work complete |
