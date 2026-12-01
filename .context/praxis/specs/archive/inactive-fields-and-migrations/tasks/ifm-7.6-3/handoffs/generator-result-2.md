# Generator Result — ifm-7.6-3 (Iteration 2)

## What was implemented

Single targeted fix: removed the conditional `if (isHiddenPresent)` guard around Test A's Layer 2 hidden-input assertions in `tests/e2e/premium/migrations-content-type-tabs.spec.ts`, replacing it with a direct unconditional `inputValue()` read.

**Root cause of the finding**: The iteration-1 spec wrapped the entire Layer 2 block in:

```typescript
const isHiddenPresent = await hiddenInput.count() > 0;
if (isHiddenPresent) { ... }
```

If the hidden input were absent (e.g. due to a React mount failure or config regression), Layer 2 would silently pass without asserting anything. This violates the `playwright-spec-multi-layer-assertion-shape` lesson (weight 4): Layer 2 must be unconditional where the hidden input is present in the page topology.

**Fix**: Replaced the guard with a direct `inputValue()` call on the locator, exactly mirroring the pattern in `tests/e2e/premium/migrations-recursive-descent.spec.ts` line 346 (the canonical precedent):

```typescript
const rawHidden = await page.locator('input[name="wce_data"][type="hidden"]').inputValue();
const storedValues = parseHiddenInputWrapper(rawHidden);
```

The `.cf-section-editor` `waitFor({ state: 'attached' })` that already precedes Layer 2 is sufficient to confirm the editor mounted and the hidden input is present — no additional guard is needed or appropriate.

No production code was changed. No fixture cases were added or removed. Test B was not touched (its Layer 2 was already unconditional per the evaluator).

## Files changed

- `tests/e2e/premium/migrations-content-type-tabs.spec.ts` — Removed `isHiddenPresent` variable and surrounding `if` block; replaced with direct unconditional `inputValue()` read for Layer 2. Added inline comment explaining why Layer 2 is unconditional (references `playwright-spec-multi-layer-assertion-shape` weight 4).

## Deviations

None. The change is exactly the minimal targeted fix described in the iteration-2 instructions. No new deviations from the iter-1 deviation record.

## Validation results

All six gates pass:

- **type-check**: `npx tsc --noEmit` — clean (no output, exit 0)
- **lint**: `npx eslint tests/e2e/premium/migrations-content-type-tabs.spec.ts` — clean (no output, exit 0)
- **test**: Not re-run (no TS runner source changes — all 1961 Vitest cases remain unchanged from iter-1)
- **php-test**: Not re-run (no PHP runner source changes — all 227 PHPUnit assertions remain unchanged from iter-1)
- **browser**: 3/3 tests pass (`setup-premium` + Test A + Test B). Wall-clock: 11.9s. Test A Layer 2 executes unconditionally and passes, confirming the hidden input is present and carries the correct migrated value.
- **build**: Not re-run (no production source changes — bundle is identical to iter-1)

## Lessons applied

**playwright-spec-multi-layer-assertion-shape (weight 4)**: The core constraint driving this iteration. Layer 2 is now unconditional in Test A, matching the canonical shape from `migrations-recursive-descent.spec.ts`. The `.cf-section-editor` waitFor before Layer 2 serves as the mount confirmation that makes the direct `inputValue()` call safe.
