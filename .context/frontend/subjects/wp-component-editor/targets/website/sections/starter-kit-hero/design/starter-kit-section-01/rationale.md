# Pin Rationale — starter-kit-section-01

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

This is the F5 hero, split variant — **starter-kit's one signature section**, extracted from the pinned
page design (`starter-kit-page-01`). It won at the page level for the idea the human singled out: the
framed **terminal-visual panel** that renders "the download is the install" as a concrete three-step
mechanic instead of a bare download link, so the visitor understands *what the download does* before
they click. For a conversion door whose brief is "concrete mechanics and trust, not hype," showing the
mechanic beat naming it. Promoted to the `sections/` altitude so it is browsable in the library and
re-pointable, though as an F5 signature it is more page-specific than cross-page-reusable.

## Tokens and decisions it embodies

`variant-basis: out-of-box`, budget maxed across all five axes. **Color maxed:** green `primary`
reserved for the Download action, a dark `brand-anchor` terminal panel, `primary-container` light-green
numerals — full family use, no off-token hue. **Type maxed:** a `5xl` Bitter display headline against
`sm`/`md` supporting text — full role contrast (it reaches `5xl`→`sm`, stopping short of the `xs` step,
so it is maxed in display reach and role contrast rather than in literal full-ramp span). **Depth
maxed:** the framed terminal card with window chrome and a stacked `shadow-md`, on the `4px`/pill radius
grid. **Motion maxed:** a staggered entrance on the `sek` ladder (`sek-in`/`sek-in-slow`,
`400`/`1000ms`, `ease-out-expo`, `sek-d1/d2/d3` staggers) with a baked `prefers-reduced-motion`
collapse. **Delight maxed:** the terminal-visual moment itself. The green on-light Download primary is
baked inline because the shared `Button` element is the on-dark lavender variant; an on-light green
primary is a noted future element-promotion candidate.

## Interactivity carried forward

None. `interactivity-flags` is empty. The entrance is declarative CSS animation with a reduced-motion
collapse; the Download CTA is a plain accessible `<a>` whose destination is wired at production-port
time.

## Provenance

- **`tokens.json` / `voice.yaml` / `rules.json`** (`.context/brand/subjects/wp-component-editor/system/`)
  — the token vocabulary, the claim-first voice of the headline and support line, and the one-primary
  pill-radius button rule.
- **`.context/frontend/subjects/wp-component-editor/design-contract.md`** — the expressive-budget axes
  and craft floor the maxed allocation is measured against.
- **`.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/conversion-hub-v1.md`** —
  the page's role as the primary conversion door, which justifies loading the hero as the single
  expressive primary.
- **`sitemap.md`** — the page `purpose`/`intent`/`primary-cta` ("Download the starter kit").
- **`section-families.md`** — the F5 hero family and the build-order note that the split hero is
  starter-kit's one section to design.
- **`content-hierarchy.md` / `wireframes/notes.md`** — the settled hero copy and the wireframe's split
  layout with the CTA panel flagged as the page's single expressive moment.
