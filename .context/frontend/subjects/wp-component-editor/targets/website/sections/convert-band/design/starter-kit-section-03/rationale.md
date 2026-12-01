# Pin Rationale — starter-kit-section-03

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

The convert band, "The fastest way to have SEK running in something real" — extracted from the pinned
page design (`starter-kit-page-01`) as the page's bold closing convert moment. It is an F2 variant (a
CTA band) but a distinct treatment from home's `CtaBand` (a brand-anchor card): here the whole band is a
saturated green field. It closes the page by bookending the hero's Download action — the CTA held at the
top, repeated with emphasis at the foot, exactly as the content hierarchy prescribes.

## Tokens and decisions it embodies

`variant-basis: out-of-box`, driven by a maxed `color-strategy`: a full `bg-primary` green field is a
loud on-token move (the moment earning its noise at the page's final convert). Because the band itself
is green — and green is the reserved Download action colour throughout the page — the Download pill
**inverts** to a `surface` fill with `primary` text (hover to `primary-container`), so the action stays
legible and unambiguous against the green. A Bitter `3xl` centred headline in `on-primary`, on the
`4px`/pill radius grid with a `shadow-md`. `motion` restrained (the band is the page's final resting
emphasis, no entrance animation); `depth` and `delight` considered; `typographic-expression` considered.
The green band + inverted pill is the one place the quiet field breaks loud at the foot, matched only by
the hero at the head.

## Interactivity carried forward

None. `interactivity-flags` is empty — a static band; the Download CTA is a plain accessible `<a>` whose
destination is wired at production-port time.

## Provenance

- **`tokens.json` / `voice.yaml` / `rules.json`** — the `primary` green and surface tokens, the
  claim-first closing line, and the one-primary pill-radius button rule (honoured by the inverted pill).
- **`design-contract.md`** — the budget axes; the maxed colour allocation is measured against the "field
  is quiet, moments earn their noise" principle.
- **`conversion-hub-v1.md`** — the page's conversion role, which justifies a loud final convert band.
- **`sitemap.md` / `section-families.md`** — the page purpose and the F2 CTA-band family this varies.
- **`content-hierarchy.md`** — the final-CTA block copy ("the fastest way to have SEK running in
  something real") and its repeat-Download intent.
