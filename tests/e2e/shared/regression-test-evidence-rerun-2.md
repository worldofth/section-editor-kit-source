# Regression Test Evidence — Deliberate-Regression Audit (Phase 7.6 Re-run)

## Header

- **Audit date**: 2026-05-09
- **Author**: e2e-7.6-3 (generator)
- **Working tree at start**: branch `main`, HEAD `8524894a`
- **Target audited**: kitchen-sink scenario suite (`tests/e2e/free/kitchen-sink.spec.ts`, `tests/e2e/premium/kitchen-sink.spec.ts`) — both environments, after Phase 7.6 closure work (C3 + C4 closed)
- **Reference artifact**: Fix commit `cac305a1` — "[pa-8.5-2]: fix - Global section content no longer lost on edit→save round-trip"
- **Prior deliverables**: `tests/e2e/shared/regression-test-evidence.md` (Phase 7 e2e-7-2, MISSED); `tests/e2e/shared/regression-test-evidence-rerun.md` (Phase 7.5 e2e-7.5-6, MISSED — preserved unchanged)
- **Phase 7.6 closure work in place**:
  - e2e-7.6-1: `playwright-deliberate-regression-audit.md` template updated — Preconditions section + bundle-rebuild Step 2.5 added
  - e2e-7.6-2: Chain 4.4 authored in both kitchen-sink spec files (regression-net for pa-8.5-2 `else` branch; uses `unresolvable-section-handle`)
- **Fixture-isolation assertion**: This audit mutates the working tree mid-flight (Step 2 introduces the regression via surgical Edit to `src/lib/sectionsDataLayer.ts`). The mutation is reverted in Step 4 via `git checkout -- src/lib/sectionsDataLayer.ts`. Final post-audit `git diff` shows empty diff on all tracked files.
- **Autonomous-vs-live boundary**: Not applicable — the kitchen-sink is autonomously dispatchable.

---

## Summary

- **Regression candidate**: pa-8.5-2 — TypeScript safety-net layer in `src/lib/sectionsDataLayer.ts`. Fix SHA `cac305a1`. When `resolvedSections.length === 0` and existing section data is present in `currentValue`, the pre-fix code set `values[field.handle] = []` (discarding data). The fix preserved it: `values[field.handle] = Array.isArray(currentValue) ? currentValue : []`. The surgical Edit reversed the fix, re-introducing the regression to the working tree.
- **Catch verdict**: **MISSED** — the kitchen-sink passed against the regressed tree on both environments (third consecutive MISSED verdict).
- **Baseline (pre-regression)**:
  - kitchen-sink-free: 13 passed + 2 skipped (Chain 3 free scope-skipped; Chain 5 free scope-skipped)
  - kitchen-sink-premium: 15 passed + 0 skipped
- **Regressed tree dispatch**:
  - kitchen-sink-free: 13 passed + 2 skipped (~17.7 s) — no failures
  - kitchen-sink-premium: 15 passed + 0 skipped (~21.1 s) — no failures
- **Root cause of miss** — New finding **C5**: PHP `ConfigLoader::assemblePostType()` resolves all section-handle strings to inline `SectionConfig` objects before emitting the `data-config` JSON to the browser. At React mount time, `field.sections` is always an array of inline objects; `resolveSections()` processes inline objects directly (no handle lookup needed) and returns `resolvedSections.length >= 1` for any non-empty sections field. The `else` branch (`resolvedSections.length === 0`) is **architecturally unreachable from the browser** when the post-type config declares at least one sections entry. Chain 4.4 seeds `_wce_data` with `unresolvable-section-handle` but the `wce_e2e_test.yaml` post-type config's `field.sections` still declares `[kitchen-sink-free, kitchen-sink-premium]` — both resolved to inline objects by PHP. The `unresolvable-section-handle` in the seeded data affects `currentValue` (what gets reconciled) but has no effect on the `resolveSections(field.sections, ...)` call.
- **Restoration verified clean**: Yes — `git diff src/lib/sectionsDataLayer.ts` empty post-restore; `git status` clean.
- **Re-run-after-restore verdict**: Both environments pass (free: 13 passed + 2 skipped; premium: 15 passed + 0 skipped).
- **A10 status**: Remains `Invalidated` — C5 is a deeper architectural finding. Phase 8 architectural review recommended.

---

## Procedure

### Preconditions verified

