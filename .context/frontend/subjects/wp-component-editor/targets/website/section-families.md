# Section families — website

A cross-page map of the five settled wireframes (home, starter-kit, how-it-works, compare, article),
labelling every section by the family it belongs to. It is a planning input for the `design` stage: it
says which sections should share a designed base so the site reads as one system, and which are page
signatures that earn their own design. It is deliberately not a rigid collapse to the fewest possible
blocks.

## Design philosophy

Consistency is the default; page purpose is the tiebreaker. The recurring furniture (footer, cards,
prose bands, CTAs) becomes a shared, quiet system so a token or style change propagates across every
page that references it. The signature sections (the compare matrix, the how-it-works spine, the heroes)
are where each page spends its noise. This mirrors the brand principle "the field is quiet; the moments
earn their noise": shared families keep the field quiet, signatures earn the noise.

A family has a designed **base** plus **variants**. A variant shares the family's DNA (structure,
spacing rhythm, card shape) but adjusts column count, card element, weight, or placement to suit its
page. A **signature** section is page-owned and not part of a reuse family, though it may compose shared
elements internally. New sections and new variants are allowed whenever a page's purpose genuinely wants
one; the map exists to make reuse the easy default, not to forbid divergence.

Roles used below: **base** (the canonical shared version to design first), **variant** (a family member
with a page-purpose deviation), **signature** (page-unique).

## Families

### F1 — Footer / exit band
Dark exit band: secondary route links plus a repeat starter-kit CTA. Used on all five pages with only
alignment and link-set differences. Highest-consistency family: design one base, configure per page.

### F2 — CTA / invitation band
A call-to-action band: optional heading, warm framing line, the CTA button, optional support line. The
element is shared; the band's weight and placement vary by page purpose, from primary (home, starter-kit
hero) to soft-and-late (article invitation). Composes element E3.

### F3 — Prose statement band
A centred short-measure band: optional heading, one paragraph, optional link. Carries single ideas and
payoffs. Note the value-preserved-upward payoff is the same content on home and how-it-works (home
short, how-it-works fuller), so it is a shared-content variant, not just a shared layout.

### F4 — Card grid
A responsive grid of cards, parameterised by column count (2 / 3 / 4) and card element. The workhorse
family. Composes elements E1 (point-card) and E2 (content-card).

### F5 — Hero
The page-entry band: title plus standfirst at its core, with strong per-page variants (identity, split
with CTA panel, editorial with lead image). The loosest family — closer to "shared DNA across three
signatures" than to a single reusable base.

## Shared elements (composed inside sections)

- **E1 point-card** — title, description, optional link. No image. (home mechanisms, starter-kit grids, compare chooser)
- **E2 content-card** — image, title, optional description. (home article teaser, article keep-reading)
- **E3 starter-kit CTA button** — the primary action, recurs on four of five pages, always pointing at the starter kit.
- **E4 section heading** — the h2 (plus optional standfirst) pattern shared by most bands.
- **E5 boundary bar** — the free/paid continuum bar. Currently signature to compare; promoted to an element only if reused elsewhere.

## Signatures (page-owned)

- **S1 — compare feature matrix** — boundary bar (E5) plus grouped cards each carrying an in-card free/paid matrix. The page's whole job; stays unique, reuses card DNA internally.
- **S2 — how-it-works numbered spine** — the 01-04 stepper on a connecting spine. A cousin of F4 (could be an F4 "stepper" variant), but the spine is its signature; kept separate so the layout keeps carrying the "four from one decision" argument.
- **S3 — article reading body** — the long-form essay column. Unique to the article template, but reused across every future article, so designed once.

## Per-page section labelling

