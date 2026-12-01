# Regression Test Evidence — Deliberate-Regression Sanity Test

## Header

- **Audit date**: 2026-05-09
- **Author**: e2e-7-2 (generator)
- **Working tree at start**: branch `main`, HEAD `a820068c9109b6e1e0025ec54c6de3c7245ed790`
- **Target audited**: kitchen-sink scenario suite (`tests/e2e/free/kitchen-sink.spec.ts`, `tests/e2e/premium/kitchen-sink.spec.ts`)
- **Reference artifact**: Fix commit `cac305a1` — "[pa-8.5-2]: fix - Global section content no longer lost on edit→save round-trip"
- **Fixture-isolation assertion**: This audit mutates the working tree mid-flight (Step 2 introduces the regression). The mutation is reverted in Step 4. Final post-audit `git status` shows only `regression-test-evidence.md` modified.
- **Autonomous-vs-live boundary**: Not applicable (the kitchen-sink is autonomously dispatchable; no live human facilitation needed for this audit class).

---

## Summary

- **Regression candidate chosen**: pa-8.5-2 — `sectionsDataLayer.ts` safety-net: when `resolvedSections` is empty and existing section data is present in `currentValue`, the pre-fix code discarded data to `[]`. This is a genuine PHP-WP-React-PHP cycle regression: the PHP synthetic-config build returns no resolved sections (a backend-to-frontend transport outcome), React's `reconcileFields` discards the existing data (the React-layer regression), and a subsequent save round-trip loses content permanently (the PHP write path writes the discarded empty array). Fix SHA: `cac305a1`.
- **Catch verdict**: **MISSED** — the kitchen-sink passed against the regressed tree on both environments. The suite did NOT catch the pa-8.5-2 regression.
- **Time-to-catch**: N/A (missed). Dispatch wall-clock: free 13,099 ms (10 passed + 2 skipped); premium 15,708 ms (11 passed + 2 skipped).
- **Restoration verified clean**: Yes — `git status` shows working tree clean after `git checkout -- src/lib/sectionsDataLayer.ts`.
- **Re-run-after-restore verdict**: Both environments pass (free 10 passed + 2 skipped in 13.1s; premium 11 passed + 2 skipped in 14.7s).

---

## Procedure

### Step 1 outcome — Regression candidate selection

**Candidate selected**: pa-8.5-2 (TypeScript `sectionsDataLayer.ts` safety-net revert).

The spec.md problem statement names five candidates. pa-9.5-5 is explicitly excluded (PHPUnit-only; kitchen-sink cannot detect). The audit-procedure's discriminator requires a PHP-WP-React-PHP cycle regression. pa-8.5-2 satisfies this:

- **PHP leg**: The PHP synthetic-config build for the global-sections edit page previously fell through to `$syntheticSectionsValue = []` when the section handle could not be resolved (a backend transport outcome that delivers zero resolved sections to the React client). Note: the PHP part of pa-8.5-2 (`AdminPages.php`) could not be surgically reverted — the current `AdminPages.php` has been substantially refactored by later commits (`pa-8.5-5`, `pa-8-review`) and the `git revert --no-commit cac305a1` command produced irreconcilable conflicts in those files. The audit focused on the TypeScript safety-net layer, which was cleanly revertible and represents the second link in the same cycle.
- **TypeScript leg**: `reconcileFields` in `src/lib/sectionsDataLayer.ts` — when `resolvedSections.length === 0`, the pre-fix code set `values[field.handle] = []`, discarding any existing section data in `currentValue`.
- **PHP write-back leg**: On save, the reconciled (now empty) sections array is written back to `_wce_data` post-meta, permanently destroying the content.

The bug class satisfies the discriminator: it requires the PHP→JSON→React→PHP cycle to manifest. A PHPUnit test of `reconcileFields` in isolation would not have caught it because the trigger condition (backend delivering `resolvedSections = []` for a populated field) requires a real WordPress admin page mount.

The TypeScript revert was applied manually using `Edit` (modifying `src/lib/sectionsDataLayer.ts` lines 270-276 from the fix state to the pre-fix state). This is equivalent to `git apply -R` scoped to that file; the mechanism is recorded as a deviation below.

**Why not cef-5-3**: cef-5-3 fixes inline child-section serialisation in the `children`-type field. The kitchen-sink fixtures use only `text`, `textarea`, and `link` field types — no `children`-type fields. The regression would not have been exercised by any chain.

**Why not cef-7-5**: Affects `checkbox`, `select[multiple]`, `button-group[multiple]` field types. Kitchen-sink fixtures do not include these types.

