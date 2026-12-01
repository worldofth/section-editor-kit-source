# Evaluator Result — wpi-6-6: ShortcodeField React component

```yaml
# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: passed
  build:free: passed
  build:premium: passed
  browser: not-applicable
  overall: passed

# Qualitative Feedback
feedback:
  - issue: "`fieldValue` default object literal created inline — causes 5 useCallback hooks to re-instantiate on every render"
    why: >
      Line 60 of ShortcodeField.tsx reads:
        const fieldValue: ShortcodeFieldValue = (value as ShortcodeFieldValue) ?? { tag: '', atts: {} }
      When `value` is nullish (e.g. on first mount), the `?? { tag: '', atts: {} }` branch
      creates a fresh object literal on every render. Because `fieldValue` gets a new reference
      each time, all five `useCallback` hooks that list `fieldValue` as a dependency
      (handleTagChange, handleRowKeyChange, handleRowValueChange, handleRemoveRow,
      handleContentChange) are re-created on every render. ESLint flagged this with 5
      `react-hooks/exhaustive-deps` warnings (exit 0, so lint technically passes). The lint
      warnings are correct — this is a real performance/correctness issue: the callbacks are
      never stable across renders when the field is uncontrolled (value === undefined).
    suggestion: >
      Wrap the fieldValue initialization in `useMemo`:
        const fieldValue = useMemo<ShortcodeFieldValue>(
          () => (value as ShortcodeFieldValue) ?? { tag: '', atts: {} },
          [value]
        )
      This gives `fieldValue` a stable reference when `value` is undefined (referential
      equality holds across renders) and invalidates only when `value` actually changes.
      This resolves all 5 ESLint warnings.
    files:
      - src/components/fields/ShortcodeField.tsx

  - issue: "`fireEvent` imported dynamically inside a test body instead of at the module top"
    why: >
      Scenario 6 in ShortcodeField.test.tsx contains:
        const { fireEvent } = await import('@testing-library/react')
      This dynamic import is unnecessary — `fireEvent` is a stable, synchronous export from
      `@testing-library/react` and should be imported statically at the top of the file
      alongside `render`, `screen`, and `waitFor`. The dynamic form adds async overhead,
      makes the test's dependency on fireEvent invisible to module-level scanning, and is
      inconsistent with every other test file in the codebase. Tests still pass because the
      dynamic import resolves correctly in Vitest, but it is an antipattern.
    suggestion: >
      Add `fireEvent` to the top-level import:
        import { render, screen, waitFor, fireEvent } from '@testing-library/react'
      Then remove the `const { fireEvent } = await import(...)` line from the test body
      and change the `it` callback signature back to synchronous (no `async` required if
      `userEvent` is not also used in that test).
    files:
      - src/components/fields/ShortcodeField.test.tsx

# Verdict
verdict: iterate
iteration: 1
```

## Phase 1: Mechanical Check Details

| Check | Result | Notes |
|-------|--------|-------|
| type-check | PASSED | Clean `tsc -b --noEmit` — zero errors |
| lint | PASSED (exit 0) | 5 `react-hooks/exhaustive-deps` warnings on ShortcodeField.tsx; no errors |
| test | PASSED | 130 test files, 2034 tests — all pass |
| build:free | PASSED | ShortcodeField correctly absent from free dist (tree-shaken) |
| build:premium | PASSED | `ShortcodeField-HNbbwr0s.js` present in premium dist |

## Phase 2: Browser Testing

Not applicable — `browser` not in validations array. wpi-6-7 owns browser end-to-end.

## Phase 3: Qualitative Code Review

### 3a — 5-Touchpoint Completeness

| Touchpoint | Result |
|---|---|
| `'shortcode'` in FieldType union (`src/types/index.ts`) | 2 matches ✓ |
| `__FEATURE_FIELD_SHORTCODE__` in FieldRenderer.tsx | 1 match ✓ |
| `'shortcode'` in FieldRenderer.tsx (LAZY + COMPOUND + ALL_KNOWN) | 3 matches ✓ |
| `__FEATURE_FIELD_SHORTCODE__` in `vite-plugins/feature-flags.d.ts` | 1 match ✓ |
| `"shortcode"` in `schemas/component.schema.json` | 1 match ✓ |

All 5 touchpoints present and correctly formed.

### 3b — COMPOUND_FIELD_TYPES inclusion

`'shortcode'` is at line 143 of FieldRenderer.tsx with comment `// Stores { tag, atts, content? } — wpi-6-6`. Compound value will not be coerced to string. ✓

### 3c — Barrel-files compliance

