# Phase 7 Review — Human Decision Result

**Decided by**: human (worldofth2@gmail.com)
**Timestamp**: 2026-05-09T10:42:12Z
**Outcome**: REQUEST_CHANGES — fix what's actionable in this review-fix; defer chain-coverage closure to a new Phase 7.5

---

## Decision 1: Code Findings — REQUEST_CHANGES (fix M1-M5, L1-L4; defer H1+H2 to Phase 7.5)

The human acknowledged that e2e-7-1 should not have been declared `passed` while two structural blockers (Acorn singleton bug + missing `global.yaml` fixture) remained unresolved. The same iteration discipline that drove Phase 6 to completion (8 iterations to drag every spec across the line) was not applied. The audit (e2e-7-2) caught the gap mechanically: the spec's central thesis ("PHP-WP-React-PHP cycle regressions are caught within one run") is **not yet validated**.

The human additionally identified a **fourth structural issue not in the review**: the free site uses `twentytwentyfive` (a vanilla WP block theme with no Acorn). This was an error in initial site setup — it should be using **Sage** like premium does. Switching free to Sage closes H1's architectural gap (free Layer 3 becomes reachable through the same Acorn/Blade route as premium) and removes one workaround Phase 7.5 would otherwise have to invent.

### Findings disposition

| Finding | Severity | Disposition | Notes |
|---|---|---|---|
| C1 (Chain 5 globals skip — missing `global.yaml`) | Critical (in audit deliverable) | Defer to Phase 7.5 | Structural fix; needs fixture authoring + premium-PHPUnit compat verification |
| C2 (Chain 4.2 Layer 3 skip — Acorn singleton bug + free theme) | Critical (in audit deliverable) | Defer to Phase 7.5 | Premium: fix mu-plugin singleton binding. Free: switch site from twentytwentyfive to Sage (architectural correction, surfaces and resolves H1 in the same change). |
| H1 (Free site has no Acorn — distinct fix from premium singleton) | High | Defer to Phase 7.5 | Resolved by free→Sage migration above. Once free runs Sage, the same singleton-binding fix applied to the mu-plugin works for both environments. |
| H2 (Chain 4.1 REST POST bypasses React reconciliation — re-classify M1→High) | High | Defer to Phase 7.5 | Add Chain 4.3 / Chain 7 that drives the React reconciliation path with existing data — the path that produced pa-8.5-2's silent data loss. |
| M1 (`.gitignore` `test-results-*/` glob undocumented) | Medium | **Fix in review-fix** | Add comment line above the glob explaining the per-project --output dirs. |
| M2 (Premium SectionEditor "Container 0" warning recurs) | Medium | **Fix in review-fix** | Investigate source; document workaround OR file as separate task. If the investigation determines it requires Phase 7.5 scope, escalate. |
| M3 (C1+C2 fixes not explicitly enumerated in audit Recommendations) | Medium | **Fix in review-fix** | Edit audit deliverable's Recommendations section to cross-reference C1+C2 explicitly. |
| M4 (Spec assumption A2 stuck Pending) | Medium | **Fix in review-fix** | Update spec.md A2 row to record "carry forward to Phase 9 (full-spec review)" rationale. |
| M5 (Spec assumption A8 stuck Pending) | Medium | **Fix in review-fix** | Same disposition as M4 — update spec.md A8 row. |
| L1 (Free spec chain numbers non-contiguous: c1, c2, c4, c5, c6) | Low | **Fix in review-fix** | Add `test.skip(true, 'Chain 3 (Live preview) is premium-only — omitted')` placeholder in free spec for symmetry with Chain 5 free skip pattern. |
| L2 (Cleanup invariant documented in three places) | Low | **Fix in review-fix** | Extract to single shared `tests/e2e/shared/cleanup-invariant.md` reference; cite from generator handoff, evaluator handoff, audit deliverable. |
| L3 (Chain 6b + Chain 6c share Layer 2 readback pattern) | Low | **Fix in review-fix** | Defer-with-marker: leave inline per generator's premature-abstraction reasoning, but add a brief comment noting the pattern for Phase 7.5 to revisit if a third Chain 6 variant lands. |
| L4 (Chain 1+2 cleanup uses sync `fs.unlinkSync`) | Low | **Fix in review-fix** | Switch to `fs.promises.unlink` for idiomatic async-safe cleanup. |

