# Human Decision — fr-2-review: Phase 2 (Playground infrastructure)

This step pauses the pipeline for human review. It **adapts**
`.context/praxis/templates/review/human-decision.md` — follow that template's three-gate structure
(Decision 1: Code Findings; Decision 2: Lessons; Decision 3: Template Catalogue) verbatim, presenting
the Phase 2 review report's findings at each gate and recording the human's verdicts. The only addition
is the Phase-2 sidebar below, which must be resolved as part of Decision 1.

The orchestrator runs this step in the main conversation thread (not a subagent), reading the review
report from the review step's handoff, presenting each decision gate in order, and writing the human's
responses to the human-decision handoff. Do not compress the three decisions into one prompt — walk
them sequentially.

---

## Phase-2 Sidebar: Build-isolation + token-scoping reality-test (resolve as part of Decision 1)

This sidebar is the Phase-2 analogue of the base template's Closure-Phase live-regression sidebar (and
mirrors fr-1-review's Phase-1 sidebar). It applies to THIS review because Phase 2 is the spec's one
runtime-code phase and its two load-bearing invariants gate every route that renders into the
playground:

The review report's Appendix A carries the build-isolation verification, Appendix B the
token-inheritance / Tailwind-scoping verification, and Appendix C the nav dual-consumer & determinism
check. Before issuing the Decision 1 verdict, the human resolves:

- **Build isolation**: accept Appendix A's verdict that `npm run build` AND `npm run build:free` both
  pass and the root `vite.config.ts` build config is untouched. Do NOT APPROVE with a red build or a
  perturbed plugin build — the playground breaking `npm run build` is exactly the regression Phase 2
  exists to prove against (`test-failures-never-out-of-scope`).
- **Token scoping**: accept Appendix B's verdict that the playground uses its own unscoped stylesheet
  (no `src/index.css` import), `--sek-*` resolves on a plain body, and raw Tailwind utilities apply. Do
  NOT APPROVE with an unstyled playground body — an unstyled surface means the core reality-test failed
  and every downstream design variant would render wrong.
- **Nav dual-consumer (A3)**: accept Appendix C's verdict that the nav index is deterministically
  addressable (not scrape-only). If it is scrape-only, that is an A3 Challenge routed to review-fix.
- **AVL disposition**: confirm the dispositions the report proposes for A3 and A6 (the two rows the
  spec's Review Triggers name for Phase 2). A6's evidence is partial at Phase 2 (the render surface
  proves raw-Tailwind rendering with the tokens, not the Blade port) — confirm the honest partial
  disposition rather than a full Confirmed; the documentation step performs the edit.

Do not APPROVE Phase 2 with build isolation or token scoping unresolved — either failure would
propagate into every route that renders into the playground. State the chosen resolution explicitly in
the Decision 1 response.

---

Proceed with Decision 1 (Code Findings, including the sidebar resolution), then Decision 2 (Lessons),
then Decision 3 (Template Catalogue), per the base template's gate structure and response formats.
After all three decisions, the orchestrator routes: REQUEST_CHANGES/BLOCK → review-fix then
documentation; APPROVE → documentation.