1. **Predecessor e2e-7.6-1**: Confirmed `playwright-deliberate-regression-audit.md` template contains:
   - A `## Preconditions` section naming bundle-build as load-bearing for TypeScript-layer regressions.
   - Step 2.5 bundle-rebuild step with `npm run build:free && npm run build:premium`.
   - Discriminator clause (TypeScript regressions REQUIRE the rebuild; PHP regressions skip).
   - All structural elements verified in-template before starting.

2. **Predecessor e2e-7.6-2**: Confirmed Chain 4.4 exists in both spec files:
   - `tests/e2e/free/kitchen-sink.spec.ts` line 666: `test.describe('Chain 4.4 — React reconciliation null-config-path (regression-net for pa-8.5-2 else branch)', ...)`
   - `tests/e2e/premium/kitchen-sink.spec.ts` line 801: same describe block

3. **Chain 4.4 precheck dispatch** — confirmed passing on current correct source:
   - `npx playwright test --project=kitchen-sink-free --grep "Chain 4.4"` → 1 passed
   - `npx playwright test --project=kitchen-sink-premium --grep "Chain 4.4"` → 1 passed

### Step 0 — Sanity baseline (kitchen-sink green pre-regression)

```
npx playwright test --project=kitchen-sink-free --output=test-results/e2e-7.6-3-baseline-free
npx playwright test --project=kitchen-sink-premium --output=test-results/e2e-7.6-3-baseline-premium
```

Results:
- **kitchen-sink-free**: 13 passed + 2 skipped (18.3 s)
- **kitchen-sink-premium**: 15 passed + 0 skipped (21.2 s)

Matches expected post-Phase-7.6-e2e-7.6-2 counts. Baseline confirmed; audit proceeded.

Chain 4.4 confirmed active and passing at baseline on both environments:
- Free: `Chain 4.4 ... 4.4.1 unresolvable section handle preserves currentValue through React reconciliation` ✓
- Premium: same ✓

### Step 1 — Apply the surgical Edit

Located the `else` branch in `src/lib/sectionsDataLayer.ts` at lines 270–277 (within `reconcileFields`, `field.type === 'sections'` block). Applied the surgical Edit via Edit tool:

```diff
-      } else {
-        // Sections field with no section configs defined — preserve loaded data as-is
-        // rather than discarding it. This safety net prevents data loss when the
-        // sections list resolves to empty (e.g. misconfigured field config, unknown
-        // handle on the edit page, or global.yaml not yet wired up). The field UI
-        // cannot display a picker, but the stored content is not destroyed.
-        values[field.handle] = Array.isArray(currentValue) ? currentValue : []
+      } else {
+        // Sections field with no section configs defined - create empty array
+        values[field.handle] = []
       }
```

Verification via `git diff src/lib/sectionsDataLayer.ts`:

```diff
diff --git a/src/lib/sectionsDataLayer.ts b/src/lib/sectionsDataLayer.ts
index 026d0cbd..0a180474 100644
--- a/src/lib/sectionsDataLayer.ts
+++ b/src/lib/sectionsDataLayer.ts
@@ -268,12 +268,8 @@ function reconcileFields(
         const currentArray = Array.isArray(currentValue) ? currentValue as Section[] : []
         values[field.handle] = reconcileSections(currentArray, resolvedSections, preserveLostValues, sectionLists)
       } else {
-        // Sections field with no section configs defined — preserve loaded data as-is
-        // rather than discarding it. This safety net prevents data loss when the
-        // sections list resolves to empty (e.g. misconfigured field config, unknown
-        // handle on the edit page, or global.yaml not yet wired up). The field UI
-        // cannot display a picker, but the stored content is not destroyed.
-        values[field.handle] = Array.isArray(currentValue) ? currentValue : []
+        // Sections field with no section configs defined - create empty array
+        values[field.handle] = []
       }
     } else if (field.type === 'children') {
```

One hunk, exactly the targeted change.

### Step 2.5 (NEW) — Rebuild bundle

```
npm run build:free && npm run build:premium
```

Both builds exited cleanly (exit code 0):
- `build:free`: `✓ 2882 modules transformed`, `✓ built in 2.53s`, bundle: `main-40TRw900.js` (577.98 kB)
- `build:premium`: `✓ 2909 modules transformed`, `✓ built in 2.60s`, bundle: `main-CPPHTtxD.js` (489.40 kB)

The regressed source was compiled into the bundle before dispatch. (Asset hash change from `main-BnAbqtw8.js` → `main-40TRw900.js` confirms the bundle was rebuilt with the mutated source.)

### Step 3 — Dispatch against regressed tree

