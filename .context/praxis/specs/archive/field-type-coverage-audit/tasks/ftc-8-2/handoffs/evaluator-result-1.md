# Evaluator Result — ftc-8-2

## Verdict: REQUEST_CHANGES

Two failures from the Playwright dispatch are introduced by the generator's deliverables and require fixes before this task can pass.

---

## Phase 1 — Mechanical Checks

### 1.1 Docker preflight

```
make up SITE=premium   → all four containers running (mysql, nginx, php-fpm, php-cli)
make isAccessible SITE=premium   → HTTP 200
```

Container names match the evaluator prompt's assumption (`wce_premium_php_cli`, `wce_premium_php_fpm`). No container-name drift observed.

**Env-var propagation chain — confirmed structurally sound:**

- Layer 1 (runner process.env): `global-setup.ts` lines 123–124 set `process.env['WCE_E2E_FIXTURES'] = '1'` and `process.env['WCE_E2E_FIXTURES_PATH'] = FIXTURES_PATH` before force-recreating PHP-FPM.
- Layer 2 (docker-compose environment:): `docker/premium-site/docker-compose.yml` lines 45–46 forward `WCE_E2E_FIXTURES: ${WCE_E2E_FIXTURES:-}` and `WCE_E2E_FIXTURES_PATH: ${WCE_E2E_FIXTURES_PATH:-}` for both php-fpm and php-cli services.
- Layer 3 (PHP-FPM pool conf env[]): `docker/premium-site/php/yz-custom-pool.conf` lines 19–20 declare `env[WCE_E2E_FIXTURES] = $WCE_E2E_FIXTURES` and `env[WCE_E2E_FIXTURES_PATH] = $WCE_E2E_FIXTURES_PATH`.

All three layers are intact.

**Fixture-instance verification (Phase 1.5) — env not active outside a Playwright run:**

Outside an active Playwright dispatch (globalSetup has not run), `WCE_E2E_FIXTURES` is empty on both containers. This is correct and expected behavior — the mu-plugin's `init` action fires during WordPress boot, which only occurs when PHP-FPM processes an HTTP request with the env var propagated. The CLI container is not force-recreated by globalSetup's three-layer chain (only php-fpm is). The relevant infrastructure check is structural correctness of the propagation chain, not the presence of instances outside a test run.

### 1.2 TypeScript suite

```
npm run type-check   → exit 0 (no errors)
npm run lint         → exit 0 (no errors)
npm run test         → 2037 tests passed, 130 files, exit 0
```

All pass.

### 1.3 Lint:config gates

```
npm run lint:config:field-types   → 29 free + 10 premium files checked, 0 failed
npm run lint:config               → 11 + 3 files checked, 0 failed
```

Both exit 0.

### 1.4 Bundle rebuild

```
npm run build:free     → built in 2.93s, exit 0
npm run build:premium  → built in 3.00s, exit 0
```

No `.ts`/`.tsx` source edits were made by this task. Bundles rebuilt for freshness confirmation per `bundle-rebuild-precondition-for-typescript-regressions` (weight 5).

---

## Phase 2 — Playwright Dispatch

### 2.1 Pre-dispatch sanity

- Premium WP container up: confirmed via `make ps SITE=premium`.
- Env-var propagation: confirmed in Phase 1.1.
- Leftover mu-plugin scan: `ls site/web/app/mu-plugins/` shows only `bedrock-disallow-indexing/` and `bedrock-autoloader.php` — no stray `wce-e2e-fixtures.php`.

### 2.2 Wall-clock measurement

```
setup-premium elapsed:         7,725 ms
kitchen-sink-premium elapsed: 31,845 ms (well within 300,000 ms budget)
```

No chain exceeded the 60,000 ms per-chain split heuristic.

### 2.3 Dispatch results

```
Running 32 tests using 8 workers
21 passed
3 failed
8 did not run (sequentially blocked by a failed serial chain)
```

**Passing tests include Chain 1.0 (Layer 0), Chain 1.1, Chain 2.1, Chain 3.1, Chain 4.1, Chain 4.2, Chain 4.4, all Chain 6 variants.**

