# Documentation Result: e2e-7-2 (iter-1)

## Output Metadata

```yaml
session_file: .context/praxis/specs/automated-e2e-tests/progress/session-018.md
session_number: 18
commit_message: |
  [e2e-7-2]: chore - Audit surfaces kitchen-sink regression-net gap

  Audit deliberately introduced pa-8.5-2 (TypeScript sectionsDataLayer.ts
  safety-net); kitchen-sink did NOT catch on Chain 5 (globals). Critical
  finding in tests/e2e/shared/regression-test-evidence.md scopes the
  chain-coverage gap (Chain 5 skip / missing global.yaml fixture; Chain 4.2
  Layer 3 skip on both environments) for Phase 7-review. Restoration
  verified byte-identical. Assumption A10 invalidated; downstream phases
  must address before closure.

  Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>

task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""

task_status_change:
  from: pending
  to: passed

phase_completed: null

deviations_recorded:
  - type: technical_constraint
    description: "Regression candidate selection: pa-8.5-2 (TypeScript sectionsDataLayer.ts safety-net layer). Fix SHA cac305a1. Bug class: PHP-WP-React-PHP cycle — sections data discarded to [] when resolvedSections empty and existing data present in currentValue."
  - type: technical_constraint
    description: "Revert mechanism: Manual surgical Edit to src/lib/sectionsDataLayer.ts (equivalent to git apply -R scoped to one file). Both standard revert mechanisms failed with conflicts in AdminPages.php and AdminPagesTest.php due to later refactors."
  - type: technical_constraint
    description: "Multi-environment dispatch decision: Both free and premium. Default retained; pa-8.5-2 targets premium but TypeScript safety-net affects all environments."
  - type: validation_failure
    description: "Catch verdict: MISSED — kitchen-sink failed to catch pa-8.5-2 regression. Chain 5 (globals) is the only chain exercising the trigger condition (global-section edit→save round-trip with resolvedSections empty + existing data), and it is skipped on both environments."

diagram_updates: null

audit_summary:
  audit_type: deliberate-regression-sanity-test
  candidate: pa-8.5-2
  candidate_sha: cac305a1dcf573633751fd20e8840dc270b27b19
  bug_class: "PHP-WP-React-PHP cycle — sections-type field value discarded to [] when resolvedSections is empty and existing data present in currentValue"
  catch_verdict: missed
  catch_chain: null
  catch_assertion: null
  catch_wall_clock_ms: null
  restoration_verified: true
  re_run_after_restore_passed: true
  high_findings_count: 1
  medium_findings_count: 1
  low_findings_count: 0
  out_of_scope_observations:
    - "[SectionEditor] Container 0: Missing required elements console warning (pre-existing, did not cause failures)"
    - "No flakiness observed across three runs (regressed dispatch + post-restore re-runs)"
    - "PHP AdminPages.php revert conflict — audit-execution friction, not kitchen-sink defect"
  recommended_for_phase_8:
    new_lessons:
      - "regression-audit-partial-revert-discipline: When fix cannot be surgically reverted due to subsequent refactors, document which layers were/were not introduced; miss verdict applies to partial regression only."
      - "kitchen-sink-chain-coverage-gap-as-audit-finding: If skipped chain is ONLY chain that could catch regression, skip IS coverage gap; miss-verdict outcome signals coverage gap to downstream phase."
    template_updates:
      - "Add regression-audit-procedure.md to templates/generator/ covering: (a) discriminator (PHP-WP-React-PHP vs. PHP-only); (b) surgical revert steps and conflict-handling fallback; (c) skip-as-coverage-gap classification; (d) miss-verdict reporting structure."
    reference_doc_additions:
      - "Add 'Regression-catch coverage matrix' subsection to .frameworks/praxis/routes/run-e2e/SKILL.md mapping each kitchen-sink chain to bug classes it can detect."
```

## Audit Summary Narrative

**Audit Type**: Deliberate-regression sanity test (verify kitchen-sink catches known PHP-WP-React-PHP regression)

**Candidate**: pa-8.5-2 (TypeScript sectionsDataLayer.ts safety-net layer only; PHP AdminPages.php layer could not be reverted due to conflict with later refactors)

**Fix SHA**: cac305a1dcf573633751fd20e8840dc270b27b19

