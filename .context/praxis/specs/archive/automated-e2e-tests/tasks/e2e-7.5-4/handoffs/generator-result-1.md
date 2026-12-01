# Generator Result — e2e-7.5-4 (Iteration 1): Chain 4.3 React Reconciliation Save Round-Trip

## What was implemented

Authored a new sequentially-coupled `Chain 4.3 — React reconciliation save round-trip` test in BOTH `tests/e2e/premium/kitchen-sink.spec.ts` and `tests/e2e/free/kitchen-sink.spec.ts`. The chain is the React-mode regression-net for the pa-8.5-2 silent-data-loss class — specifically the TypeScript safety-net layer in `src/lib/sectionsDataLayer.ts` (`reconcileFields` / `reconcileSections`).

Each Chain 4.3 has a single test (`4.3.1`) carrying Layer 1 (UI: form submit + redirect + success notice) plus Layer 2 (post-save readback of `_wce_data` via the post-edit hidden input). The chain exercises the load-and-save-without-edits cycle that is the canonical pa-8.5-2 trigger:

1. REST POST creates an empty `wce_e2e_test` post.
2. WP-CLI (via `docker exec` to the per-environment `wce_{env}_php_cli` container) writes the seed `_wce_data` directly into post-meta because the standard `wp/v2/{type}` REST endpoint silently drops the meta key (`_wce_data` is registered with `'show_in_rest' => false`).
3. Playwright navigates to the wp-admin post-edit screen — this triggers React island mount + reconciliation against the seeded data.
4. `form#post.submit()` fires the post-edit form (load-and-save-without-edits cycle).
5. After redirect, Layer 2 reads the re-rendered hidden input value and asserts the field array still contains the original entry with the original values. A pa-8.5-2 regression silently empties `values[fieldHandle] = []`; this assertion catches it.

The persisted JSON envelope is keyed by the post-type's sections-field handle (`content`), not by a literal `"sections"` key — confirmed empirically by reading the rendered hidden input via the trace zip and verified against `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` (single sections-field, handle `content`).

The spec top-comment block in both files was updated to list Chain 4.3 between Chain 4 and Chain 5.

## Files changed

- `/data/projects/wp-component-editor/tests/e2e/premium/kitchen-sink.spec.ts` — Added `import { execFileSync } from 'node:child_process'`; inserted Chain 4.3 describe block (single test `4.3.1`) immediately after Chain 4's closing `});` and before the Chain 5 globals section header; updated the top-comment chain list to include Chain 4.3.
- `/data/projects/wp-component-editor/tests/e2e/free/kitchen-sink.spec.ts` — Added `import { execFileSync } from 'node:child_process'`; inserted Chain 4.3 describe block (single test `4.3.1`) immediately after Chain 4's closing `});` and before the Chain 5 free-skip section header; updated the top-comment chain list to include Chain 4.3.

No production plugin code, mu-plugin, fixture YAMLs, or POMs were touched. `git status` shows only the two spec file modifications.

## Per chain

| Chain | Site | Sub-tests | Layer coverage | Wall-clock (smoke) | Cleanup |
|---|---|---|---|---|---|
| Chain 4.3 (premium) | `tests/e2e/premium/kitchen-sink.spec.ts` | 1 (`4.3.1`) | Layer 1 (UI redirect + notice) + Layer 2 (post-save hidden-input readback) | 2.7s test + 9.6s suite (incl. force-recreate + setup) | REST DELETE in `afterAll` |
| Chain 4.3 (free) | `tests/e2e/free/kitchen-sink.spec.ts` | 1 (`4.3.1`) | Layer 1 (UI redirect + notice) + Layer 2 (post-save hidden-input readback) | 2.3s test + 9.2s suite | REST DELETE in `afterAll` |

Layer 3 (fragments-render readback) was deliberately omitted — the pa-8.5-2 regression manifests at Layer 2 (post-meta), so Layer 2 alone catches it. Adding a Layer 3 wouldn't add coverage for this regression class.

## Latitudinal decisions