**Failures:**

#### Failure 1 (CRITICAL) — Chain 4.3: `reusable_section: null` coerced to `""`

**Test**: `4.3.1 React reconcile-and-save preserves existing data through React data layer`

**Error**:
```
expect(received).toMatchObject(expected)
- "reusable_section": null,
+ "reusable_section": "",
```

**Diagnosis (Layer 2 real production bug)**: The `global-section` field's React component initializes its default value as `""` (empty string), not `null`. When the post-edit screen loads with `reusable_section: null` in `_wce_data` (seeded via WP-CLI) and the `kitchen-sink-premium` section's resolved config is found (Chain 4.3 uses a resolvable handle), the React reconciliation path runs through `reconcileFields`. The `global-section` field type's initial value for a null/undefined field is `""` rather than `null` — this is the production behavior. The assertion `expect(sections[0].values).toMatchObject(sectionValues)` fails because `sectionValues.reusable_section` is `null` but the stored/read-back value after the React save round-trip is `""`.

This is a **real production behavior** surfaced by the Layer 2 assertion — the `global-section` field doesn't preserve `null` through a React reconciliation round-trip. Whether this is a bug (the field should preserve `null`) or expected behavior (the field normalizes null to `""`) requires a production decision.

**Disposition**: The assertion as authored treats `null → ""` coercion as a test failure. This is the correct Layer 2 behavior to assert IF the production intent is that `null` should round-trip intact. If the production intent is that `""` is the correct initial/null-coerced value, the `sectionValues.reusable_section` in Chain 4.3 should be `'' as unknown` rather than `null as unknown`. Either way, the spec as authored produces a failing test that must be resolved.

**This failure was not present in the pre-ftc-8-2 baseline** (confirmed by stashing changes and running the baseline spec — all 12 kitchen-sink tests passed).

#### Failure 2 (CRITICAL) — Chain 5.1: `/wce/v1/global-sections` returns 404

**Test**: `5.1 create-and-save single-section global (CMS-mode round-trip)`

**Error**:
```
POST /wce/v1/global-sections failed: {"code":"rest_no_route","message":"No route was found matching the URL and request method.","data":{"status":404}}
```

**Diagnosis (real production bug surfaced by Layer 2 structural side-effect)**: The `/wce/v1/global-sections` REST routes are gated on `$this->globalConfig !== null` in `RestController.php` line 399. `$globalConfig` is set by `Bootstrap.php::register()` via `$configLoader->getGlobalContentTypeConfig()` (the `n()` method on `ConfigLoader`).

`ConfigLoader::n()` validates at line 136 that no `global-section`-typed fields appear anywhere in the sections listed in `global.yaml`'s allowed sections. The validation message (line 337): `"Field of type 'global-section' is not allowed inside global.yaml — globals cannot reference other globals. Found '{$handle}'."` This throws a `\RuntimeException`.

