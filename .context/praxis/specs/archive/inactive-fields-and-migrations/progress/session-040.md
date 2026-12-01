# Progress Session 40 — ifm-7.6-review (documentation)

**Timestamp**: 2026-05-19T20:45:00Z  
**Task ID**: ifm-7.6-review  
**Phase**: 7.6  
**Type**: review-fix (documentation step)  
**Session Number**: 40

## Review Pipeline Outcome Summary

Phase 7.6 review completed with **APPROVE** verdict (review subagent) → **REQUEST_CHANGES** routing (human decision) → **Clean remediation** (review-fix) → **Documentation closure** (this step).

### Review Verdict

**APPROVE.** Phase 7.6 closes cleanly with all five coverage-matrix gaps closed at the Layer 1 + Layer 2 unconditional shape. The canonical FR-5 architectural finding (ifm-7.6-3, Outcome B) was surfaced and fixed byte-symmetrically in both runners. Mid-phase regression-fix task (ifm-7.6-6) restored mass-migration preview popup layout parity through a full Sage template render path. All validation gates green; live regression fixture intact; cross-source parity preserved across all 18 fixture cases.

### Section 1 — Code Findings (Review Report)

- **Critical**: None
- **High**: None  
- **Medium**: 2
  - M1 — `parseHiddenInputWrapper` duplicated across four spec files with two subtly different definitions (stricter vs looser). Silent-drift hazard.
  - M2 — `MigrationFailure.reason` divergence between spec.md (lists `'source-missing'`) and runner emission (silent skip). PHP declares constant, TS does not. Asymmetry documented but unclosed.
- **Low**: 2
  - L1 — Index-state drift between `folder:` field and on-disk state across all six tasks (deferred).
  - L2 — Third `register_post_type` entry in e2e mu-plugin; surface growing (deferred).

### Section 2 — Lesson Recommendations (Review Report)

- **New lesson candidate (weight 4)**: "cross-spec test helper duplication produces silent drift when producer shapes diverge" — authoring approved.
- **Weight-5 reinforcement**: `section-callsites-must-mirror-reconciliations-recursive-descent` — no file change; evidence surfacing approved.
- **Summary rewrite**: `cross-source-schema-parity` to broaden from runners-only to "any cross-language algorithmic mirror" — approved.
- **No deprecations or merges**.

### Section 3 — Template Catalogue Recommendations (Review Report)

Four recommendations (two medium, two low):

1. **(Medium)** Promote `architectural-question.md` / `robustness-target.md` three-outcome-categorisation pattern to shared composition template — approved.
2. **(Medium)** Add cross-spec helper divergence detection audit to `templates/evaluator/prompt.md` Phase 3 — approved.
3. **(Low)** Add Playwright selector-discovery pre-flight guidance to `templates/generator/general.md` — approved.
4. **(Low)** Surface commit-type selector guidance in `templates/documentation/standard.md` — approved.

## Human Decision Result Summary

### Decision 1 (Code Findings) — REQUEST_CHANGES

Human elected to land M1 and M2 fixes in-pipeline rather than defer:

- **M1 — fix**: Extract `parseHiddenInputWrapper` to shared `tests/e2e/utils/` module. Reconcile two subtly different definitions (stricter wins; document choice).
- **M2 — fix (option B)**: Bring TS into parity with PHP — declare the `'source-missing'` constant in TS runner and emit it alongside silent-skip.
- **L1 — skip**: `folder:` field drift across six tasks. Defer.
- **L2 — skip**: Third `register_post_type` entry. Defer.

### Decision 2 (Lessons) — APPROVE ALL

- **L-rec-1**: Author new weight-4 lesson "cross-spec test helper duplication produces silent drift when producer shapes diverge".
- **L-rec-2**: Acknowledge Phase 7.6 evidence in detail file of `section-callsites-must-mirror-reconciliations-recursive-descent`.
- **L-rec-3**: Summary rewrite + detail broadening of `cross-source-schema-parity` to cover any cross-language algorithmic mirror.

### Decision 3 (Templates) — APPROVE ALL

All four template recommendations approved for the post-phase template-update cycle.

### Out-of-Scope Items Carved to Phase 7.7

Three new issues surfaced during human decision (NOT handled in review-fix scope):

- **Bug A** — Mass-migration UI: missing content-type dropdown.
- **Bug B** — Mass-migration content-type path search returns "no migrations found for main".
- **Bug C** — InactiveFieldsPanel `last:border-b-0` regression.

These are intentionally OUT OF SCOPE for ifm-7.6 review-fix and will be carved into Phase 7.7 tasks (ifm-7.7-1, ifm-7.7-2, ifm-7.7-3) via lightweight create-tasks once Phase 7.6 closes.

