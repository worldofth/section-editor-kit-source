# Pin Rationale — home-section-05

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and
`meta.yaml`) lives under `.context/` and whose rendered half (the `.astro` artefact) lives in the Astro
tree, the two bound by `meta.yaml`'s `render-link` key. This is the F3 **dark variant** — the
value-preserved payoff card — the fifth section promoted out of the settled home design.

## Why this one won

An extraction, not a fan-out selection. The payoff was settled in `design-c` as a warm-dark
brand-anchor card carrying an eyebrow, the "Value preserved upward" heading, a body paragraph, and a
link onward — the emphatic close to the page's value → mechanism → payoff spine. It was extracted as an
F3 variant because `section-families.md` classifies it as a prose band that lives on a dark card, and
notes its content is **shared** across home and how-it-works (home short, how-it-works fuller). Making it
a component with named slots lets both pages project their own copy into the one dark-card treatment.

The extraction was a **pure visual no-op**: re-composing the payoff to consume the shared
`components/sections/ProseCardDark.astro` left the full home render byte-identical (0 differing pixels,
ImageMagick AE).

It is deliberately a separate component from the light F3 `ProseBand`, not a variant of it: the static
subset forbids conditional colour, and the payoff's dark surface, on-dark colour treatment, h2 heading
(rather than a display statement), and link make it structurally distinct. The two are cousins — the
light and dark forms of the F3 prose family — rather than one parameterised component.

## Tokens and decisions it embodies

The card uses the `brand-anchor` (`#1B3629`) warm-dark surface — the same emphasis surface the CTA band
and footer use — with `surface` for the heading and `outline-variant` for the eyebrow, body, and resting
link. The link moves to `surface` on hover with an underline. No primary/secondary accent: the payoff's
weight comes from the dark surface and the argument, not an accent colour. 4px radius with a single
`shadow-md` elevation cue. Type is a clear tier (2xl heading, md body, sm eyebrow). Amber absent per
invariant I6.

Budget allocation, per axis:

- **color-strategy: considered** — the warm-dark brand-anchor surface as a deliberate emphasis field,
  above neutral restraint even without an accent.
- **typographic-expression: considered** — a clear multi-tier hierarchy (2xl heading, md body, sm
  eyebrow).
- **depth-materiality: considered** — the elevated dark card (4px radius + single shadow-md cue).
- **motion: considered** — the link's functional hover transition (colour + underline) on the 250ms
  token ladder.
- **delight: considered** — the warm-dark card as the page's payoff punctuation, a composed emphasis
  moment.

In-box — the dark member of the shared F3 prose family.

## Interactivity carried forward

None in the JS sense. The card's only motion is the link's CSS hover transition; no JavaScript is
assumed, so `meta.yaml`'s `interactivity-flags` is empty. The link's real destination (the How it works
page, for the fuller value-preservation detail) is wired at production-port time.

## Provenance

Grounded in: brand `tokens.json`
(`.context/brand/subjects/wp-component-editor/system/tokens.json`) for the brand-anchor / surface /
outline-variant colours, the radius, the elevation, and the motion tokens; brand `voice.yaml` for the
dev-and-design payoff register; brand `rules.json` for the quiet-field discipline that keeps the payoff
accent-free; the target `sitemap.md` for the How it works destination the link routes to;
`section-families.md` for the F3 dark-variant classification and its shared-content note; the home
`content-hierarchy.md` (block 5, value preserved upward) for the payoff copy; and the generated
`design-contract.md` for the budget-axis vocabulary. The settled treatment descends from the `design-c`
home render, and its content is shared with the how-it-works payoff.
