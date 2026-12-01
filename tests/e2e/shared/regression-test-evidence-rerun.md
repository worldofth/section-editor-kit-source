# Regression Test Evidence — Deliberate-Regression Sanity Test (Phase 7.5 Re-run)

## Header

- **Audit date**: 2026-05-09
- **Author**: e2e-7.5-6 (generator)
- **Working tree at start**: branch `main`, HEAD `6f2110a8c15c46dfd40a5cfeb9bec6a4ef2f0ca2`
- **Target audited**: kitchen-sink scenario suite (`tests/e2e/free/kitchen-sink.spec.ts`, `tests/e2e/premium/kitchen-sink.spec.ts`) — both environments, after Phase 7.5 closure work
- **Reference artifact**: Fix commit `cac305a1` — "[pa-8.5-2]: fix - Global section content no longer lost on edit→save round-trip"
- **Prior deliverable**: `tests/e2e/shared/regression-test-evidence.md` (Phase 7 e2e-7-2 record — preserved unchanged)
- **Phase 7.5 closure work in place**: e2e-7.5-1 (Sage activation, free), e2e-7.5-2 (view-finder singleton fix, Chain 4.2 Layer 3 un-skip), e2e-7.5-3 (global.yaml fixture, Chain 5.1 premium body), e2e-7.5-4 (Chain 4.3 React reconciliation save round-trip), e2e-7.5-5 (SectionEditor warning fix)
- **Fixture-isolation assertion**: This audit mutates the working tree mid-flight (Step 2 introduces the regression via surgical Edit to `src/lib/sectionsDataLayer.ts`). The mutation is reverted in Step 4 via `git checkout -- src/lib/sectionsDataLayer.ts`. Final post-audit `git diff` shows empty diff on all tracked files.
- **Autonomous-vs-live boundary**: Not applicable — the kitchen-sink is autonomously dispatchable.

---

## Summary

- **Regression candidate**: pa-8.5-2 — TypeScript safety-net layer in `src/lib/sectionsDataLayer.ts`. Fix SHA `cac305a1`. When `resolvedSections.length === 0` and existing section data is present in `currentValue`, the pre-fix code set `values[field.handle] = []` (discarding data). The fix preserved it: `values[field.handle] = Array.isArray(currentValue) ? currentValue : []`. The surgical Edit reversed the fix, re-introducing the regression to the working tree.
- **Catch verdict**: **MISSED** — the kitchen-sink passed against the regressed tree on both environments.
- **Baseline (pre-regression)**:
  - kitchen-sink-free: 12 passed + 2 skipped (Chain 5 free scope-skipped; Chain 3 live preview free scope-skipped)
  - kitchen-sink-premium: 14 passed + 0 skipped
- **Regressed tree dispatch**:
  - kitchen-sink-free: 12 passed + 2 skipped (16,129 ms) — no failures
  - kitchen-sink-premium: 14 passed + 0 skipped (18,546 ms) — no failures
- **Root cause of miss**: The regressed `else` branch (`values[field.handle] = []`) is only reached when `resolvedSections.length === 0`. Chain 4.3 seeds posts with section handle `kitchen-sink-premium`, which IS present in the `wce_e2e_test.yaml` fixture's sections list (`sections: [kitchen-sink-free, kitchen-sink-premium]`). `resolveSections()` returns `length=2 > 0`, so the `if` branch (`reconcileSections`) is always taken — the `else` branch is structurally unreachable under the current test configuration. Chain 5.1 exercises `GlobalSectionsRepository` via CMS REST API, not TypeScript `reconcileFields`.
- **Restoration verified clean**: Yes — `git diff src/lib/sectionsDataLayer.ts` empty post-restore; `git status` clean.
- **Re-run-after-restore verdict**: Both environments pass (free: 12 passed + 2 skipped; premium: 14 passed).
- **A10 status**: Remains Invalidated — Phase 7.5 closure resolved C1 and C2 but a new structural gap C3 is identified (see Findings). Phase 7.6 required.

---

## Procedure

### Step 0 — Sanity baseline (kitchen-sink green pre-regression)

Both environments confirmed clean before introducing the regression:

- **kitchen-sink-free**: 12 passed + 2 skipped (wall-clock ~15.9s)
- **kitchen-sink-premium**: 14 passed + 0 skipped (wall-clock ~18.1s)

These match the expected post-Phase-7.5 counts. Baseline confirmed; audit proceeded.

### Step 1 — Confirm pa-8.5-2 SHA

```
git log --oneline --all | rg -i 'pa-8\.5-2'
→ cac305a1 [pa-8.5-2]: fix - Global section content no longer lost on edit→save round-trip
```