**Bug Class**: PHP-WP-React-PHP cycle — sections-type field value discarded to empty array when resolvedSections is empty and existing data is present in currentValue. The bug requires the full data cycle (PHP→JSON→React→PHP) to manifest; a PHPUnit test of reconcileFields in isolation would not have caught it because the trigger condition (backend delivering empty resolvedSections for a populated field) requires a real WordPress admin page mount.

**Catch Verdict**: MISSED — the kitchen-sink did NOT catch the deliberately introduced regression.

**Kitchen-sink Results (regressed tree)**:
- kitchen-sink-free: 10 passed, 2 skipped (13,099 ms wall-clock)
- kitchen-sink-premium: 11 passed, 2 skipped (15,708 ms wall-clock)

**Neither environment failed. The regression passed silently through the suite.**

**Root-Cause Analysis**:
The reconcileFields function is invoked during React editor initialization only when:
1. The React section editor is mounted (user opens WP admin page editor)
2. Existing stored section data is loaded (edit mode, not create mode)
3. A sections-type field in the config has resolvedSections.length === 0

The kitchen-sink suite does NOT exercise this path in any chain:
- Chain 1 (section YAML save): Tests config editor's PHP save handler; does not open post content editor
- Chain 2 (post-type YAML save): Same — config editor only
- Chain 3 (live preview): Opens post editor but for a NEW (create mode) post; currentValue is undefined so `[]` === `[]`
- Chain 4.1 (REST POST): Writes _wce_data directly via REST; bypasses React entirely
- Chain 4.2 (fragments Layer 3): Skipped on both environments (free: no Acorn; premium: mu-plugin singleton bug)
- Chain 5 (globals): Skipped on both environments (free: premium-only; premium: missing global.yaml fixture)
- Chain 6 (clipboard): REST-driven; no React reconciliation

**The specific trigger condition** (a global section with stored data being re-opened in edit mode, causing resolvedSections = [] on second load when global.yaml config fails to resolve the handle) is exercised ONLY by Chain 5 — which is skipped on both environments.

**Restoration Verified**: Yes
- Post-restore `git checkout -- src/lib/sectionsDataLayer.ts` brought sectionsDataLayer.ts byte-identical to HEAD
- Post-restore `git diff` empty on all tracked files
- Post-restore `git status` clean (except deliverable)
- Re-run-after-restore both environments pass (free: 10 passed + 2 skipped, 13.1s; premium: 11 passed + 2 skipped, 14.7s)
- Cleanup invariant verified: mu-plugins clean, themes diff empty, no leftover wce-e2e-fixtures.php

**Re-run After Restore Passed**: Yes
- kitchen-sink-free: 10 passed, 2 skipped, 13.1s — PASS
- kitchen-sink-premium: 11 passed, 2 skipped, 14.7s — PASS

## Findings Summary

**Critical Findings: 2**

