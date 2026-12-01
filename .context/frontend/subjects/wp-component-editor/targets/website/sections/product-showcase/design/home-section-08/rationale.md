# Pin Rationale — home-section-08

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and
`meta.yaml`) lives under `.context/` and whose rendered half (the `.astro` artefact) lives in the
Astro tree, the two bound by `meta.yaml`'s `render-link` key. `meta.yaml` also carries the graph
edges in its `child-references` key (a page pin references its section pins, a section pin its
element pins), plus `page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`, and
`budget-profile` — eight keys in all.
This pin schema stays byte-symmetric across six parity sources — both governing specs' Data Models, both pin templates, and the `design` and `library` SKILLs — audited at `frontend-flow-restructure` Phase 3 (`ffr-3-review`) under `cross-source-schema-parity` (weight 5).
Anchor split: the five original keys anchor to `frontend-framework` Data Models, `budget-profile` anchors to `frontend-quality-floor-and-budgets` Data Models, and the new `child-references` and `render-link` keys anchor to `frontend-flow-restructure` Data Models; any drift across the six sources is a finding.

This file is durable in a way the rest of the pin isn't: it travels with the component into the
production theme even after the rendered `.astro` is translated to the project's production templating language,
because the reasoning captured here
— why this variant won, and which decisions it embodies — stays true regardless of templating
language. Write it for a reader encountering this pin months later with no memory of the session that
produced it.

## Why this one won

A **new section** authored after the home page pin (`home-page-02`) was settled, in the same session
that added the starter-kit live-preview section. Where the home hero fills its long-standing "product
screenshot placeholder" with the calm, cropped split-pane, this section is the page's one *large* look at
the product: a full-bleed product screenshot placed between "The idea" and "The mechanism", so a concrete
look at SEK bridges the principle just stated and the mechanism about to be enumerated.

Its single defining decision is the capture itself, chosen at the human's direction over the cropped
editor-only frame the hero and the starter-kit section carry: the **full-screen SEK-in-WordPress**
capture — the WordPress admin sidebar and toolbar left framing the SEK editor's live-preview split-pane,
caught mid-edit (the Hero headline half-typed on the left, the same words rendering live on the right).
Showing the whole WordPress screen grounds it as "SEK running in real WordPress," not a cropped mock; the
mid-edit state keeps the live-preview story legible even here. The section is deliberately **image only** —
no heading, no annotation — letting the product speak at size, in contrast to the starter-kit section
where the same idea is narrated with pane-naming pills.

It carries a **click-to-enlarge lightbox** (the human's request): the necessarily-reduced in-page image
opens to a full-viewport overlay on click, so the detail is one click away. In the playground this is a
CSS-only lightbox (a visually-hidden checkbox toggling the overlay via the general-sibling combinator),
which keeps the section inside the static subset — zero client JS, no `client:*` island — while still
demonstrating the behaviour live. The behaviour is flagged in `meta.yaml`'s `interactivity-flags` for a
production port to re-author as a proper accessible dialog.

## Tokens and decisions it embodies

**Colour (`color-strategy: restrained`).** Neutral and on-surface tokens only: the framed screenshot on a
`surface-variant` card with an `outline-variant` border. No primary/secondary family plays a compositional
role — the section is a quiet field whose interest is the product image itself. The lightbox scrim is a
dark neutral wash shown only on open.

**Type (`typographic-expression: restrained`).** No type at all — the section is image-only by intent.

**Depth (`depth-materiality: considered`).** A single elevation cue: the image framed at `4px` radius with
a border and a soft `shadow-md` that lifts to `shadow-lg` on hover to signal it is clickable, plus the
layered lightbox overlay on open. The banned 6–16px radius band is never touched.

**Motion (`motion: restrained`).** One functional state-feedback transition — the hover shadow on the
frame. No entrance orchestration; the lightbox toggle is instant. `prefers-reduced-motion` is unaffected
because there is no animation to suppress.

**Delight (`delight: considered`).** One composed interactive moment: click-to-enlarge, giving the reduced
in-page image a full-size read on demand.

**In-box basis.** `variant-basis: in-box` — quiet on every axis, inside brand convention; a restrained
frame around a product image, letting the screenshot carry the section.

**Composition + reuse.** Authored as a self-contained component, `components/sections/ProductShowcase.astro`,
which bakes the lightbox toggle, the framed trigger, the fixed overlay, and the CSS-only lightbox styles so
the `:checked ~ overlay` reveal works wherever the component is dropped and the overlay lifts out to fill
the viewport. The band is set by the composing context. The home page (`home-page-02`) composes it by
reference between the idea and the mechanism; the isolation render (`variant-a.astro`, this pin's
`render-link`) wraps the same component. Carries the bespoke capture at
`playground/public/screenshots/editor-fullscreen-midedit.png`.

## Interactivity carried forward

**Lightbox (click-to-enlarge).** See `meta.yaml`'s `interactivity-flags`. In the render this is a CSS-only
checkbox-hack overlay (no client JS), which is enough to demonstrate the behaviour in the static playground
but is **not** production-grade for accessibility: a production port should re-author it as a modal dialog
with a focus trap, Escape-to-close, `aria-modal`, and focus restoration on close. The visually-hidden
checkbox is keyboard-reachable (tab, space) but non-obvious; treat the CSS version as a design stand-in for
the real dialog, not the shipping implementation.

## Provenance

- **`.context/brand/subjects/wp-component-editor/system/tokens.json`** — the `--sek-*` token vocabulary
  (the warm-neutral `surface`/`surface-variant`, the `outline-variant` border, the 0/2/4/pill radius grid)
  the frame draws on through the playground's brand-mapped utility layer.
- **`.context/brand/subjects/wp-component-editor/system/rules.json`** — the card/frame chrome discipline
  (radius and elevation, the identity-colour-is-not-a-state-colour restraint) the framed image follows.
- **`.context/frontend/subjects/wp-component-editor/design-contract.md`** — read live for the five
  expressive-budget axes and their leveled vocabulary, and the craft-floor rules the built section was
  checked against.
- **`.context/frontend/subjects/wp-component-editor/targets/website/sitemap.md`** — the home page's
  `purpose` and idea-led `intent`, which frame this section as a concrete look at the product between the
  idea and the mechanism.
- **`.context/frontend/subjects/wp-component-editor/targets/website/section-families.md`** — the sanction to
  author a new section when a page's purpose genuinely wants one.
- **`.context/frontend/subjects/wp-component-editor/targets/website/pages/home/content-hierarchy.md`** — the
  home page's priority-ordered beats and the placement of this product-showcase look between "The idea" and
  "The mechanism" (see `content.md`).