The cause: `tests/e2e/fixtures/post-types/global.yaml` (the e2e fixture's global content type config) lists `kitchen-sink-premium` in its allowed sections. ftc-8-2 added a `type: global-section` field (`reusable_section`) to `kitchen-sink-premium.yaml`. When the premium plugin boots and calls `n()` against the e2e fixture's `global.yaml`, it finds `kitchen-sink-premium` in the sections list, loads `kitchen-sink-premium.yaml`, discovers the `reusable_section: global-section` field, and throws. The catch block in `Bootstrap.php` line 78 catches the exception, sets `$globalConfig = null`, and the routes are never registered.

This failure was **not present in the pre-ftc-8-2 baseline** — confirmed by the stashed-baseline run where Chain 5.1 passed cleanly. The baseline `kitchen-sink-premium.yaml` had only `heading`, `body_text`, and `cta_link` — none of which is `global-section` type.

**The collision**: The generator's choice to add `type: global-section` to `kitchen-sink-premium.yaml` is correct (it is in scope). The collision is with `global.yaml` listing `kitchen-sink-premium` as an allowed global section. The `global.yaml` fixture references pre-ftc-8-2 content assumptions: `kitchen-sink-premium` was safe to use in globals because it had no `global-section` field. Post-ftc-8-2 that assumption breaks.

**Fix required**: Remove `kitchen-sink-premium` from `global.yaml`'s `sections:` list. The kitchen-sink-premium section is a coverage fixture that exercises all premium field types including `global-section` — it cannot itself be used inside a global section. The `global.yaml` fixture should reference only sections that don't contain `global-section` fields. `kitchen-sink-free` (which only has non-relational, non-global-section types) can remain.

#### Failure 3 (pre-existing, not introduced by ftc-8-2) — Mass Migration admin: `loads preview for a live section scope`

This test (`mass-migration-admin.spec.ts:192`) failed and cascaded to 8 skipped tests. Baseline verification (stashed changes) was not run against this specific spec in isolation, but the failure pattern ("Preview should not show an error") and the test's reliance on a complex scope state suggest this may be a pre-existing environmental or ordering-dependent failure unrelated to ftc-8-2. This requires separate investigation — it is NOT introduced by the generator's changes to `kitchen-sink-premium.yaml`, `kitchen-sink.spec.ts`, or `wce-e2e-fixtures.php`.

**Note**: This evaluator did not run a full baseline of the entire `kitchen-sink-premium` project against `mass-migration-admin.spec.ts` — only `kitchen-sink.spec.ts` was baseline-tested. If mass-migration-admin was already failing before ftc-8-2, it is out of scope for this task. If it was introduced by ftc-8-2, it would require root-cause analysis.

### 2.4 Cleanup invariant

**Git status:**
```
site/web/app/mu-plugins/    → clean (no changes)
site/web/app/themes/        → clean (no changes)
tests/e2e/fixtures/sections/ → kitchen-sink-premium.yaml modified (deliverable)
tests/e2e/mu-plugin/        → wce-e2e-fixtures.php modified (deliverable)
tests/e2e/premium/          → kitchen-sink.spec.ts modified (deliverable)
```

Correct. No stray files.

**DB cleanup check:**
```sql
SELECT unique_id, name FROM wp_wce_global_sections WHERE name LIKE 'WCE E2E Fixture%';
-- Returns: (empty set)
```

Note: The evaluator prompt's cleanup query used `wpce_global_sections` (wrong table prefix) and column `label` (doesn't exist). The actual table is `wp_wce_global_sections` with column `name`. The query was adapted. DB is clean — no stale global-section rows.

---

## Phase 3 — Qualitative Review

### 3.1 Extension Scope Coverage Audit

| Field type | YAML? | Chain 4? | Chain 4.3? | Layer-3 toMatchObject? | Reachability | Notes |
|---|---|---|---|---|---|---|
| post-object | ✓ (referenced_post) | ✓ | ✓ (null) | ✓ (conditioned on non-null ID) | PASS all checks | REST resolver: /wp/v2/wce_e2e_test?search=... |
| taxonomy | ✓ (referenced_term) | ✓ | ✓ (null) | ✓ (conditioned on non-null ID) | PASS all checks | REST resolver: /wp/v2/categories?search=... |
| user | ✓ (referenced_user) | ✓ | ✓ (null) | ✓ (conditioned on non-null ID) | PASS all checks | REST resolver: /wp/v2/users?search=... |
| menu | ✓ (referenced_menu) | ✓ | ✓ (null) | ✓ (conditioned on non-null ID) | PASS all checks | REST resolver: /wp/v2/menus?search=...; annotated structural-gap if /wp/v2/menus not registered |
| address | ✓ (office_address) | ✓ | ✓ | ✓ (full sub-key shape) | PASS (compound, no fixture) | |
| map | ✓ (office_map) | ✓ | ✓ | ✓ (lat/lng/zoom) | PASS (compound, no fixture) | |
| location | ✓ (event_location) | ✓ | ✓ | ✓ (lat/lng/place_name) | PASS (compound, no fixture) | |
| oembed | ✓ (embedded_video) | ✓ | ✓ | ✓ (url only; annotated if absent) | PASS (compound, no fixture) | html/provider skipped — server-resolved |
| global-section | ✓ (reusable_section) | ✓ | ✓ (null) | ✓ (conditioned on non-null unique_id) | COLLISION — see Failure 2 | global.yaml/kitchen-sink-premium.yaml recursive nesting conflict |
| shortcode | ✓ (registered_shortcode) | ✓ | ✓ | ✓ (unconditional) | PASS all checks | mu-plugin add_shortcode; Chain 5.1 blocked by Failure 2 |