```
npx playwright test --project=kitchen-sink-free --output=test-results/e2e-7.6-3-regressed-free
npx playwright test --project=kitchen-sink-premium --output=test-results/e2e-7.6-3-regressed-premium
```

**kitchen-sink-free** (wall-clock ~17.7 s):
```
  ✓   setup-free › authenticate against free site
  ✓   Chain 1 — Section authoring (free) › 1.1 saves new section YAML with metadata round-trip
  ✓   Chain 2 — Post-type authoring (free) › 2.1 saves new post-type YAML to a throwaway path
  -   Chain 3 — Live preview (free) › 3.1 live preview chain is premium-only (skip)
  ✓   Chain 4 — Publish + render (free) › 4.1 creates wce_e2e_test post and writes section data via meta
  ✓   Chain 4 — Publish + render (free) › 4.2 fragments endpoint renders data-dump JSON for the saved section
  ✓   Chain 4.3 — React reconciliation save round-trip (free) › 4.3.1 React reconcile-and-save preserves existing data
  ✓   Chain 4.4 — React reconciliation null-config-path (free) › 4.4.1 unresolvable section handle preserves currentValue
  -   Chain 5 — Globals (free) › 5.1 globals chain is premium-only (skip)
  ✓   Chain 6 — Clipboard variants (free) › 6a page-to-page clipboard round-trip
  ✓   Chain 6 — Clipboard variants (free) › 6b multi-entry clipboard preserves distinct entries
  ✓   Chain 6 — Clipboard variants (free) › 6c clipboard delete removes entry from list
  + spot-check suite (4 specs): all passed
  2 skipped, 13 passed — NO failures
```

**kitchen-sink-premium** (wall-clock ~21.1 s):
```
  ✓   setup-premium › authenticate against premium site
  ✓   Chain 1 — Section authoring (premium) › 1.1 saves new section YAML with metadata round-trip
  ✓   Chain 2 — Post-type authoring (premium) › 2.1 saves new post-type YAML to a throwaway path
  ✓   Chain 3 — Live preview (premium) › 3.1 preview-active wrapper renders and any wce:* postMessage is dispatched
  ✓   Chain 4 — Publish + render (premium) › 4.1 creates wce_e2e_test post and writes section data via meta
  ✓   Chain 4 — Publish + render (premium) › 4.2 fragments endpoint renders compound link round-trip in data-dump
  ✓   Chain 4.3 — React reconciliation save round-trip (premium) › 4.3.1 React reconcile-and-save preserves existing data
  ✓   Chain 4.4 — React reconciliation null-config-path (premium) › 4.4.1 unresolvable section handle preserves currentValue
  ✓   Chain 5 — Globals (premium) › 5.1 create-and-save single-section global (CMS-mode round-trip)
  ✓   Chain 6 — Clipboard variants (premium) › 6a–6c (all passed)
  + spot-check suite (3 specs): all passed
  15 passed — NO failures
```

**Neither environment failed.** Catch verdict: **MISSED** (third consecutive).

**Investigation — why Chain 4.4 did not catch the regression**:

Hypothesis 1 (Edit incomplete): Ruled out. `git diff src/lib/sectionsDataLayer.ts` was verified showing the bare `[]` assignment in place before both dispatches. Edit was correct and unique.

Hypothesis 2 (Bundle not rebuilt): Ruled out. Step 2.5 was executed; asset hash changed from `main-BnAbqtw8.js` to `main-40TRw900.js`, confirming the bundle contained the regressed code. This is the key improvement over e2e-7.5-6.

Hypothesis 3 (Chain 4.4 assertion shape too weak): Ruled out for wrong reason. The assertion `expect(sections).toHaveLength(1)` is correct in principle. The problem is the trigger condition, not the assertion shape.

Hypothesis 4 — **confirmed root cause (C5)**: PHP `ConfigLoader::resolveField()` → `resolveHandles()` converts string handle references in the post-type YAML (`sections: [kitchen-sink-free, kitchen-sink-premium]`) to **full inline SectionConfig objects** before emitting the `data-config` JSON to the browser. This PHP-side resolution means that when `initSectionEditors()` in `main.tsx` calls `reconcileValues(parsedValues, config.fields, true, enrichedSectionLists)`, the `config.fields[0].sections` is already an array of two inline objects, not string handles. `resolveSections(field.sections, sectionLists)` processes inline objects directly and returns `[{handle: 'kitchen-sink-free', ...}, {handle: 'kitchen-sink-premium', ...}]` — `length === 2 > 0`. The `if` branch (`reconcileSections`) is taken. The `else` branch is never reached regardless of what handle appears in `currentValue` (the seeded `_wce_data`).

