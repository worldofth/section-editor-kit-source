# Review Result Handoff: ms-2-review — Phase 2 (Component lift + hardening)

## Summary

Single-phase code review of Phase 2 of the `marketing-site` spec is complete. This is a
**first review** of Phase 2 (only `phase-1-review.md` pre-existed; not a re-review). The full
report follows the base template's three-section spine + two Phase-2 appendices and is saved at:

`.context/praxis/specs/marketing-site/reviews/phase-2-review.md`

**Overall verdict: APPROVE** (with forward actions for Phase 3 and template recommendations).

## Recommendation

**APPROVE.** No Critical or High findings. Every load-bearing hardening + self-containment
invariant was independently re-verified and holds; both Phase-2 appendix verdicts are MET;
`type-check`, `test` (46/46), and `build` are green at HEAD. The single Medium is forward-
looking (zero impact on any current Phase-2 build) and is routed to Phase 3.

## Validation Results (independently re-run)

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `astro check` — 34 files, 0 errors/0 warnings/0 hints |
| Lint | N/A | No lint gate configured for the isolated marketing-site package |
| Tests | PASS | 46/46 (smoke + em-dash + banned-term over pages/content/components/layouts) |
| Build | PASS | static output complete; sprite passes through to `dist/icons/sprite.svg` |

## Findings (for the human-decision Decision 1 gate)

- **Critical**: None
- **High**: None
- **Medium**:
  - **M1** — Section-level `<Lightbox />` self-mount (in ProductShowcase + LivePreview) is a
    latent one-per-page `id="sek-lightbox"` collision + duplicate document-listener risk.
    Currently safe by convention (two sections → two different pages), but the Home page also
    carries a home-hero enlarge; if Phase 3 composes it via the same shared Lightbox alongside
    ProductShowcase, two dialogs collide. **Route as forward guidance to Phase 3 (ms-3-1):**
    hoist one `<Lightbox />` to page/BaseLayout level, or enforce ≤1 lightbox-mounting section
    per page. Not a Phase-2 defect.
- **Low**:
  - **L1** — `src/assets/screenshots/editor-live-preview-split-pane.png` committed but
    unreferenced (staged for the Phase-3 home hero; correctly NOT emitted to `dist/`).
  - **L2** — ms-2-5's residual-path sweep (`rg -n '/screenshots/'`) can't self-certify "zero
    hits" (matches the mandated `src/assets/screenshots/` import specifier); reconciled by
    hand. Tightened attribute-scoped pattern recommended (Section 3 Rec 3).
  - **L3** — Duplicate unnamed `<nav>` landmarks in SiteHeader (desktop + mobile both in DOM);
    add distinct `aria-label`s. Forward-check for the Phase-3 a11y review.

## Phase-2 Appendix Verdicts (gate Decision 1)

- **Appendix A — Accessibility & Hardening Audit: MET.** Native `<dialog>.showModal()` lightbox
  with real `<button>` + `data-lightbox-*` triggers, focus-restore, reduced-motion 1ms;
  SiteHeader keyboard mobile nav + visible focus + server-side `aria-current` (`/` exact-match)
  + no rhythm block + no `client:*`; zero framework/island/jQuery tree-wide.
- **Appendix B — Motion & Asset Audit: MET.** `determinism.css` absent (comments only);
  per-component reduced-motion reconciled with **zero gap** (7/7 motion-bearing sources ported +
  Lightbox); `astro:assets` conversion complete with zero absolute `/screenshots/` paths;
  icon sprite self-contained + script-generated (13 symbols ↔ 13 manifest entries), no
  cross-tree escape, no committed-artifact-only fallback (no deviation owed).

## Cross-Phase / Checkpoint Notes

- **Phase-1 M1 closed here.** The Phase-1 review's forward-routed M1 (widen the brand gate to
  scan `src/components`) was resolved in Phase 2: `no-emdash.test.ts` now walks pages/content/
  components/layouts and demonstrably fired on lifted component prose.
- **AVL terminal-state checkpoint: satisfied, no finding.** Phase 2 is not the `Validated When`
  target of any AVL row; ms-2-4/ms-2-5 documentation correctly left all six rows unchanged.
- **Coordination-note sweep: clean.** Zero open `COORDINATION-NOTE` tokens; the only hit is
  ms-2-2's documentation prompt explicitly declaring the rhythm relocation an intra-phase
  decision (no token owed). Nothing to carry forward.
- **Cross-task seams verified clean.** ms-2-2→ms-2-3 rhythm ownership (relocated to global.css,
  not re-added to SiteHeader) and ms-2-4→ms-2-5 Lightbox trigger contract (`data-lightbox-full`/
  `data-lightbox-alt` match byte-for-byte) both hold.

## Section 2 — Lesson Recommendations (for Decision 2)

**No lesson recommendations** (no new lessons, no weight changes, no deprecations/merges).
Prescribed lessons applied faithfully and were confirmed in code: `schema-generation-invariant`
(ms-2-1, ms-2-4 sprite regen), `handoff-runtime-read` (ms-2-3, ms-2-5 seam reads),
`enumerate-then-reconcile-for-completeness-contracts` (ms-2-5 sweep table + allowlist rows,
landed in the durable greppable artefact). No lesson claimed-but-contradicted; none violated.

## Section 3 — Template Catalogue Recommendations (for Decision 3)

- **Recommendation 1 (high)** — Name `npm test` (the brand gate) in the Verify section of every
  lift-and-supersede task prompt (`templates/generator/general.md` § Verify +
  `templates/evaluator/prompt.md` § Isolated Sub-Package Profile). Evidence: ms-2-1, ms-2-2
  both hit a red gate the prescribed `astro check`/`build` cannot surface; load-bearing now that
  the gate scans `src/components`.
- **Recommendation 2 (medium)** — Add a named `### Astro static-preview road-test` evaluator
  variant (`templates/evaluator/prompt.md`) targeting `build && preview` of `dist/` (not WP
  admin) and codifying the CLI idioms (`set viewport <w> <h>`; reduced-motion via `set media`
  first; stop the server by PID + port-probe, never `pkill -f "astro preview"`). Evidence:
  ms-2-3/2-4/2-5 each re-derived the re-scope and hit the same CLI frictions; the human-decision
  brief flagged this candidate.
- **Recommendation 3 (low)** — Scope the astro:assets residual-path sweep to an attribute match
  (`rg -n "['\"(]/screenshots/" src`) so it is self-certifying. Evidence: ms-2-5 L2.

## Routing

- Decision 1 verdict is **APPROVE**, so no review-fix code pass is required to advance. M1 + L1
  + L3 are recorded as forward actions for Phase 3 (ms-3-1); L2 + Recommendations 1-3 are
  template-evolution items applied inline by review-fix regardless of the code decision, if the
  human approves them at Decisions 2/3.
- If the human instead elects `REQUEST_CHANGES: <items>` at Decision 1, the review-fix step
  addresses the named findings.

## Report Location

`.context/praxis/specs/marketing-site/reviews/phase-2-review.md` (full three-section spine +
Appendices A/B/C + Recommendation).
