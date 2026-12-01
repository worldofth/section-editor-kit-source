# Task Creation Result — e2e-7.6-3

Task folder authored by `create-next-task` on 2026-05-09.

## Task summary

Re-run pa-8.5-2 deliberate-regression audit (third attempt) using the now-corrected `playwright-deliberate-regression-audit.md` template (post-e2e-7.6-1) against Chain 4.4 (post-e2e-7.6-2). Expected verdict: CAUGHT. If MISSED, surface as a discrete finding for Phase 8 architectural review (do NOT auto-extend per the Phase 7.5 review's "third MISSED" rule).

## Pipeline shape

Standard task — three steps: generator (sonnet) → evaluator (sonnet) → documentation (haiku). Pipeline declared in `index.yaml`.

## Templates selected

- **Generator**: `playwright-deliberate-regression-audit.md` (adapting). The same template e2e-7.6-1 just updated. This task is the FIRST consumer of the updated procedure.
- **Evaluator**: `evaluator/prompt.md` (adapting). Validations: type-check, lint, browser only — no test/build (audit task, not source change). Phase 2 verifies RESTORED baseline; Phase 3 verifies the audit's procedural integrity (Edit restored byte-identical, bundle rebuilt after restore, deliverable structure complete, verdict has discriminating evidence).
- **Documentation**: `documentation/standard.md`. Standard flow.

## Context files

- `generator/audit-procedure-and-success-criterion.md` — surgical Edit details from e2e-7.5-6 (revert `else` branch to bare `[]`), the new procedure's Step 2.5 bundle rebuild, the expected CAUGHT-verdict assertion shape on Chain 4.4, the spec.md A10 update template (CAUGHT vs MISSED branches), and the "third MISSED → surface, don't auto-extend" rule.

## Predecessor handoffs cited

- **e2e-7.6-1** (audit-procedure update): the template now has Preconditions section + bundle-rebuild step (Step 2.5). Verify before starting; if not landed, STOP.
- **e2e-7.6-2** (Chain 4.4 author): Chain 4.4 exists in both spec files and exercises the regressed `else` branch. Verify before starting via targeted dispatch (Chain 4.4 must PASS on current correct source).
- **e2e-7.5-6** (original audit attempt): surgical Edit details lifted directly. The same Edit; with C3 + C4 closed, the verdict should now be CAUGHT.

## Decisions

- **Audit deliverable file**: NEW `tests/e2e/shared/regression-test-evidence-rerun-2.md` (do NOT overwrite the existing `regression-test-evidence-rerun.md`). Pro: clean audit-trail discoverability — both the second-run MISSED and the third-run outcomes are inspectable side-by-side without git archaeology.
- **A10 update authority**: e2e-7.6-3 generator updates spec.md A10 directly. The generator has the audit verdict in hand and the update is a small Edit. The review task (e2e-7.6-review) validates the update happened correctly.
- **Validations**: `[type-check, lint, browser]` — no test/build (audit task, not source change).
- **"Third MISSED" rule**: load-bearing per Phase 7.5 review. The task can still pass (procedure was followed) even if verdict is MISSED.
- **Bundle rebuild after restore (Step 4)**: explicit in the procedure. Skipping is a hidden hazard (subsequent test runs would still execute regressed bundle).

## Out of scope

- Modifying `src/lib/sectionsDataLayer.ts` for any reason OTHER than the surgical Edit + restore.
- Modifying Chain 4.4 (e2e-7.6-2's scope).
- Modifying the audit-procedure template (e2e-7.6-1's scope).
- Modifying any fixture (the seeded handle was authored by e2e-7.6-2).
- Modifying any spec.md row OTHER than A10.
- Re-attempting if MISSED (per the "third MISSED" rule).

## Acceptance criteria (mirrored to manifest.yaml)

10 criteria covering procedure adherence, surgical Edit byte-identical restoration, bundle rebuild discipline (both Step 2.5 and post-restore), baseline re-dispatch verification, deliverable file location (new file, not overwrite), spec.md A10 update, and scope containment.

## Note for downstream (e2e-7.6-review)

The Phase 7.6 review task verifies:
1. Phase 7.6's three implementation tasks all delivered cleanly.
2. The audit verdict (CAUGHT or MISSED) is consistent with spec.md A10's status.
3. C3 and C4 are demonstrably closed (Chain 4.4 exists; audit procedure has bundle-rebuild step).
4. If MISSED, the Phase 8 architectural review recommendation is captured for downstream.

The full-spec review (`e2e-review-full`) waits for `e2e-7.6-review` per the dependency graph.
