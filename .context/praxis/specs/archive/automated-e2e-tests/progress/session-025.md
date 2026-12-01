# Progress Session 025 — e2e-7.5-6: Deliberate-Regression Audit Re-run

**Task ID**: e2e-7.5-6
**Task Title**: Re-run e2e-7-2 audit: re-introduce pa-8.5-2 via surgical Edit fallback, dispatch full kitchen-sink, verify catch within one run on Chain 4.3 or Chain 5; restore byte-identical; update spec.md A10 from Invalidated to Confirmed
**Phase**: 7.5 (Chain-coverage gap closure + A10 validation)
**Timestamp**: 2026-05-09T15:00:00Z
**Status**: passed
**Type**: deviation

---

## Phase 7.5 Closure Narrative

Phase 7.5 addressed four root causes from the Phase 7 audit's MISSED verdict:

- **H1 (Architectural gap)**: Free site had no theme with view-finder support → **e2e-7.5-1** activated Sage theme on free Docker site
- **C2 (mu-plugin singleton bug)**: `app('view.finder')->addLocation()` created a transient instance; request-time `view()` got a fresh instance with no addition → **e2e-7.5-2** fixed singleton binding
- **C1 (global.yaml fixture missing)**: Chain 5 globals test required a post-type fixture → **e2e-7.5-3** authored `tests/e2e/fixtures/post-types/global.yaml` and Chain 5.1 body
- **Chain 4.3 React reconciliation**: Phase 7's regression-net gap needed a happy-path reconciliation test → **e2e-7.5-4** authored Chain 4.3 (edit→save round-trip with existing data) and **e2e-7.5-5** fixed the SectionEditor warning (AssetLoader screen gate)