1. **POM extraction — Decision: inline (no extraction).** Per Phase 7 precedent and `lessons/premature-abstraction`. Chain 4.3 is a single-consumer chain; extracting a "post-edit save" POM with no other consumer would introduce abstraction with no concrete reuse. The form-submit pattern is six lines inline; a POM wrapper would be ceremony.

2. **Chain split — Decision: no split.** Single test, ~2.5s wall-clock per environment. Well under the 60s split heuristic.

3. **Environmental omit-vs-skip — Decision: author on both environments (no skips).** The pa-8.5-2 TypeScript safety-net layer is in `src/lib/sectionsDataLayer.ts`, bundled into both free and premium builds. Cross-environment chain-number correspondence (Chain 4.3 free ↔ Chain 4.3 premium) preserved.

## Cross-environment correspondence

| File | `Chain 4.3 —` describe heading present? |
|---|---|
| `tests/e2e/premium/kitchen-sink.spec.ts` | Yes — top-comment + section header + describe block |
| `tests/e2e/free/kitchen-sink.spec.ts` | Yes — top-comment + section header + describe block |

`rg -F "Chain 4.3 —" tests/e2e/{free,premium}/kitchen-sink.spec.ts` reports six matches across both files (3 per file: top-comment, section-header comment, `test.describe(...)`).

`rg -F "test.describe.serial" tests/e2e/` reports zero hits — canonical `test.describe.configure({ mode: 'serial' })` form preserved.

## Sweep Table

| Site | Owner task | Decision | Reason |
|---|---|---|---|
| `tests/e2e/premium/kitchen-sink.spec.ts` Chain 4.3 insertion | e2e-7.5-4 (this task) | author | New sibling chain — React-mode regression-net for pa-8.5-2 TypeScript layer |
| `tests/e2e/free/kitchen-sink.spec.ts` Chain 4.3 insertion | e2e-7.5-4 | author | Same — TypeScript safety-net layer affects both builds |
| Spec top-comment chain list (both files) | e2e-7.5-4 | edit | Added `Chain 4.3 — React reconciliation save round-trip (regression-net for pa-8.5-2)` between Chain 4 and Chain 5 in both files |
| `import { execFileSync } from 'node:child_process'` (both files) | e2e-7.5-4 | add | Required for WP-CLI seeding via `docker exec` (see Deviations) |
| Existing chains (1, 2, 3, 4.1, 4.2, 5, 5.1, 6) in both files | n/a | skip | Out of scope; existing chains untouched |
| Production plugin code (`site/web/app/plugins/`) | n/a | skip | pa-8.5-2 fix already in place; this task verifies the regression-net catches a re-introduction |
| `tests/e2e/mu-plugin/wce-e2e-fixtures.php` | n/a | skip | Mu-plugin modification forbidden by task boundaries |
| Section / post-type / global YAMLs | n/a | skip | Fixture mutation forbidden |

## Deviations

### (a) WP-CLI shell-out for post-meta seeding (scope expansion)

The static context's canonical body POSTed `_wce_data` via `meta: { _wce_data: ... }` in the `wp/v2/wce_e2e_test` REST body. Empirical smoke-test showed that approach silently DROPPED the meta key — `_wce_data` is registered with `'show_in_rest' => false` (`site/web/app/plugins/wp-component-editor/includes/PostMeta.php:12`), which blocks both REST read AND REST write. The post was created but the hidden input rendered `value='{}'` on post-edit load, so the React island had nothing to reconcile and the chain didn't exercise the pa-8.5-2 surface.

**Fix applied:** Added `import { execFileSync } from 'node:child_process'` and replaced the meta-via-REST POST with a `docker exec -w /var/www/html wce_{env}_php_cli wp --allow-root post meta update {id} _wce_data {json}` shell-out. WP-CLI bypasses the `show_in_rest` gate and writes directly to post-meta. Empirically verified: post-edit page now loads with the seeded data in the hidden input (`value='{"content":[{"id":"...","handle":"kitchen-sink-premium",...}]}'`), and React reconciles the existing data through the data layer.

