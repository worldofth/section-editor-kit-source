# Review: ms-4-review — Phase 4 (Copy conformance + editorial)

You are conducting the single-phase code review of Phase 4 of the `marketing-site` spec.

- Spec name: `marketing-site`
- Spec path: `.context/praxis/specs/marketing-site`
- Phase number: `4`
- Phase title: Copy conformance + editorial
- Report output path: `.context/praxis/specs/marketing-site/reviews/phase-4-review.md` (or `phase-4-re-review.md` if a prior report exists)

Phase 4 drives the brand-conformance gate green and runs the editorial pass that brings all site copy into line with SEK's voice and messaging system. It is a copy-only phase (no layout/component/API change), so the review centres on brand-system conformance and gate integrity, not on rendering mechanics.

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. In particular, honour verbatim:

- The **three-section spine** — `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations` — in that order, each equally prominent, none subordinated.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding scheme (`C1`, `H1`, `M1`, `L1`).
- The sub-header requirements inside Sections 2 and 3, the Context Loading Procedure (including the open coordination-note sweep and the AVL terminal-state checkpoint), the Lesson Alignment Verification, and the final `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Do not re-state or re-derive the base template's output-format scaffold here — it is loaded via this reference. The sections below ADD Phase-4-specific focus areas on top of that spine; they do not replace it.

## Phase 4 tasks under review

One standard task plus this review: ms-4-1 (brand-conformance editorial pass across all pages). Load ms-4-1's task-creation-result, generator/evaluator/documentation handoffs, progress session, and manifest per the base template's Context Loading Procedure. ms-4-1 uses the deviation documentation variant — check its deviation records specifically (the likely ones: a structural lead-message/hero reshaping that went beyond word-swapping, CTA restructuring toward the parallel-doors model, and any `BANNED_TERM_ALLOWLIST` additions).

The authoritative copy surface (what ms-4-1 swept): all five pages `src/pages/{index,starter-kit,how-it-works,compare,article}.astro`; all copy-bearing components under `src/components/sections/` and `src/components/elements/`; and `src/layouts/BaseLayout.astro`. Copy lives mostly in the section components (pages compose via slots); the hidden article surfaces (`article.astro`, `ArticleHero`, `ArticleReadingBody`, `ArticlesTeaser`, the five `MechanismSpine` links) are in scope even though `SHOW_ARTICLES=false` suppresses their render.

## Phase-4-specific focus areas (fold into Section 1 findings + the appendix below)

Prioritise:

- **Gate integrity** — `marketing-test` is green, and it is green honestly: the em-dash gate is intact (absolute, no em-dash allowlist added), the 19-term banned list is unchanged, and any `BANNED_TERM_ALLOWLIST` additions target genuine Tailwind-utility/CSS collisions (the `block` display utility on a class string) with inline reasons — NOT banned prose excused via the allowlist. An allowlist entry whose `context` anchor is orphaned (no longer a substring of its line) or that excuses real prose is a finding.
- **Banned-term completeness (independent re-enumeration)** — do NOT certify from ms-4-1's reconciliation table. Run your own inventory-independent per-stem distinct-token sweep and reconcile (see Appendix A). This is the review-as-last-gate clause of `enumerate-then-reconcile-for-completeness-contracts` (weight 3): the deliverable's completeness claim is not self-certifying.
- **Lead message** — the Home hero and top-of-page framing lead with concern-unification / co-location ("one place to build, the whole section in view, so meaning carries through to the editor"), NOT data-loss. Lost-values/reconciliation read as the safety-net proof point, not the headline. This is the spec's flagged structural risk — scrutinise it against `messaging-hierarchy-v1.md`.
- **Parallel-doors CTAs** — CTAs express read/watch/browse-docs/install, not a single funnel; install is the conviction door, not a forced first step; each CTA is composite (warm framing + a direct accessible action), not a bare slogan or bare button.
- **No manufactured social proof** — pre-launch, zero adoption numbers, testimonials, logos, "trusted by"/"join thousands", star ratings, or case studies. Architectural/feature proofs (git-versioned config, PR-reviewable, JSON Schemas in CI, first-class section primitive) are the real proof and stay.
- **Voice mechanics** — sentence-case headings; italics-for-emphasis replaced with weight; exact casing of `WordPress`/`Roots`/`Sage`/`SEK`; preferred terms used (`section`/`field`/`config`/`post type`/`lost values`/`reconciliation`, never "content type"/"page builder"/"custom fields"); category noun "section editor for WordPress"; "component" retired in brand prose (React identifiers exempt).
- **Scope discipline** — the phase is copy-only. Confirm no `href` changed, no component API/prop changed, no `SHOW_ARTICLES` flag change, `src/config/*.ts` untouched, and the four `href="#"` exemptions + URL threading intact — except a sanctioned lead-message reshaping that ms-4-1 recorded as a deviation. A copy task that silently edited structure, flags, or destinations is a finding.
- **AVL A3 non-regression** — assumption A3 ("the widened banned-word gate does not over-trigger legitimate copy") is ALREADY `Confirmed` at **Phase 3 (ms-3-2)** in the live `spec.md` AVL. Confirm ms-4-1's documentation did NOT rewrite A3's `Validated When` to Phase 4 or otherwise regress the ms-3-2 provenance — the full-site Phase-4 sweep is corroborating evidence, not a re-closure. A silently-overwritten A3 provenance (Validated When changed from `Phase 3 (ms-3-2)`) is a finding. If the full-site sweep surfaced a legitimate-copy over-trigger the Phase-3 content never hit, confirm it was recorded as new evidence rather than buried.

## Phase 4-Specific Analyses (appendix — after Section 3, before the Recommendation)

Add this appendix under a single `## Phase 4-Specific Analyses` header, per the base template's appendix pattern. Keep the three-section spine dominant; it does not compete with the spine.

### Appendix A — Copy-Conformance & Editorial Audit

Independently verify, per page/surface. Run and record:

- **Gate green + honest**: `cd marketing-site && npm run test` passes. Confirm the gate structure is unmodified except for sanctioned content-anchor allowlist additions: `rg -n 'BANNED_TERM_ALLOWLIST' -A40 marketing-site/src/lib/__checks__/no-emdash.test.ts` — every entry names a genuine Tailwind-utility/CSS collision with a reason; for each, Read the matched line and confirm the `context` anchor is still a substring of it. No em-dash allowlist exists.
- **Banned-term completeness re-enumeration**: per stem (`solution`, `page builder`, `component`, `block`, `custom`, `content type`, `seamless`, `frictionless`, `effortless`, `easy`, `simple`, `powerful`, `robust`, `disrupt`, `revolutionary`, `game-changing`, `innovative`, `smart`, `clever`), run `rg -oi '<stem>[a-z-]*' marketing-site/src/pages marketing-site/src/components marketing-site/src/layouts | sort -u` and reconcile every surviving distinct hit to an allowlist entry or a structural non-match (import `components/`, `block-padding`, `custom propert(y|ies)`). Any banned term in rendered or comment prose with no valid allowlist entry is a finding. Em-dash: confirm zero literal U+2014 (author the sweep with the Unicode escape; make it self-signalling with a completion marker).
- **Lead message (per page)**: read each page's hero/top framing and confirm concern-unification leads, not data-loss. Flag any page that still leads with "never lose your content" / data-loss as the headline.
- **Parallel-doors CTAs**: confirm the site's CTAs express the read/watch/docs/install model and each is composite; flag any single-funnel or bare-button/bare-slogan CTA.
- **No social proof**: grep for and read around adoption/testimonial/logo/"trusted"/"join"/rating/case-study language; confirm none. Flag any that survived.
- **Mechanics spot-check**: sentence-case headings, italics→weight, proper-noun casing, preferred terms, category noun — across a representative read of each page plus the shared `SiteHeader`/`Footer`/`CtaBand`/`ConvertBand`.
- **Scope-only-copy**: `git diff --stat` and a read of substantive hunks confirm copy-only edits (no `href`/API/flag/structure change beyond the recorded lead-message reshaping).

Verdict: MET / UNMET for "copy passes the em-dash and banned-word gates and the editorial pass; leads with concern-unification; parallel-doors CTAs; no manufactured social proof; category noun 'section editor for WordPress'".

## Recommendation

Close with the base template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and rationale. An UNMET on the appendix (a red or dishonestly-green gate, a banned term in prose, a data-loss-led hero, a single-funnel CTA, surviving manufactured social proof, or a silent out-of-scope structural/href/flag edit) is REQUEST_CHANGES-or-BLOCK material rather than a deferrable Low — the brand-conformant copy is a launch-gating acceptance criterion and the voice gate guards every later phase that touches copy (the Phase 5 legal pages, the Phase 6 kit READMEs, the Phase 7 OG/meta copy). Save the report to the output path above.
