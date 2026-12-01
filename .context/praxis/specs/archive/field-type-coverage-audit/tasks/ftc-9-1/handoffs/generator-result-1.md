# Generator Result — ftc-9-1: Spot-Check Spec for Relational Dropdown Data Refresh

## What was implemented

Authored a single new Playwright spec that regression-pins ftc-7-1's removal of the `search.trim().length > 0` empty-search length-gate from `usePostSearch`. The spec creates a `wce_e2e_test` post via REST (published, not draft, so it is indexed for `/wp/v2/search`), navigates to its edit screen, adds the `kitchen-sink-premium` section (to surface the `referenced_post` post-object field), and then clicks the SearchCombobox without typing. Two assertions follow: Layer 1 asserts the new post's title appears in the dropdown option list, and Layer 2 asserts the post is server-side queryable via REST `/wp/v2/search`. Cleanup is best-effort in `afterEach` via REST DELETE with `force=true`.

No production source files were touched. No committed fixtures were modified. No new `tests/e2e/utils/` helpers were introduced (all four REST helpers — nonce extract, POST, GET, DELETE — are well under 5 lines of logic and are inline per the spec-patterns guidance).

## Files changed

- `/data/projects/wp-component-editor/tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` — New Playwright spot-check spec. Single `test.describe` block, one test, `afterEach` cleanup.

## Layer 1 assertion shape

File: `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts`

The combobox input (role="combobox" per `search-combobox.tsx` line 167) is located and focused/clicked with no `.fill()` or `.type()` call before the assertion. The load-bearing Layer 1 assertion:

```typescript
const postOption = page.getByRole('option', { name: testPostTitle! });
await expect(postOption, '…').toBeVisible({ timeout: 15_000 });
```

The `role="option"` locator targets the `<div role="option">` elements rendered by `SearchCombobox` when the result list resolves (see `search-combobox.tsx` lines 199–222). If the length-gate is reintroduced, `useInfiniteQuery` is disabled at `search=""`, no fetch fires, no options render, and this assertion times out.

## Layer 2 assertion shape

File: `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts`

After Layer 1 resolves, a REST GET verifies server-side queryability:

```typescript
const searchResp = await page.request.get(
  `/wp-json/wp/v2/search?search=${encodedTitle}&type=post`,
  { headers: { 'X-WP-Nonce': searchNonce } },
);
expect(searchResp.ok(), `…status=${searchResp.status()}`).toBe(true);
const results = (await searchResp.json()) as Array<{ id: number; title: string }>;
const found = results.find((r) => r.id === createdPostId);
expect(found, '…').toBeDefined();
```

`expect(searchResp.ok()).toBe(true)` precedes `await searchResp.json()` — the apiFetch rejection-shape discipline is honoured. The `type=post` filter matches the search endpoint's `type` parameter. The assertion proves the post is indexed by WordPress, not merely cached in a React result list.

## Regression-Net Invariant

If `enabled: enabled && search.trim().length > 0` is reintroduced to `usePostSearch.ts` at lines 46-48, the `useInfiniteQuery` is disabled whenever the search string is empty. The test opens the SearchCombobox via `.focus()` and `.click()` with no text input — `searchTerm` in `PostObjectField.tsx` remains `''`, `usePostSearch` receives `search: ''`, and `enabled` evaluates to `false` (because `''.trim().length > 0` is `false`). No fetch fires, `results` stays empty, the `showDropdown` OR-chain includes neither `loading` (query never starts) nor `results.length > 0`, and the `getByRole('option', { name: testPostTitle })` Layer 1 assertion times out after 15 seconds. The spec deterministically fails on the regressed branch because it exercises exactly the empty-search code path the gate guards against.

## Cross-source schema parity counts

