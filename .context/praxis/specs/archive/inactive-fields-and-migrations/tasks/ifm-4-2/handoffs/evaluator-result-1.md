# Evaluator Result: ifm-4-2
# Iteration: 1

---

## Mechanical Results

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  schema-freshness: passed
  php-test: passed
  build: passed
  browser: failed
  overall: failed
```

---

## Phase 1: Mechanical Checks

### 1. Type-check

**Command**: `npm run type-check`
**Exit code**: 0
**Result**: PASSED

Output:
```
> wp-component-editor@0.0.0 type-check
> tsc -b --noEmit
```
(No errors.)

---

### 2. Lint

**Command**: `npm run lint`
**Exit code**: 0
**Result**: PASSED

Output:
```
> wp-component-editor@0.0.0 lint
> eslint .
```
(No errors or warnings.)

---

### 3. Test (Vitest)

**Command**: `npm run test --`
**Exit code**: 0
**Result**: PASSED

Summary:
```
Test Files  120 passed (120)
      Tests  1857 passed (1857)
   Start at  10:52:12
   Duration  20.44s
```
All 120 test files passed. Includes new `MigrationPathField.test.tsx` (4 cases: renders with options, disabled when empty, filters ARRAY_TYPES, forwards onChange). Includes existing `runner.test.ts` (16 cases), `pathOptions.test.ts` (11 cases), `path.test.ts` (11 cases).

---

### 4. Schema Freshness Gate

**Command**: `npm run generate:schema && npm run check:schema`
**Exit code**: 0
**Result**: PASSED — schemas are up to date

Output:
```
> wp-component-editor@0.0.0 generate:schema
> node scripts/generate-schema.js

Generating schema for SectionConfig...
Generating schema for PostTypeConfig...
Post-processing schemas...
Done.

> wp-component-editor@0.0.0 check:schema
> node scripts/check-schema-freshness.js

Schemas are up to date.
```

Running `generate:schema` produced no diff against the committed schemas. The generator correctly regenerated `component.schema.json` and `post-type.schema.json`.

---

### 5. Docker Preflight

**Command**: `make up SITE=free && make isAccessible SITE=free`
**Exit code**: 0
**Result**: PASSED

```
cd docker/free-site && docker compose up -d
 Container wce_free_php_cli Running
 Container wce_free_php_fpm Running
 Container wce_free_mysql Running
 Container wce_free_nginx Running

OK: https://free.wp-component-editor.dev.tom-hopkins.com returned HTTP 200
```

---

### 6. PHP Test

**Command**: `make test`
**Exit code**: 0
**Result**: PASSED

Both free and premium suites passed:

```
[make test] Running free-plugin suite...
OK (404 tests, 1313 assertions)

[make test] Running premium-plugin suite...
OK (166 tests, 612 assertions)
```

Total: 570 tests, 1925 assertions. The pre-existing `ClipboardRepositoryTest` and `RestControllerTest` failures were fixed by the generator (adding `ClipboardTable::install()` to `setUp()`). The Makefile premium-suite guard prevents failure when the premium plugin test directory is absent.

---

### 7. Build (Free Profile)

**Command**: `npm run build:free`
**Exit code**: 0
**Result**: PASSED

```
vite v7.3.1 building client environment for production...
✓ 2889 modules transformed.
site/web/app/plugins/wp-component-editor/dist/assets/main-ycSA-dCD.js  597.17 kB
✓ built in 2.54s
```

**Bundle freshness check**:
- Bundle timestamp: `2026-05-15 10:53:16` (`main-ycSA-dCD.js`)
- Latest source edit: `2026-05-15 10:44:43` (`MigrationPathField.tsx`)
- Result: bundle is NEWER than all source edits — precondition satisfied.

---

## Phase 2: Playwright Dispatch

**Pre-dispatch checks**:
- Docker: PASSED (`wce_free_php_fpm` running, site accessible HTTP 200)
- Permalink structure: `/%postname%/` (non-empty) — PASSED
- Leftover mu-plugins: clean — PASSED
- Bundle freshness: bundle at 10:53:16, latest `.tsx` at 10:44:43 — PASSED

**Command**:
```bash
cd /data/projects/wp-component-editor/ && \
  START=$(date +%s%3N) && \
  npx playwright test tests/e2e/free/migrations-editor.spec.ts --project=spot-check-free --output test-results/migrations-editor && \
  END=$(date +%s%3N) && \
  echo "migrations-editor wall-clock: $((END - START)) ms"
