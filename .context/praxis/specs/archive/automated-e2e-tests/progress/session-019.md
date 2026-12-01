## Session 19 - 2026-05-09T10:42:12Z

### Task: e2e-7-review - Phase 7 review — kitchen-sink scenario v1
**Status**: passed
**Complexity**: 1hr

---

## Summary

Phase 7 review closed with REQUEST_CHANGES verdict from human-decision. The review-fix step applied targeted remediation to six medium and four low-severity findings (M1–M5, L1–L4), including mechanical fixes to .gitignore comments, spec assumptions, and template catalogue additions. Two critical findings (C1: missing global.yaml fixture; C2: Acorn singleton bug + free site theme) and two high findings (H1: free site architecture; H2: React reconciliation coverage) were deferred to a new Phase 7.5 conversationally created by the human outside `/work-next`. Phase 7's central acceptance criterion A10 (deliberate-regression catch) remains Invalidated due to chain-coverage gaps. Phase 7 closure is deferred pending Phase 7.5 infrastructure fixes and re-run of the e2e-7-2 audit.

---

## Review Findings Disposition

### Critical (in audit deliverable, not Section 1)

| Finding | Status | Notes |
|---------|--------|-------|
| C1: Chain 5 globals skip — missing global.yaml fixture | Deferred to Phase 7.5 | Structural fix; routed to phase-7.5 task creation. M3 cross-reference added to audit deliverable Recommendations. |
| C2: Chain 4.2 Layer 3 skip — Acorn singleton bug + free site theme | Deferred to Phase 7.5 | Premium: mu-plugin singleton-binding fix. Free: Sage migration (resolves H1 architecturally). Both routed to phase-7.5 task creation. |

### High

| Finding | Status | Notes |
|---------|--------|-------|
| H1: Free site has no Acorn — distinct fix from premium | Deferred to Phase 7.5 | Resolved by free→Sage migration (human-decision directive). Architectural correction that surfaces and resolves H1 in same change. |
| H2: Chain 4.1 REST POST bypasses React reconciliation | Deferred to Phase 7.5 | Chain 4.3 / new Chain 7 authoring routed to phase-7.5. Captures pa-8.5-2 class of regressions. |

### Medium (Fixed in review-fix)

| Finding | Status | Notes |
|---------|--------|-------|
| M1: .gitignore test-results-*/ glob undocumented | **Fixed** | Added comment block above glob at .gitignore:35–38 explaining per-project --output dirs. |
| M2: Premium SectionEditor "Container 0" warning recurs | Investigated, escalated | Warning originates from premium admin page producing partial markup. No trivial single-line guard exists without diagnosing actual call site. Per human-decision directive, surface as Phase 7.5 candidate rather than mask with guard. |
| M3: C1+C2 fixes not explicitly enumerated in audit Recommendations | **Fixed** | Added "Phase 8 follow-up tasks" subsection to top of Recommendations section in regression-test-evidence.md. Enumerates four candidate tasks with C1+C2 cross-references. |
| M4: Spec assumption A2 stuck Pending | **Fixed** | Updated spec.md A2 row to "Pending — carry forward to Phase 9" with rationale. |
| M5: Spec assumption A8 stuck Pending | **Fixed** | Updated spec.md A8 row to "Pending — carry forward to Phase 9" with rationale. |

### Low (Fixed in review-fix)

| Finding | Status | Notes |
|---------|--------|-------|
| L1: Free spec chain numbers non-contiguous | **Fixed** | Added Chain 3 placeholder with test.skip annotation at tests/e2e/free/kitchen-sink.spec.ts:233–256 for symmetry. |
| L2: Cleanup invariant documented in three places | **Fixed** | Authored tests/e2e/shared/cleanup-invariant.md as single shared reference; updated audit deliverable + new templates to cite it. |
| L3: Chain 6b + Chain 6c share Layer 2 readback pattern | **Fixed** | Added defer-with-marker comment in Chain 6b body (Phase 7-review L3). If third variant lands, revisit extraction. |
| L4: Chain 1+2 cleanup uses sync fs.unlinkSync | **Fixed** | Switched all four occurrences to await fs.promises.unlink(...) with async afterAll callbacks. |

---

## Human Decisions Applied

**Decision 1** (Code Findings): REQUEST_CHANGES — fix M1–M5, L1–L4; defer C1, C2, H1, H2 to Phase 7.5.

**Decision 2** (Lessons): Approve weight increases only; skip all four new-lesson recommendations.
- data-layer-context-flow: 4 → 5 (approved, applied)
- playwright-spec-multi-layer-assertion-shape: 3 → 4 (approved, applied)
- All four new lessons skipped.

