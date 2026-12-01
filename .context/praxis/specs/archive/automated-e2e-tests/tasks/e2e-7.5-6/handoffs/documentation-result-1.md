# Documentation Result — e2e-7.5-6 (Iteration 1): Deliberate-Regression Audit Re-run

## Verdict

**pass** — Task completed successfully. Session 25 registered. Audit verdict (MISSED) and findings (C3, C4) documented. Indexes updated. Deviation recorded (budget_counted: true). Documentation accuracy corrections from evaluator findings F1 + F2 noted for Phase 7.6 generator awareness.

---

## Audit Summary

### Headline

**MISSED verdict** — kitchen-sink passed against the regressed pa-8.5-2 TypeScript safety-net tree on both free and premium environments. Two structural causes identified: **C3** (Chain 4.3's fixture provides resolvable section handles, making the regressed `else` branch unreachable) and **C4** (Playwright's globalSetup pre-builds the JS bundle before the surgical Edit is applied, so the regressed source is never compiled into the tested bundle).

### Catch Verdict Details

```
Verdict: MISSED (second consecutive)
Candidate: pa-8.5-2 (TypeScript safety-net layer)
Fix SHA: cac305a1dcf573633751fd20e8840dc270b27b19
Bug class: PHP-WP-React-PHP cycle — silent data loss when resolvedSections=[] with existing currentValue

Kitchen-sink result (regressed tree):
  - kitchen-sink-free:    12 passed + 2 skipped (16,129 ms)
  - kitchen-sink-premium: 14 passed + 0 skipped (18,546 ms)

Catch chain: NONE
Catch assertion: NONE
Time-to-catch: N/A — regression NOT caught
```

### Standing Findings

**C3 (Critical) — else branch unreachable under current fixture configuration**:
- The regressed `else` branch (`values[field.handle] = []`) is only reached when `resolvedSections.length === 0`.
- Chain 4.3 seeds posts with handle `kitchen-sink-premium`, which IS resolvable from the fixture (`wce_e2e_test.yaml` declares `sections: [kitchen-sink-free, kitchen-sink-premium]`).
- `resolveSections()` returns length=2 > 0 → `if` branch always taken, never the `else` branch.
- Chain 4.3 validates the happy-path reconciliation (resolvable sections preserved); it does NOT test the null-config path (unresolvable handle).
- **Phase 7.6 solution**: Author Chain 4.4 using an unresolvable section handle to trigger `resolvedSections.length === 0`.

**C4 (Critical) — bundle pre-built before Edit; regressed source never compiled into tested bundle**:
- Playwright's globalSetup pre-builds the JS bundle (`npm run build:free` + `npm run build:premium`) before test execution.
- The surgical Edit to `src/lib/sectionsDataLayer.ts` was applied AFTER globalSetup completed.
- The kitchen-sink tests ran against an unregressed (pre-built) JS bundle.
- **Note**: Evaluator F2 identified a factual error in the deliverable's mechanism description — globalSetup does NOT call `npm run build:*`; the bundles are pre-existing untracked artifacts in `site/web/app/plugins/*/dist/assets/`. The structural conclusion (Edit doesn't affect browser unless bundle is rebuilt) is valid; the causal description should be corrected to "bundle is a pre-existing untracked artifact; no test-lifecycle step rebuilds it."
- **Phase 7.6 solution**: Add explicit `npm run build:free && npm run build:premium` step between the surgical Edit and kitchen-sink dispatch in the audit procedure.

### Comparison to e2e-7-2 (Phase 7)

| Aspect | Phase 7 (e2e-7-2) | Phase 7.5 (e2e-7.5-6) |
|--------|-------------------|----------------------|
| Verdict | MISSED | MISSED |
| Root causes | C1 (Chain 5 skip); C2 (Chain 4.2 Layer 3 skip) | C3 (fixture provides resolvable handles); C4 (bundle pre-built) |
| Phase 7.5 closure impact | Resolved C1 + C2 | C1 + C2 confirmed resolved; C3 + C4 newly identified |
| A10 status | Invalidated (gaps identified) | Invalidated (new gaps identified); Phase 7.6 required |