```

**Exit code**: 1
**Wall-clock**: 105 611 ms
**Budget**: 120 000 ms
**Headroom**: 14 389 ms remaining (~1.14× headroom — tight; approaching the budget ceiling)
**Result**: FAILED — 4 of 4 tests failed

**Spec flavour confirmation**: Zero `test.describe.configure({ mode: 'serial' })` invocations. Tests are independently runnable. Each test creates its own fixture in `try/finally`. Spot-check flavour confirmed.

### Playwright Errors

**errors**:
```yaml
- check: browser
  command: "npx playwright test tests/e2e/free/migrations-editor.spec.ts --project=spot-check-free --output test-results/migrations-editor"
  exit_code: 1
  output: |
    Running 5 tests using 1 worker

      ✓  1 [setup-free] › tests/e2e/auth/setup-free.setup.ts:12:1 › authenticate against free site (168ms)
      ✘  2 [spot-check-free] › tests/e2e/free/migrations-editor.spec.ts:119:1 › section editor: add migration rule, save, and read back YAML (Layer 2) (30.1s)
      ✘  3 [spot-check-free] › tests/e2e/free/migrations-editor.spec.ts:181:1 › content-type editor: add migration rule, save, and read back YAML (Layer 2) (30.1s)
      ✘  4 [spot-check-free] › tests/e2e/free/migrations-editor.spec.ts:227:1 › section editor: delete-rule shape saved correctly (Layer 2) (6.3s)
      ✘  5 [spot-check-free] › tests/e2e/free/migrations-editor.spec.ts:279:1 › section editor: saved migration rules reload correctly into editor (30.1s)

      1) [spot-check-free] › tests/e2e/free/migrations-editor.spec.ts:119:1 › section editor: add migration rule, save, and read back YAML (Layer 2)

        Test timeout of 30000ms exceeded.

        Error: locator.click: Target page, context or browser has been closed
        Call log:
          - waiting for getByRole('combobox', { name: 'Migration destination path' })

          146 |     const toTrigger = page.getByRole('combobox', { name: 'Migration destination path' });
        > 148 |     await toTrigger.click();
              |                     ^
          at tests/e2e/free/migrations-editor.spec.ts:148:21

      2) [spot-check-free] › tests/e2e/free/migrations-editor.spec.ts:181:1 › content-type editor: add migration rule, save, and read back YAML (Layer 2)

        Test timeout of 30000ms exceeded.

        Error: locator.click: Target page, context or browser has been closed
        Call log:
          - waiting for getByRole('combobox', { name: 'Migration destination path' })

          201 |     const toTrigger = page.getByRole('combobox', { name: 'Migration destination path' });
        > 202 |     await toTrigger.click();
              |                     ^
          at tests/e2e/free/migrations-editor.spec.ts:202:21

      3) [spot-check-free] › tests/e2e/free/migrations-editor.spec.ts:227:1 › section editor: delete-rule shape saved correctly (Layer 2)

        Error: expect(locator).toBeVisible() failed

        Locator: getByRole('combobox', { name: 'Migration destination path' })
        Expected: visible
        Timeout: 5000ms
        Error: element(s) not found

        Call log:
          - Expect "toBeVisible" with timeout 5000ms
          - waiting for getByRole('combobox', { name: 'Migration destination path' })

          247 |     const toTrigger = page.getByRole('combobox', { name: 'Migration destination path' });
        > 248 |     await expect(toTrigger).toBeVisible();
              |                             ^
          at tests/e2e/free/migrations-editor.spec.ts:248:29

      4) [spot-check-free] › tests/e2e/free/migrations-editor.spec.ts:279:1 › section editor: saved migration rules reload correctly into editor

        Test timeout of 30000ms exceeded.

        Error: locator.click: Target page, context or browser has been closed
        Call log:
          - waiting for getByRole('combobox', { name: 'Migration destination path' })

          296 |     const toTrigger = page.getByRole('combobox', { name: 'Migration destination path' });
        > 297 |     await toTrigger.click();
              |                     ^
          at tests/e2e/free/migrations-editor.spec.ts:297:21

      4 failed
        [spot-check-free] › tests/e2e/free/migrations-editor.spec.ts:119:1
        [spot-check-free] › tests/e2e/free/migrations-editor.spec.ts:181:1
        [spot-check-free] › tests/e2e/free/migrations-editor.spec.ts:227:1
        [spot-check-free] › tests/e2e/free/migrations-editor.spec.ts:279:1
      1 passed (1.7m)