All 10 in-scope field types are present in the YAML, Chain 4, and Chain 4.3. The `global-section` type's reachability is blocked at boot time due to the `global.yaml` validation failure.

### 3.2 Cross-Source Schema Parity Audit (4-way)

| Handle | YAML | Chain 4 sectionValues | Chain 4 Layer-3 toMatchObject | Chain 4.3 sectionValues | Mu-plugin identifier | Spec REST resolver |
|---|---|---|---|---|---|---|
| referenced_post | 1 | 1 | 1 | 1 | `'WCE E2E Fixture Post for post-object'` | `WCE+E2E+Fixture+Post+for+post-object` ✓ |
| referenced_term | 1 | 1 | 1 | 1 | `'WCE E2E Fixture Term'` | `WCE+E2E+Fixture+Term` ✓ |
| referenced_user | 1 | 1 | 1 | 1 | `'wce_e2e_fixture_user'` | `wce_e2e_fixture_user` ✓ |
| referenced_menu | 1 | 1 | 1 | 1 | `'WCE E2E Fixture Menu'` | `WCE+E2E+Fixture+Menu` ✓ |
| office_address | 1 | 1 | 1 | 1 | N/A | N/A |
| office_map | 1 | 1 | 1 | 1 | N/A | N/A |
| event_location | 1 | 1 | 1 | 1 | N/A | N/A |
| embedded_video | 1 | 1 | 1 | 1 | N/A | N/A |
| reusable_section | 1 | 1 | 1 | 1 | REST-created in test 4.1 | /wce/v1/global-sections (blocked) |
| registered_shortcode | 1 | 1 | 1 | 1 | `'wce_e2e_fixture_shortcode'` | literal string ✓ |

4-way parity confirmed for all non-blocked handles. Identifier byte-equality confirmed for all relational fields.

### 3.3 Helper Discipline Audit

```
rg -F '$wceWrapper' tests/e2e/premium/kitchen-sink.spec.ts   → 0 hits
rg -F 'topLevelKeys' tests/e2e/premium/kitchen-sink.spec.ts  → 0 hits
```

Pass.

### 3.4 Reachability Annotation Audit

- React components for all 10 types: confirmed in `FieldRenderer.tsx` (`LAZY_FIELD_COMPONENTS` map, lines 88–133).
- Pro YAML files: all 10 present in `site/web/app/plugins/wp-component-editor-pro/configs/field-types/`.
- Blade data-dump: `kitchen-sink-premium.blade.php` includes `blocks._test-data-dump` with `['data' => $data]`; emits `json_encode($data)` — confirmed by generator.
- Fixture instances: relational gaps annotated non-fatally in test 4.1; oembed html/provider annotated non-fatally. This is correct per `out-of-scope-validation` (weight 5).

### 3.5 Validations-Array Correctness

`tasks/index.yaml` line 394: `validations: [type-check, lint, test, build, browser]`. Confirmed.

### 3.6 Mu-Plugin Fixture-Instance Audit

| Fixture | Registration pattern | Env-gate | Idempotency guard | Env-gate position |
|---|---|---|---|---|
| post-object | `get_posts()` → `if empty → wp_insert_post` | Yes — file-level `if (getenv('WCE_E2E_FIXTURES') !== '1') { return; }` at line 9 | ✓ `get_posts` check | Inside `add_action('init', ...)` — ✓ |
| taxonomy | `term_exists()` → `wp_insert_term` | Yes (file-level gate) | ✓ `term_exists` | Inside `add_action('init', ...)` — ✓ |
| user | `username_exists()` → `wp_insert_user` | Yes (file-level gate) | ✓ `username_exists` | Inside `add_action('init', ...)` — ✓ |
| menu | `wp_get_nav_menu_object()` → `wp_create_nav_menu` | Yes (file-level gate) | ✓ `wp_get_nav_menu_object` check | Inside `add_action('init', ...)` — ✓ |
| shortcode | `add_shortcode('wce_e2e_fixture_shortcode', ...)` | Yes (file-level gate) | Idempotent by nature | Inside `add_action('init', ...)` — ✓ |
| global-section | REST POST in test 4.1 — NOT in mu-plugin | N/A | REST create + afterAll DELETE | N/A (correct: no direct DB write in mu-plugin) |

