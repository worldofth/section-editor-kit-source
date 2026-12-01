# Generator Result — ifm-7.6-1 (Iteration 3)

## Iteration Context

This is iter-3. The iter-3 evaluator (`evaluator-result-3.md`) returned verdict `fail` with one finding: `parseHiddenInputWrapper` in `tests/e2e/premium/mass-migration-content-type-scope.spec.ts` falsely rejects the post-apply wrapper shape because PHP encodes an empty `lostValues` as `[]` (JSON array), and the helper's discriminator includes `!Array.isArray(parsedObj.lostValues)`, which returns `false` for `[]`. The helper then falls back to the flat-shape branch and returns the entire raw object instead of `parsedObj.values`, causing the Layer 2 destination-key assertion to look at the wrong level and fail.

`generator-result-1.md` documents the iter-1 deliverable (full implementation). `generator-result-2.md` documents the iter-2 delta (destination-conflict fix). This handoff documents only the iter-3 delta.

## What Was Fixed

### F1 — `parseHiddenInputWrapper` rejects post-apply wrapper shape when `lostValues` is `[]`

**Root cause**: After the PHP runner migrates the source key to the destination, `lostValues` is emptied. PHP's `json_encode` encodes an empty PHP array as `[]` (a JSON array), not `{}` (a JSON object). The Playwright spec's `parseHiddenInputWrapper` function (copied from `migrations-recursive-descent.spec.ts:55-75`) included the condition `!Array.isArray(parsedObj.lostValues)` as part of its `isWrapperShape` discriminator. `Array.isArray([])` returns `true` in JavaScript, so the discriminator returned `false` — the function fell back to returning the entire raw object `{values: {massNewHandle: "migrate-me"}, lostValues: []}` instead of `parsedObj.values`. The Layer 2 assertion then checked `hasOwnProperty.call(storedValues, 'massNewHandle')` against the whole object (where `massNewHandle` is nested inside `.values`, not at the top level), and failed.

**Fix in `tests/e2e/premium/mass-migration-content-type-scope.spec.ts`**:

Restructured the `isWrapperShape` discriminator to identify the wrapper shape by structural key presence only, with the non-array constraint applied only to `parsedObj.values` (not `parsedObj.lostValues`):

```ts
const isWrapperShape =
  topLevelKeys.length === 2 &&
  topLevelKeys.includes('values') &&
  topLevelKeys.includes('lostValues') &&
  parsedObj.values !== null &&
  typeof parsedObj.values === 'object' &&
  !Array.isArray(parsedObj.values)
```

`lostValues` content is not read directly by the spec — only `values` is keyed into for Layer 2 assertions. An empty `[]` from PHP is semantically equivalent to `{}` for our purposes. An inline comment explains the divergence from the `migrations-recursive-descent.spec.ts` copy (which reads live React state where `lostValues` is always a populated object, never an empty PHP-encoded array).

The section header comment was also updated from "Copied verbatim from migrations-recursive-descent.spec.ts:55-75" to "Based on migrations-recursive-descent.spec.ts:55-75 but intentionally diverges in the lostValues constraint" to accurately reflect the relationship.

**Why `migrations-recursive-descent.spec.ts` is NOT touched**: That spec reads from the live React hidden input where `lostValues` is always populated (it contains orphaned keys being migrated). The post-migration DB state — where `lostValues` has been emptied by the runner — is only exercised by this spec. The fix is local to `mass-migration-content-type-scope.spec.ts` only.

## Validation Results (iter-3)

```
type-check: passed
lint:        passed
build:       passed (npm run build:premium)
browser:     passed — 2 passed (9.1s)
             ✓ [setup-premium] authenticate against premium site
             ✓ [spot-check-premium] Content-type scope: ... › Preview lists seeded post + Apply migrates
               top-level field — Layer 1 REST + Layer 2 post-meta
```

Layer 1 (REST response) and Layer 2 (post-meta readback) both pass. The destination key `massNewHandle` is confirmed present in `_wce_data.values` after apply, and the source key `ifm_mass_migrate_ok` is confirmed absent.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/tests/e2e/premium/mass-migration-content-type-scope.spec.ts` | Restructured `parseHiddenInputWrapper`'s `isWrapperShape` discriminator to remove `!Array.isArray(parsedObj.lostValues)` condition; updated section header comment to note intentional divergence from source |

## No Changes to Other Files

All other files from iter-1 and iter-2 remain unchanged:
- `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` — the `massNewHandle` field declaration and `ifm_mass_migrate_ok → massNewHandle` rule added in iter-2 are intact
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` — the two PHPUnit methods added in iter-1 are intact and unmodified

## Deviations

The iter-3 fix deviates from the "Copied verbatim" discipline stated in iter-1's handoff. The verbatim copy was correct at the time of authoring (the copied function was not known to be broken in this new context), but the edge case — PHP encoding empty `lostValues` as `[]` after apply — was never exercised in the source spec. The fix is a minimal structural change to the discriminator that makes the helper correct for the post-apply DB state. The comment accurately documents the divergence.

## Lessons applied

**playwright-spec-multi-layer-assertion-shape (weight 4)**: The wrapper-vs-flat shape-discrimination rule was the direct subject of this iteration's fix. The discriminator must handle all producer shapes, including the post-apply shape where PHP encodes empty `lostValues` as `[]`. The lesson's contract-shift sub-clause (refresh Layer 1 and Layer 2 assertions when the producer's response shape changes) is what surfaced the issue: the discriminator was only tested against the pre-apply seed shape (where `lostValues` is a populated object), not the post-apply shape (where `lostValues` is an empty array).

**wp-cross-plugin-hook-contract (weight 3)**: No change — contract verified intact in iter-1. The cross-plugin import direction (premium imports free `WCE\ConfigLoader`) is unchanged.

**bundle-rebuild-precondition-for-typescript-regressions (weight 5)**: `npm run build:premium` was run before dispatching the Playwright spec. The spec change is in the test file itself (not a source `.tsx`/`.ts` file), so the bundle rebuild is not strictly required for this specific fix. However, the lesson prescribes running the rebuild as a precondition regardless. Build completed successfully (35.65 kB massMigrationAdmin bundle, 2.86s).
