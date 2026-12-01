# Evaluator Result: ifm-7.6-1

## Mechanical Results

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  php-test: passed
  browser: passed
  overall: passed
```

## Pre-Dispatch Environmental Checks

All passing:

- **Project name**: `spot-check-premium` confirmed in `playwright.config.ts` line 74.
- **Permalink structure**: `/%postname%/` (non-empty, correct).
- **Container env-var propagation**: Check omitted (permission denied for `docker exec ... env`); non-blocking — globalSetup completed cleanly and no env-var gating failure observed.
- **Leftover mu-plugin**: `site/web/app/mu-plugins/` contains only `bedrock-autoloader.php` and `bedrock-disallow-indexing/` — clean.
- **Bundle freshness**: `dist/assets/` timestamps `2026-05-19 17:21:44` are newer than spec timestamp `2026-05-19 17:17:40` and fixture timestamp `2026-05-19 17:02:42`. Bundle rebuilt during build check, no additional rebuild needed.

## Browser Dispatch

```
wall-clock: 10187 ms / 120000 ms budget
```

```
Running 2 tests using 1 worker

  ✓  1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (183ms)
  ✓  2 [spot-check-premium] › tests/e2e/premium/mass-migration-content-type-scope.spec.ts:184:3 › Content-type scope: top-level field migration via mass-migration REST (ifm-7.6-1) › Preview lists seeded post + Apply migrates top-level field — Layer 1 REST + Layer 2 post-meta (3.0s)

  2 passed (9.4s)
```

Layer 1 (REST response) and Layer 2 (post-meta readback) both pass unconditionally. The source key `ifm_mass_migrate_ok` is absent from `_wce_data.values` after apply, and the destination key `massNewHandle` carries the migrated value `"migrate-me"`.

## Post-Run Cleanup Verification

All three checks clean:

1. `git status site/web/app/mu-plugins/` — working tree clean (no mu-plugin residue).
2. `git diff tests/e2e/fixtures/` — shows only the generator's additive additions (new `massNewHandle` field declaration and `ifm_mass_migrate_ok → massNewHandle` migration rule). No deletions or modifications to existing entries. No test-run mutations.
3. `ls site/web/app/mu-plugins/` — only `bedrock-autoloader.php` and `bedrock-disallow-indexing/`; no wce-e2e file.

## PHPUnit Named-Test Discovery

Run: `WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php --testdox .../RestEndpointsTest.php`

Both new test methods discovered and passing (28 tests, 192 assertions, all green):

```
 ✔ Preview content type scope enumerates top level field migration
 ✔ Apply content type scope persists top level field migration
