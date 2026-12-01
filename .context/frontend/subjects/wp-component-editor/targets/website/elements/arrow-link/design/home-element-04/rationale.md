# Pin Rationale — home-element-04

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and
`meta.yaml`) lives under `.context/` and whose rendered half (the `.astro` artefact) lives in the
Astro tree, the two bound by `meta.yaml`'s `render-link` key. This is the E6 ArrowLink element — the
site's standard inline "go read / see more" link with a trailing arrow-right.

## Why this one won

Like the footer and the button, this is an extraction, not a fan-out selection. The same standalone
arrow link had been hand-authored fifteen times across four sections — the compare matrix's per-group
`docs →` links (six), the mechanism spine's `Read the article →` (five), and the mechanism grid's
`How it works →` (four) — each a near-duplicate `inline-flex` anchor with a trailing `arrow-right`
Icon. That crossed the family map's promotion rule ("promote a pattern to a base once two or more
sections genuinely share it") several times over, so it was pulled into one element.

The one real decision was canonicalizing the **underline behaviour**, which had drifted three ways:
the spine's links were *always* underlined (a visible rule that deepened on hover); the compare
links were *underline-on-hover* (transparent at rest, coloured on hover); the grid's shifted *colour
and* added an underline on hover. The **underline-on-hover** treatment won as canonical: the trailing
arrow already carries the "this goes somewhere" affordance at rest, so a resting rule is redundant
noise, and revealing a currentColor underline on hover is the cleanest of the three. This matched the
compare matrix (the extraction's immediate context) exactly, so those six links are a byte-for-byte
no-op; adopting the spine and grid links is a small, deliberate consistency change (they lose their
always-on / colour-shift treatments) offered as follow-on, not yet applied.

Colour is deliberately **currentColor**, not a palette-as-data matrix like the button: a text link's
colour is just its text colour, so the caller sets one `text-*` accent on the element and the label,
the arrow (Icon fills with currentColor), and the hover underline (`decoration-current`) all follow.
One element serves primary, secondary, on-surface-variant, and on-dark palettes without a props table.

## Tokens and decisions it embodies

Colour draws on the `primary` / `secondary` / `on-surface-variant` families as the caller's accent,
carried by currentColor; the arrow is the shared Icon element (E4), a presentational leaf, so this
pin's `child-references` stays empty. Type is one `sm` semibold label — a link is not a type surface.
There is no radius, border, or shadow — it is a text link, so depth stays flat. The hover underline
uses the committed 250ms token duration and ease-out via `transition-colors`. Amber stays absent per
invariant I6. The label register is verb-led and term-bank clean per `voice.yaml`.

Budget allocation, per axis:

- **color-strategy: considered** — a single accent family carries the link, above restrained but not a
  multi-family play.
- **typographic-expression: restrained** — one sm semibold label.
- **depth-materiality: restrained** — flat text, no radius or elevation; the correct spend for a link.
- **motion: considered** — two coupled functional hover transitions on the token 250ms / ease-out:
  the underline reveal, and the trailing arrow sliding 4px right (a directional cue on a wrapper span
  so the Icon keeps its optical translate-y nudge). Both fire on one element at a time.
- **delight: considered** — the trailing arrow is one composed icon accent scoped to the link, and it
  slides on hover to reinforce the "go" direction; the design-contract's example of a considered
  delight moment, nothing beyond it. Label-to-arrow gap is 4px.

In-box throughout; the arrow link is shared furniture whose value is a consistent "go" affordance.

## Interactivity carried forward

None in the JS sense. The link is a plain anchor whose only motion is a CSS hover transition (the
underline reveal); it assumes no JavaScript, so `meta.yaml`'s `interactivity-flags` is empty. One
production-port note: the `href` is a placeholder (`#`) by default — each consuming instance wires its
real destination at port time (a caller may pass `href` to preview a real target), and the label is
instance content projected through the default slot.

## Provenance

Grounded in: brand `tokens.json`
(`.context/brand/subjects/wp-component-editor/system/tokens.json`) for the accent colours, the motion
duration/easing, and the sm font size; brand `voice.yaml` for the verb-led, term-bank-clean link
label register ("docs", "Read the article", "How it works"); `section-families.md` for the recurring
link pattern that crossed the promotion threshold; and the generated `design-contract.md` for the
expressive-budget axis vocabulary and the motion ladder the hover transition sits on. The settled
treatment itself was canonicalized from the compare matrix's `docs →` links.
