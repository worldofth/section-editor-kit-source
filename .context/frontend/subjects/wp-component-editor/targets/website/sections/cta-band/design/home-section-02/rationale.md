# Pin Rationale — home-section-02

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and
`meta.yaml`) lives under `.context/` and whose rendered half (the `.astro` artefact) lives in the
Astro tree, the two bound by `meta.yaml`'s `render-link` key; `meta.yaml`'s `child-references` carries
the graph edge to this section's button element. This is the F2 CTA / invitation band family base —
the second section promoted out of the settled home design.

## Why this one won

Originally an extraction from the home `design-c` render; **refined in a later section-altitude
fan-out to the "Centred monument" treatment (design variant A)** and re-pinned in place. The fan-out
put four band treatments side by side against this brand-anchor base — a centred monument (A), a
two-tone split-panel door (B), a maxed-editorial statement (C), and an anchored equal-width split (D)
— and A was the reference the eye landed on: the calmest, most composed take, a full-width dark card
with its contents centred (one monumental 3xl Bitter framing line, a single support line, one centred
action) reading as a deliberate held-high invitation rather than the former left/right
utility split, whose wide-format dead centre was exactly the weakness the fan-out set out to cure. B
was set aside for a green-means-download semantic overlap; C and D were the bolder/leaner swings the
eye passed over for A's quiet symmetry. The Phase 3 gate on A came back clean where it counts — zero
contrast findings, zero errors; the floor's `nested-cards` warnings are the flattener reading the
filled Button + paragraphs as cards-in-a-card (every band trips this), `cream-palette` is the brand
`surface` token itself, and the empty motion manifest is the expected "not captured" of a hover-only
transition, not an earned `restrained` budget.

This pin carries the framework's **first real graph edge**: `child-references` points at the button
element's `on-dark` variant (`home-element-01`), so a restyle of that button propagates into this band
automatically — and did in this same session: the shared E3 Button's anchor was changed to
`inline-flex` so its token padding sizes the pill properly on label-only (iconless) buttons, a
site-wide fix that flows into this band by that edge.

F2's per-page variation is the framing/support copy, expressed as the `framing` and `support` named
slots; the band's page-level weight and placement (its section wrapper and vertical rhythm) stay on the instance,
since F2 ranges from primary-and-high on home to soft-and-late on the article page. **All instances now
render at one consistent full width** (the standard `max-w-6xl` wrapper): the article instance's former
narrower `max-w-3xl` reading-measure alignment was retired in this session so the band reads identically
across home, compare, how-it-works, and article — one treatment, one width, site-wide.

## Tokens and decisions it embodies

The card uses the `brand-anchor` (`#1B3629`) warm-dark landing surface with `surface` for the framing
line and `outline-variant` for the support line, at `4px` radius (`rounded-[4px]`, on the 0/2/4/pill
grid) with a single `shadow-md` elevation cue, its contents centred (`text-center`) with the framing
and support measures held in by `max-w-2xl` / `max-w-md`. The action is the shared lavender Button
element — the one primary per surface the `button` rule prescribes. Type is a clear two-tier moment
lifted one step for the centred format: a `3xl` Bitter framing line against `sm` Manrope support, the
display contrast a conversion surface earns. Amber stays absent per invariant I6.

Budget allocation, per axis:

- **color-strategy: considered** — the brand-anchor field plus the lavender action in disciplined
  conversion roles.
- **typographic-expression: considered** — a deliberate two-tier split (2xl display framing vs sm
  support), the earned display moment of a primary CTA surface.
- **depth-materiality: considered** — the elevated dark card (4px radius + single shadow-md cue), a
  quiet materiality that lifts the conversion surface without stacking.
- **motion: considered** — the button's functional hover transition on the token ladder; the card
  itself is still.
- **delight: considered** — the landing-card composition as the page's held-high conversion moment.

In-box — F2 is a shared base, and this is home's instance of it.

## Interactivity carried forward

None in the JS sense. The band's only motion is the Button element's CSS hover transition; no
JavaScript is assumed, so `meta.yaml`'s `interactivity-flags` is empty. The button's real starter-kit
`href` is wired at production-port time (see the referenced element pin, `home-element-01`).

## Provenance

Grounded in: brand `tokens.json`
(`.context/brand/subjects/wp-component-editor/system/tokens.json`) for the brand-anchor / surface /
outline-variant colours, the radius, and the elevation; brand `voice.yaml` for the framing and support
copy register; brand `rules.json` for the `button` one-primary-per-surface rule the band honours; the
target `sitemap.md` for home's composite, held-high primary-CTA role; `section-families.md` for the F2
base definition and its per-page weight/placement variation; the home `content-hierarchy.md` (block 2,
primary CTA) for the framing and support lines; the marketing `conversion-hub-v1` session for the
page's conversion role that places this band high; and the generated `design-contract.md` for the
budget-axis vocabulary. The settled treatment descends from the `design-c` home render.