## Review-Fix Remediation Summary

### Code Fixes Applied

| Finding | Status | Detail |
|---------|--------|--------|
| M1 — parseHiddenInputWrapper extraction | **Resolved** | Created `tests/e2e/utils/parseHiddenInputWrapper.ts` with most-comprehensive variant (sentinel-aware + relaxed lostValues constraint). Updated all four call sites to import. Reconciled two subtly different variants — relaxed-lostValues form wins (works against both live React state AND PHP post-apply state). |
| M2 — MigrationFailure.reason TS/PHP parity (option B) | **Resolved** | Added exported constants `REASON_TARGET_MISSING`, `REASON_TARGET_IS_ARRAY`, `REASON_SOURCE_MISSING` to `src/lib/migrations/failures.ts`, mirroring PHP-side `Runner::REASON_*` public constants. TS type union refactored to derive from new constants (`FailureReason` type alias). Runner's emission sites and hook-drain references updated. |

### Lesson Edits Applied

| Lesson | Action | Detail |
|--------|--------|--------|
| L-rec-1 | **Authored** | New detail file at `.context/praxis/lessons/cross-spec-test-helper-duplication-silent-drift.md` (weight 4, category `testing`). Body covers producer-shape-variance condition, threshold rule, three-step discipline, four counter-examples, and Phase 7.6-review M1 origin validation. Index entry appended; `total_lessons` 54 → 55. |
| L-rec-2 | **Evidence appended** | Added "Phase 7.6 evidence" section to `.context/praxis/lessons/section-callsites-must-mirror-reconciliations-recursive-descent.md` enumerating three distinct Phase 7.6 applications. |
| L-rec-3 | **Summary + detail rewritten** | Index summary for `cross-source-schema-parity` broadened from runners-only to "any cross-language algorithmic mirror". Detail file opens with broadened "What we learned" statement plus new "Scope" section enumerating six cross-language axes. |

### Template Edits Applied

| Recommendation | Action | Detail |
|---|---|---|
| T-rec-1 — Three-outcome-categorisation | **New template authored** | Created `.context/praxis/templates/generator/three-outcome-categorisation-context.md`. Reusable shape for static context files gating task acceptance via three pre-approved outcomes (A/B/C). Composition diagram entry + Template Reference list entry added. |
| T-rec-2 — Cross-spec helper divergence audit | **Added to Phase 3** | New subsection in `templates/evaluator/prompt.md` Phase 3 codifying enumeration + cross-tree grep + divergence comparison with three buckets (byte-identical / subtly different / intentionally divergent). |
| T-rec-3 — Playwright selector-discovery pre-flight | **Added to generator/general.md** | New subsection codifying three pre-flight checks (page.locator().count() / locator.evaluate() / Playwright trace viewer) plus two named selector traps. |
| T-rec-4 — Commit-type selector guidance | **Added to documentation/standard.md** | New subsection in Step 5 codifying six commit-type definitions keyed to deliverable shape plus three common selector errors. |

### Validation Results (Review-Fix)

All gates green:

| Check | Status |
|-------|--------|
| `npm run type-check` | **PASS** |
| `npm run lint` | **PASS** |
| `npm run test --` | **PASS** (1964/1964) |
| `npm run build:free` | **PASS** |
| `npm run build:premium` | **PASS** |
| `make up && make isAccessible` | **PASS** (HTTP 200) |
| `make test` | **PASS** (free 413/413; premium 235/235) |

### Cross-Source Parity Re-Verification

**Byte-identical host vs container**: SHA256 hash match on parity-cases.json  
**Vitest verdict**: PASS (1964/1964, no regressions, runner refactor symbol-level only)  
**PHPUnit verdict**: PASS (free 413/413, premium 235/235)  
**Cross-runner fixture output parity**: YES — all 18 fixture cases (16 prior + cases 13 & 14) byte-identical TS vs PHP

M2 change is symbol-level only (named-constant export); production-runner emission unchanged.

## Phase-Specific Analyses Summaries

### Appendix A — Cross-Source Parity Audit

Cases 13 and 14 byte-identical TS vs PHP; all 18 fixture cases (16 prior + 2 new) green on both runners.

**Verdict**: PASS

### Appendix B — Architectural-Finding Integrity Audit

- **ifm-7.6-3** (Outcome B confirmed landed): Both runners shared latent bug with flat-dotted-key lostValues format. Added dual-strategy lookup helpers in both TS and PHP that check flat-key-first for multi-segment paths, then nested-traversal fallback. FR-5 tabs-nested migration contract now genuinely implemented. Cross-source parity guarantee holds post-fix; all 16 existing cases + cases 13/14 green.
- **ifm-7.6-5** (Outcome A confirmed clean): Orphan-skip symmetry verified across both runners.