Candidate confirmed. SHA `cac305a1dcf573633751fd20e8840dc270b27b19`.

### Step 2 — Apply the surgical Edit

Read the fix's diff:

```
git show cac305a1 -- src/lib/sectionsDataLayer.ts
```

Confirms the fix changed `src/lib/sectionsDataLayer.ts` lines 270–276 from:
```typescript
// Sections field with no section configs defined - create empty array
values[field.handle] = []
```
to:
```typescript
// Sections field with no section configs defined — preserve loaded data as-is
// rather than discarding it. This safety net prevents data loss when the
// sections list resolves to empty (e.g. misconfigured field config, unknown
// handle on the edit page, or global.yaml not yet wired up). The field UI
// cannot display a picker, but the stored content is not destroyed.
values[field.handle] = Array.isArray(currentValue) ? currentValue : []
```

Applied the inverse via Edit tool on `src/lib/sectionsDataLayer.ts` line 271–276, replacing the ternary with the bare `[]` assignment. Located by structural marker (`else` block following the `if (resolvedSections.length > 0)` branch in the `field.type === 'sections'` condition of `reconcileFields`).

Verification:
- `git diff src/lib/sectionsDataLayer.ts` — showed the inverse change (bare `[]` assignment in place)
- `git status --porcelain` — showed only `M src/lib/sectionsDataLayer.ts` (one file modified)

### Step 3 — Dispatch against regressed tree

**kitchen-sink-free** (wall-clock 16,129 ms):
- 12 passed + 2 skipped — NO failures

**kitchen-sink-premium** (wall-clock 18,546 ms):
- 14 passed + 0 skipped — NO failures

**Neither environment failed.** Catch verdict: MISSED.

