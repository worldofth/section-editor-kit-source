# e2e-7-2 Generator Result (iter-1)

## What was implemented

Ran the Phase 7 deliberate-regression sanity audit against the kitchen-sink suite. The audit validated assumption A10: "deliberately introducing a known PHP-WP-React-PHP regression is caught by the kitchen-sink within one run."

**Audit outcome**: **MISS verdict** — the kitchen-sink did NOT catch the pa-8.5-2 TypeScript regression. Both environments passed the regressed tree (free: 10 passed + 2 skipped; premium: 11 passed + 2 skipped). The miss is a valid and valuable audit result: it exposes two Critical coverage gaps (Chain 5 globals skipped on both environments; Chain 4.2 Layer 3 fragments readback skipped on both environments).

The deliverable `tests/e2e/shared/regression-test-evidence.md` is the sole output. The deliverable records the four-step procedure, the miss verdict with full root-cause analysis, two Critical findings, two additional findings (High + Medium), out-of-scope observations, and recommendations for Phase 8.

**Working tree restored**: `git checkout -- src/lib/sectionsDataLayer.ts` restored the regressed file to HEAD state before handoff. Post-restoration kitchen-sink runs confirm both environments green.

## Files changed

**New file (deliverable)**:
- `tests/e2e/shared/regression-test-evidence.md` — the audit deliverable per the structure in `generator/audit-procedure.md`.

**No other files modified**. Confirmed via `git status` (clean except deliverable) and `git diff` (empty on all tracked files).

Production code (`site/web/app/plugins/**`, `site/web/app/themes/**`), tests/e2e specs, mu-plugin, and lifecycle scripts are byte-identical to HEAD.

## Deviations

### (a) Regression candidate selection

**Chosen**: pa-8.5-2 — TypeScript `sectionsDataLayer.ts` safety-net layer only.
**Fix SHA**: `cac305a1dcf573633751fd20e8840dc270b27b19`
**Bug class**: PHP-WP-React-PHP cycle — when `resolvedSections.length === 0` and existing section data is present, the pre-fix code set `values[field.handle] = []`, discarding the data. The fix preserved it: `values[field.handle] = Array.isArray(currentValue) ? currentValue : []`.

Rationale for choosing pa-8.5-2: it is the audit-procedure's recommended pick, it is a genuine PHP-WP-React-PHP cycle regression (the data loss requires the full PHP→JSON→React→PHP cycle to manifest; a PHPUnit test in isolation would not have triggered the reconciliation discarding path), and the TypeScript layer is cleanly revertible.

Note: pa-8.5-2 has two layers — PHP `AdminPages.php` and TypeScript `sectionsDataLayer.ts`. Only the TypeScript layer was introduced because `git show cac305a1 | git apply -R` and `git revert --no-commit cac305a1` both produced irreconcilable conflicts in `AdminPages.php` (later commits refactored that file substantially). The miss verdict holds regardless: Chain 5 is the only chain that would have caught either layer, and Chain 5 is skipped on both environments.

### (b) Revert mechanism

**Chosen**: Manual `Edit` to `src/lib/sectionsDataLayer.ts` (surgical file-level revert, equivalent to `git apply -R` scoped to one file).

Rationale: both standard revert mechanisms failed with conflicts. `git apply -R` produced patch-failure errors on `AdminPages.php`, `AdminPagesTest.php`, and two `.context/` YAML files. `git revert --no-commit` produced conflicts in the same files. The TypeScript file was cleanly revertible via `Edit` because no later commits touched that specific function's conditional logic.

### (c) Multi-environment dispatch decision

**Chosen**: Both free and premium.

Rationale: the default (both environments) was retained. The pa-8.5-2 regression primarily targets the premium environment (global sections are premium-only), but the TypeScript `sectionsDataLayer.ts` safety-net affects all environments. Running free confirmed that no basic chain (1, 2, 4, 6) catches the regression on either environment, producing a cleaner miss verdict. Running only premium would have been defensible (the PHP layer is premium-only), but dispatching both costs ~30s total and eliminates any ambiguity.

