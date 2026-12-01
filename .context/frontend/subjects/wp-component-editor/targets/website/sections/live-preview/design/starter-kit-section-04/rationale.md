# Pin Rationale — starter-kit-section-04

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

This is a **new section** authored after the `starter-kit` page pin (`starter-kit-page-01`) was already
settled. Its reason to exist: when the page was first designed there was no starter kit or example
content to show, so the whole pitch — "example sections you can read, edit, and build on" — was made in
words and never demonstrated. This section closes that gap. It is the sole text-only content-hierarchy
addition of the session (`content-hierarchy.md` §2, "See it in the editor"), section-families sanctioning
it as a new section a page's purpose genuinely wants.

It came out of a three-variant section-altitude fan-out: **A** kept the system-tight editorial split
(text left, framed screenshot right, the browser-chrome motif from home's hero — quiet but it shrank the
screenshot into a half-width column and undersold the very detail the section exists to reveal); **B**
centred a short intro over a large full-width framed screenshot annotated with two pane-naming pills; **C**
pushed the screenshot onto a full-bleed dark brand-anchor band with a glow as a maxed signature moment.
The machine-written recommendation pointed at **B** — for a conversion door whose job is to *demonstrate*
live preview clearly, B makes the frame large and legible and narrates it, without spending the page's
noise budget (which the split hero and the convert band already own). The human selected **B** as the
reference.

Three refinements followed against the human's eye. First, and load-bearing: the docs' existing
split-pane capture had every section collapsed and no active edit, so the screenshot was **re-captured
mid-edit** — the Hero headline caught half-typed ("…outlast their laun") on the left, the same partial
words rendering live in the preview on the right — turning the frame from two panes sitting side by side
into a *causal* edit→render demonstration, which is the whole point of live preview. The capture was taken
non-destructively against the live premium showcase (post 4) and reverted without saving. Second, one
annotation pill was recoloured to lavender so edit-vs-render reads at a glance. Third, the section was
placed and re-banded: it moved to sit **directly under the hero** (show-then-tell, before "What you get"),
and its band went tinted → dark → **plain** — the dark read as an out-of-place mid-page interruption, and
on the plain surface the section flows out of the hero as the landing product-proof while the tinted
"What you get" below is the clean background-shift break. The `py-24` was dropped as redundant once the
neighbouring bands provided the spacing.

The detector floor backed the commit: **no fundamentals violation** — critically, no low-contrast finding
on any text, and none against the framed light screenshot. The findings it did return were all advisory or
warning: the site-wide warm `cream-palette` (the brand's deliberate warm-neutral surface) and a
`nested-cards` count that is the intended browser-frame-plus-annotation-pills composition, not real slop
nesting.

## Tokens and decisions it embodies

**Colour (`color-strategy: considered`).** Neutrals and on-surface tokens carry the field; the green
`primary` accents only the eyebrow and rule. The two annotation pills use `brand-anchor` (dark, "You edit
here") and `secondary-container` (lavender, "It renders here, live") — but they sit over the light
screenshot, so their fills read against the image, not the band, and the lavender is the cool corrective
used decoratively, never as an action or a state. Green stays reserved for the Download action elsewhere on
the page. Amber is absent (I6).

**Type (`typographic-expression: considered`).** The deliberate Bitter-display / Manrope-body pairing in a
clean two-tier split — a `3xl` display heading over `md` body and an `sm` uppercase eyebrow — a disciplined
mid-ramp gap, not a full-ramp display moment (that noise belongs to the hero).

**Depth (`depth-materiality: considered`).** A single elevation cue: the screenshot framed on the
0/2/4/pill grid at `4px` radius with an `outline-variant` border and one soft `shadow-lg`, plus the two
pills layered over it. The banned 6–16px radius band is never touched.

**Motion (`motion: considered`).** Functional entrance only — a staggered `sek-in`/`sek-in-slow` fade-up on
the committed ladder (`--sek-duration-short`/`-mid`, `--sek-ease-out-expo`, `sek-d1/d2/d3` staggers) with a
`prefers-reduced-motion` collapse. No infinite loops, no orchestration beyond the entrance.

**Delight (`delight: considered`).** One composed moment: the two-pill annotation naming the panes,
sharpened by the mid-edit capture so the edit→render link is legible rather than inferred.

**In-box basis.** `variant-basis: in-box` — every axis sits at `considered`, inside brand convention; the
section stays quiet so the page's real noise moments (the hero, the convert band) keep their weight.

**Composition + reuse.** The section is authored as a shared component,
`components/sections/LivePreview.astro`, which bakes the intro, the annotated figure, and the entrance
animation but **not** the band — the composing context sets the band, exactly as `CardGrid` does — so the
isolation render (`variant-b.astro`, this pin's `render-link`) and the starter-kit page both wrap the same
component and stay single-source. The bespoke capture lives at
`playground/public/screenshots/editor-live-preview-midedit.png`.

## Interactivity carried forward

None. `meta.yaml`'s `interactivity-flags` is empty — the rendered `.astro` ships zero client JS (no
`client:*` islands). The screenshot is a static `<img>`, the pills are static `<span>`s positioned over it,
and all motion is declarative CSS with a `prefers-reduced-motion` collapse. Nothing to re-author downstream.

## Provenance

- **`.context/brand/subjects/wp-component-editor/system/tokens.json`** — the `--sek-*` token vocabulary
  (warm-neutral surfaces, the green/lavender/brand-anchor families, the type ramp, the 0/2/4/pill radius
  grid) the section draws on through the playground's brand-mapped utility layer.
- **`.context/brand/subjects/wp-component-editor/system/voice.yaml`** — voice signature and terminology
  bank; grounded the claim-first, hype-free copy ("Edit on the left, watch it render on the right"; "not a
  preview you reload") and kept it term-bank clean.
- **`.context/brand/subjects/wp-component-editor/system/rules.json`** — the component chrome discipline
  (card/frame radius and elevation, the motion ladder, identity-colour-is-not-a-state-colour) the framed
  figure and pills follow.
- **`.context/frontend/subjects/wp-component-editor/design-contract.md`** — read live for the five
  expressive-budget axes and their leveled vocabulary, and the craft-floor rules the detector floor checked
  the built section against.
- **`.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/conversion-hub-v1.md`** — the
  page's conversion role as the primary try-first door, which is why the shown surface is the free editor
  and the premium/admin captures are deliberately kept off this page.
- **`.context/frontend/subjects/wp-component-editor/targets/website/sitemap.md`** — the page's `purpose`,
  `intent`, and `primary-cta`, which frame this section as product-proof serving the download.
- **`.context/frontend/subjects/wp-component-editor/targets/website/section-families.md`** — the sanction to
  author a new section when a page's purpose genuinely wants one, rather than forcing the beat into an
  existing family.
- **`.context/frontend/subjects/wp-component-editor/targets/website/pages/starter-kit/content-hierarchy.md`**
  — the settled §2 "See it in the editor" beat, its heading/body copy, and the show-then-tell placement
  under the hero (see `content.md`).