Chain 4.4's `sectionHandle = 'unresolvable-section-handle'` is used only when constructing the `wceDataJson` seeded via WP-CLI into `_wce_data`. This becomes `currentValue` (the data to be reconciled) but has no bearing on `field.sections` (the config-driven allowed-sections list). The `reconcileFields` code:

```typescript
const resolvedSections = resolveSections(field.sections, sectionLists)  // ← uses config, not currentValue
if (resolvedSections.length > 0) {
  // if-branch taken (length === 2)
  values[field.handle] = reconcileSections(currentArray, resolvedSections, ...)
} else {
  // else-branch NEVER reached
  values[field.handle] = []
}
```

Chain 4.3 passes `currentArray = [{handle: 'kitchen-sink-premium', ...}]` and `resolvedSections = [{handle: 'kitchen-sink-free', ...}, {handle: 'kitchen-sink-premium', ...}]`. The `reconcileSections` call preserves the data where the handle matches. Chain 4.4 passes `currentArray = [{handle: 'unresolvable-section-handle', ...}]` and the same `resolvedSections` — `reconcileSections` finds no match for the unresolvable handle and drops it (a legitimate lostValues scenario), but the `else` branch is still never reached.

Hypothesis 5 (structural unreachability in production): The PHP-layer always resolving handles before sending config to browser means the `else` branch may never fire in production either — the only way to reach `resolvedSections.length === 0` from the browser would be if the post-type config's `sections` field declared zero section handles, which would be an empty/broken config. This suggests the TypeScript safety-net layer added by pa-8.5-2 may be dead code in the current architecture.

### Step 4 — Restore the working tree

```
git checkout -- src/lib/sectionsDataLayer.ts
git diff src/lib/sectionsDataLayer.ts
```

Post-restore verification: `git diff` returned empty output. Restore byte-identical.

Bundle rebuilt to HEAD:
```
npm run build:free && npm run build:premium
```

Both builds green:
- `build:free`: `✓ built in 2.41s`, bundle `main-CLR9Tp-U.js`
- `build:premium`: `✓ built in 2.53s`, bundle `main-BomnoWPA.js`

**Re-run-after-restore**:

```
npx playwright test --project=kitchen-sink-free --output=test-results/e2e-7.6-3-restored-free
npx playwright test --project=kitchen-sink-premium --output=test-results/e2e-7.6-3-restored-premium
```

- kitchen-sink-free: 13 passed + 2 skipped (17.9 s) — PASS ✓ (matches Step 0 baseline)
- kitchen-sink-premium: 15 passed + 0 skipped (20.6 s) — PASS ✓ (matches Step 0 baseline)

### Step 5 — Update spec.md A10

Edited `.context/praxis/specs/automated-e2e-tests/spec.md` A10 row:

- **Status**: Remains `Invalidated` (MISSED verdict)
- **Validated When**: Updated from `Phase 7.5 (e2e-7.5-6)` → `Phase 7.5 (e2e-7.5-6) + Phase 7.6 (e2e-7.6-3)`
- **Notes (Outcome column)**: Appended C5 finding, root-cause analysis, and Phase 8 recommendation.

---

## Regression Catch Verdict

