# Progress Session 29 — e2e-7.6-3 (Re-run pa-8.5-2 Audit, Third Attempt)

**Task**: e2e-7.6-3 — Re-run the pa-8.5-2 deliberate-regression audit using the corrected procedure with bundle-rebuild step, against Chain 4.4 (authored by e2e-7.6-2).

**Verdict**: MISSED (third consecutive).

## Summary

The third pa-8.5-2 audit attempt following the updated procedure (with Step 2.5 bundle rebuild) and Chain 4.4 closure work from e2e-7.6-2 returned MISSED again. Both environments passed all tests on the regressed tree: kitchen-sink-free 13 passed + 2 skipped, kitchen-sink-premium 15 passed + 0 skipped. Chain 4.4 passed despite the `else` branch regression being applied.

Root cause is a new critical finding, **C5**: PHP's `ConfigLoader::assemblePostType()` method converts all section-handle strings to full inline `SectionConfig` objects before emitting the `data-config` JSON to the browser. At React mount time, `field.sections` is always an array of inline objects (never string handles). The `resolveSections(field.sections, sectionLists)` call in `reconcileFields` processes these inline objects and returns `resolvedSections.length >= 1` for any non-empty sections field. The `else` branch (which executes when `resolvedSections.length === 0`) is **architecturally unreachable from the browser** in the current architecture.

Chain 4.4 seeds the post with `unresolvable-section-handle` as part of the runtime data in `_wce_data`, but this affects only the `currentValue` reconciliation path (`reconcileSections`). The post-type config's `field.sections` still declares `[kitchen-sink-free, kitchen-sink-premium]` — both resolved to inline objects by PHP before the browser ever sees them. The seeded handle cannot influence whether `resolveSections(field.sections, ...)` returns length zero, because `field.sections` comes from the config, not the seeded data. The else branch is unreachable regardless of what handle appears in the seeded runtime data.

Per the "third MISSED → surface with rigorous analysis, don't auto-extend" rule established in the Phase 7.5 review, this task surfaces the finding without attempting a fourth audit run. The deliverable includes detailed root-cause analysis and a Phase 8 architectural review recommendation (not a Phase 7.7 carve-out).

## Audit Execution

### Preconditions Verified

Both predecessor tasks' work was confirmed in place:
- **e2e-7.6-1**: `playwright-deliberate-regression-audit.md` template confirmed to contain Preconditions section, Step 2.5 bundle-rebuild step, and discriminator clause.
- **e2e-7.6-2**: Chain 4.4 confirmed present in both free and premium kitchen-sink spec files, seeding `unresolvable-section-handle`.

### Procedure Followed (Four-Step)

**Step 0 — Baseline on correct source**:
- kitchen-sink-free: 13 passed + 2 skipped (18.3 s)
- kitchen-sink-premium: 15 passed + 0 skipped (21.2 s)

Baseline matches expected counts post-e2e-7.6-2.

**Step 1 — Surgical Edit**:
Applied via Edit tool to `src/lib/sectionsDataLayer.ts` lines 270–277. Replaced the 7-line `else` block (comment + ternary `Array.isArray(currentValue) ? currentValue : []`) with a 3-line block (comment + bare `[]`). This reverts the pa-8.5-2 safety-net layer back to the buggy version. Verified via `git diff` — one hunk, exact target change, byte-identical to the e2e-7.5-6 attempt.

**Step 2.5 — Bundle Rebuild (NEW step from e2e-7.6-1)**:
```
npm run build:free && npm run build:premium
```
Both builds completed successfully. Asset hash change confirmed regressed source compiled into bundle:
- Free bundle hash changed: baseline `main-BnAbqtw8.js` → regressed `main-40TRw900.js`
- Premium bundle hash changed: baseline `main-CPPHTtxD.js` → regressed (different hash, sectionsDataLayer.ts is shared)

This step is critical and was absent from e2e-7.5-6; C4 is confirmed closed by e2e-7.6-1's procedure update.

**Step 3 — Regressed-tree dispatch**:
```
npx playwright test --project=kitchen-sink-free --output=test-results/e2e-7.6-3-regressed-free
npx playwright test --project=kitchen-sink-premium --output=test-results/e2e-7.6-3-regressed-premium
```

Results on regressed source:
- kitchen-sink-free: 13 passed + 2 skipped (~17.7 s) — **no failures**
- kitchen-sink-premium: 15 passed + 0 skipped (~21.1 s) — **no failures**

Chain 4.4 passed on both environments despite the regressed code in the bundle. This is the MISSED verdict.

**Step 4 — Restore + rebuild + baseline re-dispatch**:
```
git checkout -- src/lib/sectionsDataLayer.ts
npm run build:free && npm run build:premium
```
Restore verified clean: `git diff src/lib/sectionsDataLayer.ts` returned empty. Bundle rebuilt with restored source.

Re-dispatch baseline:
- kitchen-sink-free: 13 passed + 2 skipped (17.9 s) ✓ (matches Step 0)
- kitchen-sink-premium: 15 passed + 0 skipped (20.6 s) ✓ (matches Step 0)

Restore was byte-identical and baseline returned.

### Cleanup Verification

All four cleanup invariants passed post-restore:
- `git status site/web/app/mu-plugins/` clean (no wce-e2e-fixtures.php residue)
- `git diff site/web/app/themes/` empty (no theme drift)
- `ls site/web/app/mu-plugins/` contains only bedrock files (no test artifacts)
- `git diff tests/e2e/fixtures/` empty (no fixture mutation)

## Root-Cause Analysis (Finding C5)

The verdict MISSED because the test chain's design assumption is incompatible with the current architecture:

**The assumption** (from e2e-7.6-2's Chain 4.4 authoring): Seeding the post with `unresolvable-section-handle` as part of `_wce_data` will cause `resolveSections(field.sections, sectionLists)` to return `length === 0`, exercising the regressed `else` branch.

**Why it fails**: PHP's `ConfigLoader::assemblePostType()` → `resolveField()` → `resolveHandles()` pre-processes the post-type configuration BEFORE emitting the `data-config` JSON to the browser. All section-handle strings in `field.sections` are already resolved to full inline `SectionConfig` objects. At React mount time, the browser receives an array of inline objects, not string handles. The `resolveSections()` call reads from `field.sections` (the config array of inline objects), NOT from `currentValue` (the seeded data). Because every section handle in the config has been pre-resolved by PHP, `resolveSections()` always returns `length >= 1`. The `if` branch is always taken; the `else` branch is architecturally unreachable.

**The seeded handle's actual role**: The `unresolvable-section-handle` in `_wce_data` DOES affect the `currentValue` reconciliation via `reconcileSections(field.sections, currentValue, ...)`, which preserves existing data when handles match. But `resolveSections(field.sections, sectionLists)` — which determines whether the `if` or `else` branch executes — is independent of `currentValue` and depends only on the config's section list and the sectionLists lookup table.

**Production implication**: This architectural gap may exist in production as well as tests. If PHP always pre-resolves section handles, then the TypeScript `else` branch (whose purpose is to handle missing config entries gracefully) may never execute in any realistic scenario, raising the question of whether it is dead code or whether production has defensive coverage the tests lack.

## Deliverables

- **Audit deliverable**: `tests/e2e/shared/regression-test-evidence-rerun-2.md` (new file, preserves Phase 7.5's `regression-test-evidence-rerun.md` for clean audit trail).
- **spec.md A10 update**: Status remains `Invalidated`; `Validated When` extended to `Phase 7.5 (e2e-7.5-6) + Phase 7.6 (e2e-7.6-3)`; `Outcome` appended with C5 finding, root-cause analysis, and Phase 8 recommendation.
- **Bundle + source restoration**: `src/lib/sectionsDataLayer.ts` byte-identical to HEAD; no net code change.

## Phase 8 Recommendation

Three consecutive MISSED verdicts indicate the testing strategy needs architectural review, not tactical patching. The Phase 7.5 review's guidance is being followed: surface the finding with rigorous analysis and recommend Phase 8 investigation rather than extending further within Phase 7. Specific Phase 8 action items:

1. **Determine if the else branch is dead code**: Audit `src/lib/sectionsDataLayer.ts:reconcileFields()` to confirm whether the `else` branch (executing when `resolvedSections.length === 0`) is reachable in production.
2. **If dead**: Evaluate removal vs. defence-in-depth retention. If retained, document the purpose of this defensive layer and update tests to reflect production's actual code path.
3. **If reachable**: Identify what code path in production triggers it, and design a chain that exercises the same path in tests.
4. **Alternative strategy**: If the `else` branch is confirmed dead, select a different regression candidate that exercises an actually-reachable TypeScript code path for the kitchen-sink to catch.

## Lessons Applied

- **`acceptance-criteria`**: Verified all 10 acceptance criteria explicitly (procedure followed, Edit byte-identical, bundle rebuilt, dispatch on both environments, restore clean, baseline returned, deliverable written, spec.md A10 updated, scope contained). The MISSED verdict is a Critical finding, not a silent pass.
- **`fixture-isolation-for-round-trip-tests`**: Restore verified via `git checkout --` and empty `git diff`. Cleanup invariant confirmed all four checks clean post-restore.
- **`browser-crash-fallback-via-analysis`**: No dispatch crashes occurred. Investigation used code analysis (reading `ConfigLoader.php`, tracing execution through `resolveHandles()`, mapping the data-config JSON path to `main.tsx` → `reconcileValues()` → `resolveSections()`) to derive the root cause once the empirical dispatch showed MISSED.

## Acceptance Criteria Verification

All 10 acceptance criteria from the audit procedure met:

1. ✅ Audit followed updated four-step procedure (Step 0 baseline / Step 1 surgical Edit / Step 2.5 bundle rebuild / Step 3 dispatch / Step 4 restore + rebuild + baseline re-dispatch).
2. ✅ Surgical Edit byte-identical to e2e-7.5-6: `else` branch reverted to bare `[]`. Diff shows one hunk at correct location.
3. ✅ Bundle rebuilt between Edit and dispatch (Step 2.5 executed; asset hash change confirmed regressed source in bundle).
4. ✅ Kitchen-sink dispatched on BOTH environments on regressed tree (free and premium).
5. ✅ Restore byte-identical: `git diff src/lib/sectionsDataLayer.ts` empty post-restore.
6. ✅ Bundle rebuilt after restore: both builds green; asset hashes returned to original.
7. ✅ Baseline re-dispatch confirms expected counts: free 13 passed + 2 skipped; premium 15 passed + 0 skipped.
8. ✅ Audit deliverable written to `tests/e2e/shared/regression-test-evidence-rerun-2.md` (new file; `regression-test-evidence-rerun.md` untouched).
9. ✅ spec.md A10 updated: Validated When extended; Outcome appended with C5 finding and Phase 8 recommendation; Status remains `Invalidated` (MISSED).
10. ✅ No source code, fixtures, templates, Chain authoring, or other infrastructure modified outside surgical Edit + restore.

## Predecessor Tasks Enabling This Work

- **e2e-7.6-1**: Updated `playwright-deliberate-regression-audit.md` template to require bundle rebuild (Step 2.5), closing C4.
- **e2e-7.6-2**: Authored Chain 4.4 in both kitchen-sink spec files, seeding `unresolvable-section-handle` to target the `else` branch, closing C3.

Both predecessor tasks were necessary preconditions; their closures were verified in the preconditions check.
