# Review Result — mf-6-review (Phase 6: Cycle & Synthesis Routes)

## Report

Full phase-review report written to:
`.context/praxis/specs/marketing-framework/reviews/phase-6-review.md`

It follows the base template's three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) with the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`), the three phase-specific appendices (A Schema-Parity, B Contract-Reconciliation, C Producer-Consumer Seam Walk) in the canonical after-Section-3 position under `## Phase 6-Specific Analyses`, and the coordination-note disposition, ahead of the final `## Recommendation`.

## Recommendation: REQUEST_CHANGES

A hair's-breadth from APPROVE. The three deliverables — `new-cycle`, `synthesise-plan`, `check` — pass every load-bearing audit independently re-run (not trusting the evaluator passes). No Critical, High, or Medium findings; no AVL row moves.

**REQUEST_CHANGES is driven solely by coordination-note closure discipline**, not by any deliverable defect. Two live open notes must be dispositioned; the honest disposition of the mf-6-2 note is route-as-finding, which pairs with a trivial review-fix.

### Findings

- **L1 (Low)** — `routes.md` catalogue trigger phrases drift from two SKILL frontmatter descriptions. `synthesise-plan` (routes.md 5 phrases vs SKILL 6) and `check` (routes.md 6 vs SKILL 8) disagree; `new-cycle` matches byte-for-byte. Purely cosmetic — the dispatch skill matches against the SKILL `description` (the runtime surface), so both routes dispatch correctly; this is documentation-consistency only, and is NOT a schema-parity finding (trigger phrases are not a governed schema surface). Fix: a review-fix with edit authority over `routes.md` reconciles the two catalogue entries (or the human accepts the drift as intentional NL-variant enrichment). Files: `routes.md:51`, `routes.md:57`; `synthesise-plan/SKILL.md:3`; `check/SKILL.md:3`.

No other Section 1 findings.

### Key verification results (all independently re-run)

- **Gate contract (two-directional):** `new-cycle` 0 gates, `synthesise-plan` exactly 3 (two "then proceed to Phase N" + one standalone close), `check` 0 (3 case-insensitive hits all negation-prose). Clean in both directions.
- **Decisions seam (mf-5-review's "reasoned, not exercised" verdict — NOW CLOSED):** the line grammar `- {channel or pillar}: double-down | adjust | stop — {one-line rationale}` is byte-identical across `new-cycle:152`, `review:158`/`:190`, and init File 12 (`:738`). Consumer logic reads only surfaces the producer writes (quarterly-tier `## Decisions` only, non-empty `completed:` filter, no assumed ordering). **Seam: exercised — clean.**
- **Schema parity (Appendix A):** PASS on every surface — cycle.yaml full key set + cadence defaults vs File 7, kpis.yaml empty-register vs File 8, seven plan H2s in File-13 order, check note path vs spec Data Models, plan-section reads vs synthesise-plan. All underscored/donor-residue/portability anti-greps return 0 hits across all three routes (including the `situation-input` and brand-verdict-vocabulary checks — mf-6-3, the closest donor adaptation, is clean).
- **Ratified decisions (Appendix C item 4):** all three landed as ratified — pointer-plus-surface pre-seed (no seed file), sessions-required/syntheses-enrichment, verdict-vocabulary rename.
- **A6:** strongest structural evidence yet (cycle-scoped writer + first cycle-scoped synthesis consumer + deliberately cycle-agnostic check notes; granularity cut held cleanly), but authoring is not exercising — remains Pending, closure deferred to Phase 8 scenario (e) + SEK's first cycle. **No AVL disposition recommended; no row moves.** A1 stays Confirmed (consumed unremarkably).

### Coordination-note dispositions (both dispositioned to closure)

1. **mf-6-2 routes.md trigger-phrase drift** — routed as L1 (disposition b). Broadened by this review to include `check` (undocumented). Review-fix flips both mirror tokens to `(closed: phase-6-review)`.
2. **mf-6-3 literal-negation anti-grep gotcha** — resolved-in-phase, no code change (disposition a): the deliverable is clean (0 hits, re-verified); the concern is authoring guidance, carried to Section 3 Recommendation 3. Review-fix flips both mirror tokens as a no-code-change closure.

Token flips are left to the review-fix per the established Phase-5 arc; this review pre-applies no source-session edits.

### Section 3 template recommendations (for the review-fix / human decision)

1. (medium) Evaluator prompt: compose expected-failure Bash probes (`ls .context/marketing/`) standalone, not `&&`-chained — reported independently by mf-6-2 AND mf-6-3 evaluators.
2. (medium) Evaluator no-gate check: mandate `-i` on the literal gate-phrase grep — mf-6-3's capital-W pattern under-counted lowercase quoting.
3. (low) Generator skill-implementation guidance: describe anti-grep targets indirectly, never quote forbidden words inside a negation sentence — the mf-6-3 gotcha.

No new lessons recommended; `cross-source-schema-parity` (weight 5) applied effectively in mf-6-1 and mf-6-2, no weight change.

## Process reflection

Written to `handoffs/process-reflection-review.md` per the template (friction only).
