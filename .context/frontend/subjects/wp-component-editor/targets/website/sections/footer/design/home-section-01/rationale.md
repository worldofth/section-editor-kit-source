# Pin Rationale — home-section-01

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and
`meta.yaml`) lives under `.context/` and whose rendered half (the `.astro` artefact) lives in the
Astro tree, the two bound by `meta.yaml`'s `render-link` key. This is the F1 footer / exit-band
family base — the first section promoted out of the settled home design (`design-c`) to the
`sections/` altitude as a reuse-by-reference component.

## Why this one won

This is not a fan-out selection — it is an extraction. The footer's visual treatment was already
settled in the home page design (the `design-c` editorial variant, which inherits the committed
`home-page-01` / `design-b` system): a brand-anchor dark exit band carrying the wordmark, the
page's secondary route links, and a repeat starter-kit CTA. It won its place as the first extraction
because F1 is the highest-consistency family in `section-families.md` — used on all five website
pages with only alignment and link-set differences — so promoting it to a shared component buys the
most propagation for the least risk.

The extraction was verified as a visual no-op: re-composing `design-c` to consume the shared
`components/sections/Footer.astro` produced a full-page render **byte-identical** (0 differing pixels,
ImageMagick AE) to the pre-extraction capture. Reuse-by-reference is proven live — a restyle of the
component now propagates to every page that imports it, with no copy to move back up.

The one real design decision in the extraction was how F1's per-page variation is expressed. The
family map calls for "one base, configure per page" — the chrome is shared, the secondary link-set
varies. Rather than props (which the Astro static subset forbids via `{expr}`), the component exposes
a `links` **named slot**: the brand-anchor band, the wordmark, and the lavender CTA pill live in the
shared chrome, and each page projects its own links via `<Fragment slot="links">`. The isolation
render surface is `pages/website/sections/footer.astro` (served at `/website/sections/footer.html`),
which renders the component alone with home's link-set for the gate and the library; the reusable
artefact itself is `components/sections/Footer.astro`, which the real pages import directly.

## Tokens and decisions it embodies

Colour draws on the settled home system: the `brand-anchor` (`#1B3629`) seed as the warm-dark exit
surface, `surface` for the on-dark text, `outline` for the resting underline decoration, and the
`secondary` lavender for the CTA pill — the near-complementary cool pop the system reserves for the
action on dark surfaces (green stays the light-surface identity action and is deliberately absent
here). Amber stays absent per invariant I6. The CTA is a pill (`rounded-full`) per the `button` rule
("pill radius on the primary action; one primary per surface"); the links use a 2px-equivalent
underline treatment, not a competing button, keeping one action on the surface. Type is
Bitter on the wordmark, Manrope on the links — the pairing held wherever titles exist.

Budget allocation, per axis:

- **color-strategy: considered** — the brand-anchor dark field paired with the lavender action is a
  deliberate two-tone in disciplined roles, above restrained's "neutrals plus at most one accent" but
  well below a maxed multi-family play.
- **typographic-expression: restrained** — a quiet exit band spanning only three adjacent ramp steps
  (sm links, md button, lg wordmark). The floor's `flat-type-hierarchy` finding in isolation
  corroborates this rather than contradicting it: the footer is not a display surface and does not
  earn display-scale contrast.
- **depth-materiality: restrained** — a flat dark band with a single pill button, no elevation or
  layered depth. Radius stays on the 0/2/4/pill grid.
- **motion: considered** — functional hover transitions on the links (underline colour) and the CTA
  (background plus a 0.5-unit lift) at the committed 250ms token duration and ease-out; no entrance
  orchestration, correct for furniture that repeats on every page.
- **delight: restrained** — a utilitarian exit band; the moments earn their noise elsewhere.

No deliberate out-of-box departure — this is an in-box base by design; consistency is F1's whole
point.

## Interactivity carried forward

None. The footer's only motion is CSS hover transitions (link underline colour, CTA background and
lift); it assumes no JavaScript. `meta.yaml`'s `interactivity-flags` is empty. The starter-kit CTA is
a plain anchor; its real href is wired at production-port time.

_Update (F2/E3 extraction): the footer's CTA was promoted to the shared `button` element
(`home-element-01`, on-dark variant) once the F2 CTA band came to share the same treatment. The
component now composes `<Button>Get the starter kit</Button>` in place of the inline anchor, leaving
the footer byte-identical (verified AE=0), and `meta.yaml`'s `child-references` now carries the edge to
that element. A restyle of the button propagates here automatically._

## Provenance

The extraction was grounded in: brand `tokens.json`
(`.context/brand/subjects/wp-component-editor/system/tokens.json`) for the `--sek-*` colour, radius,
and motion tokens the band uses; brand `voice.yaml` for the term-bank-clean CTA and link copy; brand
`rules.json` for the `button` pill rule and the quiet-field discipline that keeps the footer furniture;
the target `sitemap.md` for the secondary-route exits the footer carries (Compare, Docs, and the
repeat starter-kit door); `section-families.md` for the F1 base definition and the "configure per
page" link-set requirement the named slot answers; the home `content-hierarchy.md` (block 7,
secondary routes / footer CTAs) for the copy the band carries; and the generated `design-contract.md`
for the expressive-budget axis vocabulary and the motion ladder the hover transitions sit on. The
settled visual treatment itself descends from the committed `home-page-01` system by way of the
`design-c` render this component was lifted from.