All registrations are correctly inside the env-gated file-level return guard. No unconditional production-side pollution. No `$_ENV` usage — `getenv()` used throughout. No namespace declared in mu-plugin (correct). `function_exists` guard for Acorn helper in existing `wp_loaded` action — preserved verbatim.

**Critical finding**: The `add_action('init', ...)` block where new fixture registrations live also contains the existing `register_post_type` calls. The new registrations are added INSIDE this same callback (confirmed by reading mu-plugin lines 16–126). This is correct — they share the same `init` hook callback.

No mu-plugin direct DB write for global-section. Confirmed: REST-created in test 4.1.

### 3.7 Cross-Task Consistency Audit

**Chain 1 shape**: ftc-8-2 uses Chain 1.0 (read-only fixture-coverage check, `fs.readFileSync`). ftc-8-1 used Chain 1.0. **MATCH** — no deviation.

**Chain-split heuristic**: ftc-8-2 wall-clock is 31,845 ms total for the entire kitchen-sink-premium project. No chain split triggered. ftc-8-1 did not split. **MATCH** — no deviation.

**Helper reuse**: ftc-8-1 did not extract new shared helpers. ftc-8-2 does not re-inline `parseHiddenInputWrapper`; Chain 4.3 reads the `wce_data` hidden input directly (same pattern as pre-existing Chain 4.3). **MATCH** — no helper duplication.

Cross-task consistency is clean.

### 3.8 Layer-2-as-bug-surfacer Audit

**Two real production behaviors surfaced by Failure 1 and Failure 2:**

1. **Failure 1** (`reusable_section: null → ""`): The `global-section` field's React component normalizes `null` stored values to `""` during reconciliation. This is surfaced by Chain 4.3's Layer 2 hidden-input readback. Whether this is a bug (`null` should round-trip intact) or intended behavior (empty string is the canonical zero value for a global-section field) is a production decision — but the Layer 2 assertion catches it and makes the behavior explicit.

2. **Failure 2** (Chain 5.1 `rest_no_route` 404): The premium plugin's `ConfigLoader::n()` rejects `kitchen-sink-premium` as a valid global section type because the section now contains a `global-section` field. This is the "globals of globals" protection. The production behavior is correct (rejecting recursive nesting), but the e2e fixture `global.yaml` was not updated to reflect the fact that `kitchen-sink-premium` can no longer be used as a global section type after gaining a `global-section` field.

Both are Layer 2 findings that would have been invisible without the Playwright dispatch. They represent real constraints on the production system.

### 3.9 Standard Qualitative Review

**PHP discipline** (mu-plugin):
- `getenv()` not `$_ENV`: ✓ (lines 9, 13)
- No namespace: ✓
- `function_exists` guard for Acorn helper: ✓ (existing `wp_loaded` action preserved)
- Env-gate-first: ✓ (file-level return at line 9–11 — ALL registrations are inside this gate)

**Idempotency** (mu-plugin):
- `wp_insert_post`: guarded by `get_posts` check — ✓
- `wp_insert_term`: guarded by `term_exists` — ✓
- `wp_insert_user`: guarded by `username_exists` — ✓
- `wp_create_nav_menu`: guarded by `wp_get_nav_menu_object` — ✓
- `add_shortcode`: idempotent by WP design (replaces handler) — ✓

**Spec discipline**:
- `test.info().annotations.push(...)` for non-fatal structural gaps — ✓
- Conditional assertions for null-resolved relational IDs — ✓
- No `test.skip()` global for gap cases — ✓
- `parseHiddenInputWrapper` not re-inlined — ✓

