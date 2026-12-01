# Evaluator Result: e2e-7.5-3 (Iteration 2)

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  php-test: passed
  browser: failed
  overall: failed

errors:
  - check: browser
    command: "npx playwright test --project=kitchen-sink-premium --output=test-results-kitchen-sink-premium"
    exit_code: 1
    baseline: false
    output: |
      1 failed
        [kitchen-sink-premium] › tests/e2e/premium/kitchen-sink.spec.ts:624:3 › Chain 5 — Globals (premium) › 5.1 create-and-save single-section global (CMS-mode round-trip)

      Error: PATCH /wce/v1/global-sections re-save failed: {"code":"rest_global_section_not_found","message":"Global section not found","data":{"status":404}}

      expect(received).toBe(expected) // Object.is equality

      Expected: true
      Received: false

        695 |       resaveResp.ok(),
        696 |       `PATCH /wce/v1/global-sections re-save failed: ${await resaveResp.text()}`,
      > 697 |     ).toBe(true);
            |       ^
        698 |     expect(resaveResp.status()).toBe(200);
        at /data/projects/wp-component-editor/tests/e2e/premium/kitchen-sink.spec.ts:697:7

browser_checkpoints:
  - description: "Phase 1 — PHPUnit: free suite"
    status: passed
  - description: "Phase 1 — PHPUnit: premium suite"
    status: passed
  - description: "Pre-dispatch: permalink structure (free site)"
    status: passed
  - description: "Pre-dispatch: permalink structure (premium site)"
    status: passed
  - description: "Pre-dispatch: container WCE_E2E env vars visible (empty pre-dispatch)"
    status: passed
  - description: "Pre-dispatch: leftover mu-plugin check"
    status: passed
  - description: "Pre-dispatch: fixture global.yaml file present and YAML-parseable"
    status: passed
  - description: "Pre-dispatch: cross-source-schema-parity — handle: content"
    status: passed
  - description: "Pre-dispatch: cross-source-schema-parity — type: sections"
    status: passed
  - description: "Pre-dispatch: no preview: key in fixture"
    status: passed
  - description: "Pre-dispatch: production global.yaml byte-identical to HEAD"
    status: passed
  - description: "Pre-dispatch: Globals admin class WCEPro\\AdminPages registered when WCE_E2E_FIXTURES=1"
    status: passed
  - description: "Pre-dispatch: src/ directory unmodified"
    status: passed
  - description: "Kitchen-sink-free dispatch: 11 passed + 2 skipped"
    status: passed
  - description: "Kitchen-sink-premium dispatch: Chain 5.1 PATCH Layer 2b"
    status: failed
    expected: "PATCH /wce/v1/global-sections/{id} returns 200 with updated row"
    observed: "PATCH returns 404 rest_global_section_not_found — root cause: GlobalSectionsRepository::update() returns false (0 rows affected) when section_data and updated_at are unchanged within the same second; $wpdb does not use CLIENT_FOUND_ROWS"
  - description: "Post-run: mu-plugins clean"
    status: passed
  - description: "Post-run: themes dir unmodified"
    status: passed
  - description: "Post-run: mu-plugins directory clean (no wce-e2e-fixtures artifact)"
    status: passed
  - description: "Post-run: tests/e2e/fixtures/ git diff clean"
    status: passed

