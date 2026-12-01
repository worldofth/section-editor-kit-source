# Pin Rationale — home-section-07

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and
`meta.yaml`) lives under `.context/` and whose rendered half (the `.astro` artefact) lives in the
Astro tree, the two bound by `meta.yaml`'s `render-link` key. `meta.yaml` also carries the graph
edges in its `child-references` key (this section pin references the shared Button element pin),
plus `page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`, and `budget-profile`
— eight keys in all.

## Why this one won

The F0 site header was already extracted as the one shared `SiteHeader.astro` every page imports,
but it had never been designed as a section in its own right — it carried two live problems the human
named at the start of the session: the nav links read weakly (muted `on-surface-variant` at `sm`,
easy to miss against the cream field), and on mobile the nav was simply `hidden` with no toggle, so
below `48rem` a visitor got only the wordmark and CTA and no way to reach How it works / Compare /
Docs at all.

The fan-out ran four variants: A (the corrected baseline), B (a centred nav cluster with a
full-width mobile sheet), C (an out-of-box immersive full-screen overlay), and D — the synthesis the
human assembled from what won in the others. D took **C's desktop nav** (right-aligned beside the
CTA rather than floating dead-centre, with the active-underline treatment) but dropped C's green
wordmark mark, which read as arbitrary; and it took **B's full-width mobile sheet** (links stepped up
to `xl`, CTA seated below) but gave it a real open/close animation. It was chosen against the
machine recommendation, which had favoured B for staying closest to the quiet-field principle — the
human's eye preferred C's right-anchored nav over B's centred lockup, and D is that preference made
concrete without C's excess. A final refinement dropped the desktop nav labels from `md` (18px) to a
literal `1rem` (16px) so the nav reads present but not heavy.

The Phase 3 gate confirmed no fundamentals violation: the detector floor surfaced only known
non-issues (the `cream-palette` warning is brand's own mandated `surface` token; the `nested-cards`
and `cramped-padding` warnings are artefacts of the flattened collapsed mobile-sheet grid, whose
padding lives one level deeper; the `16px` font-size advisory is the sanctioned nav size, already
carried to brand). The adversarial pre-read's load-bearing catch was that the motion manifest is
structurally blind to this variant — its transitions fire on interaction, not load — so the motion
budget is *unverified by capture* but reads as disciplined from the markup (400ms and 250ms both sit
on the 250/400/1000/1500ms ease-out ladder).

## Tokens and decisions it embodies

Colour draws on the primary green family only — the `bg-primary` active/hover underlines and the
on-light green CTA palette (`--sek-color-primary` / `--sek-color-on-primary`, hover `green-30`,
active `green-20`) set as data on `<header>` so both the desktop and mobile-sheet CTAs inherit it —
against neutral `on-surface` / `on-surface-variant` / `surface-variant` chrome. That is a
**`color-strategy: considered`** allocation: the primary family plays a compositional role in the
quiet field, no secondary/tertiary invited in. Type spans wordmark `lg` → nav `1rem` → mobile-sheet
links `xl`, a clear multi-tier split — **`typographic-expression: considered`**. Radius stays on the
`0/2/4/pill` grid (4px toggle box, 2px underlines, the Button's pill) with a `border-t` divider and a
`surface-variant` tint as the only depth cues, no shadow — **`depth-materiality: considered`**, and
deliberately clear of the banned 6–16px middle band per the brand `_global` radius rule. Motion is
functional enter/exit + hover only (the 400ms sheet reveal, the 250ms underline wipe), one element at
a time on token durations and easings — **`motion: considered`**. The active-underline nav plus the
JS-free animated sheet is the one composed moment — **`delight: considered`**. All five axes land at
the functional-tier "considered" level, which is the right register for F0 chrome: brand principle #1
("the field is quiet; the moments earn their noise") makes the header something that should recede,
not shout, so no axis is pushed to `maxed`. The `variant-basis` is **in-box** — nothing here departs
from brand convention.

The one deliberate off-token decision is the nav label size: a literal `1rem` (16px), which is
**not** on the compiled type ramp (it falls between `sm: 15px` and `md: 18px`). This is recorded, not
hidden: it is carried back to brand as a proposal to (a) express the whole `sek.font.size.*` ramp in
`rem` rather than `px` so text honours the reader's browser preference, and (b) consider adding a
~`1rem` UI-label step to the ramp — see
`.context/frontend/subjects/wp-component-editor/brand-proposals/font-size-scale-px-to-rem.md`. Brand
adjudicates that on its own authority; until then the nav carries the size as an intentional,
documented one-off.

## Interactivity carried forward

See `meta.yaml`'s `interactivity-flags`. Three behaviours are demoed statically but must be
re-authored downstream: the **mobile-nav toggle** — a pure-CSS `peer-checked` checkbox disclosure in
the demo, and a **non-modal disclosure** downstream, deliberately with **no focus trap and no
scroll-lock**. A focus trap is modal-dialog machinery for containing keyboard/SR focus against inert
background content; this sheet never makes the page inert, and touch (the primary interaction) has no
focus-trap concept, so there is nothing to trap. The preferred keyboard/SR contract (model B) is
light: the sheet's links stay in the a11y tree while collapsed (opacity/height, **not**
`display:none` — the `grid-rows`/opacity technique already keeps them focusable), so keyboard users
Tab straight to them and `:focus-within` reveals the sheet, each revealed link carrying a visible
focus ring, and the pointer toggle carrying `aria-hidden`/`tabindex="-1"` as a pointer-only
convenience since AT already reaches the links. The alternative (model A) collapses the links with
`display:none` and makes the toggle a real `<button>` with `aria-expanded`/`aria-controls`; pick one
model, never mix them. Optional Esc-to-close in either. The **reduced-motion collapse** (the
400ms/250ms transitions must collapse to 1ms with state preserved under `prefers-reduced-motion` —
the demo relies on `determinism.css` masking, so the collapse is not implemented in the static
markup) and the **active-route marker** (the persistent underline under "How it works" is a static
stand-in for real current-route state keyed downstream) round out the three. None is assumed to port
automatically.

## Provenance

Brand `tokens.json` supplied the `--sek-*` token vocabulary the header draws on (the green primary
family, the neutral surface/on-surface ramp, the `0/2/4/pill` radius grid, the font-size scale whose
`px` basis surfaced the rem proposal). Brand `voice.yaml` grounded the copy — "Get the starter kit"
is the term-bank-clean, verb-led CTA, and the nav labels match the sitemap's destination names with
no banned vocabulary. Brand `rules.json` grounded the components: the `button` rule ("pill radius on
the primary action; one primary per surface") and the `_global` radius rule (no 6–16px middle band)
both hold here. The target `sitemap.md` supplied the nav destinations (How it works / Compare / Docs)
and the site-wide primary CTA ("Get the starter kit"); `section-families.md` places this as F0, the
shared header. The compiled `design-contract.md` supplied the five expressive-budget axes and their
`restrained | considered | maxed` levels this pin's `budget-profile` is scored against.
