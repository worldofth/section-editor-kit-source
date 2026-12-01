# Pin Rationale — home-element-01

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and
`meta.yaml`) lives under `.context/` and whose rendered half (the `.astro` artefact) lives in the
Astro tree, the two bound by `meta.yaml`'s `render-link` key. This is the E3 button element — the
primary-action pill, extracted as the first shared element when a second section (the F2 CTA band)
came to share the treatment the F1 footer already carried.

## Why this one won

Like the footer, this is an extraction, not a fan-out selection. The button treatment was already
settled across the home design; extracting it was triggered by the family map's own rule — "only
promote a pattern to a base once two or more sections genuinely share it" — which the footer and the
CTA band met the moment F2 was extracted.

The one real decision was canonicalization. The starter-kit button appeared in three near-identical
forms: the footer's (`px-6`, subtle lift, no shadow), the CTA band's (`px-8`, own drop-shadow), and
the header's on-light green form. A single static-subset element can carry only one literal class
string, so a shared button forces one treatment. The **footer's quieter on-dark form won** as the
canonical variant: it keeps F1 a byte-identical no-op, and it reads clean and appropriately prominent
on the CTA card (whose weight comes from the big Bitter framing line and the dark surface, not from
button shadow). Adopting it changed only the CTA-band button — 881 pixels across the whole home page,
all inside that one button — swapping its `px-8`+shadow for the shared `px-6`+lift. The human
reviewed that delta and kept it: consistency is the F-family default, and one button treatment across
the site is the coherent read.

The element is deliberately the generic **button primitive**, not a starter-kit-specific button: the
label is content, projected through the default `<slot>`, so the footer, the CTA band, and any future
CTA supply their own verb-led label.

**Palette-as-data update (button unification).** The single-canonical-treatment constraint above was
later lifted: rather than force one palette, the Button now reads its palette from three CSS custom
properties — `--sek-btn-bg` / `--sek-btn-fg` / `--sek-btn-bg-hover` — which the composing surface sets
as **data** via `[--sek-btn-*:...]` utilities. This keeps the button inside the static subset (no
props / `{expr}`; one literal class string that ports mechanically) while letting one element carry
every variant: the **default** (unset) is this on-dark lavender form, so the footer and CTA band stay
byte-identical no-ops; the **on-light green primary** is now supplied by the home header and the
starter-kit hero as data; and an **inverted** form (surface fill / primary text) is supplied by the
starter-kit convert band. Every button across the target now resolves to this one element. Padding /
size stays the single baked pill (`px-6 py-3`, `md`), so the home header's former compact
`px-5 py-2 text-sm` normalised to the standard pill on migration; a size-as-data variant is the natural
next step if a compact button is wanted back.

**State-set completion — press state added, hover lift removed (button-variant session).** A fresh
fan-out (V1 "extend the primitive" → V2–V5, all archived under
`playground/src/pages/website/elements/archive/`) confirmed on sight that the button wants to stay the
single primary primitive rather than grow a secondary/ghost/destructive register system or spend more
on materiality/motion. The human selected V1 and made two concrete decisions. First, the **hover lift**
(`-translate-y-0.5`) was cut across the board — it read as cheap, and a transform on hover is
paint-adjacent jank the button does not need. Second, a **press/`:active` state** was added, extending
the palette-as-data mechanism with two new custom properties: `--sek-btn-bg-active` darkens the fill a
full tonal step on press, and `--sek-btn-fg-active` (unset on every palette except the inverted one)
deepens the label only where the fill darkens enough to threaten contrast. Per-palette press values,
all AA-verified against their pressed fill: on-dark lavender default → `lavender-20` (13.1:1, the
unset default so F1 footer / F2 CTA band inherit it with no caller change); on-light green primary →
`green-20` (13.1:1, set by the header and starter-kit hero); inverted → `green-80` fill with
`on-primary-container` text (10.1:1, set by the convert band — darkening the light fill would have
dropped the green label to 3.8:1, so its fg deepens in step). The interaction now reads as
rest → hover-tint → press-deeper, no physical movement.