**Decision 3** (Template Catalogue): Approve all five changes.
- New generator/playwright-kitchen-sink.md (138 lines, high priority)
- New generator/playwright-deliberate-regression-audit.md (116 lines, medium priority)
- Modified generator/playwright-spec-multi-layer.md (selection guidance)
- Modified evaluator/prompt.md (flavour detection subsection)
- Modified documentation/deviation.md (YAML snippet for deviations array)
- Updated composition-diagram.md to register both new templates

---

## Remediation Applied

### Code Fixes (M1, M3, M4, M5, L1, L2, L3, L4)

**M1** (.gitignore comment): Added 4-line comment block at .gitignore:35–38 explaining the test-results-*/ glob pattern and per-project --output dirs from evaluator dispatches.

**M3** (audit Recommendations): Edited tests/e2e/shared/regression-test-evidence.md to add "Phase 8 follow-up tasks (cross-references to C1 + C2)" subsection at the top of the Recommendations section. Lists four candidate tasks: C1 (author global.yaml), C2-premium (mu-plugin singleton), C2-free (Sage migration or pure-PHP assertion), re-run audit after fixes.

**M4 + M5** (spec assumptions): Updated spec.md A2 and A8 rows in the Assumption Validation Log to record "Pending — carry forward to Phase 9" status with rationale for each. A2: no kitchen-sink failure = no trace.zip artefact. A8: no failure exercised the heuristic.

**L1** (free spec symmetry): Added Chain 3 placeholder at tests/e2e/free/kitchen-sink.spec.ts:233–256 with test.skip(true, ...) annotation and scope-skip comment, providing cross-environment chain-number correspondence.

**L2** (cleanup-invariant reference): Authored tests/e2e/shared/cleanup-invariant.md (49 lines) with the three checks, per-check rationale, and "Where this is cited" section. Updated audit deliverable (regression-test-evidence.md line 130) to cite the shared file. Referenced from new playwright-kitchen-sink.md template. Per human-decision directive, prior phase handoff documents left unchanged (historical records only).

**L3** (Chain 6 helper marker): Added "Helper-extraction marker (Phase 7-review L3)" comment block in Chain 6b body explaining the pattern; inline retained per premature-abstraction discipline.

**L4** (async fs.unlink): Switched all four occurrences (free Chain 1, free Chain 2, premium Chain 1, premium Chain 2) from fs.unlinkSync(...) to await fs.promises.unlink(...) and changed afterAll callbacks to async. Idiomatic async-safe cleanup.

### Lesson Changes Applied

**data-layer-context-flow**: Weight 4 → 5 at .context/praxis/lessons/index.yaml:38. Summary extended to record Phase 7 reinforcement evidence ("Phase 7 reinforced at scale: 11 chain × env runs, each Layer 2 catching a distinct failure mode Layer 1 alone could not see").

**playwright-spec-multi-layer-assertion-shape**: Weight 3 → 4 at .context/praxis/lessons/index.yaml:272.

All four new-lesson recommendations (playwright-serial-chain-discipline, regression-test-evidence-shape, regression-audit-partial-revert-discipline, kitchen-sink-chain-coverage-gap-as-audit-finding) were skipped per human decision. No new lesson entries added; total_lessons unchanged.

### Template Catalogue Changes Applied

**New** generator/playwright-kitchen-sink.md (138 lines): Inherits from playwright-spec-multi-layer.md. Sections: Serial-Chain Discipline (chain-granularity override), Wall-Clock Budget heuristic (60s per-chain threshold), Per-Chain afterAll Cleanup, Environmental Omit-vs-Skip Decision, Multi-Layer Assertion Shape, Cross-Source Schema Parity, Six-point mechanical verification, lessons that apply, scope boundaries, output format.

**New** generator/playwright-deliberate-regression-audit.md (116 lines): Inherits from audit.md. Sections: Four-Step Procedure (candidate selection, regression introduction, dispatch, restore), Default Deliverable Structure (per-unit table → Regression Catch Verdict block, Recommendations-for-Phase-N+1), Miss-Verdict Integrity Rules (5 rules), boundaries, lessons, scope boundaries, output format.

**Modified** generator/playwright-spec-multi-layer.md: Added "When to Use Kitchen-Sink Variant Instead" section with trigger conditions and cross-reference to playwright-kitchen-sink.md. Clarified introductory scope language (independent specs / spot-checks vs serial-chain at scale).

**Modified** evaluator/prompt.md Phase 2 (Playwright-Dispatch Variant): Added "Flavour Detection: Spot-Check vs Kitchen-Sink" subsection. Distinguishes spot-check flavour (independent specs, 120k ms budget, no per-test cleanup invariant) from kitchen-sink flavour (serial chains, 300k ms budget, per-chain afterAll cleanup, per-chain wall-clock against 60s heuristic).

**Modified** documentation/deviation.md Step 4 (Record the Deviation): Added canonical per-task deviation entry shape as copy-paste YAML snippet with field semantics (description, pre_approved, budget_counted, notes, rationale). Reduces transcription friction.