**Why not cef-7-6**: Affects `hidden`-type fields. Kitchen-sink fixtures do not include hidden fields.

### Step 2 outcome — Introduce the regression

**Revert mechanism**: Manual `Edit` to `src/lib/sectionsDataLayer.ts` (surgical file-level revert, equivalent to `git apply -R` scoped to one file). Mechanism chosen because:
1. `git show cac305a1 | git apply -R --check` failed with patch-conflict errors (later commits changed `AdminPages.php` and `AdminPagesTest.php` at the same line ranges).
2. `git revert --no-commit cac305a1` also produced conflicts in those files (had to `git revert --abort` to restore clean state).
3. The TypeScript safety-net is the most directly testable half of the regression and can be applied cleanly.

**Files modified by the revert** (one file only):
- `src/lib/sectionsDataLayer.ts` — lines 270-276 reverted from fix state to pre-fix state:

```diff
-       // Sections field with no section configs defined — preserve loaded data as-is
-       // rather than discarding it. This safety net prevents data loss when the
-       // sections list resolves to empty (e.g. misconfigured field config, unknown
-       // handle on the edit page, or global.yaml not yet wired up). The field UI
-       // cannot display a picker, but the stored content is not destroyed.
-       values[field.handle] = Array.isArray(currentValue) ? currentValue : []
+       // Sections field with no section configs defined - create empty array
+       values[field.handle] = []
```

