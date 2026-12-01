# Pin Rationale — article-section-01

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and `meta.yaml`)
lives under `.context/` and whose rendered half (`playground/src/pages/website/sections/article-hero.astro`,
which renders `playground/src/components/sections/ArticleHero.astro`) lives in the Astro tree, the two bound
by `meta.yaml`'s `render-link`. `meta.yaml` also carries the graph edges in its `child-references` key (empty
here — the hero composes no child pin), plus `page`, `altitude`, `variant-basis`, `interactivity-flags`,
`provenance`, and `budget-profile`.
This pin schema stays byte-symmetric across six parity sources — both governing specs' Data Models, both pin templates, and the `design` and `library` SKILLs — audited at `frontend-flow-restructure` Phase 3 (`ffr-3-review`) under `cross-source-schema-parity` (weight 5).
Anchor split: the five original keys anchor to `frontend-framework` Data Models, `budget-profile` anchors to `frontend-quality-floor-and-budgets` Data Models, and the new `child-references` and `render-link` keys anchor to `frontend-flow-restructure` Data Models; any drift across the six sources is a finding.

## Why this one won

This is the **F5 editorial-hero variant** — the article template's header — extracted from the selected article
page design (`article-page-01`, variant C, out-of-box) so every future article instance references one hero
rather than re-authoring the header treatment. It was not fanned out separately at section altitude; it is the
hero the human selected as part of C at the page's Phase-2 gate, promoted to a referenceable section after
selection (the same extraction path compare's CompareMatrix and how-it-works' MechanismSpine took). The re-pointed
page renders identically to the pre-extraction selection, confirming the extraction preserved the design.

It carries the page's one loud moment: a 5xl Bitter display title entering on a staggered fade-up, over an
eyebrow, a hairline rule, a person-forward byline (avatar + name + meta — a person thinking, not a brand
broadcasting), and a wide material-warmth-register lead image. This is where the give-away essay earns its noise,
so the reading body downstream can stay quiet.

## Tokens and decisions it embodies

Colour is held at **considered**: `primary` green on the eyebrow and hairline rule, warm `surface-variant` on the
byline avatar and the framed lead image, everything else neutral on the `surface` field — green stays the reserved
action colour, not an ambient accent. Type is **maxed**: the 5xl Bitter display title is the top of the site's ramp,
set against `lg` standfirst and `sm`/`xs` meta — the sharpest display-to-supporting-text differentiation on the
site, which is the axis this hero exists to spend. Depth is **considered**: a single 4px-radius framed lead image
and a pill avatar on the 0/2/4/pill grid, no shadow stacking. Motion is **maxed**: the eyebrow, rule, title,
standfirst, byline, and lead image reveal in a staggered `sekFadeUp` sequence on the `--sek-motion-stagger-*`
ladder with `ease-out-expo`, collapsing to 1ms under `prefers-reduced-motion` — the Phase-3 motion pass measured
this as a clean 6-element orchestration at 400/1000ms, every rung on the committed ladder, `infiniteCount: 0`,
`reducedMotionRespected: true`. Delight is **maxed**: the display-title entrance, the person-forward byline, and
the material lead-image frame are the composed moments, none introducing a fundamentals violation.

The eyebrow tracking was aligned from the fan-out's `0.2em` to the site-standard `0.18em` before pinning, closing
the one C-specific `wide-tracking` floor flag. Copy is term-bank clean (`voice.yaml`), the give-away register.

Deliberate out-of-box departure (`variant-basis: out-of-box`): the hero spends a maxed type/motion/delight budget
on an article header, which brand's `brandWeight` tiering reserves for its expressive-tier component surfaces. It
stays out-of-box in the contract's sense — maxed budget with the fundamentals intact — rather than breaking any
floor to buy the effect.

## Interactivity carried forward

None. The entrance reveal is pure CSS (a keyframe animation in the component's own scoped `<style>`, gated to 1ms
under `prefers-reduced-motion`) and assumes no JavaScript, so `interactivity-flags` is empty. Two production-port
notes: the reveal is currently **load-triggered** and a production build may make it scroll-triggered (introducing
an IntersectionObserver — a deliberate JS addition at port time); and the placeholder lead image must be filled
from the brand's material-warmth register (wood, craft, natural light), not stock, per the `field` rule. The byline
identity (name, date, reading time) is placeholder instance data, swapped per article at port time.

## Provenance

The layout descends from the article `wireframes/notes.md` surviving variant-c ("editorial wide header"), which set
the centred publication header — lead image, byline — as the page's frame and flagged the byline as "a person
thinking, not a brand broadcasting" and the lead image as a material-warmth-register concern. The copy is the
settled `pages/article/content-hierarchy.md` header block (title, standfirst, byline). `sitemap.md` grounds the
page's give-away purpose; `section-families.md` designates this the F5 editorial hero variant, the loosest family
(shared DNA across three signature heroes). The marketing `pillar-cluster-architecture-v1` grounds the article as
the keystone pillar essay. Brand `tokens.json`, `voice.yaml`, and `rules.json` (via the compiled
`design-contract.md`) ground the `--sek-*` family, the term-bank-clean copy, and the radius / motion-ladder rules
the budget is spent against.
