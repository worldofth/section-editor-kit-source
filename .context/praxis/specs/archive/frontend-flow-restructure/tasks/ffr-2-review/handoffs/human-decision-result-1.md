# Human Decision Result — ffr-2-review (Phase 2)

decided_by: human (main-thread gate)
timestamp: 2026-08-18T09:01:26Z
review_source: handoffs/review-result-1.md (recommendation: APPROVE, Appendix A: READY)

## Decision 1 — Code Findings + Schema-Lock Readiness

decision: REQUEST_CHANGES
scope: Fix L1 only.
schema_lock_readiness: READY (accepted — Phase 3 may lock the six-source pin schema)

L1 — Correct ffr-2-3's `tasks/ffr-2-3/handoffs/documentation-result-1.md` § "Assumption
Validation Log Audit": it conflates `frontend-framework/spec.md`'s own A1–A7 AVL with the
frontend-flow-restructure six-row AVL, mis-attributing this phase's A2/A6 closures to the
framework spec. Correct the narrative to name `frontend-flow-restructure/spec.md` (six rows,
A2/A6 closed by ffr-2-2 in the predecessor step) as the spec-under-review's AVL — or state
plainly that ffr-2-3 audits no AVL because its narrative-only edit closes no rows. This is a
handoff-narrative correction only; no shipped deliverable was corrupted.

Note: No Critical/High/Medium findings. The READY verdict is not gated by L1.

## Decision 2 — Lessons

- New lesson candidate (platform, weight 2): "Astro excludes `_`-prefixed `src/pages/`
  segments from routing." — **Approve.** Create the lesson (index + detail file) per the
  lessons index+detail-file pattern. Component directories under `src/components/` are
  unaffected; a `_`-prefixed page-route segment silently builds zero routes. Recurs in
  Phases 5/6/7.

## Decision 3 — Template Catalogue

- Recommendation 1 (medium) — **Approve.** Add a one-sentence note to
  `.frameworks/frontend/references/composition-model.md` § "The Astro static-subset
  conventions" that Astro drops any `_`-prefixed path segment under `src/pages/` from route
  generation (component directories under `src/components/` unaffected). (The optional
  `templates/generator/general.md` echo is left to review-fix's judgement.)
- Recommendation 2 (low) — **Approve.** Sharpen
  `.context/praxis/templates/handoff/documentation-result.md` AVL-audit guidance to name
  explicitly which spec's AVL is under audit (the spec-under-review's own), distinguishing it
  from any governing spec the task also edits.

## Routing

review-fix runs (Decision 1 REQUEST_CHANGES). It applies:
  - L1 documentation-result correction (Decision 1 scope)
  - the approved new lesson (Decision 2)
  - both approved template recommendations (Decision 3)
