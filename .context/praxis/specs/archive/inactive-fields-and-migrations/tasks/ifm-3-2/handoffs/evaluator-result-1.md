# Evaluator Result: ifm-3-2

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: passed
  overall: passed

browser_checkpoints:
  - description: "IFM-M1 happy-path: migrated value appears in destination field; source absent from lostValues"
    status: passed
  - description: "IFM-M2 target-missing failure: toast surfaces with FR-6 message; source key preserved in lostValues"
    status: passed

verdict: pass
iteration: 1
```

---

## Phase 1: Mechanical Check Detail

All four checks exited 0.

- **type-check** (`npm run type-check`): passed — zero errors.
- **lint** (`npm run lint`): passed — zero errors or warnings.
- **test** (`npm run test --`): passed — 1834 tests across 116 test files, all green. New hook test file `src/hooks/useMigrationFailureDrain.test.ts` (6 tests) ran and passed.
- **build:free** (`npm run build:free`): passed — 2887 modules, `main-9bsFnu6J.js` (595 kB) emitted.
- **build:premium** (`npm run build:premium`): passed — 2914 modules, `main-DaqaBhwN.js` (507 kB) emitted.

---

## Phase 2: Playwright Dispatch Detail

### Flavour

Spec `tests/e2e/free/migrations-per-page.spec.ts` is **spot-check flavour**: no `test.describe.configure({ mode: 'serial' })` invocation present; each test creates and tears down its own post fixture in try/finally. Confirmed by reading the spec.

### Pre-Dispatch Checks

1. **Docker stack**: both `wce_free_*` and `wce_premium_*` containers running (confirmed via `make ps` and `make ps SITE=free`).
2. **Site accessible**: `make isAccessible SITE=free` returned `HTTP 200`.
3. **Permalink structure**: `docker exec wce_free_php_cli wp option get permalink_structure` → `/%postname%/` (non-empty; no REST 404 blocker).
4. **Leftover mu-plugins**: `ls site/web/app/mu-plugins/ | rg -i wce-e2e` → `clean`.

### Dispatch

Project: `spot-check-free`. Command:

```bash
npx playwright test tests/e2e/free/migrations-per-page.spec.ts --project=spot-check-free --output test-results/migrations-per-page
```

Result: **3 passed** (setup-free + IFM-M1 + IFM-M2).
Wall-clock: **26 313 ms** / 120 000 ms budget = **~4.6× headroom**.

### Post-Run Cleanup Verification

- `git status site/web/app/mu-plugins/` → `nothing to commit, working tree clean` — no residue.
- `git diff site/web/app/themes/` → empty — no committed theme fixture modified.
- `ls site/web/app/mu-plugins/` → only `bedrock-disallow-indexing` and `bedrock-autoloader.php` — no leftover e2e plugin.

All three cleanup invariants satisfied.

### Multi-Layer Assertion Audit

**Layer 1 (UI):**
- Happy path (IFM-M1): asserts `[data-sonner-toast]` is NOT visible → confirms no failure toast on successful migration.
- Failure path (IFM-M2): asserts `page.getByText('Migration failed: target path \`nonexistent_path\` does not exist in the current config.')` is visible within 10 000 ms.
- Layer 1 satisfied for both test cases.

**Layer 2 (hidden-input readback):**
- Happy path (IFM-M1): `readHiddenInputState` parses the hidden input; asserts `values['newHandle'] === movedValue` AND `lostValues` does not contain `ifm_migrate_ok`.
- Failure path (IFM-M2): asserts `lostValues` contains `ifm_migrate_fail` with the original value preserved; `values` does not contain `nonexistent_path`.
- Layer 2 satisfied for both test cases.

**Layer 3 (synchronous reconcile-then-migrate invariant):**
- The IFM-M1 test comments explicitly document: "We assert the destination field immediately — if the synchronous reconcile-then-migrate invariant held, the field shows the moved value on first render with no intermediate pre-migration state."
- The spec never asserts on the orphan key (`ifm_migrate_ok`) being visible; the first assertion on state after page load is the migrated destination. Layer 3 invariant satisfied.

No `test.skip(true, ...)` or `test.fixme(...)` in the spec.

---

## Phase 3: Qualitative Code Review

### Post-mount-async pattern adherence

`useMigrationFailureDrain` in `src/hooks/useMigrationFailureDrain.ts` uses `const mountedRef = { current: true }` (plain object, NOT `useRef(true)`), matching the `useGlobalSectionOrphanReconciliation` shape at lines 190/239. Pattern correct.

### Migrate call is synchronous in main.tsx

`migrateAfterReconcile` is called at `src/main.tsx:177`, between the `mergedLostValues` merge (line 170) and `createRoot(rootElement).render(...)` (line 184). The call is in the synchronous `initSectionEditors` path — NOT inside a React effect or inside `reconcileValues`. Correct.

### StrictMode atomic drain

Unit test case `'StrictMode double-mount: total toasts equals failure count, not 2×'` is present (`useMigrationFailureDrain.test.ts:72`). It renders twice (unmount then remount), verifies total `toast.error` calls equals the failure count (2), not double (4). Test passes. Atomic drain confirmed.

### Toast message format

`formatFailure` for `target-missing` produces:
```
Migration failed: target path `<to>` does not exist in the current config.
```
Backticks around the path as required by FR-6. Phrasing matches exactly.

### Sonner usage

`import { toast } from 'sonner'` — canonical shape. `toast.error(...)` used for failures. `<Toaster />` is mounted at the App root (first child of `PortalContainerProvider`). The hook does NOT re-mount `<Toaster />`. Correct.

### Call-site location in App.tsx

`useMigrationFailureDrain()` is at line 71 of `src/App.tsx`, inside `AppContent`, immediately after the `useGlobalSectionOrphanReconciliation` call (line 69–70). Correct placement.

### main.tsx wrapper-shape detection NOT modified

`git diff src/main.tsx` shows no changes to the wrapper-shape detection block (lines 62–101, the `isWrapperShape` discriminator logic). The only changes are in the post-reconcile section: variable rename `initialLostValues` → `mergedLostValues`, addition of the `migrateAfterReconcile` call, and updated prop names. No regression on ifm-1-3.

### Migrate call uses `config.migrations ?? []`

`src/main.tsx:176`: `const migrations = config.migrations ?? []`. Fallback present. Correct.

### Variable rename

`initialLostValues` renamed to `mergedLostValues` — the name is accurate: it is the merge of `parsedLostValues` and `reconciledLostValues`, fed as input to `migrateAfterReconcile`. Name reflects the data correctly.

### No EditorStateContext mutation from the drain effect

`rg "setLostValues|removeSectionLostValue|useEditorState" src/hooks/useMigrationFailureDrain.ts` → zero results. The drain effect only calls `drainFailures()` and `toast.error()`. Correct.

### Mock referential stability in hook test

`vi.mock('sonner', () => ({ toast: { error: vi.fn() } }))` at the module level (line 8 of the test file). The mock object is constructed once at module level. `mock-referential-stability` pattern satisfied.

### Import conventions

`rg "from '@/lib'" src/hooks/useMigrationFailureDrain.ts` → zero results. The hook imports from `@/lib/migrations/failures` (direct path) and `sonner`. No barrel imports. Correct.

### Bundle rebuild precondition

`build:free` ran during Phase 1 of this evaluation session (17:53), producing `main-9bsFnu6J.js`. The Playwright dispatch ran immediately after. Bundle is fresh relative to all `.tsx` changes. Correct.

### Playwright spec independence

Spec contains zero `test.describe.configure({ mode: 'serial' })` invocations. IFM-M1 and IFM-M2 each create their own throwaway post in `createFixturePost` with independent `wceDataJson` payloads. No shared `createdPostId` across tests. Correct.

### Playwright spec attribute-precise locators

The spec interacts with post.php editor via `page.waitForSelector('#publish')`, `page.locator('input[name="wce_data"][type="hidden"]')`, and toast locators via `page.locator('[data-sonner-toast]')` / `page.getByText(...)`. No `getByRole('button', { name: /.../ })` on section card UI. No DnD-kit accessible-name hazard. Correct.

---

No qualitative issues found.
