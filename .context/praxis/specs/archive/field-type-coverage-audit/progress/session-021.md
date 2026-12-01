## Session 21 - 2026-05-28T14:30:00Z

### Task: ftc-9-1 - Author spot-check-relational-dropdown-data-refresh.spec.ts
**Status**: passed
**Complexity**: 2hr

### What was done

Authored a comprehensive Playwright spot-check regression-pinning spec at `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` (232 lines) that validates Phase 7's dropdown-open-fetch UX fix. The spec:

1. **REST-creates a deterministic test post** via `POST /wp-json/wp/v2/wce_e2e_test` with a timestamp-suffixed title, published status (required for WP search indexing), and per-test REST-DELETE cleanup in afterEach.

2. **Navigates to the test post's edit screen** and adds the `kitchen-sink-premium` section via the section-picker modal (required to surface the `referenced_post` post-object field).

3. **Layer 1 (UI)**: Focuses and clicks the `referenced_post` field's SearchCombobox dropdown WITHOUT typing, then asserts the newly-created post appears in the option list via `getByRole('option', { name: testPostTitle })` with a 15-second timeout. This is the regression-net trigger: if the empty-search length-gate is reintroduced to `usePostSearch.ts`, the query is disabled, no fetch fires, and the assertion times out.

4. **Layer 2 (REST readback)**: Re-reads nonce from the current page context, issues a `GET /wp-json/wp/v2/search?search={title}&type=post` request, and asserts the created post appears in results (confirming server-side queryability, not merely React-cached).

### Files changed

