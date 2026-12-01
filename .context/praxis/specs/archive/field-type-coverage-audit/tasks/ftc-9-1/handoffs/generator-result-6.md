# Generator Result — ftc-9-1 iter-6: Spot-Check Spec for Relational Dropdown Data Refresh

## Iteration Context

This is iter-6 after the iter-5 evaluator (`evaluator-result-5.md`) returned verdict `iterate` with a single finding: the combobox locator `page.locator('[role="combobox"]').filter({ hasText: '' }).first()` was matching the Radix `Select` trigger button from `LinkField` (which appears above `PostObjectField` in the section's field order) rather than the `SearchCombobox` `<input>` from `PostObjectField`. The iter-5 deliverables (mu-plugin `WCE_E2E_Post_Search_Handler` subclass + `wp_rest_search_handlers` filter, fixture `options.post_type: wce_e2e_test`, `exclude_from_search: false`) are confirmed working and are retained unchanged.

## What Was Fixed

### F1 — Wrong combobox element selected (Radix Select trigger instead of SearchCombobox input)

**Root cause confirmed by reading source**: `SearchCombobox` renders `<input type="text" role="combobox" ...>` (search-combobox.tsx line 164). Radix `SelectTrigger` (`src/components/ui/select.tsx`) renders as `<button data-slot="select-trigger" role="combobox">`. The old selector `[role="combobox"]` matched both; `.filter({ hasText: '' })` is a no-op (empty string matches any element's text); `.first()` resolved to the `SelectTrigger` button from `cta_link` (LinkField) which appears before `referenced_post` in `kitchen-sink-premium.yaml`'s field declaration order.

**Fix applied**: Replaced lines 165–181 of the spec with an ancestor-scoped locator that anchors to the "Referenced Post" label text and traverses to the enclosing `space-y-2` wrapper div (the PostObjectField root is `<div className="space-y-2">` per `PostObjectField.tsx` line 114), then locates `input[role="combobox"]` within that wrapper. This is the most robust approach: it is immune to field ordering, immune to any other `input[role="combobox"]` elements added by other fields (each is scoped to its own label wrapper), and correctly targets the `PostObjectField` SearchCombobox regardless of the `LinkField` state.

**Why not just `input[role="combobox"]`**: The evaluator correctly identified that this approach is only safe while `linkData.type === 'url'` (the Link field's SearchCombobox only renders for the `page` type). The ancestor-scoped approach avoids the dependency on the default link type state.

**New locator (spec lines 173–181)**:
```ts
const referencedPostLabel = page.getByText('Referenced Post', { exact: true }).first();
await expect(referencedPostLabel).toBeVisible({ timeout: 10_000 });

const comboboxInput = referencedPostLabel
  .locator('xpath=ancestor::div[contains(@class,"space-y-2")]')
  .locator('input[role="combobox"]')
  .first();
```

## Files Changed in This Iteration

| File | Change |
|---|---|
| `/data/projects/wp-component-editor/tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` | Lines 165–181: replaced generic `[role="combobox"]` selector with ancestor-scoped `input[role="combobox"]` locator anchored to the "Referenced Post" label. |

## No Changes to Other Files

All iter-1 through iter-5 fixes remain intact:

- `tests/e2e/mu-plugin/wce-e2e-fixtures.php`: `exclude_from_search: false` on `wce_e2e_test` registration (iter-4), `WCE_E2E_Post_Search_Handler` named subclass + `wp_rest_search_handlers` filter (iter-5) — unchanged.
- `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`: `options: { post_type: wce_e2e_test }` on `referenced_post` field — unchanged from iter-2.

See `generator-result-5.md` lines 54–65 for the complete list of prior-iteration changes.

## Layer 1 Assertion Shape

`page.getByRole('option', { name: testPostTitle! })` followed by `expect(postOption).toBeVisible({ timeout: 15_000 })`.

File: `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` lines 199–203.

The ancestor-scoped combobox locator (lines 173–181) correctly focuses and clicks the PostObjectField's `<input role="combobox">`. On click/focus, `usePostSearch({ search: '', enabled: true })` fires (no length-gate), the SearchCombobox's `showDropdown` OR-chain triggers (loading=true), and the dropdown's option list resolves containing the newly-created post.

## Layer 2 Assertion Shape

`page.request.get('/wp-json/wp/v2/search?search=${encodedTitle}&type=post', ...)` → `expect(searchResp.ok()).toBe(true)` → `results.find((r) => r.id === createdPostId)` → `expect(found).toBeDefined()`.

File: `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` lines 214–228.

Unchanged from iter-5. The `WCE_E2E_Post_Search_Handler` subclass (iter-5 mu-plugin fix) makes `wce_e2e_test` posts queryable via `GET /wp/v2/search?type=post`, so this layer passes.

## Regression-Net Invariant

Unchanged from `generator-result-3.md` (carried forward through iters 4 and 5). If `enabled = enabled && search.trim().length > 0` is reintroduced to `usePostSearch.ts`, the test opens the dropdown without typing (`search = ''`), the gate evaluates to false, `useInfiniteQuery` is disabled, no fetch fires, no options render, and the `getByRole('option', { name: testPostTitle! })` `toBeVisible` assertion times out after 15 seconds with an unambiguous error message naming the post title.

## Cross-Source Schema Parity Counts (iter-6)

| Identifier | Source | Actual hits |
|---|---|---|
| `wce_e2e_test` | Spec (`spot-check-relational-dropdown-data-refresh.spec.ts`) | 11 hits |
| `wce_e2e_test` | Mu-plugin (`tests/e2e/mu-plugin/wce-e2e-fixtures.php`) | 17 hits |
| `wce_e2e_test` | Fixture (`tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`) | 1 hit |
| `kitchen-sink-premium` | Post-type fixture (`tests/e2e/fixtures/post-types/wce_e2e_test.yaml`) | 1 hit |
| `referenced_post` | Section fixture (`tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`) | 1 hit |

Byte-for-byte agreement confirmed: `wce_e2e_test` in spec REST URL paths matches `register_post_type('wce_e2e_test', ...)` in mu-plugin.

## Reachability Pre-Flight Result

Key files verified at iter-6 runtime:

- `src/components/fields/PostObjectField.tsx` line 114: root wrapper is `<div className="space-y-2">`. Line 115: `<Label>{config.label}</Label>` renders directly inside this wrapper — confirmed the ancestor-xpath `ancestor::div[contains(@class,"space-y-2")]` from `getByText('Referenced Post')` reaches the correct field wrapper.
- `src/components/ui/search-combobox.tsx` line 164: `<input type="text" role="combobox" ...>` — confirmed the `input[role="combobox"]` tag-type discriminator targets the SearchCombobox input, not the Radix Select button.
- `src/components/ui/select.tsx` (SelectTrigger): `<SelectPrimitive.Trigger data-slot="select-trigger" ...>` — Radix renders this as a `<button role="combobox">`, confirming `input` vs `button` discrimination is the correct approach.
- `src/components/fields/LinkField.tsx` line 194: the `SearchCombobox` for the page sub-type is only rendered when `linkData.type === 'page'` — default is `'url'`. The ancestor-scoped approach is robust regardless of this condition.
- `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`: `cta_link` (link field) appears at line 17–21, `referenced_post` (post-object field) appears at lines 24–29. Link field is above Referenced Post in declaration order — confirms the iter-5 root cause (first `.first()` matched LinkField's SelectTrigger, not PostObjectField's input).

## Bundle Freshness

```
2026-05-28 12:08:21.354968026 +0100  site/web/app/plugins/wp-component-editor-pro/dist/assets/main-ZP979-eQ.js
2026-05-27 10:37:29.154192726 +0100  src/hooks/usePostSearch.ts
2026-05-27 10:37:30.850864616 +0100  src/hooks/useUserSearch.ts
```

Bundle (2026-05-28 12:08) is newer than both source files (2026-05-27). The iter-6 change is TypeScript in a `.spec.ts` file only — not bundled into the plugin. No bundle rebuild required. The `npm run build` mechanical check ran and exited 0 (hash unchanged: `main-ZP979-eQ.js`).

## Mechanical Verification Output (iter-6)

1. **`rg -F 'describe.serial' tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` → exit 1 (zero hits).** Confirmed.

2. **Layer 1 assertion is present and reads the dropdown option list.** Confirmed: `page.getByRole('option', { name: testPostTitle! })` followed by `expect(postOption).toBeVisible({ timeout: 15_000 })` at lines 199–203.

3. **Layer 2 assertion is present with `expect(searchResp.ok()).toBe(true)` before `await resp.json()`.** Confirmed: `expect(searchResp.ok(), '...').toBe(true)` at line 219 immediately precedes `(await searchResp.json()) as Array<...>` at line 222.

4. **`afterEach` REST DELETE with `force=true` exists.** Confirmed: `page.request.delete('/wp-json/wp/v2/wce_e2e_test/${createdPostId}?force=true', ...)` at lines 42–44 inside try/catch in `test.afterEach`.

5. **Cross-source-schema-parity counts:**
   - `rg -F 'wce_e2e_test' tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` → 11 hits (≥ 1 required). ✓
   - `rg -F 'wce_e2e_test' tests/e2e/mu-plugin/wce-e2e-fixtures.php` → 17 hits (≥ 1 required). ✓
   - Both spellings are `wce_e2e_test` — byte-for-byte agreement confirmed. ✓

6. **Test body never calls `.fill()` or `.type()` on the search input before Layer 1 assertion.** Confirmed: only mention of `.fill()` / `.type()` in the spec is in a comment ("Do NOT call .fill() or .type() ..."). No executable `.fill()` or `.type()` calls exist in the test body.

7. **No new inline parsing helper exceeds ~5 lines without extraction.** Confirmed: the iter-6 change replaces 15 lines with 9 lines of locator code (label lookup + ancestor xpath + input discriminator). No new helpers, no new `tests/e2e/utils/*.ts` file.

## Mechanical Checks (iter-6)

```
npm run type-check → exit code 0. Clean.
npm run lint       → exit code 0. Clean.
npm run test       → 130 test files, 2037 tests, all passed.
npm run build      → exit code 0. Bundle: main-ZP979-eQ.js (hash unchanged — spec-only iter, no bundled TS changes).
```

## Deviations

None from the iter-6 guidance. The evaluator provided two suggested approaches (input-type discrimination and ancestor-scoped locator). The ancestor-scoped approach was chosen as the more robust option: it does not depend on the `LinkField` link-type default state (`url`) and will remain correct even if additional `SearchCombobox` instances are added to the section by other fields.

## Coordination Notes

None new in iter-6. The mu-plugin is shared across all three Playwright suites; the iter-5 `WCE_E2E_Post_Search_Handler` change has no adverse interactions with other specs (confirmed in `generator-result-5.md` lines 162–169).

## Lessons Applied

Carry-forward from `generator-result-5.md` lines 171–186 (unchanged):

- **playwright-spec-multi-layer-assertion-shape** (weight 4): two-layer shape applied.
- **fixture-isolation-for-round-trip-tests** (weight 5): synthetic post, timestamp-suffixed title, `afterEach` DELETE.
- **bundle-rebuild-precondition-for-typescript-regressions** (weight 5): stat check confirms bundle is fresh.
- **live-user-reproductions-belong-to-agent-browser-not-playwright** (weight 4): confirmed Playwright is correct tool.
- **regression-net-chain-pair-and-reachability** (weight 4): reachability chain verified end-to-end.
- **cross-source-schema-parity** (weight 5): `wce_e2e_test` confirmed byte-identical across spec, mu-plugin, and fixture.
- **static-context-briefing-inaccuracy-as-iter-1-signal** (weight 3): iter-5 mu-plugin fix adapted from briefing inaccuracy.
- **discovery-first-scope-expansion-vs-phase-boundary-deferral** (weight 3): bounded fixes absorbed in scope.

New in iter-6:

- **dnd-kit-accessible-name-scope-hazard** pattern (similar discipline, weight 3): the iter-5 failure was a locator-resolution bug where `.first()` targeted the wrong element. Mitigated by anchoring to the field label's ancestor wrapper rather than selecting by generic role. The lesson's core discipline (verify locator resolution against the live rendered DOM shape, not just the element's role) applies: the fix required reading `PostObjectField.tsx` (wrapper class), `search-combobox.tsx` (input tag), and `select.tsx` (button tag) to confirm the three-way discrimination before writing the locator.