- `rg -F "./ShortcodeField" src/components/fields/FieldRenderer.tsx` → 1 match (lazy import with direct path) ✓
- `rg -F "from './index'" src/components/fields/FieldRenderer.tsx` → 0 matches ✓
- `rg -F "from '.'" src/components/fields/FieldRenderer.tsx` → 0 matches ✓
- `rg -F "from '.'" src/components/fields/ShortcodeField.test.tsx` → 0 matches ✓

No barrel imports introduced. Direct path import discipline maintained.

### 3d — Component prop interface

ShortcodeField takes `CompoundFieldProps` (line 58). Correct — value is `{tag, atts, content?}`, not a string.

### 3e — PortalContainerProvider wrapping

ShortcodeField uses `Select` / `SelectContent` from `src/components/ui/select.tsx`. Inspection of `select.tsx` confirms `SelectContent` already calls `usePortalContainer()` internally and passes the container to `SelectPrimitive.Portal`. No additional `PortalContainerProvider` needed at field level. ✓

### 3f — Vitest coverage on 7 named scenarios

8 scenarios found (7 required + 1 bonus loading-state test). All scenario names match the spec. Three spot-checks:

- **Scenario 3** (`selecting a tag updates value.tag`): Opens select, clicks option, asserts `onChange` called with `{ tag: 'contact-form-7', atts: {} }` — correct.
- **Scenario 5** (`removing an attribute row removes the corresponding entry`): Pre-loads `{ tag: 'gallery', atts: { id: '42' } }`, clicks remove button, asserts `onChange` called with `{ atts: {} }` — correct.
- **Scenario 7** (`empty content omits the content key`): Starts with `content: 'some text'`, triple-clicks textarea and deletes, asserts last onChange call does NOT have a `content` key — correct.

### 3g — `vi.hoisted` usage

Present at line 22. `mockUseRegisteredShortcodes` declared via `vi.hoisted`, then used in `vi.mock` factory. Module-level mock return value constants also used (MOCK_RETURN_EMPTY, MOCK_RETURN_LOADED, MOCK_RETURN_LOADING). ✓

### 3h — Build tree-shake verification

- **Free build** (`build:free`): `rg -F 'ShortcodeField' dist/ -g '*.js'` → exit 1 (ZERO matches). ShortcodeField correctly absent from free bundle. ✓
- **Premium build** (`build:premium`): `ShortcodeField-HNbbwr0s.js` appears in manifest and is referenced in `main-*.js` via lazy import. ✓

### 3i — No premature consumer outside FieldRenderer

`rg -F 'ShortcodeField' src/` excluding FieldRenderer.tsx, ShortcodeField.tsx, and ShortcodeField.test.tsx → only match is a doc comment in `src/hooks/useRegisteredShortcodes.ts` (not an import). No scope creep. ✓

### 3j — Schema diff is mechanical regeneration

Both `schemas/component.schema.json` and `schemas/post-type.schema.json` have 104-line diffs, consisting entirely of the new shortcode field variant object added to the oneOf array. No unrelated types modified. ✓

### 3k — Scope containment

Modified files:
- `src/types/index.ts` — FieldType union + SectionConfigField variant ✓
- `src/components/fields/FieldRenderer.tsx` — LAZY + COMPOUND + ALL_KNOWN ✓
- `vite-plugins/feature-flags.d.ts` — ambient declaration ✓
- `vite.config.ts` — `__FEATURE_FIELD_SHORTCODE__: 'true'` in define block (deviation, justified — deferred vite.config.ts counterpart; without it all 14 test files importing FieldRenderer fail with ReferenceError)
- `src/components/fields/ShortcodeField.tsx` — new file ✓
- `src/components/fields/ShortcodeField.test.tsx` — new file ✓
- `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` — regenerated ✓
- `site/web/app/plugins/wp-component-editor/schemas/post-type.schema.json` — regenerated ✓

No PHP files, no build profile files, no unrelated source files modified. The `vite.config.ts` addition is within scope — it is the deferred dev-mode counterpart of the feature-flags.d.ts ambient declaration, applied consistently with every other `__FEATURE_FIELD_*__` constant.

## Verdict Rationale

All 5 mechanical checks pass. The 5-touchpoint discipline is complete. Tree-shake invariants hold in both directions. Barrel-file convention honoured. `vi.hoisted` and mock-referential-stability lessons applied correctly.

Two qualitative findings prevent `pass`:

1. **Medium** — `fieldValue` inline object literal causes all 5 `useCallback` hooks to re-create on every render when `value` is undefined. Easily fixed with `useMemo`. Evidenced by 5 ESLint warnings.
2. **Low** — `fireEvent` dynamically imported inside test body instead of statically at module top. Antipattern with no test correctness impact but inconsistent with codebase conventions.

Verdict: **iterate** (iteration 1).
