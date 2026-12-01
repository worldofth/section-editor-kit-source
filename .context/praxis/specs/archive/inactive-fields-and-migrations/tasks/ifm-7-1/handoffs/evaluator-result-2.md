# Evaluator Result: ifm-7-1 (Iteration 2)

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

## Errors

```yaml
errors:
  - check: browser
    command: "npx playwright test tests/e2e/premium/mass-migration-admin.spec.ts --output=test-results/premium"
    exit_code: 0
    baseline: false
    output: |
      Running 15 tests using 2 workers

        ✓   1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (2.0s)
        ✓   2 [spot-check-premium] › tests/e2e/premium/mass-migration-admin.spec.ts:82:3 › Mass Migration admin › navigates from Config Editor menu to Mass Migration page (1.0s)
        ✓   3 [kitchen-sink-premium] › tests/e2e/premium/mass-migration-admin.spec.ts:82:3 › Mass Migration admin › navigates from Config Editor menu to Mass Migration page (1.0s)
        ✓   4 [spot-check-premium] › tests/e2e/premium/mass-migration-admin.spec.ts:106:3 › Mass Migration admin › loads preview for a live section scope (Layer 1 + Layer 2 REST) (901ms)
        ✓   5 [kitchen-sink-premium] › tests/e2e/premium/mass-migration-admin.spec.ts:106:3 › Mass Migration admin › loads preview for a live section scope (Layer 1 + Layer 2 REST) (881ms)
        ✓   7 [kitchen-sink-premium] › tests/e2e/premium/mass-migration-admin.spec.ts:170:3 › Mass Migration admin › rebuild index button is present with expected IDs (751ms)
        ✓   6 [spot-check-premium] › tests/e2e/premium/mass-migration-admin.spec.ts:170:3 › Mass Migration admin › rebuild index button is present with expected IDs (775ms)
        ✘   8 [kitchen-sink-premium] › tests/e2e/premium/mass-migration-admin.spec.ts:208:3 › Mass Migration admin › Accept action applies rule and shows applied indicator (Layer 1 + Layer 2) (30.8s)
        -  10 [kitchen-sink-premium] › tests/e2e/premium/mass-migration-admin.spec.ts:291:3 › Mass Migration admin › Delete Value action removes source field (Layer 1 + Layer 2)
        -  11 [kitchen-sink-premium] › tests/e2e/premium/mass-migration-admin.spec.ts:378:3 › Mass Migration admin › Manually Edit action writes custom value_override to post meta (Layer 1 + Layer 2)
        -  12 [kitchen-sink-premium] › tests/e2e/premium/mass-migration-admin.spec.ts:482:3 › Mass Migration admin › Preview button renders as disabled placeholder and does not open dialog
        ✘   9 [spot-check-premium] › tests/e2e/premium/mass-migration-admin.spec.ts:208:3 › Mass Migration admin › Accept action applies rule and shows applied indicator (Layer 1 + Layer 2) (30.8s)
        -  13 [spot-check-premium] › tests/e2e/premium/mass-migration-admin.spec.ts:291:3 › Mass Migration admin › Delete Value action removes source field (Layer 1 + Layer 2)
        -  14 [spot-check-premium] › tests/e2e/premium/mass-migration-admin.spec.ts:378:3 › Mass Migration admin › Manually Edit action writes custom value_override to post meta (Layer 1 + Layer 2)
        -  15 [spot-check-premium] › tests/e2e/premium/mass-migration-admin.spec.ts:482:3 › Mass Migration admin › Preview button renders as disabled placeholder and does not open dialog


        1) [kitchen-sink-premium] › tests/e2e/premium/mass-migration-admin.spec.ts:208:3 › Mass Migration admin › Accept action applies rule and shows applied indicator (Layer 1 + Layer 2)

          Test timeout of 30000ms exceeded.

          Error: locator.waitFor: Target page, context or browser has been closed
          Call log:
            - waiting for locator('.wp-list-table') to be visible


            240 |
            241 |       // Wait for the preview table to load.
          > 242 |       await page.locator('.wp-list-table').waitFor({ state: 'visible', timeout: 30_000 });
                |                                            ^
            243 |
            244 |       // ── Layer 1: locate the test post's row and click Accept ──────────────
            245 |       // Find the row containing our test post ID by post title.
              at /data/projects/wp-component-editor/tests/e2e/premium/mass-migration-admin.spec.ts:242:44

        2) [spot-check-premium] › tests/e2e/premium/mass-migration-admin.spec.ts:208:3 › Mass Migration admin › Accept action applies rule and shows applied indicator (Layer 1 + Layer 2)

          Test timeout of 30000ms exceeded.

          Error: locator.waitFor: Target page, context or browser has been closed
          Call log:
            - waiting for locator('.wp-list-table') to be visible


            240 |
            241 |       // Wait for the preview table to load.
          > 242 |       await page.locator('.wp-list-table').waitFor({ state: 'visible', timeout: 30_000 });
                |                                            ^
            243 |
            244 |       // ── Layer 1: locate the test post's row and click Accept ──────────────
            245 |       // Find the row containing our test post ID by post title.
              at /data/projects/wp-component-editor/tests/e2e/premium/mass-migration-admin.spec.ts:242:44

        2 failed
          [kitchen-sink-premium] › tests/e2e/premium/mass-migration-admin.spec.ts:208:3 › Mass Migration admin › Accept action applies rule and shows applied indicator (Layer 1 + Layer 2)
          [spot-check-premium] › tests/e2e/premium/mass-migration-admin.spec.ts:208:3 › Mass Migration admin › Accept action applies rule and shows applied indicator (Layer 1 + Layer 2)
        6 did not run
        7 passed (42.2s)

      WALL_CLOCK: 42873 ms / 300000 ms budget
```