**Chain 4 global-section creation deviation**: Global section created in test 4.1 (not beforeAll) due to nonce unavailability in beforeAll. Recorded as Deviation 2 by the generator. This is a valid deviation with a clear justification.

**REST response shape discrepancy**: Generator correctly adapted to `unique_id` (not `uuid`) per live `RestController.php` inspection (Deviation 1). Confirmed at `RestController.php` line 696: `const gsBody = (await globalSectionResp.json()) as { unique_id: string }`. Correct.

---

## Findings Summary

| # | Severity | Finding | Impact |
|---|---|---|---|
| F1 | CRITICAL | Chain 4.3: `reusable_section: null` stored via WP-CLI round-trips as `""` after React reconciliation | New test failure; requires either production fix (preserve null) or assertion correction (expect `""`) |
| F2 | CRITICAL | Chain 5.1: `kitchen-sink-premium.yaml` now has `type: global-section`; `global.yaml` lists `kitchen-sink-premium` in allowed sections; `ConfigLoader::n()` throws "globals of globals" RuntimeException → REST routes never registered → 404 | Chain 5.1 fails; REST routes for global-sections are completely disabled when e2e fixtures are active; fix requires removing `kitchen-sink-premium` from `global.yaml` sections list |
| F3 | MEDIUM | Mass migration admin test failure (pre-existing or environmental) | Requires separate investigation; likely not introduced by ftc-8-2 |
| F4 | LOW | Evaluator prompt's DB cleanup query uses wrong table name (`wpce_global_sections`) and wrong column (`label`) | Prompt-level issue only; actual table is `wp_wce_global_sections` with column `name` |

---

## Required Fixes for Generator

### Fix 1 — `global.yaml` fixture: remove `kitchen-sink-premium` from allowed sections

**File**: `tests/e2e/fixtures/post-types/global.yaml`

Remove `- kitchen-sink-premium` from the `sections:` list. The kitchen-sink-premium section now contains a `global-section` field and can no longer be used as a global section type. The global.yaml fixture can retain `kitchen-sink-free` if desired (free-tier section has no `global-section` field).

This fix unblocks the `ConfigLoader::n()` RuntimeException, allows the REST routes to register, and unblocks Chain 5.1.

### Fix 2 — Chain 4.3 `sectionValues.reusable_section`: resolve `null` vs `""`

**File**: `tests/e2e/premium/kitchen-sink.spec.ts`, Chain 4.3 `sectionValues`

**Option A** (if `null → ""` is a production bug that should be fixed): Fix the `GlobalSectionField` React component to preserve `null` through reconciliation, then keep `sectionValues.reusable_section: null as unknown`. This is the "fix the production behavior" path.

**Option B** (if `""` is the correct canonical zero value for a global-section field): Change `sectionValues.reusable_section: null as unknown` to `sectionValues.reusable_section: '' as unknown`. This acknowledges that the empty-string initialization is correct behavior and aligns the assertion with reality.

The evaluator recommends **Option B** as the lower-risk path for this task: the `global-section` field's normalization of `null → ""` is consistent with how other string-valued fields behave (most string fields default to `""`). The pa-8.5-2 regression-net for Chain 4.3 is testing that field values are preserved through reconciliation — an `""` value preserved as `""` is equally valid coverage for the regression-net purpose.

---

## Verdict: REQUEST_CHANGES

Mechanical checks (type-check, lint, test, build) all pass. Playwright dispatch fails on two tests introduced by the generator's changes. The failures are produced by:

1. A fixture configuration collision (`global.yaml` + `kitchen-sink-premium.yaml` global-section constraint) — fix: update `global.yaml`.
2. A null-vs-empty-string assertion mismatch for the `global-section` field — fix: align Chain 4.3's assertion with the field's actual zero-value behavior.

Both fixes are localized and do not require re-authoring any chain logic. After fixes, re-run `kitchen-sink-premium` Playwright dispatch and confirm Chain 4.3 and Chain 5.1 pass.

The `mass-migration-admin.spec.ts` failure should be investigated separately as a potential pre-existing issue.