```

## Phase 3 — Qualitative Code Review

### Audit 1: Multi-layer assertion completeness

**PHPUnit** (`RestEndpointsTest.php`):
- `test_preview_content_type_scope_enumerates_top_level_field_migration`: Layer 1 (REST response shape — `pending_changes` array, HTTP 200, `pathFrom`, `pathTo`, `proposedShape`, `currentValue`). No Layer 2 needed for preview (read-only endpoint, no post-meta write). Pass.
- `test_apply_content_type_scope_persists_top_level_field_migration`: Layer 1 (HTTP 200, `applied: true`, `post_id`, `failures: []`) + Layer 2 (`get_post_meta` confirms `values.new_heading === 'Orphaned Source Value'`; `heading` absent from both `values` and `lostValues`). Both layers present. Pass.

**Playwright** (`mass-migration-content-type-scope.spec.ts`):
- Single test: Layer 1a (GET preview — HTTP 200, `pending_changes` entry shape, `rule.from`, `rule.to`, `currentValue`, `pathFrom`, `pathTo`, `proposedShape`) + Layer 1b (POST apply — HTTP 200, `applied: true`, `post_id`, `failures: []`) + Layer 2 (WP-CLI post meta readback — `massNewHandle` present with correct value, `ifm_mass_migrate_ok` absent). All three sub-layers present. Pass.

### Audit 2: Cross-plugin contract preservation

- `rg "^use WCE\\\\" site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` → single match: `use WCE\ConfigLoader;`. Pass.
- `rg "^use WCEPro\\\\" site/web/app/plugins/wp-component-editor/` → zero matches. Pass.

### Audit 3: No path-find-then-loop walker in content-type branch

`findAffectedPagesByHandle` appears at:
- Line 1082: doc comment (section usage endpoint)
- Line 1099: `handleGetSectionUsage` (section usage endpoint, not migrations)
- Line 1205: inside the `section` scope branch of the migrations preview/apply resolver

The content-type scope branch (line 1207 onward) uses `get_posts()` only — no descent or handle enumeration walker. Pass.

### Audit 4: Fixture-isolation discipline

`beforeEach` (lines 134–156): creates a throwaway `wce_e2e_test` post via `wp post create --porcelain`, seeds `_wce_data` via `wp post meta update`.
`afterEach` (lines 158–170): deletes the post via `wp post delete --force`. Swallows teardown errors.
No shared state. No serial mode. No committed fixture used as a save target. Pass.

### Audit 5: Additive-only fixture edits

`git diff tests/e2e/fixtures/post-types/wce_e2e_test.yaml` confirms:
- Pre-existing rules `ifm_migrate_ok → newHandle` and `ifm_migrate_fail → nonexistent_path` are untouched.
- Pre-existing `newHandle` field declaration is untouched.
- New additions only: `massNewHandle` field (lines 13–16) and `ifm_mass_migrate_ok → massNewHandle` rule (lines 22–23). Pass.

### Audit 6: PHPUnit class discovery

Confirmed above — both methods discovered and passing with `--testdox`. Full suite: 28 tests, 192 assertions. Pass.

### Audit 7: Bundle rebuild evidence

The spec change is in `tests/e2e/premium/mass-migration-content-type-scope.spec.ts` (a Playwright test file, not a production TypeScript source under `src/` or plugin production code). The fixture change is YAML. The PHPUnit file is PHP. No production TypeScript source edits were made. A bundle rebuild was performed during the Phase 1 build check (`npm run build`) with `dist/assets/` timestamps at `2026-05-19 17:21:44`, newer than all changed source files. Pass.

### Discriminator change locality

`isWrapperShape` appears in four e2e spec files:
- `tests/e2e/premium/migrations-recursive-descent.spec.ts` — lines 65–74: **unchanged**, still includes `!Array.isArray(parsedObj.lostValues)`. As expected: that spec reads from live React state where `lostValues` is always a populated object.
- `tests/e2e/premium/mass-migration-content-type-scope.spec.ts` — lines 115–121: **modified** to omit the `lostValues` array constraint, as required by the post-apply PHP empty-array encoding.
- `tests/e2e/free/migrations-per-page.spec.ts` — lines 151–161: **unchanged**.
- `tests/e2e/free/inactive-fields.spec.ts` — lines 416–426: **unchanged**.

The discriminator change is local to `mass-migration-content-type-scope.spec.ts` only. Pass.

### Standard audits

- `git diff` shows only: `handoffs/index.yaml` (task tracking), `tasks/index.yaml` (task tracking), `praxis-future-plans.md` (planning notes), `RestEndpointsTest.php`, `wce_e2e_test.yaml`, and `mass-migration-content-type-scope.spec.ts`. All in scope. No barrel exports introduced. No `from "@/lib"` barrel imports. No `console.log` / `console.error` in shipped code.

## Verdict

```yaml
verdict: pass
iteration: 4
```

### Rationale

All six mechanical checks pass. The Playwright browser phase completes end-to-end with 2 tests passing (Layer 1 REST + Layer 2 post-meta readback). The iter-3 `parseHiddenInputWrapper` fix — removing `!Array.isArray(parsedObj.lostValues)` from the `isWrapperShape` discriminator and constraining only `parsedObj.values` — correctly handles the post-apply PHP empty-array encoding of `lostValues`. PHPUnit named-test discovery confirms both new test methods are present and green (28 tests, 192 assertions). All qualitative audits pass: multi-layer assertions are complete at both Layer 1 and Layer 2, cross-plugin contract is intact, `findAffectedPagesByHandle` is section-branch-only, fixture edits are additive-only, and the discriminator change is isolated to `mass-migration-content-type-scope.spec.ts`.