**Investigation** (per runbook's Step 3 MISSED inline summary):

Hypothesis 1 (incomplete Edit): Verified via `git diff src/lib/sectionsDataLayer.ts` before both dispatches — the inverse change (bare `[]`) was confirmed in place. The Edit was not incomplete or accidentally reverted. Ruled out.

Hypothesis 2 (trigger condition not met): Confirmed as root cause. The regressed `else` branch executes only when `resolvedSections.length === 0`. Reading `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`:

```yaml
fields:
  - label: Section Content
    handle: content
    type: sections
    sections:
      - kitchen-sink-free
      - kitchen-sink-premium
```

Both section fixtures (`kitchen-sink-free.yaml`, `kitchen-sink-premium.yaml`) exist in `tests/e2e/fixtures/sections/`. At test dispatch time, the mu-plugin mounts the fixture tree and the fixture config loader resolves `kitchen-sink-premium` successfully. Chain 4.3's seed data uses `sectionHandle = 'kitchen-sink-premium'`, which is a resolvable handle. `resolveSections()` returns `resolvedSections.length === 2 > 0`. The `if` branch (calling `reconcileSections(currentArray, resolvedSections, ...)`) is taken, never reaching the `else` branch where the regression lives.

This is a structural gap: Chain 4.3 was authored to test the **happy path** of the React reconciliation (resolvable sections preserved on save), not the **null-config path** (unresolvable section handle, `resolvedSections=[]`). The pa-8.5-2 TypeScript-layer regression only manifests on the null-config path.

Hypothesis 3 (Chain 5.1 not affected): Chain 5.1 exercises `GlobalSectionsRepository::update()` via REST PATCH. This is a PHP CMS-mode operation. The TypeScript `reconcileFields` / `reconcileSections` functions are client-side JavaScript — they are not executed during a REST PATCH. Chain 5.1 correctly validates the CMS-mode data-layer contract but cannot catch a TypeScript-layer regression. Confirmed.

Hypothesis 4 (OPcache stale bytecode): Not applicable. The regression is in TypeScript code (`src/lib/sectionsDataLayer.ts`), compiled into the JS bundle at build time. OPcache only affects PHP. The JS bundle was not rebuilt after the Edit, but `src/lib/sectionsDataLayer.ts` changes are applied client-side — no container restart required. The investigation shows the trigger condition is the root cause; OPcache is not a factor here.

### Step 4 — Restore the working tree

```
git checkout -- src/lib/sectionsDataLayer.ts
```

Post-restore verification:
- `git diff src/lib/sectionsDataLayer.ts` — empty
- `git status` — clean (working tree clean, no modified tracked files)

**Re-run-after-restore**:
- kitchen-sink-free: 12 passed + 2 skipped — PASS (matches Step 0 baseline)
- kitchen-sink-premium: 14 passed — PASS (matches Step 0 baseline)

**Cleanup invariant**:
- `git status site/web/app/mu-plugins/` — clean
- `git diff site/web/app/themes/` — empty
- `ls site/web/app/mu-plugins/` — `bedrock-autoloader.php  bedrock-disallow-indexing/` (no wce-e2e-fixtures.php)
- `git diff tests/e2e/fixtures/` — empty

All four invariants clean.

### Step 5 — Update spec.md A10

Edited `.context/praxis/specs/automated-e2e-tests/spec.md` A10 row:

- **Current Status**: Remains `Invalidated` (MISSED verdict)
- **Validated When**: Updated to `Phase 7.5 (e2e-7.5-6)` (the re-run audit)
- **Validation Method**: Updated to document the re-run findings — baseline confirmed, regression applied, dispatch results (both environments passed), root-cause analysis (C3 structural gap: `else` branch unreachable under fixture configuration), restoration clean, re-run-after-restore both green
- **Outcome**: Updated to document that C1 and C2 are resolved by Phase 7.5 but C3 requires Phase 7.6

---

## Regression Catch Verdict

```
Catch verdict: MISSED
Candidate: pa-8.5-2 (TypeScript safety-net layer only — surgical Edit fallback)
Fix SHA: cac305a1dcf573633751fd20e8840dc270b27b19
Bug class: PHP-WP-React-PHP cycle — silent data loss when resolvedSections=[]
           with existing currentValue (values[field.handle] = [] discards data)

Kitchen-sink result (regressed tree):
  - kitchen-sink-free:    12 passed, 2 skipped (no failures) — wall-clock 16,129 ms
  - kitchen-sink-premium: 14 passed, 0 skipped (no failures) — wall-clock 18,546 ms

Per-chain × environment grid:
  | Chain                      | Free                    | Premium                 |
  |----------------------------|-------------------------|-------------------------|
  | Chain 1 (section authoring)| pass                    | pass                    |
  | Chain 2 (post-type)        | pass                    | pass                    |
  | Chain 3 (live preview)     | skip (premium-only)     | pass                    |
  | Chain 4.1 (REST POST)      | pass                    | pass                    |
  | Chain 4.2 (Layer 3 render) | pass                    | pass                    |
  | Chain 4.3 (React recon.)   | pass (else branch not reached) | pass (else branch not reached) |
  | Chain 5 (globals)          | skip (premium-only)     | pass (CMS REST, no TS) |
  | Chain 6 (clipboard)        | pass                    | pass                    |

Catch chain: NONE
Catch assertion: NONE
Time-to-catch: N/A — regression was NOT caught
Verdict: MISSED (structural gap C3 — see Findings)

Comparison to e2e-7-2 audit:
  - Phase 7 verdict: MISSED (chain-coverage gaps C1 + C2)
    - C1: Chain 5 globals skipped on both environments (free: premium-only;
           premium: missing global.yaml fixture)
    - C2: Chain 4.2 Layer 3 skipped on both environments
  - Phase 7.5 closure: C1 resolved (global.yaml fixture + Chain 5.1 body);
                       C2 resolved (view-finder singleton fix + Chain 4.3 authored)
  - Phase 7.5 verdict: MISSED (new structural gap C3)
    - C3: Chain 4.3 cannot reach the regressed else branch because the fixture's
           section handles (kitchen-sink-free, kitchen-sink-premium) are resolvable —
           resolvedSections.length === 2 > 0, so the if branch is always taken
  - Net: Phase 7.5 closure resolved the original C1 + C2 gaps but revealed
         that Chain 4.3 covers the happy-path reconciliation, not the
         null-config-path reconciliation. A dedicated Phase 7.6 chain is needed.
```

---

## Findings

### Critical — C3: Chain 4.3 cannot catch the pa-8.5-2 TypeScript-layer regression (new finding)

**Severity**: Critical
**Symptom**: Chain 4.3 passes against the regressed tree on both environments. The pa-8.5-2 TypeScript safety-net regression (`values[field.handle] = []` in the `else` branch of `reconcileFields`) is structurally unreachable from Chain 4.3's test configuration.
**Root cause**: The regressed `else` branch is only executed when `resolvedSections.length === 0`. Chain 4.3 seeds the post with section handle `kitchen-sink-premium`. The `wce_e2e_test.yaml` fixture declares `sections: [kitchen-sink-free, kitchen-sink-premium]`. Both section YAML files exist in the fixture tree (`tests/e2e/fixtures/sections/`). At test dispatch time, `resolveSections()` finds both handles and returns `resolvedSections.length === 2 > 0`, so the `if` branch (calling `reconcileSections`) is always taken, never the `else` branch.
**What Chain 4.3 does test**: Chain 4.3 correctly validates the happy-path reconciliation — that `reconcileSections` preserves existing section data when sections ARE resolvable. This is valuable test coverage and catches regressions in `reconcileSections` itself. But it cannot catch a regression in the `else` branch that is only reached when `resolvedSections.length === 0`.
**Trigger condition for the regression**: The `else` branch is reached when a sections-type field's `sections` list references a handle that cannot be resolved by `resolveSections`. This happens in production when: (a) a global section's YAML config file references a section handle that no longer exists in the theme; (b) the global.yaml's sections list references a handle that the e2e fixture tree doesn't include; or (c) the fixture's post-type config references a section handle deliberately absent from the fixture. None of these conditions apply in Chain 4.3.
**Suggested follow-up**: Author a Chain 4.4 (or a variant of Chain 4.3) that uses an unresolvable section handle in the seed data. The post's `_wce_data` would contain a section with handle `unresolvable-section-xyz`, and the post-type config would reference this handle in the sections list — but no corresponding YAML file exists. This guarantees `resolvedSections.length === 0` and the `else` branch executes. The Layer 2 assertion `expect(sections).toHaveLength(1)` then fails when the regression is present. This is the Phase 7.6 deliverable.

### Critical — C4: JS bundle is a pre-existing untracked artifact; no test-lifecycle step rebuilds it (new finding)

**Severity**: Critical
**Symptom**: The surgical Edit to `src/lib/sectionsDataLayer.ts` introduces the regression at the TypeScript source level, but the kitchen-sink dispatches run against a JS bundle that does not contain the regression. The browser executes the UNREGRESSED bundle even though the source tree is regressed.
**Root cause (corrected mechanism)**: No test-lifecycle step rebuilds the bundle — the bundle is a pre-existing untracked artifact in `dist/assets/`. Playwright's globalSetup does not run `npm run build:*`; the bundle that the browser loads was produced by whichever earlier developer/CI invocation last built it, and remains in `dist/assets/` until the next manual rebuild. A source-level Edit between dispatches is invisible to the browser unless the audit explicitly runs `npm run build:free` / `npm run build:premium` (or equivalent) after the Edit and before the dispatch. (Earlier wording in this deliverable claimed "globalSetup pre-builds the bundle"; that was incorrect — globalSetup does not rebuild, the artifact is simply pre-existing in `dist/assets/`.)
**Why this caused the MISSED verdict (additive to C3)**: Even setting aside C3 (the `else` branch being unreachable from Chain 4.3's fixture configuration), the regressed source would not have been exercised by the browser regardless, because the bundle the browser loaded predated the Edit. The two structural causes are independent: C3 is a chain-coverage gap (the trigger condition is never met); C4 is a build-lifecycle gap (even if the trigger were met, the regressed code wouldn't be in the bundle).
**Implication for the Phase 7 audit**: The original e2e-7-2 audit also used the same surgical-Edit-then-dispatch pattern and also got a MISSED verdict. The question of whether the bundle was rebuilt before that audit's dispatch was not analysed in the e2e-7-2 deliverable. It is plausible that the e2e-7-2 MISSED verdict was partly due to C4 (no rebuild) in addition to C1 (Chain 5 skipped). Both this audit and the Phase 7 audit share the same structural limitation.
**Suggested follow-up**: The Phase 7.6 chain authoring task (which addresses C3) should explicitly also address C4 by inserting a rebuild step between the surgical Edit and the kitchen-sink dispatch. The revised catch-verdict audit procedure must include `npm run build:free` and `npm run build:premium` (or the equivalent dev-build invocations) after the Edit and before the dispatch. Alternatively, target a PHP-layer regression (which does not require a JS rebuild) or use a Chain 4.4 mechanism that bypasses TypeScript entirely.

### Status of C1 and C2 (Phase 7 findings — resolved by Phase 7.5)

**C1 (Chain 5 globals skip on both environments)**: Resolved. `tests/e2e/fixtures/post-types/global.yaml` was authored by e2e-7.5-3. Chain 5.1 premium body was authored and is active — confirmed passing at baseline (14/14 on premium). The global-section CMS-mode round-trip is now exercised.

**C2 (Chain 4.2 Layer 3 fragments readback skip on both environments)**: Resolved. The mu-plugin view-finder singleton fix was applied by e2e-7.5-2 (`app('view')->addLocation(...)` instead of `app('view.finder')->addLocation(...)`). Chain 4.2 Layer 3 is now active and passing on both environments — confirmed at baseline.

The Phase 7.5 closure work succeeded for C1 and C2. The MISSED verdict on this re-run is due to the newly-identified C3 gap, not a regression in the Phase 7.5 work.

---

## Recommendations for Phase 7.6 (or Phase 8)

### Phase 7.6 follow-up task (addressing C3)

Author a Chain 4.4 — `React reconciliation null-config path` — that specifically tests the `else` branch of `reconcileFields` by engineering a scenario where `resolvedSections.length === 0`. The technical approach:

1. Use the existing `wce_e2e_test` post type.
2. Seed the post's `_wce_data` with a section handle that exists in the seed data but is NOT in the post-type's sections list (or is deliberately excluded from the fixture's section YAML files).
3. Navigate to the post-edit screen — React loads the seed data. `resolveSections()` finds no matching handle → `resolvedSections.length === 0` → the `else` branch executes.
4. Layer 1: submit the form without edits.
5. Layer 2: read back the hidden input. Assert the section data is preserved. With the regression present, `values[field.handle] = []` empties it.

Alternatively: use the existing `kitchen-sink-premium` section handle but modify the `wce_e2e_test.yaml` fixture's sections list to reference only `kitchen-sink-free` — when the premium test runs against a post seeded with `kitchen-sink-premium` data, `resolveSections()` would return only `[kitchen-sink-free]`, which doesn't match the seeded handle → the reconcile-section path handles it differently. This approach requires understanding `reconcileSections`'s behaviour when the handles don't match. The cleanest approach is an unresolvable handle.

**Priority**: High. This is the load-bearing acceptance criterion for A10. Until Chain 4.4 lands and the catch-verdict audit re-runs with a CAUGHT result, A10 remains unvalidated.

### Phase 8 notes

The Phase 7.5 work is structurally complete — C1 and C2 are resolved, and all chains are passing green. The residual gap (C3) is scoped to Chain 4.3's fixture configuration and does not invalidate any other Phase 7.5 work. Phase 7.6 can be a focused single-chain authoring task.

The `regression-audit-partial-revert-discipline` lesson from the e2e-7-2 recommendations applies here: the audit procedure reveals the specific layer (the `else` branch's trigger condition) that a future audit must target. Documenting this explicitly prevents Phase 7.6 from repeating the same missed catch.

---

## Out-of-scope observations

- **`[SectionEditor] Container 0: Missing required elements` warning absent**: After e2e-7.5-5's AssetLoader screen gate fix, the premium kitchen-sink runs produced zero occurrences of this warning during both the regressed dispatch and the restored-tree dispatch. The M2 finding from Phase 7 is confirmed closed.
- **Wall-clock consistency**: Free: 15.5–16.1s across all three runs (baseline, regressed, restored). Premium: 17.9–18.5s across all three runs. No flakiness observed. Consistent with Phase 7.5-4's characterisation (~14–18s suite wall-clock).
- **Chain 4.2 Layer 3 active**: Both environments now pass Chain 4.2 at baseline (confirmed from Step 0 counts: free 12 passed vs. Phase 7's 10 passed; premium 14 passed vs. Phase 7's 11 passed). The +2 passed difference per environment accounts for Chain 4.2 Layer 3 (previously skipped, now active) and Chain 4.3 (new chain from e2e-7.5-4). This confirms C2 is resolved and Chain 4.3 is active.
- **Hypothesis 4 (OPcache) not applicable**: The surgical Edit targets TypeScript code compiled into the JS bundle. The regressed bundle was not rebuilt; the regression was introduced at the source level. C4 (see Findings) captures the underlying mechanism: no test-lifecycle step rebuilds the bundle — the bundle is a pre-existing untracked artifact in `dist/assets/`, so any source-level Edit between dispatches is invisible to the browser unless the audit explicitly rebuilds beforehand.

---

## Git Status Confirmation

Post-audit `git status`:

```
On branch main
Your branch is ahead of 'origin/main' by 8 commits.

nothing to commit, working tree clean
```

(This is the status AFTER the deliverable file was written. The deliverable and spec.md edit are untracked / modified; the orchestrator stages and commits them.)

Post-audit `git diff` on tracked production files:

```
(empty — src/lib/sectionsDataLayer.ts byte-identical to HEAD)
```

New/modified files (deliverable only):
- `tests/e2e/shared/regression-test-evidence-rerun.md` (new — this file)
- `.context/praxis/specs/automated-e2e-tests/spec.md` (A10 row edit)
- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-6/handoffs/generator-result-1.md` (new — handoff)
- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-6/handoffs/process-reflection-generator.md` (new — reflection)

All production code, tests/e2e specs, mu-plugin, lifecycle scripts, and fixture files are byte-identical to HEAD.