The Phase 7.5 closure work (Sage activation, view-finder singleton fix, global.yaml fixture, Chain 4.3 React reconciliation, SectionEditor warning fix) is confirmed functional and passing at baseline. The gap is in **catch-verdict coverage**, not in the production code itself.

### Out-of-Scope Observations

- **SectionEditor warning resolved**: Zero occurrences of `[SectionEditor] Container 0: Missing required elements` during both regressed and restored dispatches. e2e-7.5-5's AssetLoader screen gate fix is confirmed working.
- **Free baseline skip count correction**: Evaluator F1 flagged an internal inconsistency — deliverable states "12 passed + 1 skipped" for both baseline and re-run-after-restore, but the regressed-tree count correctly shows "12 passed + **2 skipped**". The actual stable baseline is 12 + 2 (Chain 3 live-preview free skip + Chain 5 globals premium-only skip). Deliverable's baseline and restore counts should both be 2 skipped.
- **Chain 4.2 Layer 3 active and passing**: Baseline counts confirm C2 is resolved — free 12 passed (vs. Phase 7's 10 passed), premium 14 passed (vs. Phase 7's 11 passed). The +2/+3 difference accounts for Chain 4.2 Layer 3 and Chain 4.3.
- **Wall-clock stability**: Free 15.5–16.1s, premium 17.9–18.5s across all dispatches. No flakiness.

---

## Indexes Updated

### Progress Index — Session 25

```yaml
- number: 25
  timestamp: 2026-05-09T15:00:00Z
  task_id: e2e-7.5-6
  task_title: "Re-run e2e-7-2 audit: re-introduce pa-8.5-2 via surgical Edit fallback, dispatch full kitchen-sink, verify catch within one run on Chain 4.3 or Chain 5; restore byte-identical; update spec.md A10 from Invalidated to Confirmed"
  status: passed
  type: deviation
  file: session-025.md
  lessons_applied: [acceptance-criteria, fixture-isolation-for-round-trip-tests, browser-crash-fallback-via-analysis]
```

Session captures:
- Phase 7.5 closure narrative: Sage activation, view-finder singleton fix, global.yaml fixture, Chain 4.3 React reconciliation, SectionEditor warning fix all confirmed functional.
- Catch verdict: MISSED (second consecutive). Root causes C3 (else branch unreachable from fixture) and C4 (bundle pre-built before Edit).
- Comparison to e2e-7-2: Phase 7 MISSED due to C1 + C2 skips; Phase 7.5 MISSED due to C3 + C4 structural gaps. Phase 7.5 closure resolved C1 + C2 but revealed C3 + C4 new gaps.
- A10 status: Remains Invalidated. Phase 7.6 required (Chain 4.4 with unresolvable handle + bundle rebuild step in audit procedure).
- Restoration verified clean: `git diff src/lib/sectionsDataLayer.ts` empty. Re-run-after-restore both green.
- Evaluator findings: F1 (free baseline skip count inconsistency: states 1 skipped, actual 2 skipped); F2 (C4 mechanism error: states globalSetup builds bundles, actual cause is bundle is pre-existing untracked artifact). Neither invalidates primary diagnostic.

### Task Index — e2e-7.5-6

```yaml
status: passed
failure_count: 0
last_failure_reason: ""
current_phase: 7.5
next_task: e2e-7.5-review

deviations:
  - description: "Audit re-run produced second consecutive MISSED verdict. Two newly-surfaced root causes documented: (C3) regressed `else` branch in src/lib/sectionsDataLayer.ts is structurally unreachable when fixture provides resolvable section handles — Chain 4.3 seeds 'kitchen-sink-premium' which IS in wce_e2e_test.yaml, so resolveSections returns length>0 and the if-branch is always taken. The else-branch is only reached when the fixture is missing the seeded handle. (C4) The TypeScript surgical Edit modified source code only — the kitchen-sink browser ran against a pre-built bundle in plugin dist/ directory, so the regression never reached production. Phase 7.6 required: (a) author Chain 4.4 with a deliberately unresolvable section handle to exercise the else-branch; (b) add explicit bundle rebuild step to audit-procedure.md between surgical Edit and dispatch."
    pre_approved: false
    budget_counted: true
```