```

### Failure Classification (taxonomy)

All four failures have the same root cause: the `combobox` with accessible name `'Migration destination path'` is either absent (test 3) or never becomes clickable (tests 1, 2, 4 — 30s timeout then browser closed by teardown).

**Root cause**: The `showWhen: { field: 'delete', value: false }` condition on the `to` (migration-path) sub-field is never satisfied when a new repeater entry is created.

In `RepeaterField.tsx`, `addEntry` initializes all sub-fields to `''`:
```javascript
const newEntry: Entry = {
  _id: crypto.randomUUID(),
  ...Object.fromEntries(fields.map((f) => [f.handle, ''])),
}
```

The `delete` switch therefore starts as `''`. `useFieldVisibility` evaluates the condition as:
```javascript
getFieldValue([...sectionPath, 'delete']) === showWhen.value
// '' === false  →  false
```

`showWhen.value` is the PHP `false` boolean, JSON-encoded as the JS `false` boolean. Since `'' === false` is `false`, the `to` field is hidden immediately after the entry is added. It never becomes visible until the user first interacts with the `delete` switch (which would toggle it to `true` or back to `false`). Even then, toggling `delete` on and back off would set the switch value to `true` then `false`, at which point `false === false` → `true` and the field would appear. But a fresh entry never satisfies the condition.

The `showWhen` system was designed for string-valued fields (e.g., `value: 'minLength'`). Using a boolean `false` as the show condition is a misapplication of the feature for a switch field whose default state is `''`.

**Fix required in `AdminPages.php`**: Change the `showWhen` value for the `to` field in both the content-type branch and the section branch. Options:

1. Remove the `showWhen` entirely and instead implement the toggle via the spec's existing assertion that `to` is visible by default — simplest fix but loses the `showWhen` hide-when-delete-is-on behavior.
2. Change `'value' => false` to `'value' => ''` — this matches the switch's initial empty-string default, so the `to` picker is visible on a fresh entry. But it would NOT hide the picker when `delete` is toggled to `true` (since `true !== ''`). This is partially broken.
3. Change the switch `delete` field to use a string-typed checkbox pattern instead of a boolean switch, so the show/hide compares `'true'`/`'false'` strings.
4. Augment `useFieldVisibility` to treat a boolean `false` show condition as "show when the field is falsy (`''` or `false`)". This is a hook-level fix.

**Recommended fix**: Option 4 — update `useFieldVisibility` to compare the current value against `showWhen.value` using loose equality or a falsy-match for boolean conditions:

```typescript
// In useFieldVisibility.ts: replace strict === with a helper
function matchesCondition(fieldValue: unknown, expectedValue: string | boolean): boolean {
  if (typeof expectedValue === 'boolean') {
    // boolean false: match empty string (uninitialised) AND boolean false
    if (!expectedValue) return !fieldValue  // falsy match
    return !!fieldValue                     // truthy match
  }
  return fieldValue === expectedValue
}
```

This keeps the `showWhen` PHP configuration semantically correct (`value: false` = "show when delete is off") without changing the existing string-comparison cases.

Alternatively, option 2 may be simplest if the generator prefers not to touch the shared hook: change the `showWhen` value to match the switch's falsy initial state. But the generator should confirm whether the `delete: true` state correctly hides the `to` field after this fix.

### Post-Run Cleanup Verification

```
git status site/web/app/mu-plugins/:
  On branch main, nothing to commit, working tree clean

ls site/web/app/mu-plugins/:
  bedrock-disallow-indexing  bedrock-autoloader.php
  (no test mu-plugin leftover)