feedback:
  - issue: "GlobalSectionsRepository::update() returns false (no rows affected) on a no-op PATCH within the same second as creation — real product bug surfaced by the test"
    why: |
      WordPress's $wpdb->update() does not use the MySQL CLIENT_FOUND_ROWS flag.
      MySQL without CLIENT_FOUND_ROWS reports 0 rows_affected when no column values
      change. In GlobalSectionsRepository::update(), updated_at is always set to
      current_time('mysql', true) — a DATETIME with second precision. When the
      PATCH request arrives in the same wall-clock second as the POST that created
      the row, updated_at resolves to the identical string (e.g., '2026-05-09 13:47:59').
      section_data is the verbatim round-tripped value (same encoded bytes after
      wp_json_encode + wp_slash). With no column values changing, $wpdb->update()
      returns 0 rows affected. update() returns false. handleUpdateGlobalSection()
      reports 404 rest_global_section_not_found.

      This is a real product bug in GlobalSectionsRepository, not a generator-introduced
      defect. The test correctly exercised the pa-8.5-2 regression class (PATCH→GET
      round-trip) and surfaced a latent flaw in the update() return-value contract.

      Confirmed via Playwright network trace:
        POST   /wp-json/wce/v1/global-sections → 201
        GET    /wp-json/wce/v1/global-sections/chain5-ks-{ts} → 200
        PATCH  /wp-json/wce/v1/global-sections/chain5-ks-{ts} → 404
        DELETE /wp-json/wce/v1/global-sections/chain5-ks-{ts}?confirm=true → 204

      The DELETE 204 confirms the row was in the database during afterAll — so the
      404 from PATCH was not "row missing" but "0 rows affected misclassified as not-found".

      Diagnostic reproduction (WP-CLI):
        $rows = $wpdb->update($table, ["section_data" => same_bytes, "updated_at" => same_second], ["unique_id" => $id], ...);
        → $rows = 0 (no change in any column)
        → update() returns false → REST handler returns 404

      The fix belongs in GlobalSectionsRepository::update(): distinguish "no rows
      matched" (true not-found) from "rows matched but no values changed" (no-op
      update, should return true). Options:
        (a) Add a SELECT EXISTS check before UPDATE and use its result to determine
            whether the row exists (returning true if exists, false if not — ignoring
            $rows_affected for the no-change case).
        (b) Force updated_at to always differ from the stored value by using microtime
            (PHP microtime(), stored as DATETIME(6) with microsecond precision).
        (c) Use $wpdb->query("SET SESSION sql_mode=...") + MYSQLI_CLIENT_FOUND_ROWS.
        Option (a) is the most semantically correct and least invasive.
    suggestion: |
      In GlobalSectionsRepository::update(), after calling $wpdb->update(), check
      the updated row count and, if 0, verify existence with a lightweight SELECT:

        $rows_affected = $wpdb->update(...);
        if ($rows_affected === false) {
            throw new \RuntimeException('...');
        }
        if ($rows_affected === 0) {
            // Could be "not found" OR "no values changed". Distinguish with SELECT.
            $exists = (bool) $wpdb->get_var(
                $wpdb->prepare("SELECT 1 FROM {$table} WHERE unique_id = %s", $unique_id)
            );
            return $exists;  // true → row exists (no-op update OK); false → not found
        }
        return true;

      This makes the PATCH idempotent for same-data round-trips — which is the
      intended pa-8.5-2 regression-net behaviour. The test does not need to change.
    files:
      - "site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php"
      - "tests/e2e/premium/kitchen-sink.spec.ts"

verdict: iterate
iteration: 2
```

---

## Phase 1 — PHPUnit Detail

Both suites green at Phase 7 baseline counts. No drift.

- Free suite: `OK (377 tests, 1278 assertions)` — exact Phase 7 baseline match
- Premium suite: `OK (166 tests, 612 assertions)` — exact Phase 7 baseline match
- Total: 543 = 377 + 166 — matches A3 confirmed outcome

PHPUnit fixture leak check: `rg -F "tests/e2e/fixtures" site/web/app/plugins/wp-component-editor-pro/tests/` → zero hits. Fixture invisible to PHPUnit as designed.

Production global.yaml: `git diff site/web/app/themes/sage/config/post-types/global.yaml` → empty diff. Scope-containment intact.

## Phase 2 — Pre-Dispatch Detail

**Permalink structure**: both Docker sites return `/%postname%/` — precondition met.

**Container env-var propagation**: `WCE_E2E_FIXTURES=` and `WCE_E2E_FIXTURES_PATH=` visible (empty pre-dispatch; runner sets at globalSetup). Precondition met. Note: `rg` not available inside the container — checked via `grep` fallback.

**Leftover mu-plugin**: clean. Only `bedrock-disallow-indexing` and `bedrock-autoloader.php` present.

**Fixture file** (`tests/e2e/fixtures/post-types/global.yaml`): present, YAML-parseable. Python output:
```
{'fields': [{'label': 'Section Content', 'handle': 'content', 'type': 'sections', 'sections': ['kitchen-sink-free', 'kitchen-sink-premium']}]}
```

**Cross-source-schema-parity**: both `handle: content` and `type: sections` match across production and fixture global.yaml.

**No `preview:` key**: confirmed absent from fixture.

**Production global.yaml**: byte-identical to HEAD.

**Globals admin class probe** (adjusted per iter-1 finding — actual class is `WCEPro\AdminPages`, not `WCE\Pro\Admin\GlobalsListPage`):
```
docker exec -e WCE_E2E_FIXTURES=1 -e WCE_E2E_FIXTURES_PATH=/var/www/e2e-fixtures wce_premium_php_cli \
  wp eval 'echo class_exists("\\WCEPro\\AdminPages") ? "registered" : "missing";'