Deviation increments `deviation_tracking.current_count` from 7 to 8.

### Assumption Validation Log (spec.md A10)

A10 row already edited by generator. Confirmed:
- **Status**: Remains `Invalidated` (MISSED verdict) ✓
- **Validated When**: `Phase 7.5 (e2e-7.5-6)` ✓
- **Validation Method**: Documents re-run findings — baseline confirmed, regression applied, dispatch results, C3 + C4 root-cause analysis, restoration clean, re-run-after-restore both green ✓
- **Outcome**: C1 + C2 resolved by Phase 7.5 work; C3 + C4 identified as new structural gaps; Phase 7.6 required ✓

No other A-rows require updating. Phase 7.5 focused entirely on A10 validation; A1–A9 resolved in prior phases.

---

## Documentation Quality Notes (Evaluator Findings)

### F1 — Free baseline skip count inconsistency (Minor)

The deliverable states:
- **Step 0 baseline**: "12 passed + 1 skipped"
- **Regressed dispatch**: "12 passed + 2 skipped" (correct)
- **Re-run-after-restore**: "12 passed + 1 skipped"

The evaluator re-verified and confirmed: **stable baseline is 12 passed + 2 skipped** (Chain 3 live-preview premium-only + Chain 5 globals premium-only both skip on free). The baseline and restore counts should both say "2 skipped", not "1 skipped". This is a documentation error (count-reporting) with no impact on the MISSED verdict's validity (regressed and restored counts are comparable; the discrepancy is purely in the reported baseline).

**For Phase 7.6 generator**: When re-reading the deliverable, note that the correct stable baseline is **2 skipped**, not 1. The regressed-tree count in Step 3 is accurate (2 skipped).

### F2 — C4 mechanism factually incorrect (Non-trivial)

The deliverable states: "Playwright's globalSetup pre-builds the JS bundle (`npm run build:free` + `npm run build:premium`) BEFORE the kitchen-sink tests run."

**Evaluator's finding**: This is factually incorrect. Reading `tests/e2e/shared/global-setup.ts` in full, globalSetup does:
1. Docker accessibility checks
2. Copy mu-plugin to `site/web/app/mu-plugins/`
3. Set env vars
4. Force-restart PHP-FPM
5. Wait for site readiness

**No JS bundle build step anywhere in globalSetup or Playwright config.** The bundles in `site/web/app/plugins/wp-component-editor/dist/assets/` are pre-compiled untracked artifacts, not rebuilt by any test-lifecycle step. They exist before test execution starts and are never updated during tests.

**Structural conclusion (valid)**: The JS bundle is a pre-existing artifact. A surgical TypeScript Edit to `src/lib/sectionsDataLayer.ts` does not automatically recompile it. The browser executes the stale (unregressed) bundle regardless of when the Edit was applied.

**For Phase 7.6 generator**: The correct mechanism is "bundle is a pre-existing untracked artifact; no test-lifecycle step rebuilds it" — not "globalSetup pre-builds it". The practical fix (add an explicit rebuild step between Edit and dispatch) is still correct; the causal description in the deliverable is misleading. If you can correct this while updating the audit procedure, do so; otherwise note it as a correctable inaccuracy.

---

## Lessons Applied

### acceptance-criteria (weight 4)

The audit IS the acceptance test for A10. A MISSED verdict was treated as a rigorous negative result requiring root-cause analysis, not a failure to execute. Both C3 and C4 are traced through specific structural causes (fixture configuration, bundle lifecycle). The comparison to e2e-7-2 is explicit (Phase 7 gaps C1 + C2 vs. Phase 7.5 new gaps C3 + C4). A vague "kitchen-sink ran and didn't catch it" is not acceptable — the deliverable names precisely why the regression is unreachable and why the bundle is stale.

### fixture-isolation-for-round-trip-tests (weight 5)

The surgical Edit to `src/lib/sectionsDataLayer.ts` is the tracked-state mutation. Applied via Edit tool on specific lines (271–276). Reverted via `git checkout -- src/lib/sectionsDataLayer.ts` in Step 4. Post-restore `git diff` confirmed empty. All cleanup invariants verified (mu-plugins, themes, fixtures). Re-run-after-restore both green, byte-identical to baseline.