All five infrastructure tasks passed green. Kitchen-sink baseline at Phase 7.5 close:
- Free: 12 passed + 2 skipped (up from Phase 7's 10 passed + 3 skipped)
- Premium: 14 passed (up from Phase 7's 11 passed + 3 skipped)

The gain (2 + 3 = 5 additional passes vs. Phase 7) is distributed across:
- Chain 4.2 Layer 3 (previously skipped due to C2) — now passes both environments
- Chain 4.3 (new; authored by e2e-7.5-4) — passes both environments
- Chain 5.1 (previously missing global.yaml) — now passes premium only

Phase 7.5 closure work is structurally complete and validated at baseline.

---

## Catch Verdict

**MISSED verdict (second consecutive)** — the kitchen-sink passed against the regressed pa-8.5-2 tree on both free and premium environments.

```
Candidate: pa-8.5-2 (TypeScript safety-net layer)
Fix SHA: cac305a1dcf573633751fd20e8840dc270b27b19

Kitchen-sink result (regressed tree):
  - Free:    12 passed + 2 skipped (16,129 ms) — NO failures
  - Premium: 14 passed + 0 skipped (18,546 ms) — NO failures

Catch chain: NONE
Catch assertion: NONE
Verdict: MISSED (C3 + C4 root causes)
```

---

## Root Causes: C3 and C4 (New Findings)

### C3: Regressed else-branch unreachable under current fixture configuration

**What the regression targets**: The TypeScript safety-net layer in `src/lib/sectionsDataLayer.ts` (the `else` branch of `reconcileFields`). When a sections-type field's sections list cannot be resolved (`resolvedSections.length === 0`), the pre-fix code discarded existing data: `values[field.handle] = []`. The fix preserved it: `values[field.handle] = Array.isArray(currentValue) ? currentValue : []`.

**Why it wasn't caught**: 
- The `else` branch is only reached when `resolvedSections.length === 0`
- Chain 4.3 seeds posts with section handle `kitchen-sink-premium`
- The `wce_e2e_test.yaml` fixture declares `sections: [kitchen-sink-free, kitchen-sink-premium]`
- Both section YAML files exist in the fixture tree
- At test dispatch time, `resolveSections()` finds both and returns `length=2 > 0`
- The `if` branch (calling `reconcileSections`) is always taken, never reaching the `else` branch

**What Chain 4.3 does test**: The happy-path reconciliation — `reconcileSections` preserves existing data when sections ARE resolvable. This is valuable test coverage for the `if` branch itself; it does NOT exercise the null-config path.

**Solution (Phase 7.6)**: Author a Chain 4.4 that uses an unresolvable section handle. Seed the post's `_wce_data` with a handle that doesn't exist in the fixture's sections YAML files. This triggers `resolvedSections.length === 0` and the regression manifests.

### C4: Bundle pre-built before surgical Edit; regressed source never compiled into tested bundle

**The mechanism**:
- Playwright's globalSetup runs before test execution
- globalSetup does NOT call `npm run build:*` (evaluator F2 correction)
- The JS bundles in `site/web/app/plugins/*/dist/assets/` are pre-compiled untracked artifacts, never rebuilt by test-lifecycle steps
- The surgical Edit to `src/lib/sectionsDataLayer.ts` was applied AFTER globalSetup completed
- The kitchen-sink tests ran against an unregressed (pre-built) JS bundle

**Implication**: Even if Chain 4.3's fixture configuration were fixed (C3 resolved), the TypeScript regression in the source code was never compiled into the bundle the browser executed.

**Solution (Phase 7.6)**: Add an explicit bundle rebuild step to the audit procedure between the surgical Edit (Step 2) and the kitchen-sink dispatch (Step 3). The revised procedure should include:
```bash
# Step 2.5 — Rebuild bundles after regression Edit
npm run build:free && npm run build:premium
```

This ensures the regressed TypeScript is compiled into the JS bundle the tests execute against.

---

## Comparison to e2e-7-2 (Phase 7 Audit)

| Aspect | Phase 7 (e2e-7-2) | Phase 7.5 (e2e-7.5-6) |
|--------|---|---|
| **Verdict** | MISSED | MISSED |
| **Candidate** | pa-8.5-2 (same) | pa-8.5-2 (same) |
| **Root causes** | C1 (Chain 5 skipped); C2 (Chain 4.2 Layer 3 skipped) | C3 (fixture provides resolvable handles); C4 (bundle pre-built before Edit) |
| **Baseline counts** | Free 10/13; Premium 11/14 | Free 12/14; Premium 14/14 |
| **Phase 7.5 closure impact** | N/A — Phase 7.5 subsequent | C1 + C2 confirmed resolved; C3 + C4 newly identified |
| **A10 status** | Invalidated (gaps identified) | Invalidated (new gaps identified); Phase 7.6 required |

**Narrative arc**: Phase 7 surfaced the chain-coverage gap (C1 + C2). Phase 7.5 closed those gaps via targeted infrastructure work. This audit confirms C1 + C2 are resolved but reveals that the **catch-verdict coverage** has two new structural gaps (C3 + C4) that block A10 confirmation. Phase 7.6 will author Chain 4.4 and revise the audit procedure to address both.

---

## A10 Status Update

**Current**: Invalidated (MISSED verdict)
**Root causes for remaining invalidation**: 
- C3: Chain 4.3 covers happy-path reconciliation; null-config path not exercised
- C4: TypeScript surgical Edit inert in browser unless bundle is rebuilt

**Phase 7.6 scope**: Chain 4.4 + audit procedure revision. No change to production code or Phase 7.5 infrastructure.

**Validation complete when**: Chain 4.4 passes on both environments against the regressed tree, and catch-verdict audit confirms CAUGHT (or PARTIALLY CAUGHT).

---

## Restoration Verified Clean

- **Post-restore `git diff src/lib/sectionsDataLayer.ts`**: Empty — file byte-identical to HEAD
- **Post-restore `git status`**: `nothing to commit, working tree clean` (excluding deliverable)
- **Re-run-after-restore, free**: 12 passed + 2 skipped — PASS (matches stable baseline)
- **Re-run-after-restore, premium**: 14 passed — PASS (matches stable baseline)
- **Cleanup invariant** (all four checks):
  - mu-plugins: clean
  - themes: empty diff
  - mu-plugin folder: shows only bedrock files (no wce-e2e-fixtures.php)
  - e2e fixtures: empty diff

All invariants verified. No post-audit state pollution.

---

## Spec.md A10 Edit Applied

Generator already updated the A10 row:
- **Status**: Remains `Invalidated` (MISSED verdict)
- **Validated When**: Updated to `Phase 7.5 (e2e-7.5-6)`
- **Validation Method**: Describes re-run findings with C1+C2 closure status and C3+C4 identification
- **Outcome**: Phase 7.6 required for both chain authoring (C3) and audit-procedure revision (C4)

---

## Evaluator Findings (Documentation Quality Notes)

### F1 — Free baseline skip count inconsistency (Minor)

The deliverable states baseline as "12 passed + 1 skipped" and re-run-after-restore as "12 passed + 1 skipped", but the regressed-tree count correctly shows "12 passed + 2 skipped". The evaluator re-verified: **correct stable baseline is 2 skipped** (Chain 3 live-preview + Chain 5 globals, both premium-only, both skip on free). This is a documentation error (count-reporting) with no impact on the audit verdict. For Phase 7.6 generator: the correct baseline is 12 + **2 skipped**, not 1.

### F2 — C4 mechanism factually incorrect (Non-trivial)

The deliverable states: "Playwright's globalSetup pre-builds the JS bundle (`npm run build:free` + `npm run build:premium`)." This is **factually wrong**. Evaluator verified `tests/e2e/shared/global-setup.ts` — globalSetup does Docker checks, copy mu-plugin, set env vars, restart PHP-FPM, and wait for readiness. **No JS bundle build step exists.** The bundles in `dist/assets/` are pre-compiled untracked artifacts, never rebuilt by test-lifecycle steps.

**Corrected mechanism**: "Bundle is a pre-existing untracked artifact; no test-lifecycle step rebuilds it."

**Structural conclusion (valid)**: The TypeScript Edit is inert in the browser unless the bundle is rebuilt. The practical fix (add explicit rebuild between Edit and dispatch) is correct; the causal description is misleading and should be corrected in the Phase 7.6 audit-procedure update if not in the deliverable itself.

---

## Lessons Applied

1. **acceptance-criteria** (weight 4): The audit treated a MISSED verdict as a rigorous negative result requiring root-cause analysis, not a failure. Both C3 and C4 traced to specific structural causes. Comparison to e2e-7-2 explicit. A vague "didn't catch it" is not acceptable.

2. **fixture-isolation-for-round-trip-tests** (weight 5): The surgical Edit mutation isolated via Edit tool, reverted via `git checkout --`, post-restore diff verified empty, all cleanup invariants checked, re-run-after-restore validated.

3. **browser-crash-fallback-via-analysis** (weight 4): MISSED verdict investigated entirely via code analysis (fixture resolution logic, bundle lifecycle reasoning). No browser crash. Fallback verdict grounded in evidence.

---

## Process Notes

**Generator handoff**: Produced deliverable (`tests/e2e/shared/regression-test-evidence-rerun.md`), spec.md A10 edit, and process-reflection. Evaluator confirmed scope containment, mechanical checks, and audit-verdict integrity.

**Documentation step (this session)**: Updated task and progress indexes, recorded deviation (C3 + C4 findings; budget_counted: true; not pre-approved), noted evaluator findings F1 + F2 for Phase 7.6 awareness, and captured the phase narrative for downstream orchestration.

**Next phase**: e2e-7.5-review (Phase 7.5 rollup) can now proceed. Phase 7.6 planning will scope Chain 4.4 and audit-procedure revision. A10 remains the load-bearing acceptance criterion; this audit's value is the precise diagnosis that Phase 7.6 must address.