---

## Browser Checkpoints

Wall-clock: **42873 ms** / 300000 ms budget (well within budget).

Tests 1–3 (navigation, preview REST readback, rebuild button) passed in both environments.

Tests 4–7 (Accept action, Delete Value, Manually Edit, Preview placeholder) all failed or were not run.
In serial mode, Test 4 failing blocked Tests 5–7.

### Pre-Dispatch Environmental Checks

| Check | Result |
|-------|--------|
| Docker up (premium) | Containers started via `docker compose -f docker/premium-site/docker-compose.yml up -d` |
| `make isAccessible SITE=premium` | OK — HTTP 200 |
| `make isAccessible SITE=free` | OK — HTTP 200 (required by global-setup) |
| Leftover mu-plugin check | Clean |
| Bundle freshness | Premium bundle timestamp (2026-05-18 11:02:57) newer than all .tsx sources (latest: 10:52:56) — fresh |

Note: `docker exec wce_premium_php_cli wp option get permalink_structure` was denied by the permission sandbox. Pre-dispatch checks for permalink structure and `WCE_E2E_FIXTURES` env var propagation were not run independently. The Playwright global-setup sets `WCE_E2E_FIXTURES=1` and force-recreates PHP-FPM before tests run — the env var check is implicit in Tests 1–3 passing (they exercise the REST endpoints that require the fixtures env gate).

### Post-Run Cleanup Verification

| Check | Result |
|-------|--------|
| `git status site/web/app/mu-plugins/` | Clean — nothing to commit |
| `git diff tests/e2e/fixtures/sections/mass-migration-test.yaml` | Empty — fixture unchanged |
| `ls site/web/app/mu-plugins/` | No leftover e2e files |

---

## Root Cause Analysis — Test 4 Failure

**Primary cause: wrong `_wce_data` structure in the WP-CLI fixture setup commands.**

The test creates a post with:
```
wp post meta update ${postId} _wce_data '{"heading":"old value"}' --format=json
```

But `RestController::handleMigrationsPreview` for **section scope** reads `_wce_data` and looks for `$data['sections']` — an array of section entries. The flat `{"heading": "old value"}` structure has no `sections` key, so:

```php
$sections = $data['sections'] ?? [];  // → []
```

