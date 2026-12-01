# Human Decision Result: ms-2-review (Phase 2 — Component lift + hardening)

Recorded from the main-thread decision gate. The reviewer recommended APPROVE; the
human elected REQUEST_CHANGES (fix all) on the code findings and approved all
template-catalogue recommendations.

## Decision 1 — Code Findings

**Verdict: REQUEST_CHANGES — fix all** (every severity, including Low).

Findings routed to review-fix:
- **M1** (Medium) — Section-level `<Lightbox />` self-mount in ProductShowcase + LivePreview:
  latent one-per-page `id="sek-lightbox"` collision + duplicate document-listener risk.
  Fix: hoist a single `<Lightbox />` to page/BaseLayout level (or enforce ≤1 lightbox-mounting
  section per page) so Phase-3 composition cannot collide.
- **L1** (Low) — `src/assets/screenshots/editor-live-preview-split-pane.png` committed but
  unreferenced (staged for Phase-3 home hero). Resolve/clarify per review-fix judgment.
- **L2** (Low) — ms-2-5 residual-path sweep `rg -n '/screenshots/'` cannot self-certify zero
  hits. Tighten to an attribute-scoped pattern (overlaps Template Rec 3).
- **L3** (Low) — Duplicate unnamed `<nav>` landmarks in SiteHeader (desktop + mobile). Add
  distinct `aria-label`s.

Appendix A (Accessibility & Hardening): MET. Appendix B (Motion & Asset): MET.

## Decision 2 — Lessons

**Approved — no lesson recommendations.** Section 2 proposed no new lessons, weight changes,
or deprecations. No-op; nothing to apply.

## Decision 3 — Template Catalogue

**Approve all** (Rec 1, 2, 3):
- **Rec 1 (high)** — Name `npm test` (the brand gate) in the Verify section of every
  lift-and-supersede task prompt (`templates/generator/general.md` § Verify +
  `templates/evaluator/prompt.md` § Isolated Sub-Package Profile).
- **Rec 2 (medium)** — Add a named "Astro static-preview road-test" evaluator variant
  (`templates/evaluator/prompt.md`) targeting `build && preview` of `dist/`, codifying the CLI
  idioms (`set viewport <w> <h>`; reduced-motion via `set media` first; stop the server by PID +
  port-probe, never `pkill -f "astro preview"`).
- **Rec 3 (low)** — Scope the astro:assets residual-path sweep to an attribute match
  (`rg -n "['\"(]/screenshots/" src`) so it self-certifies.

## Routing

Decision 1 = REQUEST_CHANGES → the review-fix step runs and addresses M1, L1, L2, L3.
Decisions 2/3 approved items are applied inline by review-fix (Decision 2 is a no-op;
Decision 3 applies all three template edits regardless of the code decision).
Documentation step runs afterward to close the review task.
