---
verdict: iterate
iteration: 1
next_step: generator
---

# Evaluator Result — ifm-2-1: InactiveFieldsPanel (Iteration 1)

## Mechanical Check Results

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: failed
  overall: failed
```

All four mechanical checks (type-check, lint, Vitest, build:free + build:premium) passed with zero errors or warnings. 114 test files / 1811 tests passed. Both build profiles produced clean bundles.

---

## Phase 2: Playwright Dispatch

### Pre-Dispatch Checks

- Docker stack (free + premium): both up, all containers running.
- Free site permalink structure: `/%postname%/` (non-empty — no REST 404 blocker).
- Premium site permalink structure: `/%postname%/` (non-empty).
- Leftover mu-plugins check: clean (no `wce-e2e*` files in `site/web/app/mu-plugins/`).

### Dispatch

**Project**: `spot-check-free` (spec is in `tests/e2e/free/`, which maps to this project)

**Command**:
```bash
npx playwright test --project=spot-check-free tests/e2e/free/inactive-fields.spec.ts --output test-results/inactive-fields-spot-check-free
```

**Wall-clock**: 21 403 ms / 120 000 ms budget = 5.6× headroom.

**Result**: 1 failed, 2 did not run (serial suite — downstream tests skipped after IFM-1 failure), 1 passed (setup-free).

#### Failure Output

```
  1) [spot-check-free] › tests/e2e/free/inactive-fields.spec.ts:94:3
     › inactive-fields — per-section copy + delete round-trip (free)
     › IFM-1 seeds post, opens editor, and verifies InactiveFieldsPanel renders

    Error: expect(locator).toBeVisible() failed

    Locator: getByText('Inactive Fields').first()
    Expected: visible
    Timeout: 10000ms
    Error: element(s) not found

    Call log:
      - Expect "toBeVisible" with timeout 10000ms
      - waiting for getByText('Inactive Fields').first()

      157 |     // ── Layer 1: InactiveFieldsPanel should be visible (collapsed) ───────────
      158 |     // The panel accordion trigger must be present inside the card body.
    > 159 |     await expect(page.getByText('Inactive Fields').first()).toBeVisible({ timeout: 10_000 });
          |                                                             ^
      160 |   });
