# Task Creation Result — ds-9-review

## Task Overview

ds-9-review is the Phase 9 review — the last single-phase review before the full-spec review
(ds-review-full). It reviews ds-9-1's three deliverables: the hand-curated Changelog page, the
whole-site badging + cross-link consistency sweep (including the promote/relocate/delete disposition
of two intentionally-unlinked pages), and production deploy verification with a conditional
`site`/sitemap close. It is a review task (review → human-decision → review-fix → documentation), gated
`docs-build` plus a conditional `browser` deploy-render. Its distinctive burden is closure: verifying
Phase 9 leaves a clean coordination-note ledger and resolves the two standing carry-forwards so
ds-review-full starts from a clean slate.

## Pipeline shape

Standard review-pipeline: `review` (opus) → `human-decision` (main-thread, no model) → `review-fix`
(opus, optional — skipped on APPROVE/BLOCK) → `documentation` (haiku, single status writer). Matches
the shape of all eight prior docs-site phase reviews.

## Template Catalogue Patterns Referenced

- **review/prompt.md** adapts `templates/review/phase-review.md` (single-phase review). The
  three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template
  Catalogue Recommendations) is preserved verbatim; Phase-9-specific focus areas layer as Section 1
  subsections; one appendix (Appendix A — Closure Readiness Verification) sits after Section 3 and
  before the Recommendation. NOT `content-phase-review.md` (that targets the marketing/brand
  draft-de-ai pipeline docs-site does not use).
- **review/human-decision.md** adapts `templates/review/human-decision.md` — three-gate structure
  intact; the Closure-Phase live-regression sidebar marked N/A (scoped to ds-review-full; Phase 9's
  live surface is a conditional deploy-render).
- **review/review-fix.md** adapts `templates/review/review-fix.md` — scope already decided by
  human-decision; Phase-9 remediation guards added (content prose fixes, tier-label re-badging,
  completing a still-undecided disposition, removing a fabricated `site` URL, closing/re-carrying a
  surviving coordination note, reverting an overclaimed A3).
- **documentation/prompt.md** adapts `templates/documentation/review.md` — the review-pipeline
  documentation variant; single writer of status + progress; sets `next_task = ds-review-full`.

Template approach: **adapting** across all four (no combining or departing).

## Phase-9-specific focus (the review's added dimensions)

Layered as Section 1 subsections + Appendix A:

- **Changelog quality** — hand-curated, version grounded in the plugin header, NOT generated-from-git
  (out of scope for v1). A leftover stub is High; a fabricated multi-version history is Medium.
- **Whole-site Premium tier-label discipline** — the recurring docs-site risk, swept across all pages;
  any build-flag/`global.yaml`-gating/feature-flag/cross-plugin/licensing exposition is High (the ds-6-1
  leak class). The reviewer re-runs the leak grep.
- **Unlinked-page disposition executed** — both `reference/field-types/select.mdx` and
  `premium-badge-demo.mdx` reach a terminal delete/promote/relocate state with no dangling reference
  (closes the standing ds-3-review L2 carry-forward). A still-undecided page is High.
- **Deploy / `site`-sitemap** — `netlify.toml` topology intact; `site` set-to-real-and-`sitemap.xml`-
  emitting OR unset-and-L3-re-deferred; a fabricated `site` URL is Medium (poisons `sitemap.xml`). A
  dry-run deploy-render recorded honestly is correct for v1.
- **Coordination-note ledger (load-bearing)** — as the last content phase, every open note must be
  closed or explicitly re-deferred with a reason; a silently-surviving note is Medium.

## Validations Rationale

`validations: []` (review tasks carry no automated gate of their own). The review RE-RUNS `docs-build`
and the consistency/open-note sweeps as part of the Validation Results table, but ds-9-review's own
index `validations` array is correctly empty — the gate belongs to ds-9-1.

## AVL disposition (A3) and the L3 clarification

ds-9-1 may advance A3 (the relative import of `tokens.generated.css` resolving in the Netlify build
context, currently Refined) to Confirmed ONLY on a genuine live-deploy render; a documented dry-run leaves A3 Refined with the local-build re-verification
recorded. Appendix A flags an overclaimed A3 (Confirmed without a real live deploy) as Medium.
Critically, ds-1-review L3 (sitemap `site`) is NOT an AVL row — its disposition is recorded via
coordination notes, not a spec.md edit; the reviewer is told not to expect an L3 AVL edit, so a missing
one is not a finding.

**Phase-review fix applied** (REQUEST_CHANGES, low): the review prompt's Appendix A previously glossed
A3 as "Netlify deploy topology"; it now carries A3's precise wording (*the relative import of
`tokens.generated.css` resolves in the Netlify build context*) and instructs the reviewer to read A3's
exact text in spec.md before assessing, matching the wording the documentation step (the only step that
edits spec.md) already used.

## Concerns and Risks

- **Closure readiness is the highest-stakes dimension** — ds-9-review is the gate that ensures the
  coordination-note ledger is clean and the two carry-forwards are resolved before ds-review-full. A
  silently-surviving note or a still-undecided unlinked page is exactly what this review must catch.
- **`site` honesty** — the failure mode is a fabricated `site` URL; the reviewer confirms any `site`
  value is evidenced as real, and an honest unset-and-deferred outcome is correct for v1.
- **Tier-label recurrence** — the whole-site sweep is the densest tier-label surface reviewed to date;
  the leak grep is re-run and any mechanism exposition is High.
- **Predecessor alignment** — ds-9-review's only dependency is ds-9-1; the review reads ds-9-1's
  generator/evaluator/documentation handoffs + the git diff + the built content. No cross-task contract
  drift applies (a single-task phase).
