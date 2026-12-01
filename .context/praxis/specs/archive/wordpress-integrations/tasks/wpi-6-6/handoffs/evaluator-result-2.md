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

# Verdict
verdict: pass
iteration: 2
```

## Phase 1: Mechanical Check Details

| Check | Result | Notes |
|-------|--------|-------|
| type-check | PASSED | Clean `tsc -b --noEmit` — zero errors |
| lint | PASSED | Zero errors, zero warnings — all 5 `react-hooks/exhaustive-deps` warnings from iter 1 are gone |
| test | PASSED | 130 test files, 2034 tests — all pass |
| build:free | PASSED | `rg -F 'ShortcodeField' dist/ --glob '!*.map'` → exit 1 (ZERO matches, correctly tree-shaken) |
| build:premium | PASSED | `ShortcodeField-2-btITOU.js` present in premium dist; referenced in `main-DhcudL01.js` lazy import map |

## Phase 2: Browser Testing

Not applicable — `browser` not in validations array. wpi-6-7 owns browser end-to-end.

## Phase 3: Qualitative Code Review

### 3a — 5-Touchpoint Completeness

| Touchpoint | Matches | Result |
|---|---|---|
| `'shortcode'` in FieldType union (`src/types/index.ts`) | 2 | PASS |
| `__FEATURE_FIELD_SHORTCODE__` in FieldRenderer.tsx | 1 | PASS |
| `'shortcode'` in FieldRenderer.tsx (LAZY + COMPOUND + ALL_KNOWN) | 3 | PASS |
| `__FEATURE_FIELD_SHORTCODE__` in `vite-plugins/feature-flags.d.ts` | 1 | PASS |
| `"shortcode"` in `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` | 1 | PASS |

All 5 touchpoints present and correctly formed. Note: the evaluator prompt references `schemas/component.schema.json` at the repo root, but the canonical path is `site/web/app/plugins/wp-component-editor/schemas/component.schema.json`. Match confirmed at the correct path.

### 3b — COMPOUND_FIELD_TYPES inclusion

`'shortcode'` is at line 143 of FieldRenderer.tsx with comment `// Stores { tag, atts, content? } — wpi-6-6`. Compound value will not be coerced to string. PASS.

### 3c — Barrel-files compliance

- `rg -F "./ShortcodeField" src/components/fields/FieldRenderer.tsx` → 1 match (direct path lazy import) PASS
- `rg -F "from './index'" src/components/fields/FieldRenderer.tsx` → 0 matches PASS
- `rg -F "from '.'" src/components/fields/FieldRenderer.tsx` → 0 matches PASS
- `rg -F "from '.'" src/components/fields/ShortcodeField.test.tsx` → 0 matches PASS

No barrel imports introduced. Direct path import discipline maintained.

### 3d — Component prop interface

ShortcodeField takes `CompoundFieldProps` (line 58 of `ShortcodeField.tsx`). Correct — value is `{tag, atts, content?}`, not a string. PASS.

### 3e — PortalContainerProvider wrapping

ShortcodeField uses `Select` / `SelectContent` from `src/components/ui/select.tsx`. Confirmed `SelectContent` calls `usePortalContainer()` internally and passes the container to `SelectPrimitive.Portal`. No additional `PortalContainerProvider` needed at the field level. PASS.

### 3f — Vitest coverage on 7 named scenarios

8 scenarios found (7 required + 1 bonus loading-state test). All 7 required scenario names present.

Three spot-checks:
- **Scenario 3** (`selecting a tag updates value.tag`): Opens select via `user.click(combobox)`, clicks `contact-form-7`, asserts `onChange` called with `objectContaining({ tag: 'contact-form-7', atts: {} })` — correct.
- **Scenario 5** (`removing an attribute row removes the corresponding entry`): Pre-loads `{ tag: 'gallery', atts: { id: '42' } }`, clicks remove button, asserts `onChange` called with `objectContaining({ atts: {} })` — correct.
- **Scenario 7** (`empty content omits the content key`): Starts with `content: 'some text'`, triple-clicks textarea and `{Delete}`, asserts last `onChange` call does NOT have property `content` — correct.

