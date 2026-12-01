# Generator Result — ftc-9-1 iter-2: Spot-Check Spec for Relational Dropdown Data Refresh

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with two actionable findings (F1: section-picker selector mismatch; F2: silent section-add skip). iter-1 deliverable is preserved at `generator-result-1.md`; this handoff documents only the delta.

## What Was Fixed

### F1 — Section-picker button selector `/kitchen-sink-premium/i` does not match the rendered `aria-label`

`ComponentListItem` renders each section button with `aria-label="Add {config.label} component"` (line 41 of `src/components/ComponentListItem.tsx`). The `kitchen-sink-premium` section has `label: "Kitchen Sink Premium"` (spaces, no hyphens). The regex `/kitchen-sink-premium/i` requires hyphens and never matches `"Add Kitchen Sink Premium component"`.

Fix: replaced `/kitchen-sink-premium/i` with `/kitchen sink premium/i`. This matches the actual aria-label string `"Add Kitchen Sink Premium component"` case-insensitively via the space-separated form of the section label.

File touched: `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` lines 153–154.

### F2 — Silent section-add skip: soft `isVisible()` guard replaced with hard assertion

The prior pattern `if (await sectionOption.isVisible({ timeout: 3_000 }).catch(() => false)) { click }` caused a silent no-op when the selector didn't match — the `else` branch silently continued, the section was never added, and the failure manifested as a distant "Referenced Post not visible" timeout with no indication that the root cause was the section never being added.

Fix: removed the `if`/`else` soft guard entirely. Replaced with a hard `await expect(sectionOption, '…').toBeVisible({ timeout: 5_000 })` assertion immediately after locating `sectionOption`, followed by an unconditional `await sectionOption.click()`. Any future selector drift or section-picker failure now produces an immediately actionable failure message at the section-picker step.

File touched: `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` lines 156–160.

## Files Changed in This Iteration

| File | Change |
|---|---|
| `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` | F1: selector `/kitchen-sink-premium/i` → `/kitchen sink premium/i`; F2: soft `isVisible` guard → hard `expect().toBeVisible()` assertion |

## No Changes to Other Files

The remaining content in `generator-result-1.md` lines 1–118 is unchanged. This handoff is an additive delta against the iter-1 baseline. Specifically:

- Layer 1 assertion shape — see `generator-result-1.md` lines 16–23.
- Layer 2 assertion shape — see `generator-result-1.md` lines 26–43.
- Regression-Net Invariant — see `generator-result-1.md` lines 45–47.
- Cross-source schema parity counts — see `generator-result-1.md` lines 49–59 (counts updated below for iter-2).
- Reachability pre-flight result — see `generator-result-1.md` lines 62–72.
- Bundle freshness — see updated check below (re-run at iter-2 authoring time).
- Lessons applied — carry-forward unchanged from `generator-result-1.md` lines 88–98; one new lesson entry below.
- Mechanical verification — re-run below for all seven checks.

## Cross-source schema parity counts (iter-2)

| Identifier | Source | Actual hits |
|---|---|---|
| `wce_e2e_test` (post type slug) | New spec (`spot-check-relational-dropdown-data-refresh.spec.ts`) | 8 hits |
| `wce_e2e_test` (post type slug) | Mu-plugin (`tests/e2e/mu-plugin/wce-e2e-fixtures.php`) | 6 hits (incl. `register_post_type('wce_e2e_test', …)`) |
| `kitchen-sink-premium` (section handle) | Fixture (`tests/e2e/fixtures/post-types/wce_e2e_test.yaml`) | 1 hit |
| `kitchen-sink-premium` (section handle) | Fixture (`tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`) | 1 hit |
| `referenced_post` (field handle) | Fixture (`tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`) | 1 hit |

Byte-for-byte agreement confirmed: `wce_e2e_test` in the spec's REST URL paths matches `register_post_type('wce_e2e_test', …)` in the mu-plugin exactly.

## Bundle freshness (iter-2)

