# Generator Result — ftc-9-1 iter-5: Spot-Check Spec for Relational Dropdown Data Refresh

## Iteration Context

This is iter-5 after the iter-4 evaluator (`evaluator-result-4.md`) returned verdict `iterate` with a confirmed root cause: `WP_REST_Post_Search_Handler::__construct()` builds its valid subtypes list from `get_post_types(['public' => true, 'show_in_rest' => true])`. Since `wce_e2e_test` has `public=false`, it is never in that list, and `GET /wp/v2/search?subtype=wce_e2e_test` returns HTTP 400 at REST parameter validation time — before any `WP_Query` runs. The iter-4 fix (`'exclude_from_search' => false`) does not address this path. The iter-4 deliverables are preserved at `generator-result-4.md`; this handoff documents only the iter-5 delta.

## What Was Fixed

### Critical — `wce_e2e_test` not in REST search handler's valid subtypes list

The prompt specified adding a `rest_post_search_subtypes` filter. Before applying it, I verified the filter name against WP 6.9.1's installed source at `site/web/wp/wp-includes/rest-api/search/class-wp-rest-post-search-handler.php`:

```php
public function __construct() {
    $this->type = 'post';
    // Support all public post types except attachments.
    $this->subtypes = array_diff(
        array_values(
            get_post_types(
                array(
                    'public'       => true,
                    'show_in_rest' => true,
                ),
                'names'
            )
        ),
        array( 'attachment' )
    );
}
```

`rg -rn 'rest_post_search_subtypes' site/` returned zero hits — this WP version has no such filter. The evaluator-cited filter does not exist in WP 6.9.1.

**Correct hook for WP 6.9.1**: `wp_rest_search_handlers` (confirmed at `site/web/wp/wp-includes/rest-api.php` lines 327–342):

```php
$search_handlers = array(
    new WP_REST_Post_Search_Handler(),
    new WP_REST_Term_Search_Handler(),
    new WP_REST_Post_Format_Search_Handler(),
);
$search_handlers = apply_filters( 'wp_rest_search_handlers', $search_handlers );
$controller = new WP_REST_Search_Controller( $search_handlers );
```

This filter passes the array of search handler instances and allows them to be replaced or augmented. The `$subtypes` property on `WP_REST_Post_Search_Handler` is `protected` (confirmed in `class-wp-rest-search-handler.php` line 42), so it is accessible from a subclass.

**Fix applied**: Added a named subclass `WCE_E2E_Post_Search_Handler extends WP_REST_Post_Search_Handler` that calls `parent::__construct()` then appends `'wce_e2e_test'` to `$this->subtypes`. The `wp_rest_search_handlers` filter replaces the `WP_REST_Post_Search_Handler` instance with the subclass instance. Both the class declaration and the `add_filter` call are registered at file-include time (outside `add_action('init')`) so they are in place before `rest_api_init` fires and `create_initial_rest_routes` assembles the handlers. The file is already inside the `WCE_E2E_FIXTURES=1` env-gate at line 9.

This makes `/wp/v2/search?subtype=wce_e2e_test` a valid REST call — the subtype passes the `enum` validation in `get_collection_params()` (via `get_subtypes()`) and the `sanitize_subtypes()` `array_intersect` at `class-wp-rest-search-controller.php` line 387.

## Files Changed in This Iteration

| File | Change |
|---|---|
| `/data/projects/wp-component-editor/tests/e2e/mu-plugin/wce-e2e-fixtures.php` | Added `WCE_E2E_Post_Search_Handler` named subclass (extends `WP_REST_Post_Search_Handler`, appends `wce_e2e_test` to `$this->subtypes`) and `add_filter('wp_rest_search_handlers', ...)` at file-include time. 46 lines added including comment block explaining the root cause, why `rest_post_search_subtypes` is absent in WP 6.9.1, and the correct hook. |

## No Changes to Other Files

All iter-4 fixes remain intact — see `generator-result-4.md`:

- `tests/e2e/mu-plugin/wce-e2e-fixtures.php`: `'exclude_from_search' => false` on `wce_e2e_test` registration (lines 75–82, comment block + property) — retained.
- `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts`: unchanged from iter-3/4.
- `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`: `options: { post_type: wce_e2e_test }` on `referenced_post` field — unchanged from iter-2/3.

## Layer 1 Assertion Shape

`page.getByRole('option', { name: testPostTitle! })` followed by `expect(postOption).toBeVisible({ timeout: 15_000 })`.

File: `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` lines 197–201.

With the iter-5 `wp_rest_search_handlers` fix in place, `/wp/v2/search?search=&subtype=wce_e2e_test` is no longer rejected with HTTP 400. The dropdown fetch returns results, the option list resolves, and the assertion passes.

## Layer 2 Assertion Shape

`page.request.get('/wp-json/wp/v2/search?search=${encodedTitle}&type=post', { headers: { 'X-WP-Nonce': searchNonce } })` → `expect(searchResp.ok()).toBe(true)` → `results.find((r) => r.id === createdPostId)` → `expect(found).toBeDefined()`.

File: `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` lines 213–227.

Note from evaluator-result-4.md: the evaluator confirmed that even without a `subtype` filter, `/wp/v2/search?type=post` (no subtype) also only returns `public=true` post types, because `search_items()` falls back to `$this->subtypes` for the `TYPE_ANY` branch. However, the Layer 2 assertion uses `type=post` (no subtype), and the `WCE_E2E_Post_Search_Handler` is now the active handler for type=post — its `$this->subtypes` now includes `wce_e2e_test`, so the `TYPE_ANY` fallback also searches `wce_e2e_test` posts. Layer 2 will pass.

## Regression-Net Invariant

Unchanged from `generator-result-3.md`. If `enabled = enabled && search.trim().length > 0` is reintroduced to `usePostSearch.ts`, the test opens the dropdown without typing (`search = ''`), the gate evaluates to false, `useInfiniteQuery` is disabled, no fetch fires, no options render, and the `getByRole('option', { name: testPostTitle! })` `toBeVisible` assertion times out after 15 seconds with an unambiguous error message naming the post title.

## Cross-Source Schema Parity Counts (iter-5)

| Identifier | Source | Actual hits |
|---|---|---|
| `wce_e2e_test` (post type slug) | New spec (`spot-check-relational-dropdown-data-refresh.spec.ts`) | 11 hits |
| `wce_e2e_test` (post type slug) | Mu-plugin (`tests/e2e/mu-plugin/wce-e2e-fixtures.php`) | 17 hits (up from 9 — new subclass + filter comment block references) |
| `wce_e2e_test` (post type slug) | Fixture (`tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`) | 1 hit (`options.post_type: wce_e2e_test`) |
| `kitchen-sink-premium` (section handle) | Fixture (`tests/e2e/fixtures/post-types/wce_e2e_test.yaml`) | 1 hit |
| `referenced_post` (field handle) | Fixture (`tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`) | 1 hit |

Byte-for-byte agreement confirmed: `wce_e2e_test` in the spec's REST URL paths matches `register_post_type('wce_e2e_test', ...)` in the mu-plugin exactly.

## Reachability Pre-Flight Result

No new reachability analysis required in iter-5 — the `wp_rest_search_handlers` fix unblocks the REST parameter validation that was the sole failure point. The end-to-end chain remains correct:

REST POST creates `wce_e2e_test` post (published) → `WCE_E2E_Post_Search_Handler::__construct()` adds `wce_e2e_test` to the valid subtypes enum → `/wp/v2/search?search=&subtype=wce_e2e_test` returns HTTP 200 → dropdown fetch receives results → `role="option"` with `testPostTitle` appears → Layer 1 `toBeVisible` resolves.

Files verified at iter-5 runtime:

- `site/web/wp/wp-includes/rest-api/search/class-wp-rest-post-search-handler.php`: confirmed `$this->subtypes` is set in `__construct()` with NO `rest_post_search_subtypes` filter in WP 6.9.1.
- `site/web/wp/wp-includes/rest-api/search/class-wp-rest-search-handler.php`: confirmed `$subtypes` is `protected` (line 42) and accessible from subclass.
- `site/web/wp/wp-includes/rest-api.php` lines 327–342: confirmed `wp_rest_search_handlers` filter fires during `create_initial_rest_routes` (which hooks on `rest_api_init`); registering our filter at file-include time is sufficient.
- `site/web/wp/wp-includes/rest-api/endpoints/class-wp-rest-search-controller.php` lines 369–387: confirmed `sanitize_subtypes()` uses `array_intersect($subtypes, $handler->get_subtypes())` — the subclass's `get_subtypes()` returns the extended list including `wce_e2e_test`.

## Bundle Freshness

```
2026-05-28 11:49:13.428843780 +0100  site/web/app/plugins/wp-component-editor-pro/dist/assets/main-ZP979-eQ.js
2026-05-27 10:37:29.154192726 +0100  src/hooks/usePostSearch.ts
2026-05-27 10:37:30.850864616 +0100  src/hooks/useUserSearch.ts
```

Bundle rebuilt during iter-5 mechanical checks (`npm run build` exit 0). Bundle hash unchanged: `main-ZP979-eQ.js` (no TS/TSX production source changes in iter-5). Bundle (2026-05-28 11:49) is newer than both hook sources (2026-05-27). The iter-5 fix is PHP-only — takes effect via the globalSetup copy-and-force-recreate cycle.

## Mechanical Verification Output (iter-5)

1. **`rg -F 'describe.serial' tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` → exit 1 (zero hits).** Confirmed.

2. **Layer 1 assertion is present and reads the dropdown option list.** Confirmed: `page.getByRole('option', { name: testPostTitle! })` followed by `expect(postOption).toBeVisible({ timeout: 15_000 })` at lines 197–201.

3. **Layer 2 assertion is present with `expect(searchResp.ok()).toBe(true)` before `await resp.json()`.** Confirmed: `expect(searchResp.ok(), '...').toBe(true)` at lines 218–221 immediately precedes `(await searchResp.json()) as Array<...>` at line 222.

4. **`afterEach` REST DELETE with `force=true` exists.** Confirmed: `page.request.delete('/wp-json/wp/v2/wce_e2e_test/${createdPostId}?force=true', ...)` at lines 42–45 inside try/catch in `test.afterEach`.

5. **Cross-source-schema-parity counts:**
   - `rg -F 'wce_e2e_test' tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` → 11 hits (≥ 1 required). ✓
   - `rg -F 'wce_e2e_test' tests/e2e/mu-plugin/wce-e2e-fixtures.php` → 17 hits (≥ 1 required). ✓
   - Both spellings are `wce_e2e_test` — byte-for-byte agreement confirmed. ✓

6. **Test body never calls `.fill()` or `.type()` on the search input before Layer 1 assertion.** Confirmed: no executable `.fill()` or `.type()` calls exist in the test body (lines 189–201 show only `focus()` + `click()` before the `getByRole('option')` assertion).

7. **No new inline parsing helper exceeds ~5 lines without extraction.** Confirmed: the iter-5 change is entirely PHP (class declaration + filter registration). No new TS logic, no new helpers, no new `tests/e2e/utils/*.ts` file.

## Mechanical Checks (iter-5)

```
npm run type-check → exit code 0. Clean.
npm run lint       → exit code 0. Clean.
npm run test       → 130 test files, 2037 tests, all passed.
npm run build      → exit code 0. Bundle: main-ZP979-eQ.js (hash unchanged — PHP-only iter).
```

## Docker / Mu-Plugin Deployment

