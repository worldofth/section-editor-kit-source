# Review Result — ds-5-review (Phase 5: Getting Started + Core Concepts)

**Recommendation: APPROVE**

Report: `.context/praxis/specs/docs-site/reviews/phase-5-review.md` (first review — no prior
phase-5 report; not a re-review).

## Findings summary (by severity)

- **Critical**: 0
- **High**: 0
- **Medium**: 1 — **M1**: `sek_text()` is described as a theme helper on two pages
  (`core-concepts/handles-and-blade.mdx` § Output helpers, lines 82–92; and
  `getting-started/your-first-section.mdx` Step 2, line 110), but it is a **plugin-provided
  global**. The theme's own `site/web/app/themes/starterkit-classic/inc/helpers.php` header
  (lines 8–10) states `sek_text()` "come[s] from the PLUGIN … intentionally NOT redefined
  here." Only `sek_image()`/`icon()` are theme-defined. Fix is a small prose correction,
  naturally absorbed by ds-6-1's dev-track render-pipeline page (or a review-fix). Non-blocking.
- **Low**: 1 — **L1** (carried from the ds-5-1 evaluator): the add-section picker screenshot
  `01-add-section-picker-docs-demo.png` does not visually depict the cited "Docs Demo" card
  (below scroll position); conclusively corroborated by screenshots `02` (in-editor value)
  and `03` (front-end render). Non-blocking.

## Gate verification (independently run)

- **docs-build**: PASS — `cd docs-site && npm run build` exit 0, 35 pages, all 8 new pages
  emitted. Only warning is the pre-existing out-of-scope sitemap `site`-unset notice.
- **Fixture isolation**: PASS — `git status --porcelain site/web/app/themes/starterkit-classic/`
  empty; no `docs-demo` residue in files or `main.yaml`. (This was the phase's load-bearing
  Critical gate; clean.)
- **Browser walkthrough**: PASS (VERIFIED, not re-run) — 13-step transcript + three non-empty
  screenshots (194K/236K/1.1M) present and corroborated.
- **AVL A4**: PASS — moved `Pending`→`Confirmed` in `spec.md` with grounded evidence (no
  overclaim, no still-Pending row).
- **Scope containment**: PASS — `git show --stat` shows only the 8 content pages + phase
  handoffs + session-015 + spec.md (A4, 1 line) + indexes. No `astro.config.mjs`, sidebar,
  other-part stubs, or source/PHP touched.
- **Premium tier-label discipline**: PASS — `global-sections.mdx` reuses the ds-2-2
  `Premium`/`PremiumAside` components (commit `98429f51`, not new); copy is strictly
  product-tier with an explicit mechanics disclaimer; no build-flag/gating/licensing language.
- **Field-type count**: PASS — cites "43 at the time of writing" deferring to the generated
  catalogue; never README's stale 32.
- **MDX-comment hazard**: PASS — `rg '\{/\*'` across the 8 pages returns nothing.

## Lessons (Section 2)

All four prescribed lessons for ds-5-1 confirmed applied by diff + evidence
(`fixture-isolation-for-round-trip-tests` w5, `live-user-reproductions-belong-to-agent-browser-not-playwright`
w4, `test-failures-never-out-of-scope` w5, `spec-assumption-verification` w3). No new lessons,
weight changes, deprecations, or merges recommended.

## Templates (Section 3)

ds-5-1 combining/adapting approach (general.md adapted + evaluator standard+roadtest Phase Br
+ deviation.md doc + independent fixture-reversion phase) fit the task shape; passed iter-1,
zero deviations. One low-priority recommendation: add a helper/API source-of-definition
fidelity reminder to `templates/generator/general.md` § "Authoring MDX / content deliverables"
(evidence: M1). No customisation/context-removal/optional-step/handoff-format candidates
(single-implementation-task phase).

## Coordination notes

Three open notes swept, all from **ds-4-2** (session-013), none from ds-5-1. All are
screenshot/capture concerns owned by **ds-9-1** (not yet run) → **re-carried explicitly**
(option c); they survive to the ds-9-review sweep. No token flips this phase.

## Suggested next action

Phase 5 review passes with human-review required (requires_human_review: true). Present M1/L1
to the human for the APPROVE decision. If accepted as-is, mark ds-5-review passed and record
the session; M1 is best folded into ds-6-1 (dev-track render pipeline) rather than a
standalone review-fix, since that page documents the helper surface in depth.