**Size-as-data and first applications (same session).** The size ramp the paragraph above flagged as
the natural next step was then built as data: the button reads `--sek-btn-pad` (padding, authored
`y_x`) and `--sek-btn-text` (label size), so one element carries md / sm / xs. The default is md
(`0.75rem 1.5rem`, text-md) — byte-identical to the former baked `px-6 py-3`, so every existing caller
is unchanged. `sm` is `0.5rem 1.25rem` + text-sm; `xs` is `0.375rem 1rem` + text-xs. This was applied
straight away: the **site header** and **footer** stepped their CTA down to `sm` (the header thereby
regaining the compact size it lost on migration), and the **compare matrix** promoted its Free/Paid
tier downloads — previously bespoke pill anchors that carried the now-retired lift and no press state —
to real `xs` buttons. **Free plugin** is the on-light green primary; **Paid tier** is a quiet
**neutral secondary** supplied as data (`bg neutral-variant-80` / `fg on-surface` / hover+press
`neutral-variant-60`, 10:1 → 5.4:1, both AA — the neutral mid-tones darken no further without failing,
so the quiet secondary's press holds the hover shade rather than deepening). Paid stays a solid pill
(not the former outline) specifically so it matches the Free button's footprint — the border had been
making it read a size larger. Both tier buttons now resolve to this one element, so a future button
change reaches them by reference. This does not add a secondary *register* to the element (the button
stays a primary pill by shape); Paid is the primary pill carrying a de-emphasised neutral palette as
data, a colour choice, not a new radius or border mode.

## Tokens and decisions it embodies

Colour uses the `secondary` lavender fill with `on-secondary` text — the near-complementary cool pop
the settled system reserves for the action on dark surfaces (green stays the on-light identity action,
absent from this variant). The hover state moves to the `lavender-30` tonal step. Amber stays absent
per invariant I6. Shape is `rounded-full` (pill), per the brand `button` rule — "pill radius on the
primary action; one primary per surface" — staying on the 0/2/4/pill radius grid with the banned
6–16px band untouched. The label is Manrope semibold, verb-led and term-bank clean.

Budget allocation, per axis:

- **color-strategy: considered** — a single deliberate secondary accent carrying the action, above
  restrained but not a multi-family play.
- **typographic-expression: restrained** — one md semibold label; a button is not a type surface.
- **depth-materiality: considered** — the pill radius the token licenses, no shadow stacking and (as of
  the state-set session) no hover lift. The materiality now reads through the pill silhouette and the
  tonal-depth press feedback rather than a physical transform — a deliberate, restrained cue on an
  expressive-tier surface.
- **motion: considered** — functional state transitions (background on hover, a full tonal step deeper
  on `:active` press) on the committed 250ms token duration and ease-out, one element at a time. The
  former 0.5-unit hover lift was removed; the remaining transitions are colour-only, so nothing paints
  a transform.
- **delight: restrained** — a standard primary button; the surprise lives in the surfaces it sits on,
  not the button itself.

In-box throughout; the button is shared furniture whose whole value is consistency.

## Interactivity carried forward

None in the JS sense. The button is a plain anchor whose only motion is CSS state transitions
(hover tint, `:active` press); it assumes no JavaScript, so `meta.yaml`'s `interactivity-flags` is
empty. Two production-port notes: the `href` is a placeholder (`#`) — each consuming instance wires
its real destination at port time (the starter-kit CTA points at the Starter kit page; other labels
point elsewhere), and the label is instance content, not baked into the element. And the press state
ports as data the same way the rest of the palette does: a surface that overrides the button's colours
must also set `--sek-btn-bg-active` (and `--sek-btn-fg-active` where its fill darkens past AA), exactly
as the header, starter-kit hero, and convert band already do here — the on-dark default already carries
its own `lavender-20` press, so default callers need nothing.

## Provenance

Grounded in: brand `tokens.json`
(`.context/brand/subjects/wp-component-editor/system/tokens.json`) for the `secondary` / `on-secondary`
/ `lavender-30` colours, the pill radius, and the motion tokens; brand `voice.yaml` for the verb-led,
term-bank-clean label register; brand `rules.json` for the `button` do/don't rule (pill radius on the
primary action, one primary per surface, Manrope 600 labels, no banned CTA terms); `section-families.md`
for the E3 element definition and its "recurs on four of five pages, always pointing at the starter kit"
role; and the generated `design-contract.md` for the expressive-budget axis vocabulary and the motion
ladder the hover transition sits on. The settled treatment itself was lifted from the footer button of
the `design-c` home render.