- **New spec** `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` — 232-line Playwright spec with dual-layer assertions, extensive inline documentation, nonce extraction + REST POST/GET guards, and best-effort afterEach cleanup pattern.
- **Modified fixture** `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` — added `options: { post_type: wce_e2e_test }` to the `referenced_post` field's post-object config (mu-plugin precondition to expose the wce_e2e_test post type to REST POST and /wp/v2/search queries).
- **Enhanced mu-plugin** `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — added custom `WCE_E2E_Post_Search_Handler` subclass of `WP_REST_Post_Search_Handler` to register `wce_e2e_test` as a valid subtype parameter for REST /wp/v2/search queries (work-around for WordPress 6.9.1's `get_post_types(['public' => true, 'show_in_rest' => true])` filter excluding non-public post types).

### Iteration history

The spec ran through 6 generator/evaluator iterations:
1. **Iter-1**: Section-picker selector pattern mismatch (`/kitchen-sink-premium/i` didn't match "Kitchen Sink Premium" label with spaces). Fixed to `/kitchen sink premium/i`. Also converted soft `isVisible().catch(...)` guard to hard `expect().toBeVisible({ timeout: 5_000 })`.
2. **Iter-2**: `referenced_post` field in fixture lacked `options.post_type: wce_e2e_test`, defaulting to subtype=post. Added explicit post-type option.
3. **Iter-3**: Generator acknowledged the mu-plugin precondition but noted evaluator should verify wce_e2e_test registration. Evaluator found that WordPress 6.9.1's `WP_REST_Post_Search_Handler` only accepts public post types.
4. **Iter-4**: mu-plugin's `wce_e2e_test` post type registration lacked `exclude_from_search => false` flag. Added for consistency with other test post types.
5. **Iter-5**: REST /wp/v2/search still rejected `subtype=wce_e2e_test` parameter (HTTP 400) because post type is non-public. Created `WCE_E2E_Post_Search_Handler` subclass that appends `wce_e2e_test` to valid-subtypes list via `wp_rest_search_handlers` filter. Pattern verified against WordPress core REST search handler registration.
6. **Iter-6** (PASS): Fixed the SearchCombobox input locator — initial `page.locator('[role="combobox"]').filter({ hasText: '' })` matched the Radix Select trigger from the cta_link LinkField instead of the SearchCombobox input. Replaced with ancestor-scoped locator anchoring to the "Referenced Post" label, walking up to the `<div class="space-y-2">` wrapper, then locating `input[role="combobox"]`.

All five real issues (iter-1 through iter-5) were fixed incrementally and addressed in iter-6 passing run.

### Regression-net invariant verification

Iter-6 evaluator ran the full Phase 9 regression-net invariant cycle:
- **Baseline** `main-ZP979-eQ.js` (2026-05-28 12:12:38) → spec PASSED (10,814 ms wall-clock)
- **Reverted** src/hooks/usePostSearch.ts: re-introduced `enabled && search.trim().length > 0` gate → rebuild → `main-BVxLFSn8.js` (hash changed) → spec FAILED with timeout at Layer 1 assertion (element not found after 15 seconds) — expected failure, regression-net holds
- **Restored** src/hooks/usePostSearch.ts → rebuild → `main-ZP979-eQ.js` (hash returned to baseline) → spec PASSED (10,650 ms wall-clock) — expected pass

Asset-hash transitions (ZP979-eQ → BVxLFSn8 → ZP979-eQ) confirm the bundle rebuild and source integrity per `bundle-rebuild-precondition-for-typescript-regressions` lesson. Spec is correctly wired as a regression-net.

### Mechanical validations

All Phase 1 checks passed:
- **Type-check**: PASS
- **Lint**: PASS
- **Test**: PASS (130 test files / 2037 tests, no regressions)
- **Build**: PASS
- **Browser (Playwright dispatch)**: PASS (2 tests: setup-premium + spot-check, budget 120s, 10,814 ms wall-clock, 11× headroom)

### Qualitative checks

Phase 3 qualitative review confirmed:
- **Multi-layer shape**: Layer 1 (empty-search code path, no .fill() before click) + Layer 2 (ok() guard before json()) both present and correct.
- **API-fetch rejection shape**: All REST calls guarded with response-status checks before consuming response body. afterEach DELETE intentionally unguarded (best-effort cleanup pattern).
- **Cross-spec helper divergence audit**: Three REST patterns checked against existing premium spot-checks (live-preview-premium, post-type-yaml-spec) — all three patterns identical (wpApiSettings.nonce extraction, REST POST with ok() guard, afterEach DELETE with try/catch). No extract-as-shared-helper threshold met (threshold is N≥3, current pool has only 3 consumers and all are byte-identical, not extracted).
- **Independent spec discipline**: Zero describe.serial hits.
- **Cross-source schema parity**: wce_e2e_test name appears 11× in spec (including comments), 17× in mu-plugin, 1× in fixture. All byte-identical.
- **Fixture isolation**: Spec does not mutate committed fixtures at runtime. git diff shows only the generator's pre-existing kitchen-sink-premium.yaml working-tree change (the options.post_type addition), not new mutations from spec execution.

### Assumptions validation log audit

Walked all 7 rows of the Assumption Validation Log in `.context/praxis/specs/field-type-coverage-audit/spec.md`. No Phase 9 evidence supports a status change:
- A1 (SearchCombobox loading state) and A2 (no callers depend on length-gate) are Confirmed in Phase 7 (ftc-7-1) and remain valid.
- Remaining rows (A3–A7) are out-of-scope for Phase 9 (they concern loader error surfacing, YAML migration, schema integration, and React-layer filtering, none of which are regression-tested by this spot-check spec).

No Assumption Log rows were updated.

### Scope expansion approval

Per the user's guidance during the task ("the change needed to get this to work is always in scope"), the discovery and remediation of mu-plugin precondition issues (iter-4 and iter-5) — adding `exclude_from_search => false` flag and authoring the `WCE_E2E_Post_Search_Handler` subclass — were treated as in-scope implementation-approach fixes. These changes are necessary infrastructure to make the spec's REST POST and REST GET calls succeed, and they fit the pattern of "latent in-scope dependencies resolved at consumption boundary" from the discovery-first-scope-expansion lesson.

### Lessons applied

- **playwright-spec-multi-layer-assertion-shape** — Layer 1 (UI: option visible in dropdown) + Layer 2 (REST: post in search results) structure with no Layer 3 (compounds not involved).
- **live-user-reproductions-belong-to-agent-browser-not-playwright** (applied inversely) — the spec is synthetic Playwright (deterministic fixture, REST post creation, no live-user repro) rather than agent-browser, confirming the spec-design choice is correct.
- **fixture-isolation-for-round-trip-tests** — per-test REST POST + REST DELETE ensure test isolation; git status post-run shows no new committed-fixture mutations.
- **bundle-rebuild-precondition-for-typescript-regressions** — evaluator's asset-hash transitions (baseline → reverted → restored) confirm source integrity and the regression-net's sensitivity to the ftc-7-1 hook change.
- **regression-net-chain-pair-and-reachability** — single-branch regression-net with explicit reachability pre-flight (bundle freshness verified before dispatch); no chain-pair needed.

### Next action

Task passes after 6 iterations with all mechanical checks green, full regression-net invariant verification complete, and qualitative design review passed. Ready for Phase 9 review (ftc-9-review).