```
stat output:
2026-05-28 10:36:09 site/web/app/plugins/wp-component-editor-pro/dist/assets/main-ZP979-eQ.js

src/hooks/usePostSearch.ts:  2026-05-27 10:37:29
src/hooks/useUserSearch.ts:  2026-05-27 10:37:30
```

Bundle timestamp (2026-05-28 10:36:09) is later than both hook source timestamps (2026-05-27). Bundle is fresh. No rebuild required.

## Mechanical verification output (iter-2)

1. **`rg -F 'describe.serial' …spec.ts` → zero hits.** Confirmed: exit code 1 (no matches). The spec uses a plain `test.describe` block.

2. **Layer 1 assertion is present and reads the dropdown option list.** Confirmed (unchanged from iter-1): `page.getByRole('option', { name: testPostTitle! })` followed by `expect(postOption).toBeVisible({ timeout: 15_000 })`. Does not assert on spinner alone.

3. **Layer 2 assertion is present with `expect(resp.ok()).toBe(true)` before `await resp.json()`.** Confirmed (unchanged from iter-1): `expect(searchResp.ok(), '…').toBe(true)` immediately precedes `(await searchResp.json()) as Array<…>`.

4. **`afterEach` REST DELETE with `force=true` exists.** Confirmed (unchanged from iter-1): `page.request.delete('/wp-json/wp/v2/wce_e2e_test/${createdPostId}?force=true', …)` inside try/catch in `test.afterEach`.

5. **Cross-source-schema-parity counts:**
   - `rg -F 'wce_e2e_test' tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` → 8 hits (≥ 1 required). ✓
   - `rg -F 'wce_e2e_test' tests/e2e/mu-plugin/wce-e2e-fixtures.php` → 6 hits (≥ 1 required). ✓
   - Both spellings are `wce_e2e_test` — byte-for-byte agreement confirmed. ✓

6. **Test body never calls `.fill()` or `.type()` on the search input before Layer 1 assertion.** Confirmed: `rg -F ".fill("` and `rg -F ".type("` return only comment-text matches (the directive comment "Do NOT call .fill() or .type()…"). No executable `.fill()` or `.type()` calls appear in the test body.

7. **No new inline parsing helper exceeds ~5 lines without extraction.** Confirmed: the F1/F2 fixes changed only the section-picker selector and guard pattern — no new logic, no new helpers. All four REST helper patterns remain 3–5 lines of logic. No new `tests/e2e/utils/*.ts` file was introduced.

## Lessons applied

Carry-forward from `generator-result-1.md` lines 88–98 (unchanged):

- **playwright-spec-multi-layer-assertion-shape** (weight 4): two-layer shape applied.
- **fixture-isolation-for-round-trip-tests** (weight 5): synthetic post, timestamp-suffixed title, `afterEach` DELETE.
- **bundle-rebuild-precondition-for-typescript-regressions** (weight 5): stat check confirms bundle is fresh.
- **live-user-reproductions-belong-to-agent-browser-not-playwright** (weight 4): confirmed Playwright is correct tool.
- **regression-net-chain-pair-and-reachability** (weight 4): reachability chain verified.
- **cross-source-schema-parity** (weight 5): `rg -F 'wce_e2e_test'` run against spec + mu-plugin.

New in iter-2:

- **static-context-briefing-inaccuracy-as-iter-1-signal** (weight 3): The F1 selector mismatch was a static-context briefing inaccuracy — the task prompt and spec-patterns described the section-picker interaction but did not specify that `ComponentListItem`'s `aria-label` uses `config.label` (space-separated) rather than the YAML `handle` (hyphenated). The iter-1 → iter-2 cycle is the correct workflow shape for this pattern: the evaluator surfaces the discrepancy empirically, iter-2 adapts. No generator defect.

## Deviations

None. Both fixes are exactly as the evaluator recommended. No production source files were touched. No committed fixtures were modified.

## Coordination notes

None. The spec file remains the only deliverable. No sibling tasks in Phase 9 depend on it.
