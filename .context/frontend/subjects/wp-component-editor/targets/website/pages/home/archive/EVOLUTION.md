# Home design — evolution (where we started → where we ended up)

This archive folder holds superseded home-page-altitude pins and the record of how the home design
moved. The **working pin lives one level up** at `pages/home/design/home-page-02/` (variant
`design-c`); everything here is provenance, kept deliberately so the journey is legible, not discarded.

## The arc, in one line

A centred, symmetric baseline (B) set the design *system*; an editorial, asymmetric exploration (C) won
on layout, was refined, and was then **decomposed into a shared component library** — so the home page
we work off of today is an assembly of reusable section and element pins, not a monolith.

## The pins

### `home-page-01` — variant `design-b` — ARCHIVED HERE (the starting baseline)

The first pinned home design. A **centred, symmetric** composition that established the site's design
system: the colour language (green identity/action, brand-anchor warm-dark emphasis cards, lavender the
cool pop on dark, amber absent per I6, warmth from neutrals), the Bitter/Manrope pairing, the card
language, the 0/2/4/pill radius grid, and the no-horizontal-rules discipline. It set the tokens and the
expressive budget every later page inherits. Committed (`[fe-home-design]`). Its render,
`playground/src/pages/website/pages/home/archive/design-b.astro`, is kept in the playground as a reference; this pin's
`render-link` still resolves to it.

**Why it was superseded (not deleted):** B's system was right; its *layout* was the conservative
starting point. C kept B's system verbatim and pushed the layout, so B remains the truthful record of
where the system was set — worth keeping to see the before.

### `design-d` / `design-e` — explorations, never pinned, since removed

Two other fan-out explorations from B: **D** (a numbered 01→04 vertical spine — "four from one
decision" as a sequence) and **E** (denser, card-forward, motion/type/delight maxed, out-of-box). E's
staggered-entrance motion pattern was **grafted into C**; both were then dropped once C was chosen. They
live only in git history now.

### `home-page-02` — variant `design-c` — THE WORKING PIN (where we ended up)

The **editorial / asymmetric** direction, and the home page we now build from. It keeps B's settled
system exactly and changes the composition: a left-aligned display hero paired with a browser-framed
product placeholder, a magazine section rhythm on a consistent left spine, a real header nav, and a
staggered hero entrance (on the reduced-motion-gated determinism model).

What happened to C after it won the fan-out:

1. **Refinement** — the left spine was unified (the idea and writing sections left-aligned to the 6xl
   spine instead of centred), the header divider was dropped in favour of whitespace, and the hero was
   anchored to the top. Passed the Phase-3 gate (floor clean of fundamentals; motion `considered` and on
   the ladder; adversarial pre-read confirmed the `considered`-across-all-five allocation).
2. **Decomposition into a component library** — C's settled sections were extracted, by reference, into
   shared Astro components + altitude pins, each verified a byte-identical (AE=0) no-op except one
   deliberate button canonicalization. The home page is now an assembly:

   | Composition slot | Section pin | Element referenced |
   |---|---|---|
   | header | *(page-owned, inline)* | — |
   | hero (F5) | *(page-owned, inline — signature)* | — |
   | CTA band (F2) | `sections/cta-band/home-section-02` | `button` (on-dark) |
   | the idea (F3) | `sections/prose-band/home-section-03` | — |
   | how it works (F4) | `sections/mechanism-grid/home-section-04` | `point-card` ×4 |
   | payoff (F3 dark) | `sections/payoff/home-section-05` | — |
   | writing teaser (F4) | `sections/articles-teaser/home-section-06` | `content-card` |
   | footer (F1) | `sections/footer/home-section-01` | `button` (on-dark) |

   Shared elements: `button` (`home-element-01`), `point-card` (`home-element-02`), `content-card`
   (`home-element-03`). A restyle of any of these propagates to every section (and page) that references
   it — the whole point of the by-reference extraction.

## What this means going forward

- **Work off `home-page-02` / `design-c`.** Its `child-references` name the six section pins; the
  header and hero stay page-owned inline (F5 is a signature, correctly not shared).
- **B is frozen provenance.** Do not edit the archived pin; if the home baseline ever needs to move
  again, add a new page-altitude pin and extend this record rather than overwriting.
- The shared section/element pins under `sections/` and `elements/` are the library the *other* website
  pages (starter-kit, how-it-works, compare, article) compose from — home was the system-builder, per
  the `section-families.md` build order.
