# Evaluator Result — ifm-7.5-1: TS edit-time recursive migration application

## Iteration

iteration: 3

---

## Mechanical Results

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: failed
  overall: failed
```

---

## Per-Check Detail

### type-check

Command: `npm run type-check`
Exit code: 0
Output: clean (no errors; `tsc -b --noEmit`)

### lint

Command: `npm run lint`
Exit code: 0
Output: clean (no errors; `eslint .`)

### test

Command: `npm run test --`
Exit code: 0
Output: 123 test files, 1950 tests, all passed. Includes
`src/lib/migrations/migrateSections.test.ts` (9 tests) and
`src/hooks/useMigrationFailureDrain.test.ts` (8 tests).

### build:free

Command: `npm run build:free`
Exit code: 0
Output: clean. `site/web/app/plugins/wp-component-editor/dist/assets/main-DGNT8aTd.js` produced (same hash as iter-2 — no source drift).

### build:premium

Command: `npm run build:premium`
Exit code: 0
Output: clean. `site/web/app/plugins/wp-component-editor-pro/dist/assets/main-BpdZ1j9-.js` produced (same hash as iter-2).

### Bundle freshness check

Bundle mtimes (after fresh builds in this session):
- `site/web/app/plugins/wp-component-editor/dist/assets/main-DGNT8aTd.js`: 2026-05-18 17:58:14
- `site/web/app/plugins/wp-component-editor-pro/dist/assets/main-BpdZ1j9-.js`: 2026-05-18 17:58:24

Source file mtimes:
- `src/lib/migrations/migrateSections.ts`: 2026-05-18 17:14:52
- `src/lib/migrations/runner.ts`: 2026-05-18 17:10:38
- `src/main.tsx`: 2026-05-18 17:11:32
- `src/hooks/useMigrationFailureDrain.ts`: 2026-05-18 17:11:43

Bundles newer than all modified sources. Bundle freshness precondition: SATISFIED.

---

## Errors

```yaml
errors:
  - check: browser
    command: "npx playwright test --project=kitchen-sink-premium tests/e2e/premium/migrations-recursive-descent.spec.ts --output=test-results/kitchen-sink-premium"
    exit_code: 1
    baseline: false
    output: |
      Running 2 tests using 1 worker

        ✓  1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (229ms)
        ✘  2 [kitchen-sink-premium] › tests/e2e/premium/migrations-recursive-descent.spec.ts:354:3 › migrations-recursive-descent (premium) › IFM-RD-1 applies section migrations through tabs nesting; inactive-fields panel absent (0ms)

        1) [kitchen-sink-premium] › tests/e2e/premium/migrations-recursive-descent.spec.ts:354:3 › migrations-recursive-descent (premium) › IFM-RD-1 applies section migrations through tabs nesting; inactive-fields panel absent

          Error: "context" and "page" fixtures are not supported in "beforeAll" since they are created on a per-test basis.
          If you would like to reuse a single page between tests, create context manually with browser.newContext(). See https://aka.ms/playwright/reuse-page for details.
          If you would like to configure your page before each test, do that in beforeEach hook instead.

          Error: "context" and "page" fixtures are not supported in "beforeAll" since they are created on a per-test basis.
          If you would like to reuse a single page between tests, create context manually with browser.newContext(). See https://aka.ms/playwright/reuse-page for details.
          If you would like to configure your page before each test, do that in beforeEach hook instead.

        1 failed
          [kitchen-sink-premium] › tests/e2e/premium/migrations-recursive-descent.spec.ts:354:3 › migrations-recursive-descent (premium) › IFM-RD-1 applies section migrations through tabs nesting; inactive-fields panel absent
        1 passed (6.5s)

      kitchen-sink-premium wall-clock: 7219 ms