```
Catch verdict: MISSED (third consecutive)
Candidate: pa-8.5-2 (TypeScript safety-net layer only — surgical Edit fallback)
Fix SHA: cac305a1dcf573633751fd20e8840dc270b27b19
Bug class: PHP-WP-React-PHP cycle — silent data loss when resolvedSections=[]
           with existing currentValue (values[field.handle] = [] discards data)

Kitchen-sink result (regressed tree):
  - kitchen-sink-free:    13 passed, 2 skipped (no failures) — wall-clock ~17.7 s
  - kitchen-sink-premium: 15 passed, 0 skipped (no failures) — wall-clock ~21.1 s

Per-chain × environment grid (regressed tree):
  | Chain                              | Free                         | Premium                      |
  |------------------------------------|------------------------------|------------------------------|
  | Chain 1 (section authoring)        | pass                         | pass                         |
  | Chain 2 (post-type authoring)      | pass                         | pass                         |
  | Chain 3 (live preview)             | skip (premium-only)          | pass                         |
  | Chain 4.1 (REST POST)              | pass                         | pass                         |
  | Chain 4.2 (Layer 3 render)         | pass                         | pass                         |
  | Chain 4.3 (React recon. happy-path)| pass (if-branch, not else)   | pass (if-branch, not else)   |
  | Chain 4.4 (React recon. null-cfg)  | pass (else-branch unreachable) | pass (else-branch unreachable) |
  | Chain 5 (globals)                  | skip (premium-only)          | pass (CMS REST, no TS recon) |
  | Chain 6 (clipboard)                | pass                         | pass                         |

Catch chain: NONE
Catch assertion: NONE
Time-to-catch: N/A — regression was NOT caught
Verdict: MISSED (structural gap C5 — see Findings)

Comparison to prior audits:
  - Phase 7 (e2e-7-2) verdict: MISSED — C1 (Chain 5 skipped both envs) + C2 (Chain 4.2 L3 skipped)
  - Phase 7.5 (e2e-7.5-6) verdict: MISSED — C3 (else branch unreachable from Chain 4.3 fixture)
                                            + C4 (bundle not rebuilt — regressed source didn't reach browser)
  - Phase 7.6 (e2e-7.6-3) verdict: MISSED — C5 (PHP pre-resolves section handles; else branch
                                             architecturally unreachable from browser regardless of Chain 4.4 seed data)
  - C1: resolved by Phase 7.5 (global.yaml fixture + Chain 5.1 body)
  - C2: resolved by Phase 7.5 (view-finder singleton fix)
  - C3: resolved by Phase 7.6 (Chain 4.4 authored with unresolvable handle seed) — BUT C5 reveals
        Chain 4.4's approach cannot trigger the else branch as designed
  - C4: resolved by Phase 7.6 (bundle-rebuild step in template + Step 2.5 in this audit)
  - C5 (new): PHP-side pre-resolution of handle strings means field.sections is always
              inline-object arrays at React mount time; resolveSections() always returns
              length >= 1 for non-empty sections configs; else branch is dead code in production

Miss root cause (structural): PHP ConfigLoader.assemblePostType() resolves string handles to
  inline SectionConfig objects. Browser receives only inline objects. resolveSections() returns
  length >= 1. else-branch unreachable unless sections config declares zero entries.

Coverage gap classification:
  Critical (C5) — else branch of reconcileFields is architecturally unreachable from browser tests
                  because PHP pre-resolves all section handles before sending config to frontend.
```

---

## Findings

### Critical — C5: `else` branch of `reconcileFields` is architecturally unreachable from browser tests (new finding)

**Severity**: Critical
**Symptom**: Chain 4.4 passes against the regressed tree on both environments despite the bundle containing the regression and the test using an `unresolvable-section-handle` seed.
**Root cause**: PHP `ConfigLoader::assemblePostType()` → `resolveField()` → `resolveHandles()` converts section handle strings to full inline `SectionConfig` objects before sending the post-type config JSON to the browser. The `data-config` script element the browser receives contains `field.sections` as an array of resolved objects, not strings. When `main.tsx` calls `reconcileValues(parsedValues, config.fields, ...)`, `resolveSections(field.sections, sectionLists)` processes inline objects directly (no handle-to-config lookup needed) and returns `resolvedSections.length === 2 > 0`. The `else` branch (`resolvedSections.length === 0`) is only reachable when the post-type config declares an empty sections array — which would be a degenerate/broken config.

**Chain 4.4's design assumption vs. reality**: Chain 4.4 assumed that seeding `_wce_data` with an unresolvable handle would trigger `resolvedSections.length === 0`. This assumption is incorrect: `resolveSections` is called with `field.sections` (from the post-type config), not with the seeded `currentValue`'s handle. The seeded `unresolvable-section-handle` appears in `currentValue` and affects `reconcileSections(currentArray, resolvedSections, ...)` (where it would be handled as an orphaned section with no matching config), but the `else` branch requires `resolvedSections.length === 0`, not a mismatch between `currentValue`'s handle and the config's handles.

**Production implication**: The `else` branch may be dead code in the current architecture. The PHP layer always resolves handles before sending config to the browser. The only runtime path to `resolvedSections.length === 0` would be a post-type config with an empty `sections: []` array, which is not a valid production configuration. The TypeScript safety-net added by pa-8.5-2 (`Array.isArray(currentValue) ? currentValue : []`) may never execute.

