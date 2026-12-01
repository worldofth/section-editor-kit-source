# Pin Rationale — home-page-02

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and `meta.yaml`)
lives under `.context/` and whose rendered half (the `.astro` artefact) lives in the Astro tree, the two
bound by `meta.yaml`'s `render-link` key; `meta.yaml`'s `child-references` carries the graph edges to
the six section pins this page composes. This is the working home page pin — variant `design-c`, the
editorial / asymmetric direction — and it supersedes the archived `home-page-01` (variant `design-b`),
which is kept as provenance under `archive/` (see `archive/EVOLUTION.md`).

## Why this one won

C was selected out of the home fan-out over the centred baseline B and two other explorations (D's
numbered spine, E's dense out-of-box treatment). The machine recommendation and the human's eye agreed:
the **editorial, left-aligned composition** — a display hero paired with a browser-framed product
placeholder, a magazine section rhythm on a single left spine — best serves home's idea-led entry
intent, giving the page a made-by-people-who-lived-the-handover-problem character that the symmetric
baseline read as more generic. Crucially C keeps B's settled *system* verbatim (colour language, the
Bitter/Manrope pairing, the card language, the radius grid); what it changed was the layout.

After winning, C was refined (the left spine unified across the idea and writing sections, the header
divider dropped for whitespace, the hero anchored to the top) and passed the Phase-3 gate: the detector
floor found no fundamentals violations, the motion pass measured a `considered` staggered hero entrance
on the committed ladder with reduced-motion honoured, and the fresh-context adversarial pre-read
confirmed the `considered`-across-all-five allocation holds with fundamentals intact.

C was then **decomposed into a reusable component library** — its sections extracted, by reference, into
shared Astro components and altitude pins, each verified a byte-identical no-op (0 differing pixels)
except one deliberate button canonicalization. This page pin is therefore not a monolith: it is an
**assembly** whose `render-link` (`design-c.astro`) composes six referenced section pins, so a restyle
at any altitude propagates up into the page automatically.

## Tokens and decisions it embodies

C inherits B's system unchanged: green (`primary`) as identity and the one forward action; the
`brand-anchor` warm-dark emphasis surface for the CTA, payoff, and footer; `secondary` lavender as the
cool pop on those dark surfaces; amber absent per invariant I6, warmth carried by the neutral palette;
Bitter on titles, Manrope on body; radius on the 0/2/4/pill grid; no horizontal rules between sections.
C's own contribution is compositional — the asymmetric hero, the consistent left spine, and the
staggered hero entrance — spent within an in-box budget.

Budget allocation, per axis (all `considered`, C's direction-contract declaration, persisted unchanged):

- **color-strategy: considered** — the green action, the brand-anchor dark cards, and the lavender
  dark-surface pill in disciplined roles against warm neutrals.
- **typographic-expression: considered** — the Bitter display hero and section headings against Manrope
  body, a clear multi-tier hierarchy.
- **depth-materiality: considered** — content-width cards and a framed product placeholder at 4px/pill
  radius with single elevation cues, no stacking.
- **motion: considered** — the staggered hero entrance on the sek duration/stagger ladder plus functional
  hover transitions, reduced-motion honoured.
- **delight: considered** — the framed product placeholder, the numbered mechanism markers, and the
  editorial asymmetry as composed moments.

Two sections stay **page-owned and inline** in `design-c.astro`, correctly not extracted: the **header**
nav and the **hero (F5)** — the hero is home's signature entry, the loosest family, and earns its own
per-page composition rather than a shared base.

**Post-pin additions — hero fill + product-showcase section.** Added in a later session. First, the hero's
long-standing "product screenshot placeholder" was filled with the calm, cropped live-preview split-pane
(form + live render), wrapped in a click-to-enlarge lightbox. Second, a new large product-showcase section
(`home-section-08`) was inserted between "The idea" and "The mechanism": a full-screen SEK-in-WordPress
capture (the WordPress admin framing the editor mid-edit), image-only and also lightbox-enlargeable, so a
concrete look at the product bridges the principle and the mechanism. The page's `child-references` now
include `home-section-08`; the hero fill lives inline on this page pin. The two screenshots differ
deliberately — the hero is the cropped editor glance, the showcase the full WordPress screen.

## Interactivity carried forward

**Hero lightbox** (added post-pin — see `meta.yaml`'s `interactivity-flags`). The hero product screenshot
enlarges to a full-viewport overlay on click; the product-showcase section (`home-section-08`) carries its
own equivalent. In the render both are CSS-only (a visually-hidden checkbox toggling the overlay via the
general-sibling combinator) — no client JS, so the page stays inside the static subset — but they are
design stand-ins, not production-grade: a production port should re-author each as an accessible modal
dialog (focus trap, Escape, `aria-modal`, focus restore).

Otherwise the page's only motion is CSS — the hero's staggered fade-up entrance (keyframes in the page's
own `<style>`, collapsed to 1ms under `prefers-reduced-motion`) and the sections' hover transitions. The
starter-kit CTAs and nav/section links are plain anchors whose real destinations are wired at
production-port time (carried on the referenced section and element pins).

## Provenance

Grounded in the full home context: brand `tokens.json`, `voice.yaml`, `rules.json`, and the `system.md`
and `visual.md` syntheses for the colour system, voice, component rules, and craft floor; discovery
`foundation.md` for the page's idea-led intent and audience; the marketing `conversion-hub-v1` session
for home's composite, held-high primary-CTA conversion role; the target `sitemap.md` for the page's
purpose and primary CTA; `section-families.md` for the decomposition into shared family bases; the home
`content-hierarchy.md` for the settled copy and its priority order; the home `wireframes/notes.md` for
the layout ideas C styled; and the generated `design-contract.md` for the expressive-budget axes and the
craft floor. The composition itself is recorded in `meta.yaml`'s `child-references` (the six section
pins) and narrated in `archive/EVOLUTION.md`.
