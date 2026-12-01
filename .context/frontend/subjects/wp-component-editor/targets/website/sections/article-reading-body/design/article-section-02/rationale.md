# Pin Rationale — article-section-02

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and `meta.yaml`)
lives under `.context/` and whose rendered half (`playground/src/pages/website/sections/article-reading-body.astro`,
which renders `playground/src/components/sections/ArticleReadingBody.astro`) lives in the Astro tree, the two
bound by `meta.yaml`'s `render-link`. `meta.yaml` also carries the graph edges in its `child-references` key
(empty here — the reading body composes no child pin), plus `page`, `altitude`, `variant-basis`,
`interactivity-flags`, `provenance`, and `budget-profile`.
This pin schema stays byte-symmetric across six parity sources — both governing specs' Data Models, both pin templates, and the `design` and `library` SKILLs — audited at `frontend-flow-restructure` Phase 3 (`ffr-3-review`) under `cross-source-schema-parity` (weight 5).
Anchor split: the five original keys anchor to `frontend-framework` Data Models, `budget-profile` anchors to `frontend-quality-floor-and-budgets` Data Models, and the new `child-references` and `render-link` keys anchor to `frontend-flow-restructure` Data Models; any drift across the six sources is a finding.

## Why this one won

This is the page-owned **S3 signature** — the long-form give-away essay column — extracted from the selected
article page design (`article-page-01`, variant C) so it is designed once and reused across every future article
instance, exactly as `section-families.md` prescribes ("unique to the article template, but reused across every
future article, so designed once"). It is the reading body the human selected as part of C at the page's Phase-2
gate, promoted to a referenceable section after selection. The re-pointed page renders identically to the
pre-extraction selection.

It is deliberately the **quiet** counterpart to the maxed hero above it: a centred reading column at a comfortable
`max-w-2xl` measure, Bitter subheads over a legible on-surface Manrope body kept as calm as the wireframe's pruned
variant-a, so the give-away essay — not the chrome — is the point. Its only two editorial accents are an opening
green drop-cap and a single set-off pull-quote; neither harms the reading measure, contrast, or legibility. The
body copy is representative structure (four subhead movements) for the template's launch instance, with the real
long-form writing filled in downstream per article.

## Tokens and decisions it embodies

Colour is **considered**: `primary` green used sparingly as a functional accent (the drop-cap and the pull-quote's
left border), otherwise the reading body is neutral on-surface for maximum legibility — the darker `on-surface`
token carries the body copy rather than the softer `on-surface-variant`, because reading legibility is a
fundamental. Type is **considered**: a clear two-tier Bitter-display / Manrope-body split (xl subheads and a 2xl
pull-quote against md body at 1.7 line-height) — a deliberate hierarchy without spanning the full ramp, since the
5xl display moment lives in the hero, not here. Depth is **restrained**: flat surfaces, no elevation, only a 2px
`border-l` hairline on the pull-quote. Motion is **restrained**: none — the reading experience stays still.
Delight is **considered**: the drop-cap and pull-quote are two composed editorial moments scoped to the reading
surface, bounded by the craft floor (the drop-cap is on-token `primary`, no gradient-text, no fundamentals cost).

Copy is term-bank clean (`voice.yaml`), the idea-led give-away register that names the tool barely until the
reader wants it — no banned vocabulary.

`variant-basis: in-box`: the body stays inside reading-column convention with two tasteful editorial accents,
rather than pushing a maxed budget across the axes — it is the disciplined half of the page, honouring the
wireframe's "keep the body as quiet as variant-a" thread. (The page as a whole is out-of-box because its hero is;
this section is where the page keeps its calm.)

## Interactivity carried forward

None. The drop-cap is a pure-CSS `::first-letter` rule in the component's own scoped `<style>`; there is no motion
and no JavaScript, so `interactivity-flags` is empty. One production-port note: the four subhead movements are
representative template structure — a production build fills the real long-form essay per article, and should keep
the body at this restrained register even as the writing grows (if essays get long enough to need in-page
navigation, the wireframe's pruned variant-b sticky table-of-contents rail is the grafting candidate, which would
introduce scroll-spy JS deliberately at that point).

## Provenance

The reading column descends from the article `wireframes/notes.md` — the surviving variant-c body plus the pruned
variant-a it names as the reference for how quiet the reading experience should stay. The copy is the settled
`pages/article/content-hierarchy.md` body block (the four movements, drafted as representative structure). The
pull-quote line ("It just leaks, one technology boundary at a time.") is lifted from the first movement's own copy.
`sitemap.md` grounds the give-away purpose; `section-families.md` designates this the page-owned **S3** signature,
designed once and reused across future articles. The marketing `pillar-cluster-architecture-v1` grounds the essay
as the keystone pillar content. Brand `tokens.json`, `voice.yaml`, and `rules.json` (via the compiled
`design-contract.md`) ground the `--sek-*` type ramp, the term-bank-clean copy, and the craft floor the two
editorial accents stay within.