**Architectural insight**: The pa-8.5-2 fix has two layers (per the `two-layer-data-loss-fix` lesson): the PHP layer (PHP no longer emits empty synthetic sections for unresolvable handles) and the TypeScript safety-net layer (TypeScript preserves loaded data when `resolvedSections` is empty). The PHP fix is demonstrably effective (it's the root-cause fix). The TypeScript safety-net appears to be guarding a code path that the current architecture never exercises. The question for Phase 8 is: was the TypeScript safety-net ever reachable, or was it always precluded by PHP pre-resolution?

**Suggested follow-up**: Phase 8 architectural review should determine whether: (a) the TypeScript `else` branch was reachable in any prior version of the codebase; (b) the PHP pre-resolution behaviour is guaranteed (or could regress such that string handles reach the browser); (c) the TypeScript safety-net should be removed as dead code, or kept as a defence-in-depth guard against PHP-resolution regression; (d) a different regression candidate exists that exercises an actually-reachable TypeScript code path.

### Status of C1–C4 (Prior findings — confirmed resolved)

**C1 (Chain 5 skip)**: Confirmed resolved. Premium Chain 5 passes at baseline (15/15 on premium).
**C2 (Chain 4.2 Layer 3 skip)**: Confirmed resolved. Both environments pass Chain 4.2 at baseline.
**C3 (Chain 4.3 can't reach else branch)**: Addressed by Chain 4.4, but C5 reveals that Chain 4.4 cannot reach the else branch either — for a deeper architectural reason (PHP pre-resolution, not fixture-configuration mismatch).
**C4 (bundle not rebuilt between Edit and dispatch)**: Confirmed resolved. Step 2.5 (bundle rebuild) executed; asset hash change confirms regressed source reached the bundle. This finding is now procedurally closed even though the MISSED verdict persists.

---

## Recommendations for Phase 8

> See § Findings — Critical C5 above for mechanism. The recommendations below assume the C5 root cause (PHP pre-resolution of section handle strings to inline `SectionConfig` objects in `ConfigLoader::resolveHandles()` before the post-type config JSON reaches the browser) and follow from it directly.

### Architectural review (addressing C5)

The three-audit series has converged on a structural finding: the pa-8.5-2 TypeScript safety-net layer's `else` branch is architecturally unreachable from browser tests because PHP pre-resolves all section handles. A Phase 8 architectural review should address:

1. **Verify dead-code hypothesis**: Confirm via `ConfigLoader::resolveHandles()` code analysis that string handles in the post-type config are always converted to inline objects before the browser receives the config. If so, the TypeScript `else` branch is dead code.

2. **Evaluate pa-8.5-2's TypeScript layer**: Determine if the TypeScript safety-net should be removed (dead code removal) or retained (defence-in-depth against PHP-resolution regression). Document the decision with architectural rationale.

3. **Select a different regression candidate**: If the pa-8.5-2 TypeScript layer is confirmed dead code, select a different regression candidate for the catch-verdict audit — one that exercises an actually-reachable code path. The audit procedure (now with Step 2.5 bundle rebuild + the C4 fix) is correct and sound. The candidate selection needs to change.

4. **Audit the discriminator**: The `playwright-deliberate-regression-audit.md` template's discriminator (`PHP-WP-React-PHP cycle`) may need a sub-discriminator: within TypeScript-layer regressions, distinguish between those that exercise client-side logic driven by data received from PHP (where PHP pre-processing may preclude certain code paths) versus those that exercise logic driven purely by user interaction state.

---

## Cleanup Invariant

```
git status site/web/app/mu-plugins/
→ On branch main ... nothing to commit, working tree clean

git diff site/web/app/themes/
→ (empty)

ls site/web/app/mu-plugins/
→ bedrock-autoloader.php  bedrock-disallow-indexing/
(no wce-e2e-fixtures.php — mu-plugin cleaned up correctly)

git diff tests/e2e/fixtures/
→ (empty)
```

All four invariants clean. No fixture residue.

---

## Git Status Confirmation

Post-audit `git status` (after deliverable written):

```
On branch main
Your branch is ahead of 'origin/main' by 15 commits.

nothing to commit, working tree clean
```

Post-audit `git diff` on tracked production files:

```
(empty — src/lib/sectionsDataLayer.ts byte-identical to HEAD)
```

New/modified files (deliverable only, staged by orchestrator):
- `tests/e2e/shared/regression-test-evidence-rerun-2.md` (new — this file)
- `.context/praxis/specs/automated-e2e-tests/spec.md` (A10 row update — Validated When + Outcome appended)
- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.6-3/handoffs/generator-result-1.md` (new — handoff)
- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.6-3/handoffs/process-reflection-generator.md` (new — reflection)

All production code, tests/e2e specs, mu-plugin, lifecycle scripts, and fixture files are byte-identical to HEAD.
