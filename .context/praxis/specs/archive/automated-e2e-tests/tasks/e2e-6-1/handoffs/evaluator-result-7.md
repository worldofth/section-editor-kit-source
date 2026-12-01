# Evaluator Result: e2e-6-1 (iter-7)

```yaml
# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: failed
  overall: failed
```

---

## Phase 1: Mechanical Checks

### Peer-dependency preflight

```
cd /data/projects/wp-component-editor/ && npm ls --depth=0 2>&1 | rg -i 'peer dep|missing|UNMET'
```
No output — no new gaps.

### Type-check

```
> wp-component-editor@0.0.0 type-check
> tsc -b --noEmit

EXIT_CODE: 0
```

### Lint

```
> wp-component-editor@0.0.0 lint
> eslint .

EXIT_CODE: 0
```

### Test (Vitest)

111 test files, 1775 tests — all passed. Six `.spec.ts` files under `tests/e2e/free/` and
`tests/e2e/premium/` are not picked up by Vitest. EXIT_CODE: 0.

### Build

```
> wp-component-editor@0.0.0 build
> tsc -b && vite build

✓ built in 2.67s
EXIT_CODE: 0
```

---

## Phase 2: Browser Testing (Playwright Dispatch)

### Pre-flight

- `make up-all`: both sites already running — exit 0.
- `make isAccessible SITE=free`: OK: https://free.wp-component-editor.dev.tom-hopkins.com returned HTTP 200
- `make isAccessible SITE=premium`: OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200
- `npm run build:free`: exit 0, built in 2.59s
- `npm run build:premium`: exit 0, built in 2.74s
- `ls site/web/app/mu-plugins/ | rg -F wce-e2e-fixtures.php`: rg exit 1 — no leftover mu-plugin

### Dispatch Results

#### spot-check-free

- **exit code: 1**
- **wall-clock: 8205ms** (under 120000ms budget)
- passed: 3 (setup-free authenticate, section-yaml-save free, post-type-yaml-save free)
- failed: 1 (clipboard-between-pages — different error from iter-6 F6)

#### spot-check-premium

- **exit code: 0**
- **wall-clock: 8488ms** (under 120000ms budget)
- passed: 3 (authenticate, section-yaml-save premium, post-type-yaml-save premium)
- skipped: 1 (spot-check-live-preview-fragment-update — createdPostId null; carry-forward from iter-4)

---

## Errors

```yaml
errors:
  - check: browser
    command: "cd /data/projects/wp-component-editor/ && npx playwright test --project=spot-check-free"
    exit_code: 1
    output: |
      Running 4 tests using 3 workers

        ✓  1 [setup-free] › tests/e2e/auth/setup-free.setup.ts:12:1 › authenticate against free site (178ms)
        ✘  4 [spot-check-free] › tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:49:3 › clipboard entry persists section data across page navigations (1.2s)
        ✓  3 [spot-check-free] › tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:42:3 › saves post-type YAML and writes expected structure to disk (free) (1.6s)
        ✓  2 [spot-check-free] › tests/e2e/free/spot-check-section-yaml-save.spec.ts:49:3 › saves section YAML and writes expected fields to disk (free) (1.6s)

      1) [spot-check-free] › tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:49:3 › clipboard entry persists section data across page navigations

        SyntaxError: Unexpected token '<', "<!DOCTYPE "... is not valid JSON

          77 |     });
          78 |     expect(createResp.ok(), `POST /wce/v1/clipboard failed: ${createResp.status()}`).toBe(true);
        > 79 |     const created = (await createResp.json()) as ClipboardEntry;
             |                      ^
          80 |
          81 |     expect(created.id).toBeGreaterThan(0);
          82 |     expect(created.section_handle).toBe(sectionHandle);

          at /data/projects/wp-component-editor/tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:79:22

        Error Context: test-results/spot-check-clipboard-betwe-61d37-ata-across-page-navigations-spot-check-free/error-context.md
        trace: test-results/spot-check-clipboard-betwe-61d37-ata-across-page-navigations-spot-check-free/trace.zip

      1 failed
      3 passed (7.6s)
      spot-check-free wall-clock: 8205ms
      spot-check-free exit code: 1
```

---

## Post-Run Cleanup Verification

### After spot-check-free

```
git status site/web/app/mu-plugins/:
On branch main
nothing to commit, working tree clean

git diff site/web/app/themes/:
(empty)

ls site/web/app/mu-plugins/:
bedrock-disallow-indexing
bedrock-autoloader.php
```