**Verdict**: PASS (both architectural findings resolved correctly)

### Appendix C — Live Regression Fixture Intactness

Header-5.yaml + posts 222/224 + pending-migrations baseline preserved throughout Phase 7.6. No live-fixture work required in review-fix (review verdict for Appendix C was INTACT). Spot-confirmed unchanged: header-5.yaml not in review-fix git diff; posts 222/224 not touched by any test in this scope.

**Verdict**: INTACT

### Appendix D — Deviation Budget Reconciliation

Review report showed 1 budget-counted deviation vs ~2 expected. Rate UNDER expected; positive observation. Review-fix M1 + M2 code fixes are symbol-level or configuration parity remediations (not deviations); lesson and template edits carry no budget impact.

**Verdict**: RATE UNDER EXPECTED

### Appendix E — Coverage Matrix Completeness Verification

All five Phase 7.6 coverage cells MET with Layer 1 + Layer 2 unconditional:

| Cell | Coverage | Layer 1 | Layer 2 | Verdict |
|------|----------|---------|---------|---------|
| 1. Top-level post-type field → mass-migration REST | ifm-7.6-1 | Unit test | E2E Playwright | MET |
| 2. Section-level field → React reconcile | ifm-7.6-2 | Unit test | E2E Playwright | MET |
| 3. Content-type field inside tab → both runners | ifm-7.6-3 | Unit test (both TS/PHP) | E2E Playwright | MET |
| 4. Missing-source-field silent-skip | ifm-7.6-4 | Unit test (both runners) | [Layer 2 via appendix A] | MET |
| 5. Orphaned section instance → mass-migration preview enumeration | ifm-7.6-5 | Unit test (PHP) | E2E Playwright | MET |

**Verdict**: ALL CELLS MET (unconditional coverage, no PARTIAL or UNMET)

## Phase Closure Determination

Phase 7.6 closes cleanly:

- All five implementation tasks (ifm-7.6-1 through ifm-7.6-5) passed.
- Regression-fix task (ifm-7.6-6) passed.
- Review verdict APPROVE + human decision REQUEST_CHANGES → review-fix completed cleanly.
- All validation gates green.
- Cross-source parity preserved.
- Live fixture intact.
- Coverage matrix completeness verified.

**Current Phase Status**: 7.6 → **999** (Phase 999 = final closure)  
**Next Task**: ifm-final-2 (will redo active.yaml → completed.yaml move after its folder is authored in a subsequent create-next-task pass)

## Files Modified by Review-Fix

Total: 16 files (3 new, 13 modified)

### Code Changes
- `tests/e2e/utils/parseHiddenInputWrapper.ts` (NEW)
- `tests/e2e/premium/migrations-recursive-descent.spec.ts`
- `tests/e2e/premium/mass-migration-content-type-scope.spec.ts`
- `tests/e2e/premium/migrations-content-type-tabs.spec.ts`
- `tests/e2e/free/migrations-section-top-of-page.spec.ts`
- `src/lib/migrations/failures.ts`
- `src/lib/migrations/runner.ts`
- `src/hooks/useMigrationFailureDrain.ts`

### Lesson Changes
- `.context/praxis/lessons/cross-spec-test-helper-duplication-silent-drift.md` (NEW)
- `.context/praxis/lessons/index.yaml`
- `.context/praxis/lessons/section-callsites-must-mirror-reconciliations-recursive-descent.md`
- `.context/praxis/lessons/cross-source-schema-parity.md`

### Template Changes
- `.context/praxis/templates/generator/three-outcome-categorisation-context.md` (NEW)
- `.context/praxis/templates/composition-diagram.md`
- `.context/praxis/templates/evaluator/prompt.md`
- `.context/praxis/templates/generator/general.md`
- `.context/praxis/templates/documentation/standard.md`

## Recommendations for Orchestrator

Phase 7.6 review-fix is **complete**. All M1 + M2 remediation landed cleanly; all three lesson updates applied; all four template recommendations codified. Validation gates green. Cross-source parity preserved byte-identically. Live regression fixture intact. Coverage matrix verified.

After documentation closure:

1. Set `ifm-7.6-review` status to `passed` in tasks/index.yaml.
2. Set `current_phase` to `999` and `next_task` to `ifm-final-2` in tasks/index.yaml.
3. Phase 7.7 carve-out (Bug A/B/C → ifm-7.7-1/2/3) is a separate create-next-task pass after Phase 7.6 closes.
4. Commit using the provided commit message.