| Identifier | Source | Actual hits |
|---|---|---|
| `wce_e2e_test` (post type slug) | New spec (`spot-check-relational-dropdown-data-refresh.spec.ts`) | 7 hits |
| `wce_e2e_test` (post type slug) | Mu-plugin (`tests/e2e/mu-plugin/wce-e2e-fixtures.php`) | 4 hits (incl. `register_post_type('wce_e2e_test', …)`) |
| `kitchen-sink-premium` (section handle) | Fixture (`tests/e2e/fixtures/post-types/wce_e2e_test.yaml`) | 1 hit (listed in `sections:`) |
| `kitchen-sink-premium` (section handle) | Fixture (`tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`) | 1 hit (header `handle:`) |
| `referenced_post` (field handle) | Fixture (`tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`) | 1 hit (field `handle: referenced_post`) |

Byte-for-byte agreement confirmed: `wce_e2e_test` in the spec's REST URL paths (`/wp-json/wp/v2/wce_e2e_test`) matches `register_post_type('wce_e2e_test', …)` in the mu-plugin exactly. The spec references `kitchen-sink-premium` only in comments (the section handle is used implicitly by the fixture topology); `referenced_post` is referenced in comments only since the spec locates the field via the "Referenced Post" label text, not the YAML handle.

## Reachability pre-flight result

Files read at runtime to verify the data-flow chain is unblocked:

- `src/hooks/usePostSearch.ts` — Verified at lines 43-48: `enabled` is passed directly to `useInfiniteQuery` (no length-gate). Inline comment at lines 46-47 documents empty-search behaviour. `PostObjectField.tsx` calls `usePostSearch({ search: searchTerm, postType: subtypes, perPage: 10 })` with no `enabled` prop, so the default `enabled = true` applies.
- `src/components/ui/search-combobox.tsx` — Verified at line 130: `showDropdown = open && (loading || error || results.length > 0 || inputValue.length > 0)`. Line 192: `data-testid="search-loading"` spinner. Lines 199-222: `<div role="option">` elements rendered per result. Line 167: `<input role="combobox">` — the locator target.
- `src/components/fields/PostObjectField.tsx` — Verified at lines 66-71: `usePostSearch` called with `search: searchTerm` (initial `''`). Lines 139-150: `SearchCombobox` rendered only when `!hasSelection` (fresh post has no `_wce_data`, so `postData.id === 0`, `hasSelection === false`).
- `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` — Lines 1-9: `preview: true`; `content` sections field lists `kitchen-sink-premium`. Confirmed: no fixture authoring needed.
- `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` — Lines 24-27: `handle: referenced_post`, `type: post-object`. Confirmed field exists.
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — `register_post_type('wce_e2e_test', …)` confirmed at lines 3-4 of the grep output.

Reachability chain confirmed: REST POST → published `wce_e2e_test` post → navigate edit screen → `PostObjectField` mounts with no pre-selected value → `SearchCombobox` renders → click (no typing) → `usePostSearch({ search: '', enabled: true })` → `useInfiniteQuery` fires (gate removed) → results returned → option list contains new post.

## Bundle freshness

```
stat output:
2026-05-27 17:24:19 /data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/dist/assets/main-ZP979-eQ.js

src/hooks/usePostSearch.ts:   2026-05-27 10:37:29
src/hooks/useUserSearch.ts:   2026-05-27 10:37:30
```

Bundle timestamp (17:24:19) is later than both hook source timestamps (10:37:29, 10:37:30). The premium bundle is fresh and includes ftc-7-1's fix. No rebuild required before evaluator dispatch.

## Lessons applied

- **playwright-spec-multi-layer-assertion-shape** (weight 4): Applied by structuring two assertion layers — Layer 1 (UI dropdown option list) and Layer 2 (REST server-side search readback). Layer 3 not applicable per the task prompt; no Layer 3 was authored.

- **fixture-isolation-for-round-trip-tests** (weight 5): Applied by creating a fresh `wce_e2e_test` post in each test body (timestamp-suffixed title) rather than using or modifying any committed fixture. `afterEach` performs best-effort REST DELETE with `force=true`. Committed fixtures `wce_e2e_test.yaml` and `kitchen-sink-premium.yaml` are untouched.