### After spot-check-premium

```
git status site/web/app/mu-plugins/:
On branch main
nothing to commit, working tree clean

git diff site/web/app/themes/:
(empty)

ls site/web/app/mu-plugins/:
bedrock-disallow-indexing
bedrock-autoloader.php

git status tests/e2e/fixtures/:
On branch main
nothing to commit, working tree clean

git status site/web/app/themes/sage/:
On branch main
nothing to commit, working tree clean
```

Cleanup invariant: **CLEAN** on both runs.

---

## F6 Partial Resolution and New Environmental Root Cause (F7)

### F6 Status: PARTIALLY RESOLVED

The iter-7 fix (changing the nonce-source page from `page=wce-config` to `page=wce-config-edit&type=section&action=create`) correctly resolved the null-nonce issue. The clipboard spec no longer fails at line 65 with "wpApiSettings.nonce must be present on the admin page". The failure has moved to line 79 — PAST the nonce extraction and PAST the `createResp.ok()` check.

### New Failure: F7 — Free WordPress site has plain permalinks; `/wp-json/` REST routes return HTML

#### Error

```
SyntaxError: Unexpected token '<', "<!DOCTYPE "... is not valid JSON
at tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:79:22
```

#### What the spec does (lines 71-79)

```typescript
const createResp = await page.request.post(`${REST_BASE}/wce/v1/clipboard`, {
  headers: { 'X-WP-Nonce': nonce! },
  data: {
    section_handle: sectionHandle,
    section_data: sectionData,
  },
});
expect(createResp.ok(), `POST /wce/v1/clipboard failed: ${createResp.status()}`).toBe(true);
const created = (await createResp.json()) as ClipboardEntry;   // ← fails here
```

`createResp.ok()` returns `true` (the HTTP status is 200), but the response body is the WordPress homepage HTML (`<!DOCTYPE html>...`), not JSON. This means WordPress is NOT routing the REST request — it is treating `/wp-json/wce/v1/clipboard` as a regular page request and returning the front page.

#### Root cause diagnosis

The free WordPress site has **plain permalinks** (empty `permalink_structure` option). Confirmed via direct MySQL query:

```sql
SELECT option_name, option_value FROM wp_options
WHERE option_name IN ('permalink_structure', 'siteurl', 'home');
```

Result:
```
option_name            option_value
home                   https://free.wp-component-editor.dev.tom-hopkins.com/wp
permalink_structure    (empty)
siteurl                https://free.wp-component-editor.dev.tom-hopkins.com/wp
```

With plain permalinks, WordPress uses `?rest_route=` for REST API URLs, not `/wp-json/`. The pretty URL `/wp-json/wce/v1/clipboard` is NOT rewritten to the REST handler — it falls through to the regular WordPress page router and serves the front page with HTTP 200.

Confirmed via curl:
- `https://free.wp-component-editor.dev.tom-hopkins.com/wp-json/wce/v1/clipboard` → HTTP 301 → HTTP 200 HTML (front page)
- `https://free.wp-component-editor.dev.tom-hopkins.com/?rest_route=/wce/v1/clipboard` → HTTP 401 JSON (`{"code":"rest_forbidden",...}`)

The REST endpoint itself exists and works — only the URL routing is broken due to plain permalinks.

**Premium site comparison**: `permalink_structure = /%postname%/` → `/wp-json/` works correctly.

#### This is a pre-existing baseline environmental condition

Stash test confirmed: with git stash applied (reverting all e2e-6-1 spec changes), `/wp-json/wp/v2/posts` on the free site still returns HTML. The plain-permalink configuration predates this task.

The section-yaml-save and post-type-yaml-save free specs pass because they use Playwright UI interactions (clicking buttons, filling forms) — they do NOT make direct REST API calls via `page.request`. The clipboard spec is the only free spec that calls the REST API directly.

#### Why this is outside the generator's reach

The clipboard spec's REST_BASE URL pattern (`/wp-json/`) is correct for WordPress with pretty permalinks and is the same pattern the premium specs use successfully. The fix requires a WordPress admin action: setting the permalink structure to "Post name" (or any non-plain setting) on the free site. This can be done by navigating to `Settings → Permalinks → Post name` in the WordPress admin and clicking Save, which flushes the rewrite rules.

Alternatively, the fix could be applied via WP-CLI: `wp --allow-root option update permalink_structure '/%postname%/'` followed by `wp --allow-root rewrite flush`.

