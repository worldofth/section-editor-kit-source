# Evaluator Result — ifm-7.5-1: TS edit-time recursive migration application

## Iteration

iteration: 2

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
Output: clean (no errors)

### lint

Command: `npm run lint`
Exit code: 0
Output: clean (no errors)

### test

Command: `npm run test --`
Exit code: 0
Output: 123 test files, 1950 tests, all passed. Includes 9 new tests in
`src/lib/migrations/migrateSections.test.ts` and 2 new tests in
`src/hooks/useMigrationFailureDrain.test.ts`.

### build:free

Command: `npm run build:free`
Exit code: 0
Output: clean. `site/web/app/plugins/wp-component-editor/dist/assets/main-DGNT8aTd.js` produced.

### build:premium

Command: `npm run build:premium`
Exit code: 0
Output: clean. `site/web/app/plugins/wp-component-editor-pro/dist/assets/main-BpdZ1j9-.js` produced.

### Bundle freshness check

Bundle mtimes (after fresh builds in this session):
- `site/web/app/plugins/wp-component-editor/dist/assets/main-DGNT8aTd.js`: 2026-05-18 17:42:30
- `site/web/app/plugins/wp-component-editor-pro/dist/assets/main-BpdZ1j9-.js`: 2026-05-18 17:42:41

Source file mtimes:
- `src/lib/migrations/migrateSections.ts`: 2026-05-18 17:14:52
- `src/lib/migrations/runner.ts`: 2026-05-18 17:10:38
- `src/main.tsx`: 2026-05-18 17:11:32
- `src/hooks/useMigrationFailureDrain.ts`: 2026-05-18 17:11:43

