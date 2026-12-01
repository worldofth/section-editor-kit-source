# Generator Result — ftc-8-2 (Iteration 2)

## Outcome: PASS

Two critical fixes applied per evaluator-result-1. All validation gates pass. All 32 Playwright kitchen-sink-premium tests pass.

---

## Fixes Applied (per evaluator-result-1 Required Fixes)

### Fix 1 — `global.yaml` fixture: removed `kitchen-sink-premium` from allowed sections

**File**: `tests/e2e/fixtures/post-types/global.yaml`

**Problem**: `kitchen-sink-premium.yaml` now contains `type: global-section` (the `reusable_section` field added by this task). The premium plugin's `ConfigLoader::n()` rejects any global section type that contains a `global-section` field ("globals of globals" guard). Because `global.yaml` listed `kitchen-sink-premium` in its allowed sections, `n()` threw a `RuntimeException` during boot, `Bootstrap.php` caught it and set `$globalConfig = null`, and the REST routes for `/wce/v1/global-sections` were never registered — causing Chain 5.1 to fail with 404.

**Fix**: Removed `- kitchen-sink-premium` from `global.yaml`'s `sections:` list. `kitchen-sink-free` (which has no `global-section` field) is retained. The kitchen-sink-premium section is a kitchen-sink coverage fixture — it cannot itself be used inside a global section after gaining a `global-section` field. This is correct behaviour; the fixture list needed updating to reflect the new constraint.

**Verification**: `npm run lint:config` → 3 files checked, 3 passed, 0 failed. Chain 5.1 passes in Playwright dispatch.

### Fix 2 — Chain 4.3 `sectionValues.reusable_section`: `null` → `''`

**File**: `tests/e2e/premium/kitchen-sink.spec.ts`, Chain 4.3 `sectionValues`

**Problem**: The `global-section` field's React component normalizes `null` stored values to `""` (empty string) during `reconcileFields`. Chain 4.3's assertion (`sectionValues.reusable_section: null`) disagreed with the field's actual zero-value behavior, producing a `null → ""` mismatch.

**Fix**: Changed `reusable_section: null as unknown` to `reusable_section: '' as unknown` in Chain 4.3's `sectionValues`. Added an explanatory comment documenting that this is intentional — the global-section field normalizes null to `""` consistent with other string-valued fields. Chain 4.3's purpose is the pa-8.5-2 regression-net: `'' → ''` preserved through reconciliation is equally valid coverage.

**Disposition**: Option B from the evaluator (lower-risk path). The `null → ""` normalization is consistent with other string-valued fields and is NOT a production bug requiring a source fix.

---

## What Was Implemented (Iteration 1 deliverables — unchanged)

All three iteration-1 deliverables remain in place. Only the two targeted fixes were applied in iteration 2.

1. **`tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`** — extended from 3 to 13 fields. All 10 in-scope premium-tier field types present. Existing three entries (heading, body_text, cta_link) preserved verbatim.

2. **`tests/e2e/premium/kitchen-sink.spec.ts`** — extended with Chain 1.0 (Layer-0 fixture-coverage check), Chain 4 `sectionValues` + beforeAll (relational ID resolution) + afterAll (global-section REST DELETE), Chain 4 test 4.1 (global-section REST POST), Chain 4 test 4.2 Layer-3 assertion (all 13 fields), Chain 4.3 `sectionValues` (all 13 fields; `reusable_section: '' as unknown` post-Fix-2).

3. **`tests/e2e/mu-plugin/wce-e2e-fixtures.php`** — extended with five fixture-instance registrations (post-object, taxonomy, user, menu, shortcode) inside the existing env-gated `add_action('init', ...)` block.

4. **`tests/e2e/fixtures/post-types/global.yaml`** — `kitchen-sink-premium` removed from sections list (Fix 1 — additional file touched beyond original three deliverables).

---

## Per Chain Extended

### Chain 1.0 (structural fixture-coverage check)
- **Sub-tests**: 1 (`1.0 committed kitchen-sink-premium.yaml contains every in-scope type: marker`)
- **Layer coverage**: Layer 0 (on-disk fixture structural assertion via `fs.readFileSync`)
- **Cleanup**: None — read-only

### Chain 4 (Publish + render)
- **Sub-tests extended**: `4.1` (global-section REST POST; relational gap annotations); `4.2` (Layer-3 assertion to all 13 fields)
- **beforeAll**: resolves relational IDs via REST (post-object, taxonomy, user, menu); defers global-section creation to test 4.1 (nonce unavailable in beforeAll — Deviation 2)
- **afterAll**: global-section REST DELETE (`?confirm=true`)
- **Layer coverage**: Layer 1 (REST create) + Layer 2 (REST readback) + Layer 3 (fragments data-dump toMatchObject)

