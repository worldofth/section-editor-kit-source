# Pin Rationale — home-section-03

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and
`meta.yaml`) lives under `.context/` and whose rendered half (the `.astro` artefact) lives in the
Astro tree, the two bound by `meta.yaml`'s `render-link` key. This is the F3 prose statement band
family base — the third section promoted out of the settled home design.

## Why this one won

An extraction, not a fan-out selection. The prose band's treatment was settled in the home `design-c`
render as "The idea": a left-set eyebrow, a large Bitter display statement, and a supporting Manrope
paragraph, sitting on the light warm field in the page spine. It was extracted as the F3 base because
`section-families.md` reuses this same prose-band form as the intros on the how-it-works and compare
pages — so a shared base carries the site's single-idea and section-intro register with one design.

The extraction was a **pure visual no-op**: re-composing "The idea" to consume the shared
`components/sections/ProseBand.astro` left the full home render byte-identical (0 differing pixels,
ImageMagick AE). The only real decision was the family boundary: the value-preserved-upward **payoff**
is classified F3 too, but it lives on a dark brand-anchor card with a heading and a link — a different
surface and structure. Rather than force one component to carry both the light idea and the dark
payoff (which the static subset's no-conditional-colour rule forbids cleanly), the base is scoped to
the light prose form and the payoff is left as an F3 **variant** to design separately.

Per-instance content is projected via named slots — `eyebrow`, `statement`, `support`, and an optional
`link` that renders nothing when unused (the idea carries no link). The section wrapper and vertical
rhythm stay on the instance, since F3's placement varies by page; the base is just the measured
left-set column.

## Tokens and decisions it embodies

Colour stays on the neutral warm field: the eyebrow and support use `on-surface-variant`, the
statement the default `on-surface` — no primary or secondary family plays a compositional role here,
which is why the band reads as quiet field rather than a coloured moment. Amber absent per invariant
I6. Type is the band's one point of expression: a `3xl` medium-weight Bitter display statement against
a `sm` uppercase eyebrow and `md` support — a deliberate wide-ramp gap. The italic emphasis on
"carrier of value" is a semantic flourish, not decoration. No card, no radius, no elevation — the idea
sits directly on the field.

Budget allocation, per axis:

- **color-strategy: restrained** — neutral and on-surface tokens only; no accent family in a
  compositional role.
- **typographic-expression: considered** — a clear multi-tier split with a `3xl` display moment, the
  band's earned expression.
- **depth-materiality: restrained** — flat prose on the field, no radius or elevation.
- **motion: restrained** — the band is static; it carries no entrance animation or hover, correct for
  a quiet idea statement mid-page.
- **delight: restrained** — a prose statement; the surprise lives in the argument, not the layout.

In-box — F3 is a shared base carrying the site's quiet single-idea register.

## Interactivity carried forward

None. The band is static prose with no hover and no JavaScript; `meta.yaml`'s `interactivity-flags` is
empty. When a variant projects the optional `link` slot, that link is a plain anchor whose href is
wired at production-port time.

## Provenance

Grounded in: brand `tokens.json`
(`.context/brand/subjects/wp-component-editor/system/tokens.json`) for the neutral surface colours and
the type ramp; brand `voice.yaml` for the idea-led register and the "state the property, let the reader
pattern-match the loss" phrasing; brand `rules.json` for the quiet-field discipline that keeps the band
uncoloured; `section-families.md` for the F3 base definition and its reuse as page intros; the home
`content-hierarchy.md` (block 3, "the idea") for the statement and support copy; the marketing
`pillar-cluster-architecture-v1` session for the pillar ("meaning as the carrier of value") this band
states as principle; and the generated `design-contract.md` for the budget-axis vocabulary. The settled
treatment descends from the `design-c` home render.
