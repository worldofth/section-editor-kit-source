# Review: ms-3-review — Phase 3 (Page assembly + routing)

You are conducting the single-phase code review of Phase 3 of the `marketing-site` spec.

- Spec name: `marketing-site`
- Spec path: `.context/praxis/specs/marketing-site`
- Phase number: `3`
- Phase title: Page assembly + routing
- Report output path: `.context/praxis/specs/marketing-site/reviews/phase-3-review.md` (or `phase-3-re-review.md` if a prior report exists)

This is the spec's DESIGNATED post-Phase-3 review trigger, not merely a routine phase-boundary review. The spec's Review Triggers call for a review "After Phase 3 (the site is assembled — reality-test the lift/hardening and the hidden-article approach)." Treat Appendix A below as that reality-test: the Phase-2 hardening deliverables whose browser evidence came from throwaway probe pages are now mounted on real routes and must be verified there.

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. In particular, honour verbatim:

- The **three-section spine** — `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations` — in that order, each equally prominent, none subordinated.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding scheme (`C1`, `H1`, `M1`, `L1`).
- The sub-header requirements inside Sections 2 and 3, the Context Loading Procedure (including the open coordination-note sweep and the AVL terminal-state checkpoint), the Lesson Alignment Verification, and the final `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Do not re-state or re-derive the base template's output-format scaffold here — it is loaded via this reference. The sections below ADD Phase-3-specific focus areas on top of that spine; they do not replace it.

## Phase 3 tasks under review

Three standard tasks plus this review: ms-3-1 (assemble Home at `/`), ms-3-2 (assemble Starter kit, How it works, Compare), ms-3-3 (build the Article route + single `SHOW_ARTICLES` hide flag + thread all external URLs through `urls.ts`). Load each task's task-creation-result, generator/evaluator/documentation handoffs, progress sessions, and manifests per the base template's Context Loading Procedure. ms-3-1 and ms-3-3 use the deviation documentation variant — check their deviation records specifically (ms-3-1: the split-pane screenshot re-copy; ms-3-3: the `Button`/`ContentCard` href-prop additions and the how-it-works article-links assumption correction).

## Phase-3-specific focus areas (fold into Section 1 findings + the appendices below)

Phase 3 assembles the hardened Phase-2 library onto real routes and introduces the launch-gating article-hide mechanism and the external-URL config threading. Prioritise:

- **Assembled-page design-parity** — Home, Starter kit, How it works, Compare, and the Article template faithfully reproduce their canonical playground designs (`home/design-c`, `starter-kit/variant-c`, `how-it-works/variant-c`, `compare/variant-b`, `article/variant-c`): section order, page-owned heroes/inline parts, framing. No gratuitous redesign, no dropped sections, no static-subset shell residue (`<!doctype>`/`<head>`/Google-Fonts `@import`/`playground.css`/`determinism.css`) carried into any page.
- **BaseLayout composition discipline** — every page is wrapped in `BaseLayout`; NO page mounts its own `Lightbox` (BaseLayout owns the single dialog per ms-2-review M1); enlargers are real `<button>`s on the `data-lightbox-full`/`data-lightbox-alt` contract; imports are relative (no `@/` alias); typed props passed correctly.
- **Real-route hardening** — the lightbox, the mobile nav, and the server-rendered `aria-current` active-route work on the actual assembled pages (not just Phase-2 probes). `/how-it-works` and `/compare` exist at exactly the paths SiteHeader references, so active-state lights up.
- **Single-flag article hide** — exactly one `SHOW_ARTICLES` constant gates every article-referencing surface AND the article route's `noindex`; flipping the one constant is the only edit needed to launch articles; no scattered hide-comments, no second flag. The Article route is built, hardened, unlinked, and noindexed.
- **External-URL threading complete** — zero hardcoded product/destination hosts outside `src/config/`; every nav/footer/CTA/door destination is either a relative in-site path or routed through a `urls.ts` export; the threading is live in the built `dist/` (placeholder hosts in `dist/` trace to `urls.ts`), not bypassed. The `Button`/`ContentCard` href-prop additions preserve byte-identical behaviour for existing no-arg callers.
- **Voice-gate held green through assembly** — real page copy landed under `src/pages` without redding the always-on gate; any `BANNED_TERM_ALLOWLIST` additions target genuine Tailwind-utility collisions (not banned marketing prose) with inline reasons; em-dash fixes use ASCII ` - `, not glyph reintroductions. Note: the DEEP editorial pass (concern-unification lead, parallel-doors, italics→weight, proper-noun casing, strip social proof) is Phase 4's job — do NOT flag copy for editorial quality here; flag only mechanical-gate integrity and any banned-term leak.
- **Self-containment held** — nothing under `marketing-site/src` imports or references anything outside the `marketing-site/` tree (the Phase-8 extraction gate).
- **Spec-assumption reconciliation** — the spec named "How-it-works article links" as a surface to hide, but the playground source has none. Confirm ms-3-3 verified this against the landed pages and gated only what genuinely exists, recording the reality rather than fabricating a surface.

## Phase 3-Specific Analyses (appendices — after Section 3, before the Recommendation)

Add these two appendices under a single `## Phase 3-Specific Analyses` header, per the base template's appendix pattern. Keep the three-section spine dominant; these do not compete with it.

