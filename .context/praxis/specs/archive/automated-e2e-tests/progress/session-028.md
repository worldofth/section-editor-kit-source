# Session 028 — e2e-7.6-2 Documentation

**Task**: e2e-7.6-2 — Author Chain 4.4 in both kitchen-sink spec files

**Status**: passed

**Date**: 2026-05-09

## Summary

Chain 4.4 was successfully authored in both `tests/e2e/free/kitchen-sink.spec.ts` and `tests/e2e/premium/kitchen-sink.spec.ts`, closing **C3** from the Phase 7.5 review. C3 identified a chain-coverage gap: the regressed `else` branch of `reconcileFields` in `src/lib/sectionsDataLayer.ts` (lines 263–277) is unreachable from Chain 4.3 because the fixture provides resolvable section handles. Chain 4.4 exercises the null-config-path by seeding a post with `unresolvable-section-handle` — a handle NOT present in `wce_e2e_test.yaml`'s sections list — so `resolveSections()` returns length=0 at request time, forcing the `else` branch.

## Chain 4.4 Design and Implementation

Chain 4.4 is a single-test regression-net designed to catch the pa-8.5-2 silent-data-loss regression. On the current (correct) source, the `else` branch preserves `currentValue` when no sections resolve, passing the load-bearing assertion `expect(sections).toHaveLength(1)`. On a regressed source where the `else` branch returns `[]` instead, the assertion fails, producing a CAUGHT verdict for the audit.

The chain reuses all three context-correction patterns from Chain 4.3 without rediscovery:

1. **WP-CLI shell-out for `_wce_data` seeding**: `_wce_data` is registered with `show_in_rest = false`, so REST POST silently drops the meta key. Chain 4.4 uses `execFileSync('docker', ['exec', '-w', '/var/www/html', 'wce_{env}_php_cli', 'wp', '--allow-root', 'post', 'meta', 'update', String(postId), '_wce_data', wceDataJson])` to set post-meta directly via WP-CLI. The `import { execFileSync }` already existed in both spec files from Chain 4.3.

2. **JSON envelope keyed by field handle (`content`)**: The seeded post-meta shape is `{ content: [{ id, handle, templatePath, values }] }`, keyed by the post-type's sections-field handle. Layer 2 readback parses `wceData[fieldHandle]` where `fieldHandle = 'content'`, NOT a literal `"sections"` key.

3. **Form submission via `form#post.submit()`**: Layer 1 uses `page.locator('form#post').evaluate((form: HTMLFormElement) => form.submit())` wrapped in `Promise.all` with `page.waitForURL`, NOT `page.click('#publish')`, which does not reliably trigger form POST submission.

The seeded handle `unresolvable-section-handle` was verified to be:
- Absent from `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`'s sections list (which contains only `kitchen-sink-free` and `kitchen-sink-premium`)
- Not present as a fixture file in `tests/e2e/fixtures/sections/` (only `kitchen-sink-free.yaml` and `kitchen-sink-premium.yaml` exist)

## Cross-Environment Parallelism

Both free and premium Chain 4.4 blocks are structurally identical, with only per-environment data differences:
- **Free**: container `wce_free_php_cli`, post title `"Chain 4.4 Free"`, `sectionValues` using `button_label` field
- **Premium**: container `wce_premium_php_cli`, post title `"Chain 4.4 Premium"`, `sectionValues` using `cta_link` compound field

The chain shape, Layer 0–2 structure, assertion pattern, and cleanup discipline are byte-for-byte parallel across both environments.

## Load-Bearing Assertion

Layer 2 readback captures the hidden-input `wce_data` value post-save:

```typescript
expect(sections).toHaveLength(1);              // CAUGHT on regressed source (would be 0)
expect(sections[0].handle).toBe(sectionHandle);
```

The `toHaveLength(1)` assertion is load-bearing: on current source, the `else` branch returns `Array.isArray(currentValue) ? currentValue : []`, preserving the seeded entry. On regressed source (returns `[]`), the array is empty and assertion fails.

## Cleanup and Invariant