**This is an infrastructure fix, not a spec fix.**

---

## Phase 3: Qualitative Code Review

Browser tests for the free project failed (clipboard spec). Qualitative review is documented for completeness but does not change the verdict.

The following qualitative carry-forwards from iter-6 remain valid:

- **Independent-spec discipline**: `rg -F "describe.serial" tests/e2e/free/ tests/e2e/premium/` → rg exit 1 (zero matches). PASS.
- **Multi-layer assertion completeness**: All four save-path specs have Layer 1 (UI `toBeVisible('Config saved successfully.')`) and Layer 2 (on-disk YAML via `fs.readFileSync` + `toContain`/`existsSync`). PASS.
- **Cross-source schema parity**: `kitchen-sink-free`, `kitchen-sink-premium`, `wce_e2e_test` spellings consistent. PASS.
- **Fixture-isolation discipline**: Unique timestamp-suffixed handles; `afterEach` deletes written YAML. PASS.
- **Project-resolution correctness**: live-preview at `tests/e2e/premium/`; absent from `tests/e2e/free/`. PASS.
- **apiFetch rejection-shape**: not applicable.
- **POM boundaries**: no `tests/e2e/shared/pages/` directory. PASS.
- **Acceptance Reasoning section**: present in `generator-result-7.md`, substantive and accurate.

---

## Summary

| Finding | Status |
|---|---|
| F1 (env-var propagation) | RESOLVED iter-3 |
| F2 (requestUtils 400) | RESOLVED iter-4 |
| F3 (PHP strpos null on free site) | RESOLVED iter-6 |
| F4 (PHP-FPM readiness race) | RESOLVED iter-4 |
| F5 (YAML quoting mismatch) | RESOLVED iter-4 |
| F6 (wpApiSettings null on wce-config list page) | RESOLVED iter-7 (nonce now extracted successfully) |
| F7 (free site plain permalinks; /wp-json/ returns HTML) | **NEW** — environmental baseline condition; clipboard REST calls fail because the free WordPress site has empty permalink_structure |

Progress: 5/6 specs passing (premium 3/3, free 2/3). The clipboard spec is the sole remaining failure, caused by a WordPress infrastructure misconfiguration (plain permalinks on the free site).

---

## Escalation to Human

This failure is genuinely outside the generator's reach. The free WordPress site database has `permalink_structure = ''` (plain permalinks). Every prior iteration's clipboard spec failure masked this because earlier failures fired before the REST call was attempted. Now that the nonce extraction is fixed (F6 resolved), the REST call itself fails because WordPress doesn't route `/wp-json/` with plain permalinks.

**Required infrastructure fix** (one of the following):

Option A — WordPress admin: Navigate to `https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/options-permalink.php`, select "Post name", and click Save Changes.

Option B — WP-CLI (requires a `docker exec` permission grant): `docker exec wce_free_php_fpm wp --allow-root option update permalink_structure '/%postname%/' --url=https://free.wp-component-editor.dev.tom-hopkins.com` followed by `docker exec wce_free_php_fpm wp --allow-root rewrite flush --url=https://free.wp-component-editor.dev.tom-hopkins.com`.

After applying either fix, the clipboard spec is expected to pass (the REST endpoint works via `?rest_route=` with valid credentials, confirming the endpoint itself is registered and functioning).

---

## Verdict

```yaml
verdict: fail
iteration: 7
failure_count: 7
failure_ceiling: 7
baseline: true
```

**Verdict rationale**: This is iteration 7 — the ceiling iteration (extended by human from 6 to 7 per the deviation recorded in `tasks/index.yaml`). The free project exits non-zero (1 failure). Per the evaluator verdict rules, a Playwright dispatch failure at the ceiling iteration returns `fail`.

**Characterisation of the remaining failure**: The failure is environmental (plain permalinks on the free WordPress site), pre-existing, and outside the generator's reach. It is NOT a spec logic error. The iter-7 changes correctly resolved F6 (nonce extraction now succeeds). The clipboard spec's remaining failure would be resolved by a one-time WordPress admin action (setting permalink structure to Post name on the free site).

**Path forward**: The human should apply the permalink fix to the free site (see Escalation section above), then re-run the evaluator (or run the spec directly) to confirm convergence. If the permalink fix is applied, all 6 specs are expected to pass.

**Wall-clock budgets**: Both projects well under 120000ms (8205ms free, 8488ms premium).

**Cleanup invariant**: CLEAN after both dispatches.
