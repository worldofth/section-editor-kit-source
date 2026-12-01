# Pin Rationale — home-page-01

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and
`meta.yaml`) lives under `.context/` and whose rendered half (the `.astro` artefact) lives in the
Astro tree, the two bound by `meta.yaml`'s `render-link` key. `meta.yaml` also carries the graph
edges in its `child-references` key (empty here — this is a self-contained page variant, not composed
from separate section pins), plus `page`, `altitude`, `variant-basis`, `interactivity-flags`,
`provenance`, and `budget-profile` — eight keys in all.
This pin schema stays byte-symmetric across six parity sources — both governing specs' Data Models, both pin templates, and the `design` and `library` SKILLs — audited at `frontend-flow-restructure` Phase 3 (`ffr-3-review`) under `cross-source-schema-parity` (weight 5).
Anchor split: the five original keys anchor to `frontend-framework` Data Models, `budget-profile` anchors to `frontend-quality-floor-and-budgets` Data Models, and the new `child-references` and `render-link` keys anchor to `frontend-flow-restructure` Data Models; any drift across the six sources is a finding.

## Why this one won

This variant was the human-selected reference at the Phase 2 gate and was then developed in place
through the Phase 3 see → react → refine loop until it settled as the page's baseline. It won over the
two siblings it was fanned out with — a restrained "quiet field" take (A) that read too quiet to carry a
marketing home that must also route to the starter kit, and a maxed out-of-box take (C) whose saturated
lavender band and dark payoff band pushed warmth toward coating. B sat in the "considered" middle and
was chosen because it lands the system the whole site inherits: the Bitter/Manrope pairing carrying
hierarchy so colour stays disciplined, one warm action moment, and cards that read as designed without
competing with the eventual content (the brand's "the tool never competes with the user's work" stance).

The reference was then refined well past its fan-out state: real Bitter/Manrope loading (the fan-out
rendered system-serif fallbacks until the Google Fonts load was fixed), the emphasis moments lifted onto
content-width warm-dark cards, the field made uniform cream so mechanism and writing share one
background, and the colour language corrected against the brand syntheses (see below). The model-written
recommendation had named B as the system anchor; the human's eye confirmed it and drove every refinement.

The detector floor found no fundamentals violations (no WCAG contrast failure, no gradient-text, no
banned 6–16px radius, no off-ladder easing). The remaining floor findings were either intentional
(tight display leading, which reads correctly for Bitter's metrics), benign infrastructure (a
browser-default shadow black and the 16px html root rem-basis), or brand-contradicted false positives
(the `cream-palette` slop flag directly opposes the mandated warm field; the `nested-cards` cluster is a
flatten artifact counting styled children, not real card-in-card). The motion manifest read empty
because every transition B authors is hover/focus-triggered, not load-triggered — "not captured," not
"no motion." The fresh-context adversarial pre-read confirmed B delivers its declared `considered`
allocation on all five axes with fundamentals intact.

## Tokens and decisions it embodies

The load-bearing decision this pin embodies is a **colour language grounded in the brand syntheses**, not
just the token list:

- **Green** (`primary #486455`) = identity + the one forward action; the saturation spike at the CTA;
  never a state, never decoration. The hero identity eyebrow + accent rule are the only non-CTA green.
- **Brand-anchor green** (`#1B3629`, the brand seed) = the emphasis/landing surfaces (the starter-kit
  CTA card, the payoff card, the footer), saturated with brand identity where the argument lands.
- **Lavender** (`secondary #744D99`) = the brand's cool pop colour — it lifts the action pill on the
  dark brand-anchor cards (near-complementary to the green), carries interaction state (resting links
  neutral, lavender on hover/focus), and holds the 40–45 cool→warm temperature coordinate. Per
  `system.md`, the "contained to focus/selection/info" reading is app-scoped; marketing surfaces were
  flagged unverified/open, so lavender-as-dark-surface-accent is a deliberate maker call, not a
  violation.
- **Amber** (tertiary) = absent, per invariant **I6** (accents never reach amber; the tertiary token is
  deliberately unconsumed). The wayfinding markers and image placeholders use the muted-neutral idiom
  instead.
- **Warm neutrals** = the source of warmth ("warmth is the material, not the coating"): the cream
  `surface` field, warm `surface-variant` cards; the action pill inverts colour on the dark cards.

Type embodies the Bitter/Manrope **pairing** (Bitter titles, Manrope body) — the correct application
wherever titles exist, not the app-scoped "Manrope only" rule. Radius stays on the 4px/pill token grid
(no banned 6–16px band). The composition is B's card-forward resolution: a uniform cream field, content-
width warm-dark cards for the two emphasis moments, warm `surface-variant` grid cards with quiet neutral
01–04 markers, and an editorial article card.

Budget-profile — **considered on all five axes**, the deliberate "quiet field; moments earn their noise"
middle: `color-strategy` considered (primary + secondary in action/state roles, brand-anchor surfaces,
amber absent); `typographic-expression` considered (a clear Bitter-display/Manrope-body two-tier with a
mid-ramp gap); `depth-materiality` considered (content-width cards on a flat field, border + tint
grouping, light shadow, hover-lift, pill on the action); `motion` considered (functional hover/focus
transitions on token durations/easings, one element's state at a time); `delight` considered (composed
moments held to functional surfaces — the numbered markers, the accent rule, the two warm-dark cards,
the editorial article card). No out-of-box departure — this is the in-box baseline the site inherits.

## Interactivity carried forward

None. All motion is pure CSS hover/focus state (colour transitions, a card hover-lift, a focus ring) —
no JS islands, no `client:*`, nothing assumed to port. `meta.yaml`'s `interactivity-flags` is empty.

## Provenance

Grounded in the resolved sibling context: brand `tokens.json` for the `--sek-*` token vocabulary,
`voice.yaml` for the idea-led copy register (no hype, no em dashes, term-bank-clean), and `rules.json`
for the component patterns (pill on the primary action, focus ring in lavender, no accent-coloured card
chrome). The brand `syntheses/system.md` and `syntheses/visual.md` were the load-bearing correction for
the colour language — invariant I6 (amber as warmth ceiling), the 40–45 temperature coordinate and
lavender's corrective role, and warmth-from-neutrals. Discovery `foundation.md` grounded the page intent
(section-as-unit-of-thought, meaning-is-the-carrier-of-value, the Creator+Caregiver register). The
marketing `cycles/2026-h2/sessions/conversion-hub-v1.md` grounded the conversion role (home routes to
the starter-kit page; the starter-kit CTA is the one act the page optimises for). The target's own
`sitemap.md` and the page's `content-hierarchy.md` grounded purpose/intent/primary-cta and the settled
seven-block copy; the `wireframes/notes.md` grounded the single-column layout B applies style to. The
compiled `design-contract.md` grounded the expressive-budget axis vocabulary.