## Lessons applied

### `fixture-isolation-for-round-trip-tests` (weight 5)

The regression revert IS a tracked-state mutation. The audit applied the stash-restore pattern via `git checkout --` in Step 4. The revert touched only `src/lib/sectionsDataLayer.ts`; the restoration brought it byte-identical to HEAD before handoff. Post-restoration `git diff` was empty on all tracked files.

Drifts catalogued (not fixed) during dispatch:
- Chain 4.2 Layer 3 is unreachable on free (architectural — `twentytwentyfive` theme lacks Acorn/Sage). Surfaced under Critical finding C2 and Out-of-scope observations.
- Chain 4.2 Layer 3 is unreachable on premium (mu-plugin view-finder singleton bug — `app('view.finder')` is a factory binding). Same finding C2.
- Chain 5 is skipped on premium (missing `tests/e2e/fixtures/post-types/global.yaml`). Surfaced under Critical finding C1.

These gaps are named in the deliverable's Findings section, not fixed inline.

### `browser-crash-fallback-via-analysis` (weight 4)

No browser crash occurred during the audit dispatches. All Playwright runs completed cleanly. The fallback procedure was not invoked. The lesson was consulted as a precaution before Step 3 dispatch.

### `acceptance-criteria` (weight 4)

The audit's verdict verifies the stated goal (A10: "kitchen-sink catches the regression within one run"), not just "tests ran". The kitchen-sink passing against the regressed tree is explicitly classified as a MISS verdict — not a valid catch. The deliverable's "Regression Catch Verdict" block names the catch chain as NONE and the assertion as NONE, and the miss root cause is traced through the chain-coverage analysis. This satisfies the lesson's directive that "a kitchen-sink that misses the regression is a Critical finding."

### `out-of-scope-validation` (weight 5)

The console warning `[SectionEditor] Container 0: Missing required elements` appeared during premium kitchen-sink runs (both regressed and restored). This is a pre-existing observation that did not cause test failures. It is recorded in the deliverable's Out-of-scope observations section without investigation or inline fix.

## Audit verdict block

```
Catch verdict: MISSED
Candidate: pa-8.5-2 (TypeScript sectionsDataLayer.ts safety-net layer)
Fix SHA: cac305a1
Bug class: PHP-WP-React-PHP cycle — sections-type field value discarded to []
           when resolvedSections is empty and existing data present in currentValue

Kitchen-sink result (regressed tree):
  - kitchen-sink-free:    10 passed, 2 skipped (no failures)  wall-clock 13,099 ms
  - kitchen-sink-premium: 11 passed, 2 skipped (no failures)  wall-clock 15,708 ms

Miss root cause: Chain 5 (globals) test.skip on both environments.
  Chain 5 is the only chain that exercises the global-section edit→save
  round-trip where resolvedSections resolves to empty with existing stored
  data. All other chains bypass React reconciliation (REST direct writes)
  or run only in create mode (no existing data, so [] === [] is correct).

Coverage gaps: Critical — C1 (Chain 5 skip / missing global.yaml fixture);
               Critical — C2 (Chain 4.2 Layer 3 skip on both environments)
```

## Restoration verification

- **Post-restore `git diff`**: Empty on all tracked files.
- **Post-restore `git status`**: `nothing to commit, working tree clean` (excluding the deliverable).
- **Re-run-after-restore, free**: 10 passed, 2 skipped, 13.1s — PASS.
- **Re-run-after-restore, premium**: 11 passed, 2 skipped, 14.7s — PASS.
- **Cleanup invariant**: `git status site/web/app/mu-plugins/` clean; `git diff site/web/app/themes/` empty; `ls site/web/app/mu-plugins/` shows only `bedrock-autoloader.php` and `bedrock-disallow-indexing` (mu-plugin not present).
