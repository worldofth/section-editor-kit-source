# Pin Rationale — home-element-03

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and
`meta.yaml`) lives under `.context/` and whose rendered half (the `.astro` artefact) lives in the
Astro tree, the two bound by `meta.yaml`'s `render-link` key. This is the E2 content-card element — the
image-led card, extracted alongside the F4 articles-teaser section that composes it.

## Why this one won

An extraction, not a fan-out selection. The content-card treatment was settled in the home `design-c`
writing teaser: a clickable two-column card pairing a lead image with a title, a description, and a
read-more affordance, the whole card lifting on hover. It was extracted as E2 because
`section-families.md` names it the image-led card reused on the home article teaser and the article
page's keep-reading row — the counterpart to the imageless E1 point-card.

The extraction was a **pure visual no-op**: re-composing the teaser to compose the shared
`components/elements/ContentCard.astro` left the full home render byte-identical (0 differing pixels,
ImageMagick AE).

The whole card is the link (an `<a>` wrapping image and text); the read-more affordance is a
group-hover span, not a nested anchor, so there is no invalid anchor-in-anchor. Content is projected via
slots — `image` (the lead-image area's content), `title`, `description`, and `cta`.

## Tokens and decisions it embodies

The card uses `surface-variant` for its tint and the same `outline-variant` border and `on-surface-variant`
body colour as the E1 point-card, keeping the two card elements a coherent pair. The lead-image area is a
tinted placeholder now; per the `field` rule's "demo and example imagery from the material-warmth
register (wood, craft, interiors, natural light)" it takes a craft-register image at production-port
time, never stock-photo filler. Shape is 4px radius with a single `shadow-sm` → hover `shadow-md` cue.
The read-more affordance shifts to `secondary` (lavender) on group-hover — interaction state, not
compositional colour. Title is Bitter `xl`, description Manrope `sm`. Amber absent per invariant I6.

Budget allocation, per axis:

- **color-strategy: restrained** — neutral card colours; the lavender read-more hover is interaction
  state, not a compositional accent.
- **typographic-expression: considered** — a clear title/description two-tier (xl title vs sm body).
- **depth-materiality: considered** — 4px radius plus a single shadow/hover-lift cue and the image/text
  split.
- **motion: considered** — the whole-card hover-shadow and the group-hover read-more transition on the
  250ms token ladder.
- **delight: considered** — the editorial image-and-text composition with a group-hover read-more
  reveal, a composed moment beyond the plain point-card.

In-box — E2 is shared furniture, the image-led sibling of E1.

## Interactivity carried forward

None in the JS sense. The card's motion is CSS hover/transition only; it assumes no JavaScript, so
`meta.yaml`'s `interactivity-flags` is empty. The card's `href` is a placeholder wired per instance at
production-port time, and the `image` slot takes a real craft-register `<img>` at that time.

**Read-more affordance aligned with the E6 ArrowLink (later session).** The card's read-more now bakes
its own trailing arrow (the `cta` slot became label-only, all callers updated) and slides it 4px right
on card-hover via a wrapper span — the same directional motion as the shared [[arrow-link]] element,
on the token 250ms / ease-out, with the Icon keeping its optical translate-y nudge. The read-more now
matches the ArrowLink canonical **exactly** — a currentColor underline revealed on hover
(decoration-transparent → decoration-current) with no colour-shift; the former colour-shift-to-secondary
was dropped for cross-surface unity. The only structural difference from the standalone element is that
the hover is driven by the card's own group (the whole card stays the single link, so the affordance
remains a `group-hover` span, not a nested `<a>`).

## Provenance

Grounded in: brand `tokens.json`
(`.context/brand/subjects/wp-component-editor/system/tokens.json`) for the neutral card colours, the
radius, the shadow, and the motion tokens; brand `rules.json` for the `section-card` grouping rule and
the `field` rule's material-warmth imagery guidance the lead image follows; `section-families.md` for
the E2 element definition and its reuse on the article page; the home `content-hierarchy.md` (block 6,
articles / writing teaser) for the card content the home instance carries; and the generated
`design-contract.md` for the budget-axis vocabulary. The settled treatment descends from the `design-c`
home render.