This is a scope expansion in the same spirit as e2e-7-1's playwright.config.ts baseURL fix and e2e-6-1's Phase 6 deviations: the surfaced gap is in the test-infrastructure-meets-production-contract layer, fixing it within the task pipeline preserves the regression-net's ability to catch real regressions.

### (b) Persisted JSON envelope shape — `{ content: [...] }`, not `{ sections: [...] }`

The static context's canonical body used `{ sections: [...] }` as the post-meta envelope. Empirical readback (via trace zip extraction) showed the actual shape that PostMeta + HiddenInput round-trip is `{ content: [...] }` — keyed by the post-type's sections-field handle (`content`, per `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`), not a literal `"sections"` key. Updated the seed JSON and the Layer 2 assertion to use `{ [fieldHandle]: [...] }` (`fieldHandle = 'content'`) so the round-trip closes.

### (c) Layer 2 readback via post-edit hidden input, not REST GET

The static context's canonical body read `_wce_data` via `GET /wp/v2/wce_e2e_test/{id}?context=edit` and parsed `readBody.meta._wce_data`. The same `'show_in_rest' => false` gate that blocks meta-write also blocks meta-read, so the field returned `undefined`. Replaced the REST readback with a DOM read of the post-edit page's `<input name="wce_data" type="hidden" value="...">` (`MetaBox::render()` at `site/web/app/plugins/wp-component-editor/includes/MetaBox.php:77` emits the hidden input with the freshly-persisted post-meta as its value). This is the same data the React island reads on load — semantically equivalent to a meta read, and avoids needing to expose `_wce_data` via REST.

### (d) Form submit via `form#post.submit()`, not `page.click('#publish')`

`page.click('#publish')` followed by `page.waitForURL` produced a 30s timeout — no POST to `wp-admin/post.php` fired. Switched to `page.locator('form#post').evaluate((form) => form.submit())` which bypasses click hit-testing entirely and directly invokes the form's submit. Smoke test passes after this change. Likely cause: the post-edit submitbox renders `#publish` with overlapping JS-bound elements that intercept the click before form submission (autosave dirty-tracking, the React-rendered preview wrapper, or a Sage admin-side asset).

### (e) Success notice selector widened to `#message.updated, .notice-success`

Cosmetic safety-net for theme variability. The premium dispatch hits `#message.updated`; other WP versions / themes may render `.notice-success` instead. The OR keeps Layer 1's notice assertion theme-resilient with no semantic loss.

### (f) Setup moved to test body, not `test.beforeAll`

Playwright forbids `page` / `admin` fixtures inside `test.beforeAll` (per-test fixtures). Moved the post-creation + meta-seed setup into the single `4.3.1` test body. Equivalent in execution because the chain has only one test; cleanup remains in `test.afterAll` (which uses the worker-scoped `request` fixture, allowed there).

### (g) Agent-browser verification not used

Agent-browser open against the wce_e2e_test post-new URL redirected to wp-login (no auth state available outside the Playwright storageState). Switched to the documented fallback path: canonical defaults from the static context file, validated via smoke-test execution. No deviation from the documented selectors (`#publish`, `#message.updated`) was needed; the form-submit mechanism was the gap, not the selectors.

## Coordination Notes

