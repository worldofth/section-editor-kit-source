# Pin Rationale — compare-section-01

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and `meta.yaml`)
lives under `.context/` and whose rendered half (`playground/src/pages/website/sections/compare-matrix.astro`,
which renders `playground/src/components/sections/CompareMatrix.astro`) lives in the Astro tree, the two
bound by `meta.yaml`'s `render-link`. `meta.yaml` also carries the graph edges in its `child-references`
key (empty here — the matrix composes no child pin; the E5 boundary bar is baked, not a separate element),
plus `page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`, and `budget-profile`.

## Why this one won

This is the **S1 signature** of the compare page — the feature matrix that is the page's whole job — extracted
from the selected page variant (`compare-page-01` / variant-b) into a reusable section so a restyle
propagates by reference. It descends from the wireframe session's chosen layout (`wireframes/notes.md`
variant-b, "grouped cards with in-card matrix"): a boundary-continuum bar over a per-group free/paid
comparison with a shaded Free column and per-group docs links.

Its final form is the product of one see-react-refine cycle the human drove at the Phase 3 gate. The fan-out
started from per-group **floating cards**, each its own bordered object with its own matrix. The human's read
was that the cards, sitting in a centred narrower column than the rest of the page, made the content edge
"jut in and out" down the page, and that the Free/Paid download headers misaligned against the card cells. So
the cards were **folded into one full-width, left-aligned grid** on the `max-w-6xl` page spine: a single
`grid-cols-[1fr_9rem_9rem]` keeps every column aligned top-to-bottom, group names become internal band
dividers rather than separate card chrome, the Free column reads as one continuous `primary-container` stripe
that **stops at the paid-only Teams group** (making "nearly everything is free" legible at a glance), and the
Free/Paid download header is **mirrored at top and bottom** so the tier downloads are reachable at both ends
of a long table. The human's own conclusion: a single aligned grid is both cleaner and structurally sounder
than per-section cards for a comparison table, and is easier to align.

The Phase-3 gate confirmed the treatment. The detector floor fired **no hard fundamentals violation**: an
early `low-contrast` finding on the "–" absent-marks (outline `#7D7669` on the light surface, 4.0:1) was
closed by moving the tone to `on-surface-variant` per the brand zero-exception AA rule; the remaining
`nested-cards` warnings (~40) are the heuristic over-firing on a fully-bordered comparison grid — the
opposite of the de-carded single grid the section actually is — and the `cream-palette` warning flags the
deliberate brand surface. The motion pass measured a clean single-element `sekBoundaryFill` at 1000ms on
`ease-out-expo`, on the committed ladder, no infinite animation, `reducedMotionRespected: true`. Two
fresh-context adversarial pre-reads (one before, one after the single-grid restructure) both read it as an
honest considered/in-box section with the fundamentals intact.

## Tokens and decisions it embodies

Colour is spent to a **considered** budget (`color-strategy: considered`): the `primary` family plus one
supporting family. `primary` green carries the Free download action (the reserved action colour) and the
included-✓ marks; `primary-container` / `on-primary-container` tint the whole Free column so "free is the
whole product" reads without a sales voice; `tertiary-container` marks the paid span on the boundary bar as
the supporting family; the paid `Paid tier` action stays a neutral `outline` pill so green is not spent on the
paid route. No invented hue. Typography is **considered**: a Bitter display / Manrope body two-tier (group
headings at `lg`, column labels at `md`, rows at `sm`) with a deliberate mid-ramp gap, not the full `xs`–`5xl`
span that would make it maxed. Depth is **considered**: one bordered panel at `4px` radius with `2px` on the
boundary bar, borders (not shadow stacks) doing the grouping — all on the 0/2/4/pill grid, no radius in the
banned 6–16px band. Motion is **considered**: a single load-triggered `scaleX` fill on the boundary bar's Free
span at `--sek-duration-mid` (1000ms) on `--sek-ease-out-expo`, authored in the component's own scoped
`<style>` so it travels with the markup, collapsing to 1ms under `prefers-reduced-motion`; the only other
motion is functional hover/focus transitions on the download pills and docs links. Delight is **considered**:
the boundary bar and its continuous-Free-stripe-that-stops-at-Teams are the one composed moment scoped to this
surface.

The copy is term-bank clean (`voice.yaml`): the canonical "Inactive fields and lost values"; no banned
vocabulary; the honest-boundary framing carries no upsell. The download-links-live-in-the-columns placement
follows `sitemap.md`. This is an **in-box** section (`variant-basis: in-box`): it stays inside brand
convention across every axis rather than deliberately pushing past it — the field stays quiet and the matrix
earns only the small amount of noise a comparison genuinely needs.

## Interactivity carried forward

None. `interactivity-flags` is empty. The boundary-fill reveal is pure CSS (a keyframe animation in the
component's scoped `<style>`, gated to 1ms under `prefers-reduced-motion`) and the docs / download links are
static `<a href="#">` placeholders whose real destinations are wired per instance at production-port time
(free → wp.org / freemium, paid → freemium, each group's docs → its docs page). The matrix has no tabs,
accordions, or toggles — it is a static table by design, so nothing needs re-authoring in a JS layer.

## Provenance

The layout descends from the compare `wireframes/notes.md` chosen variant-b, which set the grouped feature
matrix + boundary continuum bar as the page's signature and flagged the boundary bar as its natural motion
surface. The copy is the settled `pages/compare/content-hierarchy.md` block 2 (the five capability groups,
their features, the per-group docs links, and the tier downloads in the columns). `sitemap.md` grounds the
page's purpose (show where the free/paid boundary sits and route to the matching tier download) and the
downloads-in-columns placement; `section-families.md` designates this the page-owned **S1** signature (boundary
bar E5 plus the grouped matrix, reusing card DNA internally) and the reason it earns its own design. The
marketing `conversion-hub-v1` grounds the page's conversion role as the plugin-download hub that must not read
as an upsell. Brand `tokens.json`, `voice.yaml`, and `rules.json` (via the compiled `design-contract.md`)
ground the `--sek-*` colour family, the term-bank-clean copy, and the section-card / AA / radius / motion-ladder
rules the considered budget is spent against.