The loop over `$sections` executes zero iterations. `pending_changes` stays `[]`. The React island renders "No pending migration changes for this scope." — not a table. The `.wp-list-table` locator times out after 30 s. The "Target page, context or browser has been closed" message is Playwright's standard error for a locator that was still waiting when the test timeout fired and Playwright forcefully closed the browser context.

**Secondary cause: post not in usage index.**

For section scope, `resolveScopeResources` finds affected post IDs via `$this->globalSections->findAffectedPagesByHandle($scopeHandle)` — the usage index. A post created via WP-CLI does not go through the WordPress save_post hook and is never indexed. Even if `_wce_data` had the correct structure, the post would not appear in `postIds` unless:
1. It is in the usage index, OR
2. The spec uses content-type scope instead (which uses `get_posts` directly, bypassing the index)

**Required fix for Tests 4–7:**

The test fixture setup must either:

**Option A (section scope, correct `_wce_data` structure + force-index):**
Store `_wce_data` in the sections-wrapped shape and run the usage rebuild endpoint or a direct WP-CLI call to insert into the usage index:
```
wp post meta update ${postId} _wce_data '{"sections":[{"handle":"mass-migration-test","values":{"heading":"old value"},"lostValues":{}}]}' --format=json
```
And additionally index the post — either via REST POST `/wce/v1/usage/rebuild` or by inserting directly into the usage table via WP-CLI.

**Option B (content-type scope, simpler):**
The mass-migration-test fixture could instead use a content-type scope (e.g., `post` type). With content-type scope, `get_posts` finds posts directly by post_type without requiring a usage index entry, and `_wce_data` is read at the top-level values/lostValues shape (no `sections` wrapper needed). However, this would require changing the fixture YAML and the scope type passed in the test.

**Option C (section scope + bypass via wp-cli post create with section metadata):**
Same as Option A but trigger the usage rebuild via `wp post meta update` plus a WP-CLI call to invoke the indexer: `wp eval "do_action('wce_rebuild_usage_index');"` or similar — if such a hook exists.

Option A is the most surgical fix (keeps section scope, keeps the existing fixture YAML). The critical missing pieces are: (1) correct `_wce_data` shape, and (2) usage index entry for the test post.

This defect affects all four new Playwright tests (4–7). They all use the same wrong `{"heading": "old value"}` flat structure.

---

## Qualitative Feedback

```yaml
feedback:
  - issue: "Test fixture `_wce_data` shape is wrong for section-scoped migrations (Tests 4–7)"
    why: |
      RestController::handleMigrationsPreview (section scope) expects _wce_data to contain a
      'sections' array with entries shaped as {handle, values, lostValues}. The flat
      {"heading":"old value"} structure the tests write has no 'sections' key, so the
      preview returns pending_changes:[] and the table never renders.

      Additionally, for section scope, postIds are sourced from the usage index
      (findAffectedPagesByHandle), not from get_posts. A post created via WP-CLI
      never triggers save_post and is never indexed. Even with the correct _wce_data
      shape, the post would be absent from postIds unless the index is refreshed.

      All four new tests (Tests 4–7) share this defect.
    suggestion: |
      Fix the WP-CLI fixture commands in all four tests. Use the correct sections-wrapped
      _wce_data shape:

        '{"sections":[{"handle":"mass-migration-test","values":{"heading":"old value"},"lostValues":{}}]}'

      Then force an index rebuild before navigating to the admin page. Two approaches:
      (a) After storing _wce_data, call the usage-rebuild REST endpoint via wp-cli curl, or
      (b) After storing _wce_data, use:
            docker exec wce_premium_php_cli wp eval
              "WCEPro\GlobalSectionsTable::instance()->upsert(<postId>, 'mass-migration-test');"
          (if a direct upsert method is exposed; adjust to actual API)
      (c) After storing _wce_data, trigger a full rebuild by navigating to the page and
          clicking "Rebuild Index" before proceeding — this is the simplest approach that
          requires no private API knowledge, though it adds latency.

      The same shape and index-rebuild pattern must be applied in Tests 5, 6, and 7.
    files:
      - "tests/e2e/premium/mass-migration-admin.spec.ts"
```