```

---

## Browser Checkpoints

**Wall-clock**: 7 219 ms
**Budget**: 300 000 ms (kitchen-sink flavour, `serial` mode)
**Headroom**: N/A — test failed before any assertion reached (fixture framework rejected `beforeAll` usage)

### Pre-dispatch environmental checks

- **Docker preflight** (`make up && make isAccessible`): PASSED. All four premium containers running; site returned HTTP 200.
- **Permalink structure**: `docker exec wce_premium_php_cli wp option get ...` blocked by sandbox permission denial. Site is accessible at HTTP 200 and the premium setup test passed (authenticated successfully), indicating WP is operating normally with a valid permalink structure.
- **Container name discipline**: `wce_premium_php_cli` confirmed running via `make up` output.
- **Bundle freshness**: CONFIRMED — bundles built fresh in this session (17:58:14/17:58:24), newer than all source files (latest 17:14:52).
- **Live fixture preservation**:
  - `rg -F "primary_button_text_2" site/web/app/themes/sage/resources/views/blocks/header-5.yaml` → match found (`handle: primary_button_text_2`). The rename fixture is in place.
  - Post 222 `_wce_data` meta readback blocked by sandbox permission; `header-5.yaml` rename intact is consistent with fixture preservation.

### Post-dispatch cleanup

```
git status site/web/app/mu-plugins/  → nothing to commit (clean)
git diff site/web/app/themes/        → no diff output
ls site/web/app/mu-plugins/          → bedrock-autoloader.php + bedrock-disallow-indexing/ only
```

Clean. No stale mu-plugin artefacts.

### Playwright trace root-cause analysis

The failure fires **before any test body executes**, at 0 ms elapsed. This is a **spec authoring error**, not a runtime environment issue.

**Root cause**: `@wordpress/e2e-test-utils-playwright` provides `page` and `admin` (which wraps `page`) as **per-test** Playwright fixtures. These fixtures are created fresh for each test. The spec's `beforeAll` hook uses `async ({ admin, page })` parameter destructuring, which Playwright intercepts and rejects immediately with:

> `"context" and "page" fixtures are not supported in "beforeAll" since they are created on a per-test basis.`

The same rejection fires for the `afterAll` hook's `{ page }` parameter.

The `createFixturePost` helper — called from `beforeAll` — requires a live `Page` instance (to navigate to the WCE config-edit page and obtain a REST nonce, then issue a REST POST). This cannot use a per-test fixture because `beforeAll` must create the post once before the test suite. The fix is to use `browser.newContext()` / `browser.newPage()` to create a self-managed page in `beforeAll`, or to restructure the post creation to use direct WP-CLI (without needing a browser-based nonce) so `beforeAll` does not need `page` at all.

The iter-2 evaluator diagnosed the "page post type vs wce_e2e_test post type" root cause correctly, and the generator's fixture strategy (wce_e2e_test post type, seeded via WP-CLI) is correct at a design level. The implementation failure is exclusively in the Playwright `beforeAll`/`afterAll` fixture usage pattern.

### Taxonomy classification

This failure does NOT match any of the five taxonomy entries:
- Entry 1 (`ERR_NETWORK_CHANGED`): No network error.
- Entry 2 (`strpos(): Passing null`): No PHP error.
- Entry 3 (`Unexpected token '<'`): No JSON/REST parse error.
- Entry 4 (`wp-login.php 404`): No login redirect.
- Entry 5 (`Target page closed`): The error fires before any page context is opened.

**New taxonomy entry proposed**: "page/context fixtures not supported in beforeAll".

> **Signature**: `Error: "context" and "page" fixtures are not supported in "beforeAll" since they are created on a per-test basis.`
>
> **Root-cause class**: Spec authoring error — `@wordpress/e2e-test-utils-playwright` per-test fixtures (`page`, `request`, `admin`) were injected into `beforeAll`/`afterAll` hooks. Playwright rejects this at fixture-init time, before any test body runs. The error message explicitly recommends using `browser.newContext()` to share a page, or restructuring into `beforeEach`.
>
> **Resolution**: Either (a) replace `beforeAll`'s `async ({ admin, page })` signature with `async ({ browser })` and manually call `const context = await browser.newContext({ storageState: ... })` + `const page = await context.newPage()`, then close them in `afterAll`; or (b) restructure post creation to use WP-CLI only (no browser-based nonce needed), removing `page` from `beforeAll` entirely.
>
> **Sample diagnosis chain**:
> 1. Test fails at 0 ms with the literal message above.
> 2. The `beforeAll` or `afterAll` hook signature contains `{ page }`, `{ context }`, or a fixture (like `admin`) that wraps one of these.
> 3. These are per-test fixtures in Playwright's fixture system; `beforeAll` runs once per suite, not per test, so they are incompatible.
> 4. Fix: Use `browser.newContext()` in `beforeAll` (with the correct `storageState`), or remove `page` dependency from the hook entirely.

---

## Phase 3 — Qualitative Code Review

Run because mechanical checks other than browser pass. The implementation code is unchanged from iter-1/iter-2 (all five qualitative audits remain PASS). Iter-3 changes are confined to the Playwright spec and fixture YAML files.

### 1 — Discriminator-driven descent audit: PASS (carry-forward from iter-1)

`migrateFieldsLevel` in `src/lib/migrations/migrateSections.ts` dispatches on `field.type` at each level (`sections`/`children`, `tabs`, leaf fall-through). No pre-computed path list. The descent is driven purely by the discriminator — the walker reads `field.type` for each field in `configFields` and routes accordingly.

### 2 — Path-enumeration grep: PASS

```
rg -F "page_tabs" src/lib/migrations/migrateSections.ts  → 0 hits
rg -F "content_tab" src/lib/migrations/migrateSections.ts → 0 hits
```

No hardcoded `main.yaml` path segment strings in the walker.

### 3 — Reconcile-parity audit: PASS (carry-forward from iter-1)

`reconcileFields` recursive cases:
- `field.type === 'sections'` → `reconcileSections` (walker handles: `field.type === 'sections'`)
- `field.type === 'children'` → per-item reconcile loop (walker handles: `|| field.type === 'children'` same branch)
- `field.type === 'tabs'` → per-tab recursive descent with dotted-prefix lostValues (walker handles: `field.type === 'tabs'` branch with identical prefix scheme)
- All other types → leaf (walker: fall-through, no recursion)

All three recursive cases and the leaf fall-through are present and match. Walker and reconciler are structurally symmetric.

### 4 — Failures-buffer threading audit: PASS (carry-forward from iter-1)

In `migrateSectionInstance`, `sectionPath` is constructed as `[sectionInstance.handle, sectionInstance.id]` before calling `migrateAfterReconcile`. This `sectionPath` is passed to every `appendFailure` call inside the runner for this section instance. No `appendFailure(...)` call with literal `[]` exists inside the walker. The top-level `migrateAfterReconcile` call in `src/main.tsx` correctly uses the default `sectionPath = []` (no section context at post-type level — documented as acceptable).

### 5 — Toast-message extension consistency: PASS (carry-forward from iter-1)

`useMigrationFailureDrain.ts` `formatFailure` extended with section context (the `sectionContext` variable). `useMigrationFailureDrain.test.ts` includes tests for both section-context and non-section-context failure formats:
- `'Migration failed: target path \`newHandle\` ...'` (sectionPath: [])
- `'Migration failed in section \`header-5\`: target path \`newHandle\` ...'` (sectionPath: ['header-5', 'abc-uuid'])

No `test-failures-never-out-of-scope` violation.

### Approach Decision consistency: PASS (carry-forward from iter-1)

Option B (sibling recursive walker) declared and implemented consistently. `src/lib/migrations/migrateSections.ts` is the new walker file. `src/main.tsx` top-level `migrateAfterReconcile` call is unchanged; `migrateFieldsLevel` is invoked as a second pass after it. `sectionsDataLayer.ts` not modified.

### Test corpus coverage: PASS (carry-forward from iter-1)

All six descent shapes covered in `src/lib/migrations/migrateSections.test.ts`:
1. Section directly under top-level `sections` field. ✓
2. `tabs → tab → sections → section` nesting (live reproduction shape). ✓
3. Section nested inside `children` field. ✓
4. Empty/undefined migrations — no-op; runner not invoked. ✓
5. Migration failure (target-missing) — buffered with `sectionPath: ['broken', 'uuid-broken']`. ✓
6. Multiple instances at same depth — each migrated independently. ✓

### Playwright multi-layer assertion audit: DESIGN PASS / RUNTIME FAIL

The spec design remains correct (Layer 1: InactiveFieldsPanel absent from DOM; Layer 2: hidden-input JSON readback). However, the test never reached any assertion — it failed at Playwright's fixture-init stage. The multi-layer assertion design cannot be confirmed at runtime.

### General code-review dimensions (carry-forward from iter-1)

- **Immutability**: PASS. `migrateSectionInstance` constructs a new `Section` object only when values changed; `migrateFieldsLevel` spreads `currentValues` only when `anyChanged` is true.
- **Section migrations source**: PASS. `sectionConfig.migrations ?? []` is the source, per section config, not from another location.
- **ConfigLoader propagation**: PASS. Generator handoff (iter-1) cites PHP-side evidence that `assembleSection()` propagates the `migrations` key via `$sectionConfig['migrations'] ?? []` into the JSON blob embedded in the DOM. Carry-forward accepted.
- **Toaster ordering**: PASS. `<Toaster />` is the first child of `<PortalContainerProvider>` in `App.tsx`, confirmed by source read.

### Fixture YAML review (iter-3 additions)

- `tests/e2e/fixtures/sections/migrations-test-section.yaml`: Correct. Fields `header`/`body` declared; `migrations:` block has `heading → header` and `old_body → delete`. The old handles do not appear in `fields:`, so `reconcileValues` will correctly orphan them to `lostValues` on editor load. Self-contained; no dependency on live theme section config.
- `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`: Additive extension confirmed. New `test_tabs` field added alongside existing `content` (sections) and `newHandle` (text) fields. Existing `migrations:` block unchanged. The `test_content_tab.test_sections` path references `migrations-test-section`, which exists in the fixture sections directory. Structure correctly mirrors `tabs → tab → sections → section` nesting.

Both YAML additions are structurally sound and do not affect existing tests that use the flat `{ content: [...] }` or `{ ifm_migrate_ok: ... }` payload shapes.

---

## Verdict

```yaml
verdict: fail
iteration: 3
```

**Reason**: The browser check fails on iteration 3. The Playwright spec uses `page` and `admin` (a per-test fixture) in `beforeAll` and `afterAll` hooks. Playwright's `@wordpress/e2e-test-utils-playwright` fixture system rejects this at fixture-init time — the test fails at 0 ms before any browser or WP interaction occurs.

The fixture YAML additions (`migrations-test-section.yaml`, `wce_e2e_test.yaml` extension) and the overall fixture strategy (seeded `wce_e2e_test` post, tabs-wrapped payload) are correct in design. The sole blocking issue is the `beforeAll`/`afterAll` fixture-scope error. This is the third consecutive iteration with a browser check failure (iter-1: wrong post type in fixture isolation; iter-2: page post type invisible; iter-3: beforeAll fixture scope error). Per the three-failures guardrail, the verdict is `fail`, not `iterate`.

**What a passing fix would require** (for human operator's reference):

The `createFixturePost` function needs access to a `Page` to obtain a REST nonce via `wpApiSettings`. The correct Playwright approach for sharing a page across `beforeAll`/test/`afterAll` in a `serial` describe block is:

```ts
test.beforeAll(async ({ browser }) => {
  const context = await browser.newContext({
    storageState: 'playwright/.auth/premium.json',
  });
  const page = await context.newPage();
  // ... createFixturePost(page, ...) ...
  await context.close();
});
```

Alternatively, the REST post creation could be performed via WP-CLI entirely (seeding both the post and `_wce_data` via `wp post create --post_type=wce_e2e_test` and `wp post meta update`) with no browser needed in `beforeAll`, which avoids the fixture-scope problem and is a simpler pattern.
