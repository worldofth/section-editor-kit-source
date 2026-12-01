# Session 026: Phase 7.5 Review Closure

**Date**: 2026-05-09  
**Task**: e2e-7.5-review  
**Status**: PASSED (REQUEST_CHANGES verdict, remediation executed)

## Summary

Phase 7.5 review issued a REQUEST_CHANGES verdict on A10 Invalidated, surfacing two new structural gaps (C3 chain-coverage, C4 bundle-rebuild) that prevent validation despite six implementation tasks landing cleanly. The human-decision step scoped remediation to inline fixes only, deferring Phase 7.6 task scaffolding to a separate conversational session. Review-fix executed all approved actions cleanly: six documentation and code corrections, one meta-fix to prevent future orphan-directory patterns, and one UNIQUE index verification. Phase 7.5 now closes with A10 remaining Invalidated pending Phase 7.6 audit-procedure completion.

## Review Findings

| Severity | Count | Status |
|----------|-------|--------|
| Critical | 1 | DEFERRED (C1 routed to Phase 7.6) |
| High | 2 | RESOLVED (H1 mechanism wording, H2 count inconsistency) |
| Medium | 5 | RESOLVED (M3 verified UNIQUE; M1, M2, M4, M5 deferred to Phase 8) |
| Low | 3 | RESOLVED (L4 section promotion; L1, L2, L3 deferred) |
| Process | 2 | RESOLVED (missing review file, review prompt --output flag) |

**Critical verdict**: A10 remains Invalidated after Phase 7.5's effort. Two precise structural gaps surfaced by the audit re-run:
- **C3 (chain-coverage)**: Chain 4.3's fixture resolves all section handles; the `else` branch in `reconcileFields` (where pa-8.5-2 regression lives) is unreachable. Phase 7.6 must author Chain 4.4 with unresolvable section handle.
- **C4 (bundle-rebuild)**: The JS bundle in `dist/assets/` is pre-built untracked; no test-lifecycle step rebuilds it. The surgical TypeScript Edit to `src/lib/sectionsDataLayer.ts` never reaches the browser. Phase 7.6 must add explicit rebuild between surgical edit and dispatch in the audit-procedure template.

Both gaps are scoped, file-line specific, and routable to Phase 7.6. Recommendation: REQUEST_CHANGES (not BLOCK) because Phase 7.5 implementation work is sound, closure work on C1/C2/H1 is verified empirically, and Phase 7.6 plan is concrete.

## Human Decisions Applied