---

## Phase 1 Mechanical Results (All Pass)

For completeness, the full passing record from Phase 1:

| Check | Command | Exit | Notes |
|-------|---------|------|-------|
| type-check | `npm run type-check` | 0 | No output |
| lint | `npm run lint` | 0 | No output |
| test | `npm run test --` | 0 | 121 files, 1931 tests — all pass. `MassMigrationPendingChangeList.test.tsx`: 27 tests passed |
| build | `npm run build` | 0 | massMigrationAdmin-*.js emitted at 24.56 kB (premium profile) |

**Free-build leak audit:**
```
rg -l 'MassMigrationPendingChangeList' site/web/app/plugins/wp-component-editor/dist/assets/*.js
→ exit 1, no matches
```
Component correctly absent from free-build runtime chunks.

---

## Phase 3 Qualitative Checks (All Clean Except Browser Finding)

**Predecessor-Scaffolding Cleanup Audit — CLEAN**
```
rg -n 'rowApplyStates' src/admin/mass-migration/MassMigrationPage.tsx   → zero hits
rg -n 'handleApplyRow' src/admin/mass-migration/MassMigrationPage.tsx   → zero hits
rg -n 'RowApplyStatus'  src/admin/mass-migration/MassMigrationPage.tsx  → zero hits
rg -n "Apply'"           src/admin/mass-migration/MassMigrationPage.tsx → zero hits
```

**Manually Edit affordance review — CLEAN**
All five `typeof currentValue` branches in `getEditAffordance` render a visible affordance:
- `string` → `<input type="text">`
- `number` → `<input type="number">`
- `boolean` → `<input type="checkbox">`
- `object` (incl. arrays) → `<textarea>`
- `null` / other → falls through to `'text'` in `getEditAffordance`, renders `<input type="text">`

JSON parse failure on textarea-JSON submit shows `.wce-mass-migration__inline-edit-error` and does NOT call `wp.apiFetch` — verified in source at lines 196–206 and tested by `'textarea JSON parse failure shows inline error and does NOT call apiFetch'`. Cancel returning to `idle` is at line 186 and tested by `'Manually Edit Cancel returns row to idle (no editor, no apiFetch call)'`.

**CSS class name registry — CLEAN**
All four indicator classes present and unconditional in `renderStatus()`:
- `.wce-mass-migration__applied` — `case 'accepted'`, line 349
- `.wce-mass-migration__deleted` — `case 'deleted'`, line 356
- `.wce-mass-migration__edited` — `case 'edited'`, line 363
- `.wce-mass-migration__action-error` — `case 'error'`, line 374

**Preview button placeholder shape — CLEAN**
`className="button button-small wce-mass-migration__preview-btn"`, `disabled` attribute set, no `onClick`. JSX comment at line 449 names `ifm-7-2` explicitly. Stable selector available.

**Mock referential stability — CLEAN**
All mock return values in `MassMigrationPendingChangeList.test.tsx` are module-level constants (`APPLY_ACCEPTED_RESPONSE`, `CHANGE_STRING`, etc.). `mockApiFetch` declared at module level via `vi.fn()`.

**Multi-Layer Assertion Audit (Playwright spec shape) — CONDITIONALLY CLEAN**
The assertion *shape* of Tests 4–7 is correct (unconditional Layer 1 + Layer 2 pairs, no `if (count > 0)` fallthrough, `try/finally` teardown). The failure is in the fixture data construction, not the assertion structure. If the fixture data were corrected, the assertion logic would work correctly.

---

## Verdict

```yaml
verdict: iterate
iteration: 2
```

**Fix required**: Tests 4–7 in `tests/e2e/premium/mass-migration-admin.spec.ts` use a wrong `_wce_data` structure for section-scoped migrations. The flat `{"heading":"old value"}` shape is not the WCE sections data model. Additionally, the created posts are not in the usage index, which is required for section-scope lookups. Fix both issues as described in the qualitative feedback section.

All mechanical checks (type-check, lint, test, build) are clean. The only remaining defect is in the Playwright fixture setup.