| Page | Section | Family | Role |
|---|---|---|---|
| home | Hero (identity) | F5 | variant (identity) |
| home | CTA band | F2 | base |
| home | The idea | F3 | base |
| home | How it works (2x2 cards) | F4 | variant (2-up, point-card, links) |
| home | Value preserved (payoff) | F3 | variant (shared-content payoff) |
| home | Articles teaser | F4 | variant (1-up content-card, grows) |
| home | Footer | F1 | base |
| starter-kit | Hero (split + CTA panel) | F5 | variant (split) |
| starter-kit | What you get | F4 | variant (3-up point-card) |
| starter-kit | Download is the install | F4 | variant (3-up point-card) |
| starter-kit | Why start here | F4 | variant (3-up point-card) |
| starter-kit | After install + plugin-only | F4 | variant (2-up larger cards) |
| starter-kit | Footer | F1 | base |
| how-it-works | Intro | F3 | base |
| how-it-works | Numbered spine | S2 | signature |
| how-it-works | Value preserved (payoff) | F3 | variant (shared-content payoff) |
| how-it-works | Footer | F1 | base |
| compare | Intro | F3 | base |
| compare | Feature matrix | S1 | signature |
| compare | Prefer to try first | F2 | variant (mid-page, secondary) |
| compare | Which tier fits | F4 | variant (2-up point-card) |
| compare | Footer | F1 | base |
| article | Hero (editorial + lead image) | F5 | variant (editorial) |
| article | Reading body | S3 | signature (template) |
| article | Invitation | F2 | variant (soft, late) |
| article | Keep reading | F4 | variant (3-up content-card) |
| article | Footer | F1 | base |

## What this means for the design surface

Roughly 27 section instances reduce to a core of five family bases (F1-F5), five shared elements
(E1-E5), and three signatures (S1-S3) — about a dozen things designed from scratch, with the rest being
variants (configuration and light adjustment of a base) rather than new work. A style change to a base
or element propagates to every page that references it.

## Suggested design approach

Design the shared bases and elements first at the `sections/` and `elements/` altitudes (F1 footer, F4
grid + E1/E2 cards, F3 prose band, F2 CTA band + E3 button), then compose each page by referencing them
and design only that page's variant deviations and its one signature. Home is the natural first page
because it exercises F1-F5 and sets the token expression the others inherit. Reuse should serve the
pages: if a variant wants to diverge for a real page-purpose reason, let it, and only promote a pattern
to a base once two or more pages genuinely share it.

## Design build order (phased)

Design home first as the system-builder, then compose the rest so most page "design" is assembly plus
one signature.

1. **Home — build the system.** `/frontend design website home`. Home exercises all five families
   (F1-F5) and elements E1-E3, so its session is where the token expression and the expressive budget
   get set (colour strategy, type ramp, depth, motion, delight). Its output is the first designed
   instance of the footer, CTA band, prose band, card grid, and a hero.
2. **Promote the shared bases** to the `sections/` and `elements/` altitude as referenceable pins:
   F1 footer, F2 CTA band, F3 prose band, F4 card grid + E1 point-card / E2 content-card, E3
   starter-kit button. From here restyle-propagates-by-reference.
3. **Compose the remaining pages** (reference the settled sections; design only the page's variant
   deviations and its one signature):
   - starter-kit: reuse F1, F4 + point-cards; design its split-hero (F5) variant.
   - how-it-works: reuse F1, F3; design S2 the numbered spine.
   - compare: reuse F1, F3, F2, F4; design S1 the feature matrix + E5 boundary bar.
   - article: reuse F1, F2, F4 (content-card); design its editorial hero (F5) variant + S3 reading body.

After home, each page's design effort concentrates on its one signature, which is where the page's noise
belongs.

## Open question to resolve at the start of the home design session

How mature is named, re-pointable-slot referencing (the mechanism by which a page references a
standalone section pin at the `sections/` altitude)? `composition-model.md` described it as a later
extension being proven by task ffr-2-2; the frontend-flow-restructure that carried that work has since
completed, so it is likely available. Verify against the live `playground/src/components/` and the
design route's own conventions before relying on it. If first-class referencing is available, Phase 2's
"promote to `sections/`" works as live references (a restyle propagates automatically). If not, the
fallback is to design home, then reuse its section designs by disciplined convention (copy the settled
pattern into each page) and let this family map hold the consistency. Either path keeps the system
coherent; the difference is only whether reuse is by reference or by convention.