→ registered
```

**src/ directory**: `git diff --stat src/` — empty. No scope violation.

## Phase 2 — Dispatch Results

### kitchen-sink-free

Wall-clock: 14,281 ms (within 300,000 ms budget; baseline ~15,400 ms).

Result: **11 passed + 2 skipped** — unchanged from iter 1. The "2 skipped" is correct: Chain 3 (live preview, premium-only) + Chain 5 (globals, premium-only) are both scope-skipped. The evaluator prompt predicted "11 passed + 1 skipped" but that prediction omits Chain 3's free-side skip; the stable correct count is 11 + 2.

### kitchen-sink-premium

Wall-clock: 17,195 ms (within budget).

Result: **12 passed + 1 failed (Chain 5.1)**

The `beforeAll → beforeEach` fix from iteration 2 is confirmed working: Playwright no longer rejects the hook with "context and page fixtures are not supported in beforeAll". The nonce is successfully read. Layers 1 and 2a pass. Layer 2b (PATCH) fails with a product bug, not a generator-introduced defect.

**Root cause investigation**: Playwright network trace confirmed the exact HTTP exchange:
- `POST /wp-json/wce/v1/global-sections` → 201 (record created)
- `GET /wp-json/wce/v1/global-sections/chain5-ks-1778334479065` → 200 (record found, Layer 2a passes)
- `PATCH /wp-json/wce/v1/global-sections/chain5-ks-1778334479065` → 404 (see below)
- `DELETE /wp-json/wce/v1/global-sections/chain5-ks-1778334479065?confirm=true` → 204 (afterAll cleanup: row was in DB)

The DELETE 204 is the definitive proof: the row existed in the database during the afterAll; the 404 from PATCH was not because the row was missing, but because `$wpdb->update()` returned 0 rows affected.

**Confirmed product bug**: `GlobalSectionsRepository::update()` uses `return $rows_affected > 0`. Without `CLIENT_FOUND_ROWS`, MySQL returns 0 when no column values change. The PATCH sends the same `section_data` bytes (verbatim GET response re-sent) and an `updated_at` that resolves to the same second as the creation timestamp — 0 columns changed, 0 rows affected, `update()` returns false, handler returns 404.

Reproduced directly:
```php
// Same-second, same-data no-op update → 0 rows affected
$rows = $wpdb->update($table,
  ["section_data" => $same_encoded_bytes, "updated_at" => "2026-05-09 13:47:59"],
  ["unique_id" => $testId], ["%s", "%s"], ["%s"]
);
// $rows = 0 → update() returns false → 404
```

This is the pa-8.5-2 regression class surfaced correctly by the test. The test body is correct. The fix belongs in `GlobalSectionsRepository::update()`.

## Phase 2 — Post-Run Cleanup

All four cleanup invariants clean:
1. `git status site/web/app/mu-plugins/` — nothing to commit
2. `git diff site/web/app/themes/` — empty
3. `ls site/web/app/mu-plugins/` — only `bedrock-disallow-indexing` and `bedrock-autoloader.php`
4. `git diff tests/e2e/fixtures/` — empty (fixture YAML not mutated by dispatch)

## Phase 3 — Qualitative Code Review

Qualitative review conducted on the working-tree diff (`git diff`). The Chain 5 describe block was the only modification.

**Fixture file** (`tests/e2e/fixtures/post-types/global.yaml`): ✓ (unchanged from iter 1 — already confirmed correct in evaluator-result-1.md)

**Premium spec Chain 5 block**:
- Correct describe shape with `test.describe.configure({ mode: 'serial' })`. ✓
- Three layers present (POST + GET + PATCH + GET). ✓
- `afterAll` uses worker-scoped `{ request }` for DELETE. ✓
- Timestamp-suffixed `uniqueId` (`chain5-ks-${Date.now()}`). ✓
- `test.describe.serial` regression: zero hits. ✓
- `beforeEach` (not `beforeAll`) for the nonce read — iter 2 fix applied. ✓
- Free spec untouched: `git diff tests/e2e/free/kitchen-sink.spec.ts` — empty. ✓
- Other premium chains (1, 2, 3, 4, 6) untouched in diff. ✓
- **Note on error message string** at line 627: `'nonce must have been read in beforeAll'` retains the word "beforeAll" (documentation prose, not a hook name). This is cosmetically inaccurate but functionally irrelevant. Not a blocking issue.

**Cross-source-schema-parity audit table**: present in generator-result-2.md (carried forward from iter 1). ✓

**Sweep table**: present with all four required rows. ✓

**Scope containment** (`git status` modified/new files):
- `tests/e2e/premium/kitchen-sink.spec.ts` (modified) ✓
- `tests/e2e/fixtures/post-types/global.yaml` (new, untracked) ✓
- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-3/handoffs/index.yaml` (modified — task bookkeeping) ✓
- No production `global.yaml`, no free spec, no mu-plugin modified. ✓

## Root Cause Classification

The Chain 5.1 Layer 2b failure is a **real product bug in `GlobalSectionsRepository::update()`**, not a generator-introduced defect. The test is correctly structured and the assertion is correct. The fix requires a one-line change to the repository: after `$wpdb->update()` returns 0, check existence separately before returning false. The generator should implement this fix in iteration 3.

The verdict is `iterate` because the browser check fails. The fix is well-scoped (one method in one PHP file, no test body changes needed).