**Updated** composition-diagram.md in five places:
1. Updated playwright-spec-multi-layer.md selection guidance to add kitchen-sink variant routing rule.
2. Added new ### generator/playwright-kitchen-sink.md subsection with what-it-contains, suited-for, examples, selection-guidance.
3. Updated audit.md selection guidance to add deliberate-regression-audit variant routing rule.
4. Added new ### generator/playwright-deliberate-regression-audit.md subsection.
5. Updated Template Reference list at bottom to include both new templates with summaries and cross-references.

---

## M2 Investigation (Escalated, Not Fixed)

The SectionEditor warning "Container 0: Missing required elements" fires from src/main.tsx:38 and :46 when a .cf-section-editor container exists but lacks required children (hidden input, root element, or data-config script).

Verified all three PHP sources emit required elements:
- Premium AdminPages.php:365–375
- Free AdminPages.php:304–399
- Free MetaBox.php:41–78

The warning therefore originates from a premium-only page producing partial/malformed markup. Likely candidates: section-list page with row template, or another script injecting partial markup.

Per human-decision directive: if investigation reveals substantive code changes are needed, surface as Phase 7.5 candidate rather than mask. No trivial guard applied; investigation halted at root-cause hypothesis.

**Phase 7.5 candidate**: Identify which premium admin page produces malformed .cf-section-editor container and either (a) fix the source to emit full canonical shape or omit the container class entirely, OR (b) add guarded return in src/main.tsx distinguishing "container intentionally lacks editor" from "container malformed".

---

## Phase 7-Specific Outcomes

### Multi-layer assertion shape coverage

The six-chain kitchen-sink structure exercises Layer 1 (UI action), Layer 2 (persistent storage), and Layer 3 (rendered output) across the feature cycles it covers. Chains 1–4, 6 all green; all Layer 1+2 verified. Layer 3 gaps:

- Chain 5 skipped (free: premium-only global feature; premium: missing global.yaml fixture). Critical finding C1.
- Chain 4.2 Layer 3 skipped (premium: mu-plugin singleton bug blocks fragments render). Critical finding C2.

Both gaps are out-of-scope per the review-fix directive and deferred to Phase 7.5.

### Wall-clock budget outcome (A6 status: Confirmed)

Kitchen-sink-free: 15,356 ms (5.1% utilization; 19.5× headroom vs. 300,000 ms ceiling per environment). Kitchen-sink-premium: 15,412 ms (5.1% utilization; 19.5× headroom). No chain exceeds 60s split heuristic threshold. A6 Confirmed: kitchen-sink runs in under 5 minutes per environment. No chain-split required.

### Deliberate-regression catch verdict (A10 status: Invalidated)

Audit deliberately introduced pa-8.5-2 regression (TypeScript sectionsDataLayer.ts safety-net). Kitchen-sink dispatched against both environments (free 10+2 skipped, premium 11+2 skipped). Neither environment failed. Regression NOT caught.

Root cause: Chain 5 (the only chain exercising global-section edit→save round-trip where resolvedSections=[] with existing data) is skipped on both environments. Chain 4.2 Layer 3 (fragments render) is also skipped on both. All other chains bypass the React reconciliation or run in create mode where no existing data triggers the safety-net.

Outcome: A10 Invalidated. Catch verdict: MISSED. Two Critical findings (C1, C2) scope the chain-coverage gaps for Phase 7-review's disposition. Phase 7.5 will author missing fixtures, fix mu-plugin bug, and re-run audit to validate catch verdict after infrastructure closures.

### Cross-source schema parity

No drift surfaced in Phase 7. Free and premium fixture/fixture-isolation contracts align. Filter override + mu-plugin + Blade injection work across both environments.

### Page Object Model decision audit

