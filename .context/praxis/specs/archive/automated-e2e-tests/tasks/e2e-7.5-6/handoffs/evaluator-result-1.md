# Evaluator Result — e2e-7.5-6 (Iteration 1): Deliberate-Regression Re-Audit

## Verdict

**pass** — with non-blocking findings documented below.

All mechanical checks green on the restored tree. Scope containment intact. Re-verification dispatch matches expected counts. Audit procedure correctly executed. MISSED verdict grounded in demonstrably correct code analysis (C3). A10 edit consistent with MISSED verdict. Two documentation-quality findings identified (C4 mechanism error; free skip-count discrepancy); neither invalidates the audit's primary diagnostic deliverable.

---

## Phase 1 — Mechanical Checks

### type-check

```
> wp-component-editor@0.0.0 type-check
> tsc -b --noEmit
```

**Result: GREEN** — no errors. Restored tree is byte-identical and type-clean.

### lint

```
> wp-component-editor@0.0.0 lint
> eslint .
```

**Result: GREEN** — no errors. Restored tree is lint-clean.

### test, build, php-test

**not-applicable** — per validations array: only type-check, lint, browser.

---

## Phase 2 — Browser / Runtime Verification

### Pre-Verification Probes

**1. Working tree byte-identical to HEAD (except deliverable + spec.md)**

```bash
git diff src/lib/sectionsDataLayer.ts
# → (empty)
```

Confirmed empty. The surgical Edit was reverted in Step 4.

**2. No leftover test artefacts**

```bash
git status site/web/app/mu-plugins/
# → nothing to commit, working tree clean
ls site/web/app/mu-plugins/ | rg -F "wce-e2e-fixtures"
# → (no output)
```

Clean. No leftover fixture mu-plugin file.

**3. Fixture views unchanged**

```bash
git diff tests/e2e/fixtures/
# → (empty)
```

Confirmed clean.

### Spec.md A10 Edit Verification

Deliverable verdict: **MISSED**. Spec.md A10 row verified via `git diff`:

- **Status**: `Invalidated` — consistent with MISSED verdict ✓
- **Validated When**: `Phase 7.5 (e2e-7.5-6)` ✓
- **Validation Method**: Documents re-run findings in full — candidate, dispatch results (both environments passed), C3 root-cause analysis (else branch unreachable because `resolveSections()` returns length=2), restoration clean, re-run-after-restore both green ✓
- **Outcome**: Documents C1+C2 resolved, C3 structural gap identified, Phase 7.6 required ✓

A10 edit is consistent with the MISSED verdict.

### Re-Verification Dispatch (Post-Restore Baseline)

**kitchen-sink-free** (evaluator re-run):
```
2 skipped
12 passed (15.5s)
```

**kitchen-sink-premium** (evaluator re-run):
```
14 passed (18.2s)
```

Both environments pass. The suite is stable on the restored tree.

**Expected vs actual count note**: The evaluator prompt stated "12 passed + 1 skipped" for kitchen-sink-free. The actual count is **2 skipped** — both Chain 3 (live preview, premium-only) and Chain 5 (globals, premium-only) are scope-skipped on free. This is the correct stable baseline; the evaluator prompt's expected count was itself incorrect. The deliverable's regressed-tree count correctly records "12 passed + 2 skipped" for free, but the baseline and re-run-after-restore claims say "12 passed + 1 skipped" — see Finding F1 below.

---

## Phase 3 — Qualitative Code Review

### Scope-Containment

`git status --short` output at evaluation time:

```
 M .context/praxis/specs/automated-e2e-tests/spec.md
 M .context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-6/handoffs/index.yaml
?? .context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-6/handoffs/generator-result-1.md
?? .context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-6/handoffs/process-reflection-generator.md
?? tests/e2e/shared/regression-test-evidence-rerun.md
```

Only expected files modified or new:
- `tests/e2e/shared/regression-test-evidence-rerun.md` (new — audit deliverable) ✓
- `.context/praxis/specs/automated-e2e-tests/spec.md` (A10 row edit) ✓
- Task-folder handoffs and index (bookkeeping) ✓

**Confirmed clean**:
- `src/lib/sectionsDataLayer.ts` — byte-identical to HEAD (`git diff` empty) ✓
- `tests/e2e/free/kitchen-sink.spec.ts` — byte-identical to HEAD ✓
- `tests/e2e/premium/kitchen-sink.spec.ts` — byte-identical to HEAD ✓
- `tests/e2e/shared/regression-test-evidence.md` — byte-identical to HEAD (Phase 7 record preserved) ✓
- `src/` directory — empty diff ✓
- No mu-plugin, fixture, or production plugin code modified ✓

No scope-containment violations.

### Deliverable Structural Review

Reading `tests/e2e/shared/regression-test-evidence-rerun.md`:

| Required Section | Present | Notes |
|---|---|---|
| Header | ✓ | Audit date, author (e2e-7.5-6), working-tree-at-start (branch main, HEAD SHA), target, reference artifact, fixture-isolation assertion present |
| Summary | ✓ | Verdict, baseline, regressed-tree counts, root cause, restoration clean, re-run-after-restore, A10 status |
| Step 1 (candidate confirm) | ✓ | SHA confirmed via `git log --oneline --all \| rg` |
| Step 2 (surgical Edit) | ✓ | Old/new code shown, verification described |
| Step 3 (dispatch results) | ✓ | Both environments, wall-clock, per-chain × environment grid |
| Step 4 (restore + verify) | ✓ | `git checkout --`, diff empty, re-run-after-restore both green, cleanup invariant (all four) |
| Step 5 (A10 edit) | ✓ | Describes edits made to spec.md A10 row |
| Regression Catch Verdict block | ✓ | Canonical fenced-code shape; verdict, candidate, fix SHA, bug class, per-env counts, per-chain grid, catch chain NONE, catch assertion NONE, time-to-catch N/A, comparison to e2e-7-2 |
| Findings | ✓ | C3 classified Critical with root-cause, trigger conditions, and suggested follow-up |
| Recommendations for Phase 7.6/8 | ✓ | Phase 7.6 chain approach and audit procedure revision described |
| Out-of-scope observations | ✓ | SectionEditor warning, wall-clock consistency, Chain 4.2 Layer 3 active, plus C4 initial observation |
| Git Status Confirmation | ✓ | Post-audit `git status` (clean) and `git diff` (empty on production files) |

All required sections present. One structural note: C4 appears in "Out-of-scope observations" and then in a non-standard top-level "## Critical Observation" section rather than as a `### Critical — C4` finding within `## Findings`. This is a presentation inconsistency rather than a missing section.

### Audit Verdict Integrity

MISSED verdict is correctly structured:

- Catch chain: NONE — correctly named, not fabricated ✓
- Catch assertion: NONE ✓
- Wall-clock data recorded for both environments ✓
- Restoration verified clean ✓
- Re-run-after-restore: both pass ✓
- Comparison to e2e-7-2: explicit — Phase 7 MISSED (C1+C2) → Phase 7.5 MISSED (C3 newly identified) with closure status of C1 and C2 documented ✓
- Miss classified as Critical (C3) with aligned Critical finding ✓

The MISSED verdict is grounded in demonstrably correct code analysis: `wce_e2e_test.yaml` declares `sections: [kitchen-sink-free, kitchen-sink-premium]`, both YAML files exist in `tests/e2e/fixtures/sections/`, so `resolveSections()` returns `length=2 > 0`, and the `if` branch is always taken. The `else` branch where the regression lives is structurally unreachable under the current fixture configuration.

### A10 Edit Consistency

Deliverable: MISSED. Spec.md A10 Status: `Invalidated`. Consistent ✓.

---

## Findings

### F1 — Minor: Free baseline skip count is internally inconsistent

**Severity**: Minor (documentation accuracy)

The deliverable's Step 0 baseline and re-run-after-restore results both claim "12 passed + 1 skipped" for kitchen-sink-free. The regressed-tree dispatch in Step 3 correctly records "12 passed + 2 skipped". The evaluator's own re-verification confirms the stable baseline is 12 passed + **2 skipped** — both Chain 3 (live preview, `test.skip(true, ...)`) and Chain 5 (globals, `test.skip(true, ...)`) are permanent scope-skips on the free environment.

The deliverable is internally inconsistent: the regressed-tree result (2 skipped) is accurate, while the baseline and restore results (1 skipped each) undercount by one. Since both baseline and post-restore should match — and they both show the same incorrect count — the generator likely miscounted during those specific log reads without noticing the inconsistency against the regressed-tree counts.

The MISSED verdict is not affected: the regressed-tree and restored-tree counts are comparable (12 passed, same skips, no failures). The discrepancy is purely a count-reporting error in the deliverable text.

**No iterate required.** The error does not alter the audit's conclusions. Carry forward as a documentation note.

### F2 — Non-trivial: C4 mechanism is factually incorrect (stated cause ≠ actual cause)

**Severity**: Non-trivial (factual error in diagnosis, though the structural finding is valid)

The deliverable, the generator handoff, and the process-reflection all state: "Playwright's globalSetup pre-builds the JS bundle (`npm run build:free` + `npm run build:premium`) BEFORE the kitchen-sink tests run."

This is factually incorrect. Reading `tests/e2e/shared/global-setup.ts` in full, globalSetup does:
1. Verifies Docker site accessibility via `make isAccessible`
2. Copies the mu-plugin file to `site/web/app/mu-plugins/`
3. Sets `process.env.WCE_E2E_FIXTURES` and `process.env.WCE_E2E_FIXTURES_PATH`
4. Force-recreates PHP-FPM containers
5. Waits for site readiness