**Decision 1 — Verdict**: Approved REQUEST_CHANGES (matching review recommendation). A10 stays Invalidated. Phase 7.6 carve-out is conversational (not this step's scope).

**Decision 2 — Approved findings for inline remediation**:
- **H1** (C4 mechanism wording): Corrected "globalSetup pre-builds the bundle" → "no test-lifecycle step rebuilds the bundle — the bundle is a pre-existing untracked artifact in `dist/assets/`." at all sites in `tests/e2e/shared/regression-test-evidence-rerun.md`.
- **H2** (kitchen-sink-free skip count): Updated four sites from `12 passed + 1 skipped` → `12 passed + 2 skipped` (matching regressed-tree dispatch and independent verification).
- **L4** (orphan section): Moved orphan `## Critical Observation — JS Bundle Pre-Built Before Regression Edit` top-level section AND C4 information from `## Out-of-scope observations` into `## Findings` as new `### Critical — C4` entry, so future Phase 7.6 generator reading `## Findings` cannot miss C4.
- **M3** (`unique_id` UNIQUE verify): Confirmed via direct MySQL query (`SHOW INDEX FROM wp_wce_global_sections WHERE Column_name = 'unique_id'`): `Non_unique=0`, `Key_name=PRIMARY`. **Verdict: UNIQUE confirmed; no code change needed.**
- **Missing review file**: Copied `tasks/e2e-7.5-review/handoffs/review-result-1.md` verbatim to `.context/praxis/specs/automated-e2e-tests/reviews/phase-7.5-review.md` (500 lines, byte-identical). Closes review step's skipped "Save the report" instruction.
- **Review prompt meta-fix**: Edited `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-review/review/prompt.md` lines 87–88. Changed `--output=test-results-phase-7.5-review` → `--output=test-results/phase-7.5-review` (and premium variant). Prevents future re-reviews from regenerating orphan-dir mess.

**Decision 2 — Lessons catalogue**: Skipped all. Recommended new lessons (`regression-audit-bundle-lifecycle-precondition`, `regression-audit-fixture-trigger-condition-pre-flight`, `static-context-iter-1-correction-as-healthy-deviation`) and weight bumps (`acceptance-criteria` 4 → 5) deferred to Phase 8's lessons capture (e2e-8-1).

**Decision 3 — Template catalogue**: Skipped all. Recommended template updates deferred to Phase 8 or Phase 7.6 audit-procedure revision.

**Skipped findings** (per human-decision handoff): C1, M1, M2, M4, M5, L1, L2, L3 deferred (conversational or Phase 8 routing).

## Remediation Applied

### Code and Documentation Fixes

| File | Type | Change | Notes |
|------|------|--------|-------|
| `tests/e2e/shared/regression-test-evidence-rerun.md` | Modified | H1 + H2 + L4 single coherent edit pass. Net: +12 / −24 lines. Added new `### Critical — C4` Findings entry with corrected mechanism. Removed orphan Critical Observation top-level section. Updated four kitchen-sink-free count sites from `12 passed + 1 skipped` → `12 passed + 2 skipped`. Hypothesis 4 bullet rewritten to point readers to new Findings entry. | Addresses H1 (mechanism wording), H2 (count consistency), L4 (orphan section). All three are internal to the same file; single edit pass preserved markdown structure cleanly. |
| `.context/praxis/specs/automated-e2e-tests/reviews/phase-7.5-review.md` | Created | New file — verbatim copy of `tasks/e2e-7.5-review/handoffs/review-result-1.md` (500 lines). | Closes missing review file. Review step skipped the "Save the report" instruction (line 103 of review prompt). Now registered in the reviews/ catalogue alongside future re-review runs. |
| `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-review/review/prompt.md` | Modified | Two-line meta-fix on lines 87–88. `--output=test-results-phase-7.5-review` → `--output=test-results/phase-7.5-review` (subdirectory of Playwright default, not sibling orphan). Premium variant likewise. | Prevents future re-reviews from regenerating the orphan-dir anti-pattern this session had to clean up. This is a canonical guard against a documented friction pattern (`feedback_playwright_output_dirs.md`). |

### M3 Verification Result

Database query executed: `docker exec wce_premium_mysql sh -c 'mysql -uroot -pmysql8 -e "USE wordpress_premium; SHOW INDEX FROM wp_wce_global_sections WHERE Column_name = '"'"'unique_id'"'"';"'`

Result: `Non_unique=0`, `Key_name=PRIMARY` confirms `unique_id` is the PRIMARY KEY (implicitly UNIQUE and NOT NULL). **No code change needed. No Phase 8 follow-up required.**

## Phase 7.5 Closure Narrative

All six Phase 7.5 implementation tasks (e2e-7.5-1 through e2e-7.5-6) delivered their stated scope cleanly:
- e2e-7.5-1 activated Sage on free Docker site (closes H1 architectural gap).
- e2e-7.5-2 fixed mu-plugin view-finder singleton via Factory-level addLocation (closes C2).
- e2e-7.5-3 authored `tests/e2e/fixtures/post-types/global.yaml` and Chain 5.1 premium (closes C1, reveals production GlobalSectionsRepository bug which was fixed in scope).
- e2e-7.5-4 authored Chain 4.3 React reconciliation save round-trip (closes H2).
- e2e-7.5-5 diagnosed and fixed SectionEditor warning via AssetLoader screen gate (closes M2).
- e2e-7.5-6 re-ran the audit using the same surgical-Edit procedure: **verdict MISSED (second consecutive)**.

The audit re-run surfaced two new precisely-scoped structural gaps:
- **C3 (chain-coverage)**: The fixture provides all resolvable handles; the regressed `else` branch is unreachable. Chain 4.4 with unresolvable handle needed.
- **C4 (bundle-rebuild)**: The bundle is pre-built untracked; no lifecycle step rebuilds. Surgical TypeScript edit unreachable in browser without rebuild step.

**A10 status**: Invalidated. The spec's central thesis — "deliberately introduced PHP-WP-React-PHP cycle regression is caught within one run" — remains unvalidated. Phase 7.5 closed the *prerequisites* (C1, C2, H1, H2, M2 all resolved), but the *validation* itself remains pending the two structural gaps' closure in Phase 7.6.

**Validation method updated** in `spec.md` A10 row: "Phase 7.5 (e2e-7.5-6) audit re-run with surgical Edit confirmed C1 + C2 closure; identified two new structural gaps (C3 chain-coverage, C4 bundle-rebuild) preventing catch verdict. Phase 7.6 to close gaps via Chain 4.4 + audit-procedure rebuild step."

Phase 7.5 success criterion: prerequisites for A10 validation (C1, C2, H1, H2, M2 closure). **Met.** Phase 7.5 does not validate A10 itself.

## Deferrals

| Item | Reason | Target |
|------|--------|--------|
| **C1** (Phase 7.6 routing) | Conversational; human decision required | Phase 7.6 scoping conversation (human + assistant) |
| **M1** (Phase 7.6 task index) | Same as C1 | Phase 7.6 scoping conversation |
| **C3** (Chain 4.4 authoring) | Structural closure; not review-fix scope | Phase 7.6 implementation |
| **C4** (audit-procedure rebuild step) | Structural closure; not review-fix scope | Phase 7.6 audit-procedure update |
| **M2** (Phase 9 carry-forward) | Phase 8 documentation pass | e2e-8-1 (Phase 8 documentation) |
| **M4, M5** (Phase 8 routing) | Already routed in review | e2e-8-1 (Phase 8 documentation) |
| **L1, L2, L3** (lesson/template updates) | Per human-decision handoff | Phase 8 or Phase 7.6 |

## Follow-On Tasks (Phase 8 + Phase 7.6)

**Raised by review-fix sweep (high-priority Phase 8 follow-up)**:

The `--output test-results-{name}` (sibling-dir, orphan) pattern appears in five sites across the templates corpus:
1. `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-review/review/prompt.md` (lines 87–88) — **FIXED in this step**.
2. `.context/praxis/templates/composition-diagram.md` (lines 163, 431, 641) — documentation references; update in lockstep with corrected templates.
3. `.context/praxis/templates/evaluator/prompt.md` (lines 304, 313, 317–318) — **high-priority**: executable instructions to evaluator agents; same fix shape as Phase 7.5 review prompt.
4. `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md` (line 48) — same fix shape; natural landing place during Phase 7.6 audit-procedure rewrite.
5. `.context/praxis/templates/` (meta-template or README) — add one-line guard so future template authors do not regenerate the pattern.

**Recommendation**: Phase 8 should include a focused sweep of all five sites, replacing `test-results-{name}` with `test-results/{name}` in lockstep. Composition-diagram references should be updated last, after the templates they reference are corrected.

## Lessons Applied

None (Decision 2 in human-decision handoff: Skip all). Recommended new lessons and weight bumps deferred to Phase 8's lessons capture (e2e-8-1).

## Validation

Per human-decision scope: no TypeScript / lint / test surfaces touched (only markdown edits + meta-config + one read-only verification query). Pre-existing baseline state of validation commands unchanged. The kitchen-sink dispatch counts cited in H2 corrections were independently verified against Phase 7.5 baseline in the review report; no re-dispatch performed in this step (human-decision handoff did not approve re-dispatch).

If the Phase 8 sweep of the orphan-dir anti-pattern lands and re-runs the Phase 7.5 review, the corrected `--output=test-results/phase-7.5-review` invocation should produce subdirectories under the existing `test-results/` Playwright default rather than sibling orphan dirs at repo root. That is the meta-fix's success criterion.

## Recommended Re-Review

Recommend running an `e2e-7.5-re-review.md` pass to verify:
- `phase-7.5-review.md` exists in the reviews/ folder and matches source handoff.
- `regression-test-evidence-rerun.md` has new `### Critical — C4` Findings entry, corrected mechanism wording, and `12 passed + 2 skipped` counts at four sites.
- Review prompt lines 87–88 use `test-results/phase-7.5-review[-premium]` form.
- Phase 8 follow-up notes (orphan-dir anti-pattern sweep; wpcli TLS quirk) are captured for downstream action.

## Notes

- **Process reflection**: All approved fixes were straightforward text replacements. No friction beyond peripheral wpcli TLS environment quirk (fallback to direct mysql was effective). Merge discipline preserved: git status shows expected three modified tracked files, pre-existing untracked handoff items from prior pipeline steps.
- **Deviations**: No task deviations recorded. Documentation edits are in-scope housekeeping; meta-fix (prompt --output) is pre-approved quality guard per `feedback_playwright_output_dirs.md`.
- **Next phase readiness**: Phase 7.6 scaffolding is conversational (not this step). The orchestrator will pause to allow human + assistant to scope Phase 7.6 task index entries before Phase 8 begins.