**Pre-revert verification**: `git diff` against the pre-fix parent (`cac305a1~1`) confirmed that `sectionsDataLayer.ts` on the regressed working tree is in the pre-fix state (the fix's `Array.isArray(currentValue) ? currentValue : []` expression was absent and the simpler `[]` assignment present). Post-revert `git status` showed only `src/lib/sectionsDataLayer.ts` as modified (M).

### Step 3 outcome — Kitchen-sink dispatch against the regressed tree

**Dispatch commands**:
```
npx playwright test --project=kitchen-sink-free --output=test-results-kitchen-sink-free
npx playwright test --project=kitchen-sink-premium --output=test-results-kitchen-sink-premium
```

**Results** (from `/tmp/kitchen-sink-free-regressed.txt` and `/tmp/kitchen-sink-premium-regressed.txt`):

| Chain | Test | Free | Premium |
|-------|------|------|---------|
| Chain 1 — Section authoring | 1.1 saves new section YAML | PASS | PASS |
| Chain 2 — Post-type authoring | 2.1 saves new post-type YAML | PASS | PASS |
| Chain 3 — Live preview | 3.1 postMessage dispatched | n/a (omitted) | PASS |
| Chain 4.1 — Publish + render | 4.1 creates post via REST | PASS | PASS |
| Chain 4.2 — Fragments readback | 4.2 Layer 3 data-dump | SKIP (structural gap) | SKIP (structural gap) |
| Chain 5 — Globals | 5.1 globals | SKIP (premium-only) | SKIP (missing global.yaml) |
| Chain 6 — Clipboard 6a | 6a page-to-page round-trip | PASS | PASS |
| Chain 6 — Clipboard 6b | 6b multi-entry isolation | PASS | PASS |
| Chain 6 — Clipboard 6c | 6c delete removes entry | PASS | PASS |

Free: 10 passed, 2 skipped. Wall-clock 13,099 ms.
Premium: 11 passed, 2 skipped. Wall-clock 15,708 ms.

**Neither environment failed.** The kitchen-sink **did not catch** the pa-8.5-2 regression.

**Root cause analysis of the miss**:

The `reconcileFields` function is called during React editor initialisation to align stored data with the current section config. This code path is only exercised when:
1. The React section editor is mounted in the browser (i.e., a user opens the WP admin page editor), AND
2. The editor loads existing stored section data (edit mode, not create mode), AND
3. A `sections`-type field in the config has `resolvedSections.length === 0`.

The kitchen-sink suite does NOT exercise this path in any chain:
- **Chain 1 (section YAML save)**: Tests the config editor's PHP save handler (writes YAML to disk). Does not open the post content editor or trigger `reconcileFields`.
- **Chain 2 (post-type YAML save)**: Same — config editor, not post content editor.
- **Chain 3 (live preview)**: Opens the premium post editor, but for a new (create mode) post — `reconcileFields` runs with empty `currentValue`, so `values[field.handle] = []` is equivalent to `values[field.handle] = Array.isArray(currentValue) ? currentValue : []` when `currentValue` is `undefined`. No difference.
- **Chain 4.1 (REST POST)**: Writes `_wce_data` directly via `POST /wp-json/wp/v2/wce_e2e_test` — bypasses React entirely.
- **Chain 4.2 (fragments Layer 3)**: Skipped on both environments (free: no Acorn; premium: mu-plugin view-finder singleton bug).
- **Chain 5 (globals)**: Skipped on both environments.
- **Chain 6 (clipboard)**: REST-driven; no React reconciliation.

The specific trigger condition (a global section with stored data being re-opened in edit mode, causing `resolvedSections = []` on the second load when the global.yaml config fails to resolve the handle) is exercised by Chain 5 — which is skipped on both environments.

### Step 4 outcome — Restore the working tree

**Restoration command**:
```
git checkout -- src/lib/sectionsDataLayer.ts
```

**Post-restoration `git diff`**: Empty (no diff output).
**Post-restoration `git status`**: `nothing to commit, working tree clean` (except for the newly created `tests/e2e/shared/regression-test-evidence.md`).

**Re-run-after-restore results**:
- kitchen-sink-free: 10 passed, 2 skipped, 13.1s — PASS
- kitchen-sink-premium: 11 passed, 2 skipped, 14.7s — PASS

**Cleanup invariant verified** (per `tests/e2e/shared/cleanup-invariant.md`):
```
$ git status site/web/app/mu-plugins/
On branch main
nothing to commit, working tree clean

$ git diff site/web/app/themes/
(empty)

$ ls site/web/app/mu-plugins/
bedrock-autoloader.php  bedrock-disallow-indexing/
```

All three checks clean.

---

## Regression Catch Verdict

```
Candidate: pa-8.5-2 (TypeScript safety-net layer only)
Fix SHA: cac305a1dcf573633751fd20e8840dc270b27b19
Bug class: PHP-WP-React-PHP cycle — sections data discarded to [] on reconciliation
           when resolvedSections is empty and existing section data is loaded

| Chain                      | Free                                    | Premium                                 |
|----------------------------|-----------------------------------------|-----------------------------------------|
| Chain 1 (sections)         | pass                                    | pass                                    |
| Chain 2 (post-type)        | pass                                    | pass                                    |
| Chain 3 (live preview)     | n/a (omitted — premium-only feature)    | pass                                    |
| Chain 4 (publish + render) | pass (4.1) / skip-structural-gap (4.2) | pass (4.1) / skip-structural-gap (4.2) |
| Chain 5 (globals)          | skip (premium-only)                     | skip (missing global.yaml fixture)      |
| Chain 6 (clipboard)        | pass                                    | pass                                    |

Catch chain: NONE
Catch assertion: NONE
Time-to-catch: N/A — regression was NOT caught
Verdict: MISSED
```

---

## Findings

### Critical — C1: Kitchen-sink regression-net incomplete: Chain 5 (globals) is skipped on both environments

**Severity**: Critical
**Symptom**: The pa-8.5-2 bug class (global-section data loss on edit→save round-trip) directly targets Chain 5 (globals). Chain 5 is `test.skip` on both free (`5.1 globals chain is premium-only`) and premium (`5.1 globals chain requires global.yaml fixture`). The validation gap in Chain 5 allows the entire pa-8.5-2 class of regressions to pass silently through the kitchen-sink.
**Suspected source**:
- Free skip: by design — Global Sections is premium-only. Cannot be fixed without violating the free/premium boundary.
- Premium skip: `tests/e2e/premium/kitchen-sink.spec.ts:590-600` — `global.yaml` fixture is absent from `tests/e2e/fixtures/post-types/`. The skip annotation names the root cause: "the mu-plugin's `wpce/theme_directory` filter routes ConfigLoader to `WCE_E2E_FIXTURES_DIR`; the fixtures dir does NOT currently carry `post-types/global.yaml`".
**Suggested follow-up**: Author `tests/e2e/fixtures/post-types/global.yaml` for the premium environment. This is the single blocker for Chain 5 premium. Once the fixture exists, Chain 5 can be authored to exercise the global-section create → save → edit → re-save round-trip (the exact scenario that pa-8.5-2 targeted). The e2e-7-1 coordination notes already identify this as a tracked prerequisite.

### Critical — C2: Kitchen-sink Chain 4.2 (Layer 3 fragments readback) is skipped on both environments

**Severity**: Critical
**Symptom**: Chain 4.2 is the only chain that exercises the PHP fragments-render path (the PHP write-back leg of the cycle). On the free site, it is skipped because the `twentytwentyfive` block theme does not boot Acorn / Sage (`view()` helper undefined). On the premium site, it is skipped because the mu-plugin's `app('view.finder')->addLocation()` call mutates a transient `FileViewFinder` instance that is garbage-collected before `PreviewController::renderFragmentView()` runs. This means Layer 3 (the deepest PHP readback assertion) is unreachable on both environments.
**Suspected source**:
- Free: Architectural — `view()` is a Sage/Acorn helper, unavailable on a block theme. No fix without switching the free test site to a Sage-based theme or providing an alternative Blade render path.
- Premium: `tests/e2e/mu-plugin/wce-e2e-fixtures.php:51` — `app('view.finder')->addLocation(WCE_E2E_FIXTURES_DIR . '/views')`. The fix is to register the path as a singleton or use Acorn's `view.finder.paths` config key instead of `addLocation()` on a factory-bound instance.
**Suggested follow-up**: Fix the mu-plugin's view-finder registration (premium). The e2e-7-1 coordination note #1 tracks this as a prerequisite. The free-site structural gap (no Acorn) is an architectural property that would require a different approach (e.g., a dedicated Sage-based free test site, or a pure PHP assertion against the `_wce_data` meta without the Blade render path).

### High — H1: Partial regression revert only (PHP AdminPages.php layer not introduced)

**Severity**: High
**Symptom**: The pa-8.5-2 fix has two layers: a PHP root-cause fix in `AdminPages.php` and a TypeScript safety-net in `sectionsDataLayer.ts`. Only the TypeScript layer was reverted in this audit because `AdminPages.php` has been substantially refactored by later commits and the revert produced irreconcilable conflicts. The PHP root-cause layer was not tested in isolation.
**Impact on audit validity**: The miss verdict is valid — the TypeScript layer IS a PHP-WP-React-PHP cycle regression (PHP delivers empty `resolvedSections` → React discards data → PHP write loses it). The miss verdict applies to BOTH layers of the fix, because the Chain 5 skip is the blocking gap regardless of which layer is introduced.
**Suggested follow-up**: If Chain 5 is fixed in a follow-up task (see C1), re-run this audit with the full pa-8.5-2 regression (both layers). At that point, the PHP AdminPages.php layer can be tested via a targeted file-level revert of the specific `renderGlobalSectionsEditPage` logic change.

### Medium — M1: Chain 4.1 REST POST bypasses React reconciliation layer entirely

**Severity**: Medium
**Symptom**: Chain 4.1 writes `_wce_data` post-meta directly via `POST /wp-json/wp/v2/wce_e2e_test`, bypassing the React section editor. The Layer 2 assertion only confirms that the REST endpoint accepted the post and returned a valid `id`. A regression in `reconcileFields` that corrupts data during a React-mediated edit (the real user workflow) would not be caught by Chain 4.1.
**Suggested follow-up**: Consider adding a sub-chain that opens the premium post content editor for an existing post with known `_wce_data`, makes a field edit via the UI, saves, and reads back the resulting stored meta. This would exercise `reconcileFields` in the live React editor context and catch the pa-8.5-2 class of regressions.

---

## Out-of-scope observations

- **`[SectionEditor] Container 0: Missing required elements`** appeared in the premium kitchen-sink output during both the regressed dispatch and the restored-tree dispatch. This console warning is logged on the premium site during setup-premium and Chain 1 premium, suggesting the section editor DOM container has a mount-timing issue or a fixture misconfiguration. It did not cause any test failure and appears to be pre-existing. Logged here as an out-of-scope observation; not investigated further.
- **No flakiness observed**: Both environments produced stable results across the three Playwright runs (regressed dispatch, restored-tree re-run × 2). Wall-clock was consistent (free: 13.1s–13.5s, premium: 14.7s–15.7s). No chain approached the 60s split-heuristic threshold.
- **PHP AdminPages.php revert conflict**: The `git revert --no-commit cac305a1` and `git show cac305a1 | git apply -R` commands both failed with conflicts in `AdminPages.php` and `AdminPagesTest.php`. The later commits (`pa-8.5-5`, `pa-8-review`) significantly refactored these files. This is not a kitchen-sink defect; it is an audit-execution friction point documented here for the downstream phase.

---

## Recommendations for Phase 8 (lessons + template catalogue)

### Phase 8 follow-up tasks (cross-references to C1 + C2)

The two Critical findings above (C1 Chain 5 globals skip; C2 Chain 4.2 Layer 3 fragments-render skip) are the load-bearing chain-coverage gaps that produced the MISSED catch verdict. Phase 8 (or a dedicated Phase 7.5) must enumerate the following as candidate tasks so the next review cycle has them in scope:

- **C1 fix — author `tests/e2e/fixtures/post-types/global.yaml`**: the single missing fixture that blocks Chain 5 premium. Once present (with premium-PHPUnit compat verified), Chain 5 can author the global-section create → save → edit → re-save round-trip that pa-8.5-2 directly targets.
- **C2 fix (premium) — mu-plugin view-finder singleton binding**: bind `view.finder` as a singleton in the Acorn container so `app('view.finder')->addLocation(...)` mutates the same instance the request-time `view()` helper resolves. Unblocks Chain 4.2 Layer 3 on premium.
- **C2 fix (free) — switch the free site to a Sage-based theme** (or provide a pure-PHP `_wce_data` post-meta assertion path that does not depend on Blade render). The current `twentytwentyfive` block theme has no Acorn at all, so the same singleton fix is necessary-but-not-sufficient on free.
- **Re-run this audit (e2e-7-2) after C1 + C2 land**: re-introduce pa-8.5-2 against the fixed tree and verify the kitchen-sink now catches the regression within one run. Validates A10 and closes Phase 7's central thesis.

### New lesson candidates

1. **`regression-audit-partial-revert-discipline`**: When a fix commit cannot be surgically reverted (due to subsequent refactors of the same files), the auditor must document exactly which layers were and were not introduced, and explicitly note that the miss/catch verdict applies to the partial regression only. Downstream audits that revisit this scenario once the blocking gaps are fixed (C1, C2) should use the same discriminator framework to determine which layers are independently testable.

2. **`kitchen-sink-chain-coverage-gap-as-audit-finding`**: If a kitchen-sink chain is `test.skip` and the skipped chain is the ONLY chain that could catch a regression, the skip IS the coverage gap. The audit procedure's miss-verdict outcome (as demonstrated here) is the correct signal — it converts a silent gap into a named Critical finding. The downstream phase then has a scoped actionable: fix the skip's root cause (add the fixture, fix the mu-plugin, or design a new sub-chain).

### Template catalogue updates

- Add `regression-audit-procedure.md` to `templates/generator/` covering: (a) discriminator (PHP-WP-React-PHP vs. PHP-only); (b) surgical revert steps and conflict-handling fallback; (c) the skip-as-coverage-gap classification; (d) the miss-verdict reporting structure. This audit is the first execution of the procedure; the template should capture the three decision points (candidate selection, revert mechanism, environment scope) as mandatory deliverable sections.

### Reference doc additions for the run-e2e route

- Add a "Regression-catch coverage matrix" subsection to `.frameworks/praxis/routes/run-e2e/SKILL.md` that maps each kitchen-sink chain to the bug classes it can detect. The current SKILL.md documents the dispatch interface and triage report shape but not which chains cover which regression classes. A coverage matrix would let future auditors select candidates that are within the existing chain coverage, rather than discovering at dispatch time that the target chain is skipped.

---

## Regression Catch Verdict (structured block)

```
Catch verdict: MISSED
Candidate: pa-8.5-2 (TypeScript sectionsDataLayer.ts safety-net layer)
Fix SHA: cac305a1dcf573633751fd20e8840dc270b27b19
Bug class: PHP-WP-React-PHP cycle — sections-type field value discarded to [] when
           resolvedSections is empty and existing data present in currentValue

Kitchen-sink result (regressed tree):
  - kitchen-sink-free:    10 passed, 2 skipped (no failures)
  - kitchen-sink-premium: 11 passed, 2 skipped (no failures)

Miss root cause: Chain 5 (globals) is test.skip on both environments.
  Chain 5 is the only chain that exercises the global-section edit→save
  round-trip path where resolvedSections resolves to empty with existing
  stored data. All other chains either (a) use the config editor (not the
  post content editor), (b) write data via REST directly (bypassing React
  reconciliation), or (c) use the post content editor only in create mode
  (where currentValue is undefined and [] === [] is indistinguishable).

Coverage gap classification: Critical (C1) — Chain 5 skip blocks the spec's
  central regression-net thesis for the global-section data-loss bug class.
```

---

## Git Status Confirmation

Post-audit `git status` (working tree; before creating this deliverable):

```
On branch main
nothing to commit, working tree clean
```

Post-audit `git status` (with deliverable):

```
On branch main
Untracked files:
  (use "git add <file>..." to include in what you commit)
        tests/e2e/shared/regression-test-evidence.md

nothing added to commit but untracked files present (use "git add" to track)
```

Post-audit `git diff`:

```
(empty — no staged or unstaged diff on tracked files)
```

Only `tests/e2e/shared/regression-test-evidence.md` is present as an untracked new file. All production code, tests/e2e specs, mu-plugin, and lifecycle scripts are byte-identical to HEAD.