**No JS bundle build step anywhere in globalSetup or the Playwright configuration.** The bundles in `site/web/app/plugins/wp-component-editor/dist/assets/` and `site/web/app/plugins/wp-component-editor-pro/dist/assets/` are pre-compiled artifacts built by `npm run build:free`/`npm run build:premium` prior to test execution. The `dist` directory is gitignored and not rebuilt by any test lifecycle step.

The C4 structural observation is valid: the JS bundle is a pre-compiled artifact, and a surgical TypeScript Edit to `src/lib/sectionsDataLayer.ts` does not automatically recompile it. The browser executes the stale (unregressed) bundle regardless of when the Edit was applied relative to the test dispatch. The finding's recommendation (add a rebuild step between surgical Edit and kitchen-sink dispatch) remains correct.

The error is in the causal chain: the deliverable claims globalSetup causes C4 by pre-building bundles. The true cause is that no part of the test lifecycle rebuilds the bundle at all — it is always a pre-existing artifact. The practical consequence for Phase 7.6 is identical (must explicitly rebuild after Edit), but the mechanism description will mislead future generators reading this deliverable.

**Recommendation**: The Phase 7.6 generator should note that C4's mechanism is "bundle is a pre-existing untracked artifact; no test-lifecycle step rebuilds it" rather than "globalSetup pre-builds it". The `playwright-deliberate-regression-audit.md` template update (adding a mandatory rebuild step between Edit and dispatch) is still the correct recommendation.

**No iterate required.** C4 is a secondary finding (MISSED verdict's primary cause is C3); the structural conclusion and recommendation are correct even with the mechanism error. The factual error does not alter the audit's primary deliverable.

### F3 — Structural note: C4 absent from Findings section

**Severity**: Presentational (does not affect audit validity)

C4 is documented in "Out-of-scope observations" (where it emerged during analysis) and then elevated to a standalone "## Critical Observation" top-level section. It does not appear as a `### Critical — C4` entry in the `## Findings` section. The Verdict block's verdict line (`MISSED (structural gap C3 — see Findings)`) does not mention C4.

The generator handoff and spec.md A10 row do mention C4 in their summaries. The C4 content is present in the deliverable; its placement is non-standard.

**No iterate required.** The information is present and the discoverability is adequate for downstream use (Phase 7.6 generator will read the full deliverable, not just the Findings section).

---

## Audit Procedure Compliance

| Step | Executed | Evidence |
|---|---|---|
| Step 0 — Baseline dispatch | ✓ | Baseline counts confirmed before regression applied |
| Step 1 — SHA confirm | ✓ | `git log --oneline --all \| rg -i 'pa-8\.5-2'` → `cac305a1` |
| Step 2 — Surgical Edit | ✓ | Edit applied to `src/lib/sectionsDataLayer.ts`, verified via `git diff` |
| Step 3 — Dispatch regressed tree | ✓ | Both environments dispatched; MISSED verdict; MISSED investigation ran (3 hypotheses + 1 ruled inapplicable) |
| Step 4 — Restore + verify | ✓ | `git checkout -- src/lib/sectionsDataLayer.ts`; diff empty; re-run-after-restore both green; all 4 cleanup invariants checked |
| Step 5 — A10 edit | ✓ | Spec.md A10 row updated consistently with MISSED verdict |
| Deliverable written | ✓ | `tests/e2e/shared/regression-test-evidence-rerun.md` |

Deviations from procedure: none reported, none observed. The runbook was followed in the correct order with the correct verification steps at each stage.

---

## Summary Table

| Check | Result | Notes |
|---|---|---|
| type-check | PASS | Green on restored tree |
| lint | PASS | Green on restored tree |
| test | not-applicable | Not in validations array |
| build | not-applicable | Not in validations array |
| php-test | not-applicable | Not in validations array |
| sectionsDataLayer.ts byte-identical | PASS | Empty diff |
| mu-plugins clean | PASS | No leftover fixture file |
| fixtures unchanged | PASS | Empty diff |
| kitchen-sink-free restored | PASS | 12 passed + 2 skipped (consistent with stable baseline) |
| kitchen-sink-premium restored | PASS | 14 passed |
| Original evidence.md preserved | PASS | Byte-identical |
| Spec files unchanged | PASS | Both byte-identical |
| Scope containment | PASS | Only expected files modified |
| Deliverable structure | PASS (with F3 note) | All 8 required sections present; C4 placement non-standard |
| Audit verdict reality-check | PASS | C3 analysis verified against source code; NONE catch chain appropriate |
| A10 edit consistency | PASS | MISSED ↔ Invalidated |
| Free skip-count accuracy | FINDING (F1) | Baseline/restore reports 1 skipped; actual is 2 skipped |
| C4 mechanism accuracy | FINDING (F2) | globalSetup does not build bundles; bundle is pre-existing artifact |

**Overall verdict: pass**