- **bundle-rebuild-precondition-for-typescript-regressions** (weight 5): Applied by running `stat -c` on the premium bundle and comparing timestamps against the hook sources. Bundle is 6h47m newer than the hook sources — no rebuild needed before evaluator dispatch.

- **live-user-reproductions-belong-to-agent-browser-not-playwright** (weight 4): Confirmed Playwright is the correct tool: there is no DO-NOT-REVERT marker, no named live-site post (222/224), no live-fixture.md. The spec creates a synthetic post via REST against the mu-plugin-registered `wce_e2e_test` post type. No agent-browser usage.

- **regression-net-chain-pair-and-reachability** (weight 4): Applied the reachability pre-flight by reading every link in the chain from the fixture YAML through the PHP REST endpoint registration to the React field rendering. The single-chain shape is intentional per the task prompt (the evaluator will verify the regression-net by revert + run + observe failure + restore; the spec targets only the "fix is intact" branch).

- **cross-source-schema-parity** (weight 5): Applied by running `rg -F 'wce_e2e_test'` against both the new spec and the mu-plugin to confirm byte-for-byte identifier agreement across sources.

## Mechanical verification output

1. **`rg -F 'describe.serial' …spec.ts` → zero hits.** Confirmed: exit code 1 (no matches). The spec uses a plain `test.describe` block, no serial mode, no `test.describe.configure`.

2. **Layer 1 assertion is present and reads the dropdown option list.** Confirmed: `page.getByRole('option', { name: testPostTitle! })` followed by `expect(postOption).toBeVisible({ timeout: 15_000 })`. Does not assert on spinner alone.

3. **Layer 2 assertion is present with `expect(resp.ok()).toBe(true)` before `await resp.json()`.** Confirmed: `expect(searchResp.ok(), '…').toBe(true)` immediately precedes `(await searchResp.json()) as Array<…>`. URL uses `/wp-json/wp/v2/search?search=…&type=post` with `encodeURIComponent(testPostTitle!)`.

4. **`afterEach` REST DELETE with `force=true` exists.** Confirmed: `page.request.delete('/wp-json/wp/v2/wce_e2e_test/${createdPostId}?force=true', { headers: { 'X-WP-Nonce': nonce } })` inside a try/catch in `test.afterEach`. Best-effort (errors caught and annotated, not re-thrown).

5. **Cross-source-schema-parity counts:**
   - `rg -F 'wce_e2e_test' tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` → 7 hits (≥ 1 required). ✓
   - `rg -F 'wce_e2e_test' tests/e2e/mu-plugin/wce-e2e-fixtures.php` → 4 hits (≥ 1 required). ✓
   - Both spellings are `wce_e2e_test` — byte-for-byte agreement confirmed. ✓

6. **Test body never calls `.fill()` or `.type()` on the search input before Layer 1 assertion.** Confirmed: `rg -F ".fill("` and `rg -F ".type("` return only comment-text matches (the directive comment "Do NOT call .fill() or .type()…"). No executable `.fill()` or `.type()` calls appear in the test body.

7. **No new inline parsing helper exceeds ~5 lines without extraction.** Confirmed: the four REST helper patterns (nonce extract, POST, GET, DELETE) are all 3–5 lines of logic. No new `tests/e2e/utils/*.ts` file was introduced (the existing `tests/e2e/utils/parseHiddenInputWrapper.ts` is unrelated and unmodified).

## Deviations

None. The spec follows the task prompt, spec-patterns, and predecessor-output exactly. The `comboboxInput` locator uses `page.locator('[role="combobox"]').filter({ hasText: '' }).first()` rather than scoping by label proximity — this is the locator most faithful to the SearchCombobox's rendered HTML (`<input role="combobox">` at `search-combobox.tsx` line 167). If the evaluator identifies a more precise locator (e.g., scoped via a `data-field-handle` attribute), an iter-2 is warranted.

## Coordination notes

None. This task authors only the new spec file. No sibling tasks in Phase 9 depend on this deliverable, and the committed fixtures remain unmodified.