```

### Root Cause Analysis

The assertion at `inactive-fields.spec.ts:159` looks for the text "Inactive Fields" without first expanding the section card accordion. `InactiveFieldsPanel` is rendered inside `ComponentBody`, which is itself inside `AccordionContent` in `ComponentCard`. Radix UI's `AccordionContent` does NOT render children into the DOM when the accordion item is closed — there is no `forceMount`. The section card opens to the collapsed state by default (`ComponentList` initialises `expandedValues` as `[]`). Therefore, `ComponentBody` and `InactiveFieldsPanel` are not in the DOM at the time of the assertion, and `getByText('Inactive Fields')` finds no element.

**Fix required in the spec**: Before asserting "Inactive Fields" is visible, IFM-1 must click the section card's accordion trigger to expand it. The section card trigger is the `AccordionPrimitive.Trigger` with the section label "Kitchen Sink Free". Example:

```ts
// After page.waitForSelector('#publish', ...)
const sectionCardTrigger = page.getByRole('button', { name: /Kitchen Sink Free/i }).first();
await sectionCardTrigger.click();
// Now the ComponentBody (and InactiveFieldsPanel) is mounted in the DOM.
await expect(page.getByText('Inactive Fields').first()).toBeVisible({ timeout: 10_000 });
```

IFM-2 and IFM-3 both navigate fresh to the post-edit page and similarly need to click the section card trigger before interacting with the panel.

### Post-Run Cleanup Verification

```bash
git status site/web/app/mu-plugins/   → nothing to commit, working tree clean
git diff site/web/app/themes/          → empty
ls site/web/app/mu-plugins/            → bedrock-disallow-indexing, bedrock-autoloader.php (no wce-e2e residue)
```

All three cleanup checks clean. No teardown failure.

---

## Multi-Layer Assertion Audit

The spec has `test.describe.configure({ mode: 'serial' })` at line 55 — this makes it a serial suite, not spot-check flavour as the evaluator prompt describes. The evaluator prompt says this spec should be "spot-check flavour: independent specs, each exercising one save-path round-trip" with "zero `test.describe.configure({ mode: 'serial' })` invocations." This mismatch is a **finding** (the suite is serial because IFM-2 and IFM-3 depend on `createdPostId` set in IFM-1).

Layer 1 and Layer 2 assertions are present in aggregate across the three tests:
- **Layer 1 (UI)**: IFM-1 checks panel trigger visibility (broken — see above). IFM-2 checks entry keys after expand. IFM-3 checks entry disappears after delete, kept key still visible.
- **Layer 2 (on-disk/readback)**: IFM-3 reads `input[name="wce_data"]` and JSON-parses it to assert the deleted key is absent from `section.lostValues` and the kept key remains — correctly implemented.
- **Copy-success-toast assertion**: No test in the spec exercises the copy path end-to-end with a toast assertion. The copy action is tested in the unit tests (`InactiveFieldsPanel.test.tsx`) but the Playwright spec does not have a copy scenario. The evaluator prompt (Phase 3 component-shape section) requires "a copy-success-toast assertion" in Layer 1. **Finding**: copy toast assertion is absent from the Playwright spec.

No `test.skip(true, ...)` or `test.fixme(...)` on the delete assertions.

---

## Qualitative Code Review

All qualitative issues below were identified during Phase 3 code review. Phase 2 failed, so Phase 3 findings are additional; the Phase 2 failure alone is sufficient for an `iterate` verdict.

### Finding 1 (Blocker): IFM-1 asserts panel is visible without expanding section card accordion

**File**: `tests/e2e/free/inactive-fields.spec.ts:159`

**Issue**: `InactiveFieldsPanel` lives inside `ComponentBody`, which is inside `AccordionContent` in `ComponentCard`. Radix `AccordionContent` does not render children when the accordion is closed (no `forceMount`). The section card starts collapsed (`ComponentList` initialises `expandedValues` as `[]`). IFM-1 never clicks the section card trigger before asserting "Inactive Fields" is visible — the element is not in the DOM.

**Fix**: In IFM-1 (and IFM-2, IFM-3 which each re-navigate to the page), click the section card trigger ("Kitchen Sink Free") before asserting panel visibility:
```ts
const sectionCardTrigger = page.getByRole('button', { name: /Kitchen Sink Free/i }).first();
await sectionCardTrigger.click();
```

### Finding 2: Spec uses serial mode instead of independently runnable tests

**File**: `tests/e2e/free/inactive-fields.spec.ts:55`

**Issue**: `test.describe.configure({ mode: 'serial' })` makes IFM-2 and IFM-3 dependent on IFM-1 (they read `createdPostId` set in IFM-1). The evaluator prompt specifies spot-check flavour: independently runnable tests. Sharing `createdPostId` across tests via module-scope variable is the root cause.

**Fix**: Each test should create and clean up its own fixture post (seed, run, delete in `afterEach` or within the test body), removing the cross-test dependency. This allows the three tests to run independently as spot-check flavour requires.

### Finding 3: Copy-success-toast assertion missing from Playwright spec

**File**: `tests/e2e/free/inactive-fields.spec.ts`

**Issue**: The multi-layer assertion shape requires "a copy-success-toast assertion" in Layer 1. The Playwright spec has no copy scenario — copy is only unit-tested in `InactiveFieldsPanel.test.tsx`. The Playwright spec should include at least one test (or step within IFM-2) that clicks the copy button, checks the `navigator.clipboard.writeText` mock (via `page.evaluate` or evaluating clipboard API readback), and optionally checks the sonner toast DOM for a success notification.

Note: Playwright's clipboard API access requires the `playwright-clipboard` context or `page.evaluate(() => navigator.clipboard.readText())` after granting the `clipboard-read` permission. An alternative approach is checking for the toast DOM node (sonner renders into the portal) rather than the clipboard state. The key is that the copy path has an E2E assertion, not just a unit assertion.

### Finding 4 (Minor): `removeSectionLostValueWithPatches` intermediate numeric path segment descends into `.values` but this branch is unreachable for the current call site

**File**: `src/lib/sectionsDataLayer.ts:1162-1168`

**Issue**: The intermediate loop at line 1162-1168 handles numeric path segments by descending into `(section as Section).values ?? {}`. However, `basePath` from `ComponentBody` always ends with the section index (`['content', 0]`), so numeric segments only appear as the **last** element. The intermediate numeric case (a numeric segment that is NOT the last element, e.g. `['content', 0, 'nested', 1]`) is not reachable from any current call site and the logic for it is untested. More critically, the path walk descends into `.values` on intermediate numeric segments — but then the draft-walk (lines 1200-1209) does the same. If a caller ever passes a path with an intermediate numeric index (e.g. for deeply nested sections), the walk would address the wrong object layer because section fields at index `i+1` would be read from `.values` rather than from the Section[] at that depth. This is a latent bug, not a blocking one for the current call site, but the code claims more generality than it delivers. Consider either (a) documenting that only `[fieldHandle, sectionIndex]` paths are supported and adding an early-return guard for other shapes, or (b) adding a unit test for the intermediate-numeric case.

---

## Summary

| Phase | Status |
|-------|--------|
| type-check | passed |
| lint | passed |
| test (Vitest — 1811 tests) | passed |
| build:free | passed |
| build:premium | passed |
| browser (Playwright — spot-check-free) | **failed** |
| qualitative review | 4 findings (1 blocker, 1 structural, 1 missing assertion, 1 minor) |

**Verdict: `iterate`**

The Playwright failure is caused by IFM-1 not expanding the section card accordion before asserting the panel is visible. This is the primary fix. The generator should also address the serial-mode finding (independent tests), the missing copy-toast E2E assertion, and optionally document the path-walk limitation.