PASS.

### 3g — `vi.hoisted` usage

Present at line 22: `const { mockUseRegisteredShortcodes } = vi.hoisted(() => ({ mockUseRegisteredShortcodes: vi.fn() }))`. Used in `vi.mock` factory at line 26. Module-level mock constants `MOCK_RETURN_EMPTY`, `MOCK_RETURN_LOADED`, `MOCK_RETURN_LOADING` declared per mock-referential-stability discipline. PASS.

### 3h — Build tree-shake verification

- **Free build** (`build:free`): `rg -F 'ShortcodeField' dist/ --glob '!*.map'` → exit 1 (ZERO matches). ShortcodeField correctly absent from free bundle. PASS.
- **Premium build** (`build:premium`): `ShortcodeField-2-btITOU.js` (8.15 kB) appears in dist. Referenced in `main-DhcudL01.js` via `__vite__mapDeps` and lazy `import("./ShortcodeField-2-btITOU.js").then(m2 => ({ default: m2.ShortcodeField }))`. PASS in both directions.

### 3i — No premature consumer outside FieldRenderer

`rg -F 'ShortcodeField' src/` — only references are in `FieldRenderer.tsx` (lazy import), `ShortcodeField.tsx` (definition), `ShortcodeField.test.tsx` (test), and a doc comment in `src/hooks/useRegisteredShortcodes.ts` (not an import). No scope creep. PASS.

### 3j — Schema diff is mechanical regeneration

Both `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` and `schemas/post-type.schema.json` diffs are ~208 total lines, consisting entirely of the new shortcode field variant object (containing `"const": "shortcode"`) added to the oneOf array. No unrelated field types modified. PASS.

### 3k — Scope containment

Modified/new files (git status):
- `src/types/index.ts` — FieldType union + SectionConfigField variant PASS
- `src/components/fields/FieldRenderer.tsx` — LAZY + COMPOUND + ALL_KNOWN PASS
- `vite-plugins/feature-flags.d.ts` — ambient declaration PASS
- `vite.config.ts` — `__FEATURE_FIELD_SHORTCODE__: 'true'` in define block (justified: deferred dev/Vitest counterpart, consistent with all other `__FEATURE_FIELD_*__` constants; required to prevent ReferenceError across 14 test files importing FieldRenderer) PASS
- `src/components/fields/ShortcodeField.tsx` — new file PASS
- `src/components/fields/ShortcodeField.test.tsx` — new file PASS
- `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` — regenerated PASS
- `site/web/app/plugins/wp-component-editor/schemas/post-type.schema.json` — regenerated PASS

No PHP files, no build profile files, no unrelated source files modified. PASS.

### Iteration 2 Fixes Verified

Both issues from evaluator-result-1 are fully resolved:

1. **Medium — `fieldValue` useMemo fix**: Lines 64–67 of `ShortcodeField.tsx` confirm `fieldValue` is now wrapped in `useMemo([value])`. The lint run produces zero warnings — all 5 `react-hooks/exhaustive-deps` warnings are gone. The 5 `useCallback` hooks (handleTagChange, handleRowKeyChange, handleRowValueChange, handleRemoveRow, handleContentChange) now receive a stable `fieldValue` reference when `value` is nullish.

2. **Low — `fireEvent` static import fix**: Line 14 of `ShortcodeField.test.tsx` confirms `fireEvent` is imported statically alongside `render`, `screen`, and `waitFor`. Scenario 6 (`typing in the content textarea updates value.content`) is synchronous — no `async` keyword, no dynamic `await import(...)`. PASS.

## Verdict Rationale

All 5 mechanical checks pass with zero errors and zero warnings. The two qualitative findings from iteration 1 are both fully addressed. The 5-touchpoint discipline is complete. Tree-shake invariants hold in both directions. Barrel-file convention honoured. `vi.hoisted` and mock-referential-stability disciplines applied correctly. Scope is contained to the expected 8 files.

Verdict: **pass** (iteration 2).