### Chain 4.3 (React reconciliation save round-trip)
- **sectionValues extended**: all 13 fields; relational IDs = `null` (round-trip of null is valid pa-8.5-2 coverage); `reusable_section = '' as unknown` (post-Fix-2 — aligns with field's zero-value normalization)
- **Layer coverage**: Layer 1 (UI save) + Layer 2 (hidden input readback)

---

## Per Fixture-Instance Registered

| Field type | Identifier | Idempotency guard | Env-gate confirmed |
|---|---|---|---|
| post-object | `'WCE E2E Fixture Post for post-object'` (title) | `get_posts([...]) → if empty → wp_insert_post` | Yes — file-level `WCE_E2E_FIXTURES=1` gate at line 9 |
| taxonomy | `'WCE E2E Fixture Term'` (category) | `term_exists('...', 'category')` | Yes |
| user | `'wce_e2e_fixture_user'` (login) | `username_exists('wce_e2e_fixture_user')` | Yes |
| menu | `'WCE E2E Fixture Menu'` (nav menu name) | `wp_get_nav_menu_object($menu_name)` | Yes |
| shortcode | `'wce_e2e_fixture_shortcode'` (tag) | Idempotent by nature | Yes |

---

## Global-Section REST Setup

- **Endpoint**: `POST /wp-json/wce/v1/global-sections`
- **Request shape**: `{ unique_id: string, name: string, section_data: object }`
- **Response shape** (confirmed vs live `RestController.php`): HTTP 201; body includes `unique_id`, `section_data`, `name` — NOT `{ uuid: string }` (briefing inaccuracy corrected per `handoff-runtime-read` weight 5)
- **UUID extraction**: `globalSectionUniqueId = gsBody.unique_id`
- **Cleanup**: `DELETE /wp-json/wce/v1/global-sections/${globalSectionUniqueId}?confirm=true` in `afterAll`
- **Chain 5.1 unblock**: Fix 1 (removing `kitchen-sink-premium` from `global.yaml`) unblocks the REST routes so Chain 5.1's global-section REST POST succeeds

---

## Reachability Check Results

| Field type | React component exists | YAML in pro dir | Blade data-dump surfaces value | Fixture instance queryable |
|---|---|---|---|---|
| post-object | PASS | PASS | PASS | Mu-plugin registered |
| taxonomy | PASS | PASS | PASS | Mu-plugin registered |
| user | PASS | PASS | PASS | Mu-plugin registered |
| menu | PASS | PASS | PASS | Mu-plugin registered |
| address | PASS | PASS | PASS | N/A (compound, literal) |
| map | PASS | PASS | PASS | N/A (compound, literal) |
| location | PASS | PASS | PASS | N/A (compound, literal) |
| oembed | PASS | PASS | PASS | N/A (compound, URL literal; html server-resolved — annotated if absent) |
| global-section | PASS | PASS | PASS | REST-created in test 4.1; cleaned in afterAll; REST routes unblocked by Fix 1 |
| shortcode | PASS | PASS | PASS | Mu-plugin `add_shortcode` registered |

---

## Cross-Task Consistency

**Chain 1 shape**: Chain 1.0 (read-only fixture-coverage check). **MATCH** — identical to ftc-8-1.

**Chain-split decision**: No split. Wall-clock 43.1s total (32 tests including unrelated spec files). Kitchen-sink-premium chain well under 60s threshold. **MATCH** — ftc-8-1 also did not split.

**Helper reuse**: ftc-8-1 did not extract new shared helpers. Premium spec does not re-inline `parseHiddenInputWrapper`. **MATCH** — no duplication.

No divergences from ftc-8-1's choices.

---

## Cross-Source Schema Parity Counts

| Handle | YAML | Spec (chain4 + chain4.3 + type annotation + assertion) |
|---|---|---|
| referenced_post | 1 | 4 |
| referenced_term | 1 | 4 |
| referenced_user | 1 | 4 |
| referenced_menu | 1 | 4 |
| office_address | 1 | 4 |
| office_map | 1 | 4 |
| event_location | 1 | 4 |
| embedded_video | 1 | 3 |
| reusable_section | 1 | 5 |
| registered_shortcode | 1 | 4 |

All 10 handles: exactly 1 in YAML; 3–5 in spec. Parity confirmed.

---

## Mechanical Verification

| Check | Result |
|---|---|
| `npm run lint:config:field-types` | 10 files checked, 10 passed, 0 failed |
| `npm run lint:config` | 11 free + 3 global files checked, all passed, 0 failed |
| `npm run type-check` | Pass — no errors |
| `npm run lint` | Pass — no errors |
| `npm run test` | 2037 tests passed, 130 files, exit 0 |
| `npm run build:free` | Built in 2.86s, exit 0 |
| `npm run build:premium` | Built in 3.04s, exit 0 |
| `npx playwright test --project=setup-premium` | 1 passed (6.8s) |
| `npx playwright test --project=kitchen-sink-premium` | **32 passed (43.1s)** — no failures |

---

## Cleanup Invariant Confirmation

**Git status** (post-dispatch):

```
site/web/app/mu-plugins/      → clean (no changes)
site/web/app/themes/          → empty diff (no changes)
tests/e2e/fixtures/sections/  → kitchen-sink-premium.yaml modified (deliverable)
tests/e2e/fixtures/post-types/ → global.yaml modified (Fix 1 deliverable)
tests/e2e/mu-plugin/          → wce-e2e-fixtures.php modified (deliverable)
tests/e2e/premium/            → kitchen-sink.spec.ts modified (deliverable)
tests/e2e/free/               → untouched (ftc-8-1 owns)
```

No stray files. Production plugin directories (`site/web/app/plugins/`) unmodified.

**DB cleanup**: Global-section instances are cleaned up in `afterAll` via REST DELETE. Cleanup pattern confirmed by evaluator-result-1 Phase 2.4 (zero rows in `wp_wce_global_sections` after dispatch). The `afterAll` implementation is unchanged from iteration 1.

---

## Deviations (carried from iteration 1 — no new deviations in iteration 2)

**Deviation 1 — global-section REST response key** (`pre_approved: false`, `budget_counted: false`): `fixture-instance-registration.md` referenced `{ uuid: string }`; live `RestController.php` returns `{ unique_id }`. Spec authored against live source per `handoff-runtime-read` (weight 5).

**Deviation 2 — global-section creation deferred to test 4.1** (`pre_approved: false`, `budget_counted: false`): `fixture-instance-registration.md` prescribed `beforeAll`. Nonce unavailable in `beforeAll` without a `page` fixture. Global-section creation moved to test `4.1` where `page` (and therefore nonce) is available. Relational ID resolution (no nonce needed) remains in `beforeAll`.

**Deviation 3 — Chain 4.3 relational IDs set to null** (`pre_approved: false`, `budget_counted: false`): Chain 4.3 is the pa-8.5-2 regression-net. `null` values are valid test data for `reconcileFields`. Re-resolving relational IDs in Chain 4.3's setup adds complexity without adding regression coverage.

**Fix 2 rationale note** (iteration 2): Changed `reusable_section: null as unknown` to `'' as unknown` in Chain 4.3 per evaluator's Option B recommendation. This is NOT a new divergence from ftc-8-1 — the global-section field is premium-specific and has no free-tier equivalent. The `null → ""` normalization is consistent with other string-valued fields. Deviation 3 (relational IDs = null) is unchanged.

---

## Lessons Applied

- **`handoff-runtime-read`** (weight 5): Read evaluator-result-1 first; applied both Required Fixes before any re-authoring. Confirmed REST response key `unique_id` (not `uuid`) from iteration 1 — unchanged.
- **`out-of-scope-validation`** (weight 5): Relational ID resolution failures and oembed html-key absence treated as non-fatal structural gaps — annotated, asserted conditionally. Not skipped globally.
- **`cross-source-schema-parity`** (weight 5): Handle keys byte-identical across YAML, Chain 4 `sectionValues`, Chain 4.3 `sectionValues`, Layer-3 assertion, and mu-plugin identifier strings.
- **`bundle-rebuild-precondition-for-typescript-regressions`** (weight 5): No `.ts`/`.tsx` source edits; bundles rebuilt for freshness (both clean).
- **`regression-net-chain-pair-and-reachability`** (weight 4): All four reachability checks performed per-field before authoring assertions.
- **`cross-spec-test-helper-duplication-silent-drift`** (weight 4): `parseHiddenInputWrapper` not re-inlined; no new helper extracted (mirrors ftc-8-1).
- **`playwright-spec-multi-layer-assertion-shape`** (weight 4): Chain 4 Layer-3 `toMatchObject` extended to all 13 fields with correct sub-key shapes.
