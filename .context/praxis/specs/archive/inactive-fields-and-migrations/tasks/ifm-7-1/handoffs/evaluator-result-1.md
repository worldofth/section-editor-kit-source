# Evaluator Result: ifm-7-1

## Mechanical Results

```yaml
status:
  typecheck: failed
  lint: failed
  test: passed
  build: failed
  browser: skipped
  overall: failed
```

---

## Errors

```yaml
errors:
  - check: typecheck
    command: "npm run type-check"
    exit_code: 2
    baseline: false
    output: |
      > wp-component-editor@0.0.0 type-check
      > tsc -b --noEmit

      src/admin/mass-migration/MassMigrationPendingChangeList.test.tsx(27,42): error TS6133: 'within' is declared but its value is never read.

  - check: lint
    command: "npm run lint"
    exit_code: 1
    baseline: false
    output: |
      > wp-component-editor@0.0.0 lint
      > eslint .

      /data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPendingChangeList.test.tsx
        27:42  error  'within' is defined but never used  @typescript-eslint/no-unused-vars

      ✖ 1 problem (1 error, 0 warnings)

  - check: build
    command: "npm run build"
    exit_code: 2
    baseline: false
    output: |
      > wp-component-editor@0.0.0 build
      > tsc -b && vite build

      src/admin/mass-migration/MassMigrationPendingChangeList.test.tsx(27,42): error TS6133: 'within' is declared but its value is never read.
```

---

## Browser Checkpoints

Skipped — mechanical checks failed (type-check, lint, build all non-zero). Per evaluator rules, browser dispatch is not attempted when mechanical checks fail.

---

## Qualitative Feedback

The mechanical failure is a single unused import (`within`) in the test file. The rest of the qualitative review is included here because the Phase 3 audits were completed in parallel with Phase 1 and all findings are clean except where noted.

### Phase 3: Qualitative Code Review

**Predecessor-Scaffolding Cleanup Audit — CLEAN**

```
rg -n 'rowApplyStates' src/admin/mass-migration/MassMigrationPage.tsx   → zero hits
rg -n 'handleApplyRow' src/admin/mass-migration/MassMigrationPage.tsx   → zero hits
rg -n 'RowApplyStatus'  src/admin/mass-migration/MassMigrationPage.tsx  → zero hits
rg -n "Apply'"           src/admin/mass-migration/MassMigrationPage.tsx → zero hits
```

All predecessor scaffold fully removed. No surviving `'Apply'` label in page file.

**Manually Edit affordance review — CLEAN**

All five `typeof currentValue` branches in `getEditAffordance` / `renderInlineEditor` render a visible affordance:
- `string` → `<input type="text">`
- `number` → `<input type="number">`
- `boolean` → `<input type="checkbox">`
- `object` (incl. arrays) → `<textarea>`
- `null` / other → falls through to `'text'` in `getEditAffordance`, renders `<input type="text">`

JSON parse failure on textarea-JSON submit shows `.wce-mass-migration__inline-edit-error` and does NOT call `wp.apiFetch` — exercised by test `'textarea JSON parse failure shows inline error and does NOT call apiFetch'`. Cancel returning to `idle` is exercised by test `'Manually Edit Cancel returns row to idle (no editor, no apiFetch call)'`.

**CSS class name registry — CLEAN**

All four indicator classes present in `renderStatus()` and `renderInlineEditor()` in `MassMigrationPendingChangeList.tsx`:
- `.wce-mass-migration__applied` — on `<span>` in `case 'accepted'`
- `.wce-mass-migration__deleted` — on `<span>` in `case 'deleted'`
- `.wce-mass-migration__edited` — on `<span>` in `case 'edited'`
- `.wce-mass-migration__action-error` — on `<span>` in `case 'error'`

Each is a stable, unconditional class on a dedicated element. Playwright Layer 1 selectors will work correctly.

**Preview button placeholder shape — CLEAN**

Preview button in JSX: `className="button button-small wce-mass-migration__preview-btn"`, `disabled` attribute set, no `onClick`. A JSX comment names `ifm-7-2` explicitly. Stable selector available for ifm-7-2's diff.

**Mock referential stability — CLEAN**

All mock return values in `MassMigrationPendingChangeList.test.tsx` are module-level constants (`APPLY_ACCEPTED_RESPONSE`, `CHANGE_STRING`, `CHANGE_NUMBER`, etc.). `mockApiFetch` is declared at module level via `vi.fn()`. `mockApiFetch.mockResolvedValue(APPLY_ACCEPTED_RESPONSE)` in `beforeEach` references a module-level constant — compliant with the lesson.

**Free-build leak audit — CLEAN**

```
rg -l 'MassMigrationPendingChangeList' site/web/app/plugins/wp-component-editor/dist/assets/*.js
→ No matches or no free-build assets
```

No MassMigrationPendingChangeList in free-build runtime chunks. (Build failed due to the TypeScript error so no new free-build output was produced; prior build output has no leak.)

**Multi-Layer Assertion Audit (Playwright spec) — CLEAN**

All four new / refreshed tests apply the correct multi-layer shape:

- **Test 4 (Accept)**: Layer 1 asserts `.wce-mass-migration__applied` on the test row. Layer 2 (unconditional): `page.request.get` against `migrations/preview?section=mass-migration-test` asserts the test post is absent from `pending_changes`. No `if (applyCount > 0)` fallthrough. Teardown in `try/finally`.
- **Test 5 (Delete Value)**: Layer 1 asserts `.wce-mass-migration__deleted`. Layer 2a: preview absence. Layer 2b: `docker exec wp post meta get` asserts `heading` key was removed from `_wce_data`.
- **Test 6 (Manually Edit)**: Layer 1 asserts `.wce-mass-migration__edited`. Layer 2a: preview absence. Layer 2b: `docker exec wp post meta get` asserts `_wce_data.title === 'manually-edited-value'`. All assertions unconditional.
- **Test 7 (Preview placeholder)**: Layer 1 asserts `previewBtn` is visible, is disabled, has `wce-mass-migration__preview-btn` class, and that no `[role="dialog"]` opens after `click({ force: true })`. No REST call assertion needed (button is disabled).

All tests use `try/finally` teardown. The committed fixture `mass-migration-test.yaml` is not mutated.

---

## Root Cause Summary

Single defect — one unused import:

**File**: `src/admin/mass-migration/MassMigrationPendingChangeList.test.tsx`, line 27

```typescript
import { render, screen, fireEvent, act, within } from '@testing-library/react'
//                                              ^^^^^^ imported but never used
```

`within` was imported but the test `'Manually Edit inline editor renders within the correct row'` was refactored to use `getAllByRole('spinbutton')` + `queryByRole('textbox')` instead, making the `within` import dead. Removing `within` from the import destructuring resolves all three failing checks (type-check, lint, build).

---

## Verdict

```yaml
verdict: iterate
iteration: 1
```

**Fix required**: Remove `within` from the import on line 27 of `src/admin/mass-migration/MassMigrationPendingChangeList.test.tsx`. All other qualitative checks are clean. Browser dispatch can proceed in iteration 2 once all three mechanical checks pass.
