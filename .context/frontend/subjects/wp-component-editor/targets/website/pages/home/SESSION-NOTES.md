# Home design — session notes (resume here)

Working notes for the `website/home` design work, for whoever picks this up next (human or agent).
Not a pin; the pins are the `{pin-id}/` folders alongside this file. Updated 2026-08-25.

## Where it stands

- **`home-page-02` (variant `design-c`) is the working home page pin.** It is an *assembly*: its
  `render-link` (`playground/src/pages/website/pages/home/designs/design-c.astro`) composes six referenced section
  pins, and its `child-references` name them. Work off this pin.
- **`home-page-01` (variant `design-b`) is archived** under `archive/home-page-01/`, kept as provenance
  with the full journey in `archive/EVOLUTION.md`. Do not edit it. Its render `design-b.astro` stays in
  the playground as a reference.
- **The home design is now a component library.** C was decomposed, by reference, into shared Astro
  components + altitude pins (each extraction verified a byte-identical AE=0 no-op except one deliberate
  button canonicalization). A restyle at any altitude propagates up automatically.

## The component graph (what home composes)

```
SECTIONS (sections/*/design/*)                 ELEMENTS (elements/*/design/*)
footer          home-section-01 ──┐
cta-band        home-section-02 ──┼──▶ button       home-element-01 (on-dark)
prose-band      home-section-03   │
mechanism-grid  home-section-04 ──┼──▶ point-card   home-element-02
payoff          home-section-05   │
articles-teaser home-section-06 ──┴──▶ content-card home-element-03
```

Page-owned, inline in `design-c.astro`, NOT extracted: the **header** and the **hero (F5)** — the hero
is home's signature entry.

Component files: `playground/src/components/sections/{Footer,CtaBand,ProseBand,MechanismGrid,ProseCardDark,ArticlesTeaser}.astro`
and `playground/src/components/elements/{Button,PointCard,ContentCard}.astro`. Each section pin's
`render-link` points at a flat isolation harness under `pages/website/sections/<name>.astro`, and each
element pin's `render-link` points at its reusable component (with a browse harness at
`pages/website/elements/<name>.astro`); the reusable artefacts are the components those harnesses (and
`design-c`) import.

## Playground / nav layout (restructured 2026-08-25)

The served tree mirrors altitude: `website/pages/<page>/{wireframes,designs,archive}/<variant>` (pages
carry the wireframe→design→archive lifecycle), `website/sections/<name>` and `website/elements/<name>`
(flat — design-only). The nav index groups by these folders: Pages (per-page wireframes/designs/archive),
Sections, Elements. `design-b` lives under `pages/home/archive/`; `design-c` under `pages/home/designs/`.

## The settled system (do not re-open without reason)

Unchanged from B, inherited by C and every extracted component. Full rationale in
`archive/home-page-01/rationale.md`; the load-bearing rules (also in auto-memory):

- **Green** (`primary #486455`) = identity + the one forward action (the starter-kit CTA); never a
  state, never decoration.
- **Brand-anchor green** (`#1B3629`) = the warm-dark emphasis cards (CTA, payoff, footer). On these dark
  cards the action pill is **lavender** (the on-dark `button` variant).
- **Lavender** (`secondary #744D99`) = the cool pop on dark surfaces + interaction state.
- **Amber** = ABSENT (invariant I6). Warmth comes from the neutral palette, not accents.
- **Bitter/Manrope** — Bitter on titles, Manrope on body.
- **No horizontal rules between sections** — separate by whitespace, the warm field, and cards.
- Radius on the 0/2px/4px/pill grid (no banned 6–16px band).

## Infra decisions still in force

1. **Fonts load via `<style is:inline>@import url('…fonts.googleapis…')`**, never a `<link
   rel="stylesheet">` (a second stylesheet link breaks `design-motion.mjs`). Every page/harness keeps
   the `@import`.
2. **`determinism.css` is gated behind `@media (prefers-reduced-motion: reduce)`** — humans see motion;
   the capture flow must run `agent-browser set media reduced-motion` before every screenshot/floor pass.
3. **Reuse is by reference** — shared components imported by pages, named slots for per-page variation
   (the footer `links`, the CTA band `framing`/`support`, the prose bands, the card content). Astro
   named slots build fine here.

## Next steps

1. **Compose the other pages from the shared library** (`section-families.md` build order step 3):
   starter-kit, how-it-works, compare, article each reuse `footer`, and the relevant `cta-band` /
   `prose-band` / `payoff` / card families + `button` / `point-card` / `content-card`, then design only
   that page's variant deviations and its one signature (S1 compare matrix, S2 how-it-works spine, S3
   article body, and each page's F5 hero).
2. **E4 section heading** was deliberately NOT extracted — its eyebrow colour varies by surface (green on
   the mechanism, neutral on the teaser, on-dark on the payoff), which a single static-subset element
   can't carry. Revisit only if a clean shared form emerges.
3. **Badge-less point-card** — E1's title carries the `mt-5` that pairs it with home's numbered badge; a
   plain (badge-less) grid on another page will want that top spacing revisited (a small variant).
4. Nothing here is committed — the whole extraction is staged in the working tree for review.

## How to resume

```
npm run design:build          # build + regen nav
npm run design:preview        # serve on :5173 (or design:dev for both)
```
Working page: `http://localhost:5173/website/pages/home/designs/design-c.html`.
Section harnesses: `http://localhost:5173/website/sections/{footer,cta-band,prose-band,mechanism-grid,payoff,articles-teaser}.html`.
Element harnesses: `http://localhost:5173/website/elements/{button,point-card,content-card}.html`.
Browse everything from the nav index: `http://localhost:5173/`.
Before screenshots: `agent-browser set viewport 1280 800 && agent-browser set media reduced-motion`.
Floor: `node scripts/design-floor.mjs <url>` · Motion: `node scripts/design-motion.mjs <url>`.
```