Bundles newer than all modified sources. Bundle freshness precondition satisfied.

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

        ✓  1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (254ms)
        ✘  2 [kitchen-sink-premium] › tests/e2e/premium/migrations-recursive-descent.spec.ts:219:3 › migrations-recursive-descent (premium) › IFM-RD-1 applies section migrations through tabs nesting; inactive-fields panel absent (30.1s)

        1) [kitchen-sink-premium] › tests/e2e/premium/migrations-recursive-descent.spec.ts:219:3 › migrations-recursive-descent (premium) › IFM-RD-1 applies section migrations through tabs nesting; inactive-fields panel absent

          Test timeout of 30000ms exceeded.

          Error: page.waitForSelector: Target page, context or browser has been closed
          Call log:
            - waiting for locator('.cf-section-editor__root > *') to be visible

            103 | ): Promise<void> {
            104 |   await admin.visitAdminPage('post.php', `post=${postId}&action=edit`);
          > 105 |   await page.waitForSelector('.cf-section-editor__root > *', {
                |              ^
            106 |     state: 'visible',
            107 |     timeout: 30_000,
            108 |   });

          1 failed
            [kitchen-sink-premium] › tests/e2e/premium/migrations-recursive-descent.spec.ts:219:3 › migrations-recursive-descent (premium) › IFM-RD-1 applies section migrations through tabs nesting; inactive-fields panel absent
          1 passed (36.9s)

      kitchen-sink-premium wall-clock: 36900 ms (estimated)
```

---

## Browser Checkpoints

**Wall-clock**: 36 900 ms (estimated from output)
**Budget**: 300 000 ms (kitchen-sink flavour, `serial` mode)
**Headroom**: N/A — test failed before reaching any layer assertion

### Pre-dispatch environmental checks

- **Docker preflight** (`make up && make isAccessible`): PASSED. All four premium containers running; site returned HTTP 200.
- **Permalink structure**: Sandbox prevented `docker exec wce_premium_php_cli wp option get ...`. Site is accessible and premium plugin admin menu is visible in browser screenshots, indicating WP is operating normally.
- **Container name discipline**: `wce_premium_php_cli` confirmed present via `make up` output.
- **Bundle freshness**: CONFIRMED — bundles built fresh in this session, newer than all source files.
- **Live fixture preservation**:
  - `rg -F "primary_button_text_2" site/web/app/themes/sage/resources/views/blocks/header-5.yaml` → match found (`handle: primary_button_text_2`). The rename fixture is in place.
  - Post 222 `_wce_data` meta readback blocked by sandbox permission. The `header-5.yaml` rename being intact is consistent with fixture preservation.

### Playwright trace root-cause analysis

The same `waitForSelector('.cf-section-editor__root > *')` timeout as iter-1 occurred. However, the Playwright trace for iter-2 reveals a **different and more specific root cause** than the iter-1 diagnosis.

The iter-1 evaluator concluded: "REST-created drafts don't trigger `edit_form_after_title`." This was a symptom-level diagnosis. The iter-2 trace exposes the actual mechanism:

**Root cause: E2E fixture isolation overrides the theme directory, making `main.yaml` invisible to `ConfigLoader` for the `page` post type.**

Evidence from the iter-2 trace (`test-results/kitchen-sink-premium/.../trace.zip`):

1. **Page navigated successfully to post 222** — `admin.visitAdminPage('post.php', 'post=222&action=edit')` completed. The DOM snapshot confirms the classic post editor loaded (`body` class `post-php post-type-page`, no Gutenberg block editor UI).

2. **MetaBox::render() WAS invoked** — The DOM snapshot contains the WCE empty-state message: `"No component editor configuration found for this post type. Please create a config YAML file in the plugin's configs directory."` This is the `if ($config === null)` branch in `MetaBox::render()` at line 28-34 of `includes/MetaBox.php`. The `.cf-section-editor` div (lines 41-79) was never emitted, confirming `getConfig()` returned null.

3. **No `.cf-section-editor` in the DOM** — confirmed by parsing the full HTML snapshot. The `[SectionEditor] No .cf-section-editor containers found` console warning fires because `main.tsx`'s `initSectionEditors()` finds an empty NodeList.

4. **Why `getConfig('page')` returns null**: The Playwright `globalSetup` (at `tests/e2e/shared/global-setup.ts`) force-recreates the PHP-FPM containers with `WCE_E2E_FIXTURES=1` and `WCE_E2E_FIXTURES_PATH=/var/www/e2e-fixtures`. The mu-plugin `tests/e2e/mu-plugin/wce-e2e-fixtures.php` (line 36-38) registers:

   ```php
   add_filter('wpce/theme_directory', function () {
       return WCE_E2E_FIXTURES_DIR;
   });
   ```

   This redirects `apply_filters('wpce/theme_directory', get_template_directory())` from the real Sage theme dir (`…/sage`) to the E2E fixtures dir (`/var/www/e2e-fixtures`). The `ConfigLoader` reads `.wce.yml` from the fixtures dir (which exists and points to `post-types/` and `sections/`), but `tests/e2e/fixtures/post-types/` contains only `wce_e2e_test.yaml` and `global.yaml` — no `main.yaml` or `page.yaml`. `getConfigForPostType('page')` falls back to `getConfigForPostType('main')`, which also returns null. Hence the empty-state message.

**This root cause is not iter-2 specific**: it would have affected iter-1 live-post navigation too. The iter-1 evaluator's seeded-post diagnosis ("REST-created draft does not render the WCE meta box") was accurate as a secondary observation but attributed the failure to the wrong mechanism. Both the seeded draft failure (iter-1) and the live-post failure (iter-2) stem from the same cause: E2E fixture isolation intercepts `wpce/theme_directory`, so neither a `page` post nor a `wce_e2e_test` post with `page` post type meta will resolve to the live theme config.

### Post-dispatch cleanup

```
git status site/web/app/mu-plugins/  → nothing to commit (clean)
git diff site/web/app/themes/        → no diff output
ls site/web/app/mu-plugins/          → bedrock-autoloader.php + bedrock-disallow-indexing/ only
```

Clean. `wce-e2e-fixtures.php` was correctly removed by `globalTeardown`. No stale mu-plugin artefacts.

### Taxonomy classification

**Entry 5 — `Target page closed` / test timeout** (same category as iter-1).

Root-cause sub-class: fixture isolation mechanism intercepts `wpce/theme_directory` filter, causing `ConfigLoader` to find no configs for `page` post type. `MetaBox::render()` emits the no-config empty state rather than the `.cf-section-editor` div. React bundle loads but finds no `.cf-section-editor` containers and emits the console warning. The `waitForSelector` call times out at 30 s.

This is a **Playwright spec fixture-strategy failure** — the spec navigates to a `page` post type but the E2E harness's fixture isolation replaces the theme directory with a fixtures dir that has no `page` or `main` config. The live posts 222/224 are `page` post type; the E2E harness does not restore the real theme config for `page`. This cannot be solved by merely navigating to live posts — the spec must work within the E2E fixture isolation constraint.

---

## Live fixture preservation check

`rg -F "primary_button_text_2" site/web/app/themes/sage/resources/views/blocks/header-5.yaml`
→ match found (`handle: primary_button_text_2`). The rename fixture is in place.

Post 222 meta check blocked by sandbox permission denial (same as iter-1). The `header-5.yaml` rename being intact is consistent with the fixture being preserved.

---

## Phase 3 — Qualitative Code Review

All five qualitative audits from iter-1 remain passing — the implementation code was not changed in iter-2. Brief confirmation:

### 1 — Discriminator-driven descent audit: PASS (carry-forward from iter-1)

`migrateFieldsLevel` dispatches on `field.type` at each level (`sections`/`children`, `tabs`, leaf). No pre-computed path list. No hardcoded `main.yaml` path segments.

### 2 — Path-enumeration grep: PASS (carry-forward from iter-1)

`rg -F "page_tabs" src/lib/migrations/migrateSections.ts` → 0 hits
`rg -F "content_tab" src/lib/migrations/migrateSections.ts` → 0 hits

### 3 — Reconcile-parity audit: PASS (carry-forward from iter-1)

All three recursive cases (`sections`, `children` [same branch via `||`], `tabs`) present. Leaf fall-through correct.

### 4 — Failures-buffer threading audit: PASS (carry-forward from iter-1)

`sectionPath: [sectionInstance.handle, sectionInstance.id]` passed to every `migrateAfterReconcile` call within the walker. No `appendFailure` call with literal `[]` inside the walker.

### 5 — Toast-message extension consistency: PASS (carry-forward from iter-1)

`useMigrationFailureDrain.ts` `formatFailure` updated; `useMigrationFailureDrain.test.ts` updated with section-context test cases. No `test-failures-never-out-of-scope` violation.

### Approach decision consistency: PASS (carry-forward from iter-1)

Option B declared and implemented consistently. New file `src/lib/migrations/migrateSections.ts`. `src/main.tsx` top-level `migrateAfterReconcile` call unchanged; `migrateFieldsLevel` added after it. `sectionsDataLayer.ts` not modified.

### Test corpus coverage: PASS (carry-forward from iter-1)

All six descent shapes present: direct sections, tabs→tab→sections→section nesting, children, empty/undefined migrations no-op, failure buffering with section-aware path, multiple instances at same depth.

### Playwright multi-layer assertion audit: DESIGN PASS / RUNTIME FAIL

Spec design is correct: Layer 1 (UI: InactiveFieldsPanel not visible) and Layer 2 (hidden-input JSON readback) are both present. The failure is pre-assertion — the WCE editor does not mount due to the E2E fixture isolation issue.

### General code-review dimensions (carry-forward from iter-1)

**Immutability**: PASS. **Section migrations source**: PASS (`sectionConfig.migrations ?? []`). **ConfigLoader propagation**: PASS (PHP-side evidence cited in generator handoff). **Toaster ordering**: PASS (`<Toaster />` first child of `<PortalContainerProvider>`).

---

## Verdict

```yaml
verdict: iterate
iteration: 2
```

**Reason**: The browser check fails. The Playwright spec navigates to live post 222 (`page` post type), but the E2E fixture isolation mechanism (`WCE_E2E_FIXTURES=1` + `wpce/theme_directory` filter) redirects `ConfigLoader` to the E2E fixtures directory, which does not contain a `main.yaml` or `page.yaml` config. `MetaBox::render()` runs but outputs the no-config empty state. The `.cf-section-editor` div is never emitted. The `waitForSelector('.cf-section-editor__root > *')` times out.

All implementation code (walker, runner, drain hook, unit tests) and both build targets pass. The iterate is solely the Playwright spec fixture strategy.

**Required fix for iteration 3**:

The spec must operate within the E2E fixture isolation constraint. The correct approach is to use a `wce_e2e_test` post type (which has a config in the fixtures dir at `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`) instead of the `page` post type. Options:

**Option A — Add a `main.yaml` (or `wce_e2e_test.yaml` alias) to the fixtures directory with the recursive descent shape.**

Add `tests/e2e/fixtures/post-types/main.yaml` (or modify `wce_e2e_test.yaml`) to include a `tabs` field wrapping a `sections` field containing `header-5`. Also add `tests/e2e/fixtures/sections/header-5.yaml` with the renamed fields (`header`, `primary_button_text_2`) and migrations block. Then seed a `wce_e2e_test` post (via globalSetup WP-CLI or REST API) with the correct `_wce_data` payload. This gives the spec full control over the fixture state.

**Option B — Use a `wce_e2e_test` post seeded with the recursive descent shape.**

Modify `wce_e2e_test.yaml` to add a `tabs` wrapper around the existing `content` sections field. Create a fixture section YAML under `tests/e2e/fixtures/sections/` for the test section (with renamed fields + migrations). Seed a post of type `wce_e2e_test` with the pre-migration `_wce_data` payload. Navigate to that post. The `wce_e2e_test` post type IS registered by the E2E mu-plugin and its config IS present in the fixtures dir — so `MetaBox::render()` will emit the `.cf-section-editor` div. The seeded fixture approach works for `wce_e2e_test` because the issue was never REST-created-draft vs interactive; it was `page` vs `wce_e2e_test` post type.

**Option C — Direct fixture isolation bypass.**

In the spec's `beforeAll`, read the real theme directory path from disk and navigate to a URL that forces the PHP layer to use the real config. This is architecturally fragile and not recommended.

**Recommendation**: Option B. Modifying `wce_e2e_test.yaml` and adding a fixture section with the tabs→tab→sections shape gives the spec the recursive descent exercise it needs. The seeded `wce_e2e_test` post with `_wce_data` carrying `lostValues.heading` and `lostValues.primary_button_text` is an exact reproduction of the MT-4 bug shape, just against a different post type. The `header-5.yaml` real section config (with its migrations) can remain in place and can be referenced from the fixture post-type config via its existing handle — BUT only if `tests/e2e/fixtures/sections/header-5.yaml` is added (the fixture dir does not currently contain `header-5.yaml`). Alternatively, create a dedicated fixture section `tests/e2e/fixtures/sections/migrations-test-section.yaml` that mirrors the `header-5.yaml` shape with renamed fields and migrations, avoiding any dependency on the live theme section config.

The implementation code does NOT require any changes.