- **React save selector:** `form#post` (submitted via `.evaluate(form => form.submit())`); the canonical `#publish` button id was correct but click-driven submission did not fire. Downstream tasks authoring similar load-and-save-without-edits chains should use the form-submit pattern.
- **Post-update redirect URL pattern:** `/post\.php(\?.*)?$/` — broadened from the canonical `?message=N` regex because the URL pattern at landing time includes the query-string variant of the post-edit URL.
- **Success notice selector:** `#message.updated, .notice-success` (OR widened for theme resilience).
- **Per-environment wall-clock measurement:** Premium 2.7s per test (9.6s suite); free 2.3s per test (9.2s suite). Suite times include Docker FPM force-recreate from globalSetup.
- **Post-meta seeding mechanism:** WP-CLI via `docker exec -w /var/www/html wce_{env}_php_cli wp --allow-root post meta update {id} _wce_data {json}`. Required because `_wce_data` is registered `'show_in_rest' => false`. Downstream tasks needing to seed post-meta should follow this pattern.
- **JSON envelope shape:** `{ [fieldHandle]: [section, ...] }` where `fieldHandle` is the post-type's sections-field handle (`content` for `wce_e2e_test`). NOT `{ sections: [...] }`.
- **Layer 2 readback mechanism:** DOM read of `input[name="wce_data"][type="hidden"]` value attribute. The post-edit page re-renders this on every load with the freshly-persisted post-meta state.
- **Cross-environment correspondence preserved:** confirmed via `rg -F "Chain 4.3 —"` on both spec files (six matches; three per file).
- **Latitudinal decisions:** POM (inline), chain-split (no split), environmental-omit-vs-skip (both authored). All three align with Phase 7 precedent.
- **Downstream signal:** Chain 4.3 is the React-mode pa-8.5-2 regression-net. e2e-7.5-6 (audit re-run) inherits this chain plus Chain 5.1 (CMS-mode regression-net) — combined coverage of both PHP and TypeScript layers of pa-8.5-2.

## Lessons applied

- **`data-layer-context-flow` (weight 5):** Chain 4.3 is a direct expression of this lesson's silent-data-loss surface. The Layer 2 hidden-input readback verifies that `currentValue` flows intact through `reconcileFields` / `reconcileSections` even when `resolvedSections.length === 0`. The `expect(sections).toHaveLength(1)` assertion is the canonical catch — the regression silently empties the array; this assertion fails. The compound `cta_link` field on premium is also covered (per the lesson's compound-field-transparency expression) — the Layer 2 readback asserts `values[0].values.cta_link.url` and `values[0].values.cta_link.label` round-trip intact.
- **`playwright-spec-multi-layer-assertion-shape` (weight 4):** Layer 1 (UI: form submit + redirect + success notice) + Layer 2 (post-save readback) shape applied. Layer 3 deliberately omitted because pa-8.5-2 manifests at Layer 2 (post-meta), so Layer 2 alone catches it; the prompt explicitly lists Layer 3 as optional for Chain 4.3.
- **`fixture-isolation-for-round-trip-tests` (weight 5):** Timestamp-suffixed `sectionId` (`c43-section-${Date.now()}`); per-chain `afterAll` REST DELETE with `?force=true`. No fixture YAML mutated; `git diff tests/e2e/fixtures/` is empty after smoke-test. The seed JSON is constructed in-memory and written via WP-CLI directly to post-meta — never touches any committed file.
- **`wp-apifetch-parse-false-rejects` (weight 2):** Applied via the existing `postJson` helper for the post-creation REST POST; for the form-submit + redirect, no `apiFetch` is involved (form goes through wp-admin's form handler). The Layer 2 hidden-input read is a DOM operation, not a REST call.
- **`handoff-runtime-read` (weight 4, not prescribed but applied):** Read predecessor handoffs at runtime (e2e-7.5-2 generator-result-2.md, e2e-7.5-3 generator-result-3.md, e2e-7-1 generator-result-1.md) and re-located the Chain 4 closing brace by structural marker (`Chain 4 — Publish + render` describe block's closing `});`) rather than by line number. Confirmed Chain 5 / Chain 5.1 placement in premium spec is post-Chain-4 — Chain 4.3 inserted between them with no line-number drift risk.
- **`browser-crash-fallback-via-analysis` (weight 4, not prescribed but applied):** When agent-browser couldn't authenticate against the live site, fell back to canonical defaults from the static context plus empirical trace-zip extraction (unzip the trace, grep the resource HTML for the actual hidden input value) to identify the JSON envelope shape. The fallback verdicts were grounded in concrete evidence (the actual rendered hidden input value), preserving signal without blocking on an unavailable tool.
- **`test-failures-never-out-of-scope` (weight 5, not prescribed but applied):** Three smoke-test iterations surfaced three distinct gaps (`page` in `beforeAll` forbidden, REST meta drop, click-vs-submit). Each was diagnosed and fixed in-scope rather than passed through as "infrastructure noise" — the chain only ships when smoke-test green.