### Appendix A — Assembled-Page Reality-Test & Hardening

This is the spec-designated post-Phase-3 reality-test. Verify the Phase-2 hardening deliverables on the REAL assembled routes (where the evaluators' browser evidence for Phase 2 came from throwaway probes). Cite the Phase-3 evaluator browser evidence where captured; run spot verifications where it is thin. Record:
- **Lightbox on real pages**: pages emit trigger `<button>`s and rely on BaseLayout's single dialog (`rg -n 'Lightbox' marketing-site/src/pages` → zero imports/mounts); the home hero + any media-section enlarger open the shared dialog with focus-trap/Escape/focus-restore per the captured evidence.
- **Active-route**: `/`, `/how-it-works`, `/compare`, `/starter-kit` exist; `aria-current="page"` lights up on the matching SiteHeader nav item per route (server-rendered, zero JS).
- **Mobile nav + reduced-motion**: the SiteHeader mobile disclosure is keyboard-operable with visible focus on the assembled pages; page-owned entrance motion is suppressed under `prefers-reduced-motion` (captured with `set media reduced-motion` first).
- **No static-subset residue**: `rg -n 'determinism|fonts.googleapis.com|playground.css' marketing-site/src/pages` → zero; `rg -n "['\"(]/screenshots/" marketing-site/src` → zero absolute hits.
Verdict: MET / UNMET for "the lightbox, mobile nav, and active-route highlighting work and are accessible on the assembled pages; all motion respects prefers-reduced-motion".

### Appendix B — Article-Hide & URL-Threading Audit

Independently verify. Run and record:
- **Single-flag hide**: exactly one `SHOW_ARTICLES` definition (`rg -n 'SHOW_ARTICLES' marketing-site/src` → one `export const` + N use-sites, no duplicate definitions); the Home `ArticlesTeaser` is wrapped in it; the Article route's `noindex` keys off `!SHOW_ARTICLES`. Reason through the code that flipping the one constant is the ONLY edit needed to reveal all article surfaces — a second required edit is a finding.
- **Article route built + unlinked + noindexed**: `src/pages/article.astro` exists, reproduces `article/variant-c`, is not linked from any other page, not 404'd, and carries `noindex` while the flag is false.
- **URL threading complete (must-be-zero)**: `rg -n 'https?://' marketing-site/src -g '!**/config/urls.ts' -g '!**/config/placeholder-hosts.ts'` returns only token/namespace URLs (SVG `xmlns`, `og:`, schema) — zero hardcoded product/destination hosts. No un-threaded `href="#"` destination remains where a real EXTERNAL target was intended — the one sanctioned exception is the Article template's related-articles `ContentCard` row, which has no destination pre-launch and correctly keeps `ContentCard`'s `'#'` default (the ms-3-3 handoff names these as the intentional remaining `#`); do not flag them. `Button`/`ContentCard` gained an `href` prop mirroring `ArrowLink`, defaults preserved.
- **Threading live in the build**: `rg -n 'example.invalid' marketing-site/dist | head` — placeholder hosts in `dist/` trace to `urls.ts` exports (threading is not bypassed in the built HTML).
Verdict: MET / UNMET for "the Article route and article-referencing surfaces exist but are hidden/unlinked behind one flag; every absolute URL derives from the single config surface".

## Recommendation

Close with the base template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and rationale. An UNMET on either appendix (a hardening deliverable that is not actually accessible on the assembled pages, static-subset residue, a multi-edit or scattered article-hide mechanism, or a hardcoded external host outside `config/`) is REQUEST_CHANGES-or-BLOCK material rather than a deferrable Low — these invariants compound through Phase 4 copy, the Phase 6 Download CTA wiring, the Phase 7 sitemap/SEO, and the Phase 8 extraction gate. Save the report to the output path above.