git diff site/web/app/themes/:
  (empty — no themes diff)
```

All three cleanup checks are clean. The fixture files created by the spec were deleted in `finally` blocks (teardown worked correctly even on failure).

---

## Phase 2: Multi-Layer Assertion Audit

| Layer | Present | Notes |
|-------|---------|-------|
| Layer 1 (UI success notice) | Yes | All 4 scenarios assert `'Config saved successfully.'` — BUT only scenarios that reach `Save Config` (tests 1, 2, 4 fail before save; test 3 fails before toggle). |
| Layer 2 (on-disk readback via `fs.readFileSync`) | Yes | All 4 scenarios perform structural assertions: `migrations:` key, `from:`/`to:` values, `_id` absent. |
| Layer 3 (reload round-trip) | Partial | Scenario 4 includes Layer 3 (navigates back, asserts `From` has value and `To` combobox displays `body`). Scenarios 1–3 do not include a reload round-trip. |

**Layer 3 finding**: Scenarios 1, 2, and 3 lack a Layer 3 assertion. The evaluator prompt explicitly states: "every save-path scenario reloads the editor and asserts the saved state round-trips correctly back INTO the UI." This is a qualitative gap even after the showWhen bug is fixed — all four scenarios should include a reload + UI assertion. Flagged as a qualitative finding for the next iteration.

**No `test.skip` or `test.fixme` directives found.** ✓

---

## Phase 3: Qualitative Code Review

Phase 3 runs only if Phase 1 AND Phase 2 passed. Phase 2 failed. However, the multi-layer assertion audit finding (Layer 3 missing on scenarios 1–3) is surfaced here as a pre-emptive finding since it affects the spec's correctness against the acceptance criteria.

### Findings

```yaml
feedback:
  - issue: "showWhen: { value: false } never satisfies the condition on a fresh repeater entry"
    why: >
      RepeaterField.addEntry initialises all sub-fields to '' (empty string).
      useFieldVisibility evaluates getFieldValue(deletePath) === false, which resolves
      to '' === false → false. The 'to' (migration-path) combobox is therefore hidden
      on every newly added entry and never visible unless the user toggles the delete
      switch. This causes all four Playwright tests to fail.
    suggestion: >
      Fix useFieldVisibility to handle boolean showWhen.value with falsy/truthy matching
      ('' and false are both falsy; 'true'/true and any truthy string/boolean are truthy).
      Alternatively, change AdminPages.php's showWhen value for the 'to' field to use
      a string-based condition that works with the switch's initial '' state.
      The fix must be applied consistently in BOTH the content-type branch (line ~339)
      and the section branch (line ~380) of AdminPages.php, or in useFieldVisibility.ts
      if a hook-level fix is preferred (which would fix all boolean showWhen usages).
    files:
      - "src/hooks/useFieldVisibility.ts"
      - "site/web/app/plugins/wp-component-editor/includes/AdminPages.php"

  - issue: "Layer 3 (reload round-trip) missing from scenarios 1, 2, and 3"
    why: >
      The evaluator prompt requires every save-path scenario to reload the editor and
      assert the saved state round-trips back into the UI. Only scenario 4 includes
      a reload + UI assertion. Scenarios 1–3 lack this layer.
    suggestion: >
      After the Layer 2 readback in each of scenarios 1, 2, and 3, add a reload step:
      navigate back to the same config editor URL, wait for React to mount, and assert
      the From input and To combobox display the saved values. Follow the same pattern
      as scenario 4 (visitAdminPage → waitFor From → expect toHaveValue / toHaveText).
    files:
      - "tests/e2e/free/migrations-editor.spec.ts"
```

---

## Verdict

```yaml
verdict: iterate
iteration: 1
```

**Rationale**: Phase 2 (browser) failed across all 4 scenarios. The root cause is a functional bug: `showWhen: { field: 'delete', value: false }` in AdminPages.php never satisfies the strict-equality check in `useFieldVisibility` when a new entry is added (switch initialised to `''`, not `false`). The fix is in `useFieldVisibility.ts` or `AdminPages.php`. Additionally, a qualitative gap was identified: Layer 3 reload assertions are missing from scenarios 1–3.