Both Chain 4.4 blocks include `afterAll` REST DELETE cleanup with the captured post ID and nonce, following the pattern from Chain 4.3. The seeded post is structurally a regular `wce_e2e_test` post (only its `_wce_data` meta references an unresolvable handle), so REST DELETE works without edge case. Post-run verification confirmed no orphaned `wce_e2e_test` posts remain in either environment.

## Test Count Shifts

- **Free**: 12 passed + 2 skipped → 13 passed + 2 skipped (Chain 4.4 added one passing test)
- **Premium**: 14 passed + 0 skipped → 15 passed + 0 skipped (Chain 4.4 added one passing test)

Both full suite runs match the expected counts. The top-of-file chain-list comment in both spec files was updated to include Chain 4.4.

## Validation Results

All mechanical and browser checks passed:

- `npm run type-check`: PASS
- `npm run lint`: PASS
- `npm test` (Vitest): PASS (112 test files, 1777 tests)
- `npm run build:free`: PASS (2.62s)
- `npm run build:premium`: PASS (2.65s)
- Targeted Chain 4.4 dispatch (free): PASS (2 passed, 9.5s)
- Targeted Chain 4.4 dispatch (premium): PASS (2 passed, 9.7s)
- Full suite (free): PASS (13 passed + 2 skipped, 18.3s)
- Full suite (premium): PASS (15 passed, 21.0s)

Cleanup invariant verified: no orphaned posts in either environment post-dispatch.

## Lessons Applied

Four prescribed lessons informed Chain 4.4's implementation:

1. **data-layer-context-flow** (weight 5): Directly applied in placement of the load-bearing assertion at the post-save hidden-input readback boundary, matching the data-flow path from PHP → WP-meta → React → hidden-input.

2. **playwright-spec-multi-layer-assertion-shape** (weight 4): Applied as the Layer 1 (UI redirect + notice) + Layer 2 (DOM hidden-input readback) split, identical to Chain 4.3's structure.

3. **fixture-isolation-for-round-trip-tests** (weight 5): Applied via the `afterAll` REST DELETE cleanup pattern with captured post ID and nonce, ensuring no orphan posts leak across test boundaries.

4. **wp-apifetch-parse-false-rejects** (weight 2): Not directly applicable; Chain 4.4 uses `page.request.post()` for REST operations, not `wp.apiFetch()`. The lesson's parse-error handling does not apply to Playwright's HTTP-level request objects.

Additionally, **handoff-runtime-read** (weight 4) was applied: both spec files were re-read at runtime before authoring to confirm Chain 4.3's helpers, imports, and structure had not shifted, and to verify the `import { execFileSync }` already existed.

## Deviations

None. All three Chain 4.3 context corrections were applied directly per the briefing, with no rediscovery loops. The specification in `c3-context-and-chain-4.4-spec.md` was followed precisely at the assertion-shape and helper-reuse level. The single-iteration generator pass verified all acceptance criteria, validated all checksums, and confirmed cleanup invariant compliance.

## Scope Containment

The deliverable is contained to two spec files only:
- `tests/e2e/free/kitchen-sink.spec.ts` (1033 lines; +200 insertions in Chain 4.4 describe block + top-of-file comment edit)
- `tests/e2e/premium/kitchen-sink.spec.ts` (1291 lines; +198 insertions in Chain 4.4 describe block + top-of-file comment edit)

No modifications to source code (`src/`), fixtures (`tests/e2e/fixtures/`), shared utils, templates, or any other infrastructure. The task is purely additive.

## Phase 7.6 Continuity

This task closes **C3** from the Phase 7.5 review. **C4** (audit-procedure bundle-rebuild gap) was closed by the predecessor task e2e-7.6-1. Phase 7.6 still has one pending task: **e2e-7.6-3** (re-run the deliberate-regression audit with the updated procedure and Chain 4.4, verify CAUGHT verdict on the pa-8.5-2 regression). After e2e-7.6-3 completes and passes, Phase 7.6 review will follow, then Phase 8 documentation and lessons capture.

This task **PROVES** Chain 4.4 passes on the current correct source code. The audit re-run (e2e-7.6-3) is what verifies it **CATCHES** the regression when source is regressed.