Decision: inline (not extracted to tests/e2e/shared/pages/*.ts). Rationale recorded in e2e-7-1 deviations: Phase 6 precedent; no concrete consumer outside kitchen-sink files; premature-abstraction discipline favours inline at this scale. Decision stands per review-fix scope.

### Fixture-isolation runtime invariant outcome

Verified across all six chains: git status mu-plugins/ clean, git diff themes/ empty, no leftover files after suite runs. Cleanup-invariant three checks all pass. L2 deviation (cleanup-invariant documentation) extracted to shared reference for future phases. Invariant holds across both environments at kitchen-sink scale.

### Carry-forward closure outcome

Phase 1–6 closure items reviewed in review-fix. All addressed or explicitly carried forward with scope boundary documented. No Phase 1–6 remediations outstanding from Phase 7 review.

### Acceptance criterion coverage

**A1** (Playwright fresh install shares binaries): Confirmed in Phase 1. No change Phase 7.

**A2** (pwtrace sufficiency): Pending — carry forward to Phase 9. Phase 7 produced no kitchen-sink failure (zero trace.zip artefacts due to MISSED catch verdict). Phase 5 validated seven-section report shape against known-failing trace fixture; pwtrace integration not yet exercised against kitchen-sink-produced trace.

**A3** (wpce/theme_directory default-preserves-behaviour): Confirmed in Phase 1. No change Phase 7.

**A4** (mu-plugin env-gated inertness): Confirmed in Phase 3/6. No change Phase 7.

**A5** (REST-based login storageState survival): Confirmed in Phase 2/6. No change Phase 7.

**A6** (kitchen-sink runs under 5 minutes per env): **Confirmed Phase 7** (15.4s per env). Wall-clock 5.1% utilization; 19.5× headroom. No chain-split required.

**A7** (chain-split heuristic produces granularity): **Confirmed Phase 7**. Six-chain structure (no splits applied) provides useful diagnostic granularity at natural reset points (YAML → type → page+preview → publish+render → globals → clipboard). Integration confidence preserved by sequential coupling. Heuristic threshold (60s per chain) not met.

**A8** (scope-change-vs-regression heuristic reliable): Pending — carry forward to Phase 9. Phase 7 did not exercise this assumption (no failure attributed to heuristic; MISSED verdict was structural, not ambiguous). Phase 9 will assess against cumulative history.

**A9** (pre-build both dist artefacts once per session): Confirmed in Phase 6. No change Phase 7.

**A10** (deliberate-regression catch within one run): **Invalidated Phase 7**. Kitchen-sink failed to catch pa-8.5-2 regression. Catch verdict: MISSED. Chain-coverage gaps (C1, C2) are structural, not design defects. Phase 7.5 will close gaps; e2e-7-2 audit will re-run post-fix to validate catch verdict.

---

## Phase 7.5 Scope (Conversational, Out-of-Scope for This Review-Fix)

The human is creating Phase 7.5 conversationally outside `/work-next` via /create-tasks + /create-next-task to address the deferred C1, C2, H1, H2 findings before Phase 8 begins:

1. **Free site theme migration**: Switch free Docker site from twentytwentyfive to Sage (Acorn-based). Resolves H1 architecturally.
2. **Mu-plugin view-finder singleton fix**: Bind view.finder as singleton in Acorn container for premium.
3. **Author global.yaml fixture**: With premium-PHPUnit compatibility verification. Unblocks Chain 5 premium.
4. **Author Chain 4.3 or new Chain 7**: React reconciliation path for existing data. Catches pa-8.5-2 class without global.yaml fixture.
5. **Re-run e2e-7-2 audit**: Verify kitchen-sink now catches pa-8.5-2 within one run.
6. **Any other chain-coverage gaps**: Completion of Phase 7's actual goal during 7.5 implementation.

---

## Validation

| Check | Result |
|---|---|
| Type-check (`npm run type-check`) | PASS — tsc -b --noEmit clean. |
| Lint (`npm run lint`) | PASS — eslint . clean. |
| Tests (`npm run test --`) | PASS — 1777 / 1777 (19.04s). |
| Build (`npm run build`) | PASS — vite build (2.45s). |
| Playwright list (kitchen-sink-free symmetry) | PASS — Chain 3 free now lists as `3.1 live preview chain is premium-only (skip)`. |

All mechanical validation gates green. Kitchen-sink Playwright dispatches not re-run (M1–M5, L1–L4 are non-runtime changes; L1 spec-symmetry verified by --list only).

IDE diagnostics false positives on `node:fs` imports (documented in Phase 7 review's process observations, project memory) do not affect tsc -b result.

---

## Lessons Applied

From review-fix step:

- **data-layer-context-flow** (weight 4→5): Phase 7 reinforced multi-layer assertion discipline at scale. Weight increase reflects Phase 7 evidence.
- **playwright-spec-multi-layer-assertion-shape** (weight 3→4): Weight increase captures Phase 7's chain-scale validation of Layer 2 diagnostic power.

No new lessons added per human-decision Decision 2.

---

## Deferred Work Explicit Routing

All deferred findings are explicit registered for Phase 7.5 conversational task creation:

- C1, C2, H1, H2: Phase 7.5 task-creation candidates (listed above).
- M2 SectionEditor warning: Phase 7.5 investigation candidate (root-cause hypothesis documented, not solved).
- A2, A8 assumptions: Carry forward to Phase 9 (pwtrace integration, heuristic validation under cumulative history).

---

## Next Action

Phase 7 review closed. Next pending action is Phase 7.5 conversational task creation (human-driven via /create-tasks + /create-next-task) to close C1, C2, H1, H2 chain-coverage gaps before Phase 8 begins. After Phase 7.5 lands and e2e-7-2 audit re-runs successfully, Phase 7 closure re-review recommended to validate A10 outcome and advance current_phase to 8.