1. **C1: Kitchen-sink regression-net incomplete: Chain 5 (globals) skipped on both environments**
   - Free: premium-only feature (by design, cannot be fixed without violating free/premium boundary)
   - Premium: missing `tests/e2e/fixtures/post-types/global.yaml` fixture (root cause: fixtures dir does NOT carry this file; mu-plugin's wpce/theme_directory filter routes ConfigLoader to WCE_E2E_FIXTURES_DIR)
   - Suggested follow-up: Author global.yaml fixture for premium; this will unblock Chain 5 premium authoring to exercise the exact global-section create → save → edit → re-save round-trip that pa-8.5-2 targeted

2. **C2: Kitchen-sink Chain 4.2 (Layer 3 fragments readback) skipped on both environments**
   - Free: Architectural gap — twentytwentyfive block theme does not boot Acorn/Sage; view() helper undefined; no alternative Blade render path
   - Premium: Mu-plugin view-finder singleton bug — Acorn's app('view.finder') factory binding returns NEW instance per call; addLocation() mutates transient instance; next view() call gets fresh finder with no addition, throwing InvalidArgumentException
   - Suggested follow-up: Fix mu-plugin view-finder registration (premium); free-site gap is architectural and would require different approach (Sage-based test site or pure PHP assertion without Blade render)

**High Findings: 1**

3. **H1: Partial regression revert only (PHP AdminPages.php layer not introduced)**
   - pa-8.5-2 has two layers: PHP root-cause in AdminPages.php + TypeScript safety-net in sectionsDataLayer.ts
   - Only TypeScript layer reverted because AdminPages.php conflicts with later commits (pa-8.5-5, pa-8-review)
   - Impact on audit validity: Miss verdict IS valid — TypeScript layer is a genuine PHP-WP-React-PHP cycle regression; miss verdict applies to BOTH layers because Chain 5 skip is the blocking gap regardless of which layer introduced
   - Suggested follow-up: If Chain 5 fixed in follow-up task, re-run audit with full pa-8.5-2 regression (both layers); PHP AdminPages.php layer can be tested via targeted file-level revert at that point

**Medium Findings: 1**

4. **M1: Chain 4.1 REST POST bypasses React reconciliation layer entirely**
   - Chain 4.1 writes _wce_data post-meta directly via POST /wp-json/wp/v2/wce_e2e_test; bypasses React section editor
   - Layer 2 assertion only confirms REST endpoint accepted post and returned valid id; does not exercise live React edit→save round-trip
   - Regressions in reconcileFields that corrupt data during React-mediated edit (real user workflow) would not be caught
   - Suggested follow-up: Consider adding sub-chain that opens premium post content editor for existing post with known _wce_data, makes field edit via UI, saves, reads back resulting stored meta; would exercise reconcileFields in live React context and catch pa-8.5-2 class regressions

## Out-of-Scope Observations

1. **Console warning**: `[SectionEditor] Container 0: Missing required elements` appeared in premium kitchen-sink output during both regressed and restored dispatches. Pre-existing; did not cause test failures; logged for awareness without investigation.

2. **Stability**: No flakiness observed across three Playwright runs (regressed dispatch, restored-tree re-run × 2). Wall-clock consistent (free: 13.1s–13.5s, premium: 14.7s–15.7s). No chain approached 60s split-heuristic threshold.

3. **PHP revert friction**: git revert and git apply -R both failed with conflicts in AdminPages.php, AdminPagesTest.php, and two .context/ YAML files. Later commits (pa-8.5-5, pa-8-review) substantially refactored those files. Not a kitchen-sink defect; audit-execution friction documented for downstream phase. Manual Edit fallback was clean and successful.

## Assumption Validation Log Audit

**A10 (deliberately-introduced PHP-WP-React-PHP regression caught within one run)**: 
- Previous Status: Pending (high confidence assumption)
- New Status: Invalidated
- Validation Method: Audit deliberately introduced pa-8.5-2 regression; dispatched kitchen-sink against both environments; neither environment failed
- Outcome: Invalidated — kitchen-sink does NOT catch the chosen pa-8.5-2 regression. Critical findings C1 and C2 scope the chain-coverage gaps. Phase 7-review must assess whether Phase 7 closure is gated on resolving these gaps or whether they are deferred to follow-up phases.

**Other assumptions (A1–A9, A2, A8)**: Not directly exercised by this audit or already confirmed. No status changes recorded.

## Notes for Phase 7-Review

1. The audit's catch verdict is MISSED, which represents an Invalidated status for A10 (the assumption was that the kitchen-sink WOULD catch the regression; empirical evidence shows it does NOT).

2. The task status is **passed** (the audit work completed correctly, the deliverable is well-formed, the evaluator returned `pass`). The MISSED catch verdict is NOT a task failure — it is a Critical finding recorded in the audit deliverable for downstream action.

3. Two Critical findings (C1 and C2) require Phase 7-review decision: whether Phase 7 closure is blocked on fixing these gaps or whether they are deferred to Phase 8 or follow-up spec work.

4. If Phase 7 closure is not blocked by C1/C2, e2e-7-review can proceed to assessment; otherwise, Phase 7-review may recommend adding prerequisite tasks to unblock C1/C2 before Phase 7 completes.

5. Recommendation for Phase 8 documentation: Capture new lessons from the audit:
   - `regression-audit-partial-revert-discipline`: how to handle partial reversions when later commits conflict
   - `kitchen-sink-chain-coverage-gap-as-audit-finding`: treating a skipped-but-necessary chain as a coverage gap that becomes a Critical finding for downstream action
   - Update regression-audit-procedure.md template to document the conflict-handling fallback pattern
   - Add regression-catch coverage matrix to run-e2e/SKILL.md mapping chains to bug classes they detect