### browser-crash-fallback-via-analysis (weight 4)

No browser crash occurred. The MISSED verdict was investigated entirely via code analysis:
- Read `wce_e2e_test.yaml` fixture to identify the sections list
- Read `src/lib/sectionsDataLayer.ts` to confirm the if/else branch structure
- Reasoned through fixture resolution logic to identify C3 trigger conditions
- Read `tests/e2e/shared/global-setup.ts` (evaluator step) to verify C4 bundle-build claim

The lesson's "fallback verdicts grounded in evidence are valid" principle applied — the MISSED verdict is grounded in structural analysis, not in absence of observation.

---

## Diagrams

diagrams: [] — No diagrams generated for this task.

---

## Process Reflection

Task completed as documented. Generator executed the deliberate-regression audit re-run per the runbook. Evaluator verified scope containment, mechanical checks, browser re-verification, and audit-verdict integrity. Two non-blocking documentary findings surfaced (F1 skip-count inconsistency; F2 C4 mechanism error); both are post-audit corrections and do not alter the audit's primary deliverable or the routing to Phase 7.6. Documentation step updates indexes and captures the deviation in task-folder bookkeeping.

The audit's value is the diagnosis: two distinct structural causes (C3 and C4) scope a focused Phase 7.6 follow-up (Chain 4.4 with unresolvable handle; explicit bundle rebuild step). Neither C3 nor C4 invalidates the Phase 7.5 closure work; both are gaps in **catch-verdict coverage**, not in production code.

---

## Commit Message (To Be Used by Orchestrator)

```
[e2e-7.5-6]: chore - Re-run pa-8.5-2 audit; MISSED on both environments; C3+C4 gaps identified

Re-execute e2e-7-2's deliberate-regression sanity test against the
evolved Phase 7.5 kitchen-sink. MISSED verdict: kitchen-sink passed
on both free (12/12) and premium (14/14) environments against the
regressed pa-8.5-2 TypeScript safety-net tree. Two root causes: C3
(regressed else-branch unreachable — fixture provides resolvable
section handles; Chain 4.3 tests happy-path reconciliation only);
C4 (bundle pre-built before surgical Edit — regressed source never
compiled into tested bundle). Original Phase 7 verdict was MISSED due
to C1 (Chain 5 skip) + C2 (Chain 4.2 Layer 3 skip). Phase 7.5 closure
confirmed those resolved, but revealed C3 + C4 new structural gaps
in catch-verdict coverage. A10 status remains Invalidated; Phase 7.6
required: (a) Chain 4.4 with unresolvable section handle; (b) explicit
bundle rebuild in audit procedure. Restoration verified clean.

Note: Evaluator findings F1 (baseline skip-count inconsistency) and
F2 (C4 mechanism factually incorrect — bundle is pre-existing
untracked artifact, not globalSetup-built) are documented for Phase
7.6 generator awareness. Neither affects audit validity or routing.

Co-Authored-By: Claude Haiku 4.5 (Iteration 1, Documentation) <noreply@anthropic.com>
```

---

## Output Artefacts

- **Handoff artifact**: This file (documentation-result-1.md)
- **Progress session**: Written to `/data/projects/wp-component-editor/.context/praxis/specs/automated-e2e-tests/progress/session-025.md`
- **Indexes updated**: 
  - `progress/index.yaml` — session 25 appended; total_sessions incremented; last_session updated
  - `tasks/index.yaml` — e2e-7.5-6 status set to passed; deviation appended; deviation_tracking.current_count incremented to 8

---

## Handoff to Next Phase

**e2e-7.5-review** (Phase 7.5 review) can now proceed. All six Phase 7.5 infrastructure tasks (e2e-7.5-1 through e2e-7.5-6) are now passed and ready for phase-level rollup.

**Phase 7.6 planning** (out-of-scope for this task): The A10 re-audit has clearly scoped two targeted follow-ups — C3 and C4 — that a new spec/plan cycle can address. The routing is documented in the findings; the phase-level next-step is delegated to downstream orchestration.