**Phase 7.5 scope (out of scope for this review-fix; for the human to drive via /create-tasks + /create-next-task as a conversational route)**:

1. **Free site theme migration**: Switch the free Docker site from twentytwentyfive to Sage (Acorn-based). Architectural correction; resolves H1 and unblocks Chain 4.2 free.
2. **Mu-plugin view-finder singleton fix**: Bind `view.finder` as a singleton in the Acorn container so `app('view.finder')->addLocation(...)` mutates the same instance the request-time `view()` helper resolves. Resolves C2 premium.
3. **Author `tests/e2e/fixtures/post-types/global.yaml`**: With premium-PHPUnit compatibility verification. Unblocks Chain 5 globals on premium.
4. **Author Chain 4.3 (or new Chain 7)**: React reconciliation path for existing data. Catches the pa-8.5-2 class of regressions on premium without requiring the C1 global.yaml fixture.
5. **Re-run e2e-7-2 audit** after the above land: verify the kitchen-sink now catches pa-8.5-2 within one run. Validates A10.
6. **Anything else the chain-coverage analysis surfaces** during 7.5 implementation — completion of Phase 7's actual goal, not just scaffold authoring.

The review-fix step does NOT close C1, C2, H1, or H2. The human is creating Phase 7.5 to do so, applying the same iteration discipline that drove Phase 6 to completion.

---

## Decision 2: Lessons — Approve weight changes only; SKIP all four new lessons

The human elected to skip the four new-lesson recommendations to keep the lessons corpus from growing further during this phase. Weight increases capture the reinforcement evidence; new lessons can be re-evaluated during Phase 8 lessons-capture.

| Recommendation | Disposition |
|---|---|
| New `playwright-serial-chain-discipline` (weight 4) | **Skip** |
| New `regression-test-evidence-shape` (weight 3) | **Skip** |
| New `regression-audit-partial-revert-discipline` (weight 4) | **Skip** |
| New `kitchen-sink-chain-coverage-gap-as-audit-finding` (weight 4) | **Skip** |
| Weight increase: `data-layer-context-flow` 4 → 5 | **Approve** |
| Weight increase: `playwright-spec-multi-layer-assertion-shape` 3 → 4 | **Approve** |

---

## Decision 3: Template Catalogue — Approve all changes

| Recommendation | Disposition |
|---|---|
| New `generator/playwright-kitchen-sink.md` (priority high) | **Approve** |
| New `generator/playwright-deliberate-regression-audit.md` (priority medium) | **Approve** |
| Modification to `generator/playwright-spec-multi-layer.md` selection guidance | **Approve** |
| Modification to `evaluator/prompt.md` Phase 2 (Browser Testing) flavour-detection | **Approve** |
| Modification to `documentation/deviation.md` per-task deviation YAML snippet | **Approve** |

---

## Pipeline Routing

- **Decision 1**: REQUEST_CHANGES → triggers review-fix step (scope: M1-M5, L1-L4 only; H1, H2 deferred)
- **Decision 2**: Two weight-change approvals → review-fix applies lesson index edits; new-lesson recommendations skipped
- **Decision 3**: Five template approvals → review-fix applies template catalogue additions + modifications

After review-fix completes, documentation step closes the review with `status: passed` (the review work is done, even though Phase 7's central acceptance criterion remains unvalidated — the review's job is to surface and triage, not to fix the underlying gap). Phase 7.5 will be created conversationally outside `/work-next`.

---

## Note for review-fix executor

When applying M2 (SectionEditor warning investigation), if the investigation determines the warning requires substantive code changes (more than a trivial workaround), surface that as a Phase 7.5 candidate task and leave the warning unresolved in this review-fix. Do not let M2 escalate into structural work that belongs in Phase 7.5.

When applying L2 (cleanup-invariant extraction), the new shared file `tests/e2e/shared/cleanup-invariant.md` should be authored as a brief markdown reference with the three checks (`git status site/web/app/mu-plugins/`, `git diff site/web/app/themes/`, `ls site/web/app/mu-plugins/`) and a one-line rationale. Do NOT modify the prior phase handoff documents (they are historical records); only update the audit deliverable + review prompts going forward.