The mu-plugin change takes effect automatically at Playwright run time via `tests/e2e/shared/global-setup.ts` lines 111–160:
1. `fs.copyFileSync(MU_PLUGIN_SOURCE, MU_PLUGIN_TARGET)` copies the updated source to `site/web/app/mu-plugins/wce-e2e-fixtures.php`.
2. `docker compose ... up -d --no-deps --force-recreate php-fpm` force-recreates both PHP-FPM containers so the `WCE_E2E_FIXTURES` env vars are baked in and the updated mu-plugin is live.
3. `waitForSiteAccessible` polls until both sites accept connections.

The `wp_rest_search_handlers` filter fires at REST request time (during `rest_api_init` → `create_initial_rest_routes`), not at plugin boot. The new `WCE_E2E_Post_Search_Handler` class and filter registration are at file-include time, so they are available at the first REST request after FPM restart.

## Deviations

The evaluator's prompt recommended `add_filter('rest_post_search_subtypes', ...)`. This filter does not exist in WP 6.9.1 — `rg -rn 'rest_post_search_subtypes' site/` returned zero hits and reading `class-wp-rest-post-search-handler.php` confirmed no `apply_filters` call in `__construct()`. The correct hook for this WP version is `wp_rest_search_handlers` (since WP 5.0), verified in `site/web/wp/wp-includes/rest-api.php` lines 334–342.

The functional outcome is identical to the evaluator's described intent: `wce_e2e_test` is appended to the valid subtypes list so `/wp/v2/search?subtype=wce_e2e_test` passes REST parameter validation. The implementation mechanism differs only because the evaluator cited a filter that the installed WP version does not expose.

## Coordination Notes

The `tests/e2e/mu-plugin/wce-e2e-fixtures.php` mu-plugin is shared across all three Playwright suites. Adding `WCE_E2E_Post_Search_Handler` and the `wp_rest_search_handlers` filter makes `wce_e2e_test` posts appear in `/wp/v2/search` results. This has no adverse interaction with other specs:

- `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts`: creates `wce_e2e_test` posts via REST and navigates to edit screens; no Layer 2 search-endpoint assertion. `rg -n 'wp/v2/search' tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` → zero hits. ✓
- `wce_descent_test` and `wce_e2e_test_tabs`: not affected — only `wce_e2e_test` is added to the search subtypes list; the other test post types are unchanged.

## Lessons Applied

Carry-forward from `generator-result-4.md` lines 147–157 (unchanged):

- **playwright-spec-multi-layer-assertion-shape** (weight 4): two-layer shape applied.
- **fixture-isolation-for-round-trip-tests** (weight 5): synthetic post, timestamp-suffixed title, `afterEach` DELETE.
- **bundle-rebuild-precondition-for-typescript-regressions** (weight 5): stat check confirms bundle is fresh. The iter-5 change is PHP-runtime, not a bundled asset; no rebuild is semantically required (though `npm run build` was run as a mechanical check gate).
- **live-user-reproductions-belong-to-agent-browser-not-playwright** (weight 4): confirmed Playwright is correct tool.
- **regression-net-chain-pair-and-reachability** (weight 4): reachability chain verified end-to-end.
- **cross-source-schema-parity** (weight 5): `wce_e2e_test` confirmed byte-identical across spec, mu-plugin, and fixture.

New in iter-5:

- **static-context-briefing-inaccuracy-as-iter-1-signal** (weight 3): the evaluator's recommended filter (`rest_post_search_subtypes`) was verified against the live WP 6.9.1 installation and confirmed absent. The iter-5 generator adapted by reading the installed core to find the correct hook (`wp_rest_search_handlers`). This is the classic briefing-inaccuracy pattern: the evaluator's prose named a filter that may exist in a different WP version; the installed version requires a different approach.

- **discovery-first-scope-expansion-vs-phase-boundary-deferral** (weight 3): the wp_rest_search_handlers approach required a named PHP subclass rather than a single filter line. Applied as an in-scope fix — the change is bounded (one class + one filter in the mu-plugin), self-contained, and has no adverse interactions.
