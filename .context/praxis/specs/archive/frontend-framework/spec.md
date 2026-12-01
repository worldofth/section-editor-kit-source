# Feature: Frontend Design-Exploration Framework (`frontend`)

## Problem Statement

We need a way to design genuinely good-looking, well-grounded website frontends — and to do it
*before* committing to production code, with human taste in the loop the whole way. The structural
problem the framework answers is that **taste cannot fit inside a sentence**: a prose spec that
asks an agent to make an aesthetic decision up front can only ever produce competent-generic output,
because the designer knows what they want when they *see* it, not before. The cure (grounded in
[`plans/frontend-framework/ai-design-workflow-research.md`](../../../plans/frontend-framework/ai-design-workflow-research.md))
is a sequencing inversion: render variants → the human selects → the selection becomes the pinned
contract → downstream work applies against a rendered reference, with a visual check inside the
agent loop.

`frontend` is the fifth sibling framework (alongside praxis, discovery, brand, marketing). It is a
convergent, human-in-the-loop, **design-only** framework that stands alone: it can design an entire
site by itself. It consumes brand, marketing, and discovery context as a *grounded starting
position* it is free to push against, descends from sitemap to a single button and back with live
feedback, accretes a reusable library of pinned designs, and hands committed designs off to praxis
for the eventual Blade/SEK theme build. Its immediate concrete use is dogfooding: building the SEK
marketing site as a theme that uses SEK-the-plugin, experiencing SEK-alongside-AI. The library of
pinned designs and their rationale is also a byproduct asset — the accreting frontend context that
makes a later praxis theme build faster and better-grounded.

The framework is design-only by hard boundary. It stops at a pinned rendered reference plus its
rationale and content (the render medium is Astro static output since `frontend-flow-restructure`
reconciled it from raw Tailwind HTML — see the Architecture "Reopened by" note and
`.frameworks/frontend/references/composition-model.md`). It does **not** author Blade templates, SEK YAML config, or interactivity
implementation; translating a committed design into a real SEK theme is a separate praxis spec.

## Epistemic Humility

### What We Know (HIGH confidence)

- The prototype medium is **raw Tailwind HTML** (not React/JSX; since reconciled to Astro static
  output by `frontend-flow-restructure` — see the Architecture "Reopened by" note): the class
  strings — the actual design — port near-mechanically to Blade later, and there is no React runtime
  to strip at port time. Two authoring guardrails are load-bearing: only complete literal Tailwind class strings
  (interpolated fragments break silently in the production build), and JS interactivity is
  re-authored downstream and flagged in the pin, not assumed to port.
- Sibling context is populated and consumable, keyed on subject `wp-component-editor`: brand's
  `tokens.json` / `voice.yaml` / `rules.json` / `prompts/`, discovery's `foundation.md`, and
  marketing's prose page-ideas (notably `conversion-hub-v1.md`, where the starter-kit page is the
  primary conversion door). Marketing exposes **no** structured sitemap — confirming this framework
  owns sitemap authorship.
- The playground is a separate, isolated Vite surface (since replaced by Astro build-then-serve by
  `frontend-flow-restructure` — see the Architecture "Reopened by" note) with its **own unscoped stylesheet**
  (`@import "tailwindcss"` + the generated `src/styles/tokens.generated.css` token layer + a small
  `@theme` map) so it inherits the real `--sek-*` tokens on a plain `<body>`, serves static HTML
  variants, and stays isolated from the plugin manifest build and the `site/**` ELOOP path. Phase 2's
  reality-test **refined** the original "import `src/index.css`" design: `src/index.css` nests its
  `@tailwind utilities` and `@theme inline` mapping inside the `.sek-editor, .sek-admin` scope, so
  importing it onto the playground's unscoped body renders raw Tailwind classes unstyled — the
  playground authors its own top-level stylesheet instead (consuming, never re-implementing, the
  generated token layer). It is not a revival of the deleted app harness
  (`DevCmsProvider` et al.), which rendered the React editor with a fake CMS; the playground renders
  frontend design HTML and never touches the app.
- `agent-browser` (Playwright, page-scoped, already in the repo) is the visual gate — navigate →
  screenshot → compare to the pinned reference → list differences → fix — over adopting Storybook
  MCP (component-scoped, wrong granularity, needs an unwanted harness).
- The framework house style is well-defined and mirrorable: `routes.md` catalogue, two SKILL
  archetypes (conversational workshop with phase gates; deterministic `init` scaffold), registry
  entry in `.frameworks/README.md`, and a paired host dispatch skill at `.claude/skills/frontend/`.
- The **pin** is a committed artefact — rendered HTML + rationale + captured content — that is
  simultaneously the library entry and the praxis contract. Its `rationale.md` is durable and lives
  for the lifetime of the component, travelling with it into the theme even after Blade translation.

### What We're Assuming (MEDIUM confidence)

- The route decomposition (`sitemap` / `wireframe` / `design` / `library` plus `init`) is the right
  split and won't need merging or splitting during authoring.
- Marketing's thin messaging layer (one pillar + derivatives) means the content stage must help
  *derive* per-page messaging (value-prop → pillars → proof points, optionally via SB7) rather than
  consume a ready-made pillar map.
- A generated navigation index serves both audiences — the human roaming target → page → variant
  live, and `agent-browser` navigating deterministically — as one artefact with two consumers.
- Model-judged visual diff suffices for v1; pixel/perceptual diff regression gating is deferred.
- `frontend`'s `templates/` holds *design-artefact* templates (sitemap, priority-guide, page
  scaffold, pin `rationale.md`) rather than the question-corpus `{categories,frameworks,questions}`
  shape of brand/discovery — a deliberate divergence, since `frontend` is not a coverage-lens
  facilitation framework.
- Interactivity-dependent variants (tabs, carousels) can be judged statically in the playground and
  flagged as re-authored downstream; Alpine.js is added to a variant only if it genuinely cannot be
  judged without it.

### What We Don't Know (Questions to resolve)

- Whether the human needs a dedicated side-by-side *compare* view, or the nav index alone is enough
  for curation.
- How heavy the sitemap and wireframe artefacts should be (light Markdown + small YAML blocks vs
  heavier structured schemas).
- Whether `design` stays one route or splits by altitude (layout / section / element) once the loop
  is real.
- How the soft feedback loop back into brand tokens is surfaced (deferred for v1; shape unknown).

### How We'll Learn

- Build the playground infrastructure **first** (Phase 2) and actually run it, so the render surface
  is reality-tested before any route depends on it.
- Dogfood the first real end-to-end run on the `website` / `starterkit` targets — the first real
  sitemap → design descent surfaces artefact-weight and route-granularity truths no amount of
  speccing settles.
- Phase-boundary reviews gate each step; the conversational route SKILLs get main-thread behavioural
  validation (per `conversational-skill-validation-discipline`), not subagent dispatch.

### Assumption Validation Log

This section tracks how assumptions evolve as implementation progresses.

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Route decomposition (sitemap/wireframe/design/library + init) is the right split | Assumed (medium confidence) | Pending | Phase 3-7 (fr-3-1, fr-4-1, fr-5-1, fr-6-1, fr-7-1) — partial | Three conversational routes (sitemap fr-4-1, wireframe fr-5-1, design fr-6-1) authored cleanly against the same four-phase archetype with no merge/split pressure; fr-6-1's design route descends cleanly from the wireframe's page-scaffold sections and hands a pinned artefact forward to the library route with no overlap observed during authoring or behavioural validation (fr-6-1 validation-evidence.md Scenario 1, observations 1-3, 7). fr-7-1 then authored `library` — the fifth and last route/init seam — cleanly against the `brand` orchestrator archetype instead (a deliberate, non-conversational split from its four session-skill siblings), resolved a zero-write scope of its own, and dispatches its sole downstream action to `/frontend design {target} {page}` with no overlap onto `design`'s or `wireframe`'s write surface (confirmed against the pin-schema four-way parity audit in evaluator-result-2.md, and against the diagram redirect this task made to `architecture/frontend-framework-flow.md` once the dispatch target was verified against the live SKILL) | Partial — all five route/init seams (init fr-3-1, sitemap fr-4-1, wireframe fr-5-1, design fr-6-1, library fr-7-1) are now exercised at the authoring level with no merge/split pressure observed anywhere; stays Pending (not overclaimed) — the AVL row's own outstanding evidence, a real non-fixture end-to-end dogfood descent, remains unexercised and is not settled by authoring alone |
| A2 | Content stage must help derive per-page messaging (marketing pillars are thin) | Assumed (medium confidence) | Pending | Phase 5 (fr-5-1) — partial | fr-5-1 Scenario 1's content-stage response (validation-evidence.md Phase 2 recorded response, grounded via Scenario 1 observation 6) derives this page's messaging — value-prop, then supporting pillars, then proof points — from the thin marketing layer (one pillar "sections as version-controlled config" plus its chain-walk derivatives, pillar-cluster-architecture-v1.md) and the page's conversion role (conversion-hub-v1.md), rather than consuming a ready-made per-page pillar map | Partial — the derive-not-consume behaviour held for one page's content stage on a fixture target; stays Pending (not overclaimed) — the design route (Phase 6) and a real, non-fixture dogfood run will accrue the rest |
| A3 | One generated nav index serves both human roaming and agent-browser determinism | Assumed (medium confidence) | Confirmed | Phase 2 (fr-2-review) | fr-2-2 dual-path browser road-test: one generated nav index serves both a human `@ref` roam and a direct `agent-browser open .../variant-b.html` (no scraping); determinism CSS zeroes transitions unconditionally, two screenshots byte-identical | Evidence supports |
| A4 | Model-judged visual diff suffices for v1; pixel-diff deferred | Assumed (medium confidence) | Pending | Phase 6 (fr-6-1) — partial | The Phase 3 visual gate ran live for the first time in the spec: model-judged prose diffs between out-of-box variant-c and the human-selected reference variant-a drove a real fix-and-re-screenshot cycle (the `w-fit` CTA correction), with determinism held (byte-identical md5 across two captures of the unchanged reference) so the judgement rests on stable captures; no pixel-diff tool was needed or invoked (fr-6-1 validation-evidence.md Scenario 1, observations 6, 9; Browser road-test log) | Partial — the model-judged diff loop held for one page, one fix cycle, on a throwaway fixture; stays Pending (not overclaimed) — a real non-fixture dogfood run and a contested-judgement case remain |
| A5 | `templates/` holds design-artefact templates, not the question-corpus shape | Assumed (medium confidence) | Confirmed | Phase 1 (fr-1-review) | fr-1-3's five `.frameworks/frontend/templates/` files carry zero question-corpus (`categories`/`frameworks`/`questions`) keys — they are genuinely design-artefact-shaped | Evidence supports |
| A6 | Raw Tailwind HTML ports near-mechanically to Blade under the two guardrails | Assumed (high confidence) | Pending | Phase 2, 6 (fr-2-review, fr-6-1) — partial | fr-2-2 exercised the render-surface half only (raw Tailwind classes + real `--sek-*` tokens render correctly on a plain playground body); fr-6-1 is the first exercise of the authoring half — every variant class is a complete literal string under guardrail 1, and the pin's `interactivity-flags: []` correctly declines to assume JS ports under guardrail 2 (fr-6-1 validation-evidence.md Scenario 1, observations 4, 5) — the Blade port itself remains downstream of this spec and is still unexercised | Partial — render-surface and authoring-under-guardrails evidence only; the port half stays open (not exercised until a pin is actually ported to a theme, a downstream praxis spec) — stays Pending (not overclaimed) |
| A7 | Interactivity can be judged statically and flagged as re-authored downstream | Assumed (medium confidence) | Pending | Phase 6 (fr-6-1) — partial | Guardrail 2 is embedded in the `design` route and the pin's `interactivity-flags: []` empty-list form was written correctly for a static pin with no JS-dependent variant in the fixture scenario (fr-6-1 validation-evidence.md Scenario 1, observation 5) | Partial — the flag mechanism is present and round-trips for the absence case only; the positive flagging case (a variant genuinely requiring an interactivity flag, e.g. a tab set or carousel) is not yet exercised; stays Pending (not overclaimed) |

**Status Lifecycle:**
- **Assumed (low/medium/high confidence)** -> Initial state
- **Confirmed** -> Evidence supports assumption
- **Challenged** -> Evidence questions assumption but not conclusive
- **Invalidated** -> Evidence contradicts assumption, requires plan change
- **Refined** -> Assumption partially true, needs qualification

**Update Frequency:**
- Review during contemplative pauses (every N tasks)
- Update when deviations occur that relate to assumptions
- Review during `/review-spec` invocations
- Final review at project completion

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Skeleton & registration | `.frameworks/frontend/` tree, `routes.md` catalogue (written once ahead), `references/communication-style.md`, `docs/README.md`, a `references/context-consumption.md` defining how routes read sibling context by subject, the `.frameworks/README.md` registry entry, and the `.claude/skills/frontend/SKILL.md` dispatch skill (praxis skill authoring; lightweight markdown/YAML evaluation) | pending | - | fr-1-1..3 |
| 2 | Playground infrastructure | Isolated root-level Vite config + entry, a nav-shell/index generator (target → page → variant), token wiring via a dedicated unscoped playground stylesheet (the generated `--sek-*` token layer, not `src/index.css`), determinism config (fixed viewport, disabled animations), and an npm launch script. The one runtime-code phase (general TypeScript/config; full-suite + agent-browser browser evaluation — server serves, nav roams, `--sek-*` tokens load, deterministic screenshots) | pending | - | fr-2-1..2 |
| 3 | `init` route | Deterministic scaffold of `.context/frontend/` and instantiation of a playground for an initial target from Phase 2 infra; idempotence refusal on a non-empty tree; verification table + success report (praxis skill authoring; lightweight evaluation) | pending | 1,2 | fr-3-1 |
| 4 | `sitemap` route | Conversational IA authoring from sibling context — pages with purpose/intent/primary-CTA/user-flow, owning the whole-site map while ingesting marketing page-ideas (session-skill authoring; conversational behavioural validation) | pending | 1,3 | fr-4-1 |
| 5 | `wireframe` route | Taste-free Priority-Guide B&W content stage, then layout/grouping variant exploration; grounded in voice + derived messaging (session-skill authoring; conversational behavioural validation) | pending | 1,3 | fr-5-1 |
| 6 | `design` route | The core loop — Tailwind-HTML variant fan-out into the playground, machine-written recommendation, model-judged `agent-browser` visual gate, pin to the library. Owns the pin-schema contract (session-skill authoring; conversational + browser validation) | pending | 2,3,5 | fr-6-1 |
| 7 | `library` route & close | Browse/reuse pins for the brownfield assemble-from-existing path; pin-schema cross-source parity audit across the `design` SKILL, `library` SKILL, pin template, and this spec's Data Models; full-spec review (praxis skill authoring; parity audit + review) | pending | 6 | fr-7-1 |

## Requirements

The framework registers as the fifth sibling and dispatches via `/frontend <route>`, presenting its
route catalogue on empty-arg and failing fast (no fuzzy-match) on an unknown route.

`init` scaffolds `.context/frontend/` and instantiates a playground for a target, refusing on a
non-empty tree (idempotent one-step adoption, subject-agnostic).

The **playground** serves via an npm script, carries a navigation device that lets a human roam
target → page → variant *and* lets `agent-browser` navigate deterministically to any variant,
inherits the real `--sek-*` tokens via its own unscoped stylesheet (the generated token layer, not `src/index.css`, whose utilities are scope-nested under `.sek-editor, .sek-admin`), and enforces determinism hygiene
(fixed viewport, disabled animations, seeded content). It is a static Astro surface (plain
`class`/`<slot>` subset, reconciled from raw Tailwind HTML by `frontend-flow-restructure`); it does
not render the SEK React editor and does not reintroduce the removed app harness.

The conversational routes load sibling context by subject and run phase-gated with explicit
user-approval gates between phases. `sitemap` authors the whole-site information architecture from
marketing page-ideas + discovery foundation, giving each page a purpose, intent, primary CTA, and
user-flow placement. `wireframe` runs the taste-free Priority-Guide content stage (content sorted by
hierarchy, no colour, no layout — "if it starts looking designed, stop") and then a
layout/grouping-variant stage, with copy grounded in `voice.yaml` and derived messaging.  `design`
fans out N Astro variants into the playground, attaches a machine-written recommendation,
runs the model-judged `agent-browser` visual gate against the human-selected reference, and pins the
chosen variant to the library. `library` browses and reuses pins for the brownfield assemble-from-
existing path.

Every route stays inside the design-only boundary: no Blade templates, no SEK YAML config, no
interactivity implementation. Variant-exploration is available at multiple altitudes — layout
wireframes fan out into variants just as section designs do. The framework consumes but never writes
the sibling `.context/{brand,marketing,discovery}/` trees, and it may propose (never author) token
adjustments back to brand as a deferred soft feedback loop.

Any code touched (Phase 2 especially) must pass type-check, lint, test, and build; a baseline-red
gate is not a pass-eligible state (`test-failures-never-out-of-scope`).

## Architecture Overview

The framework mirrors the sibling house style — a portable `.frameworks/frontend/` tree (routes,
templates, references, docs), a project-local `.context/frontend/` tree produced by `init`, a
registry entry, and a host dispatch skill — while deliberately diverging in one place: `templates/`
holds design-artefact templates rather than the question-corpus shape, because `frontend` is a
production/design framework, not a coverage-lens facilitation framework.

The load-bearing architectural choice is **raw Tailwind HTML in an isolated playground** (reconciled
to Astro static output by `frontend-flow-restructure` — see the "Reopened by" note below), chosen
over two alternatives. Rendering SEK's React components was rejected — it needs the removed
`DevCmsProvider`, and the React runtime is throwaway at Blade-port time. Designing directly in Blade
was rejected — it forces the slow WP Docker site into the inner see→react→refine loop. The visual
gate reuses `agent-browser` over Storybook MCP (component-scoped, wrong granularity, unwanted
harness). The playground lives root-level, isolated from the plugin's manifest build and the
`site/**` ELOOP path, carrying its own unscoped stylesheet that pulls in the generated `--sek-*`
token layer (`src/styles/tokens.generated.css`) plus a small `@theme` map so the CAM16-hardened
tokens and brand-mapped utilities resolve on a plain body — rather than importing `src/index.css`,
whose `@tailwind utilities` and `@theme inline` mapping are nested inside the `.sek-editor,
.sek-admin` scope and would render the playground unstyled.

The framework's mental model — sitemap → page → section → element and back, with variant fan-out at
multiple altitudes — mirrors SEK's own recursive-nesting component tree. It consumes sibling context
as a pushable starting position (mixing in-box and out-of-box variants so breaks read by contrast),
accretes a library of pinned designs that feeds the brownfield path and later praxis work, keeps
taste out of the early B&W stage and captures the why after the pin.

> **Recursive descent contract (section-scoped features).** Not applicable to this feature.
> `frontend` consumes sibling *framework context* (brand/marketing/discovery `.context/` artefacts),
> not SEK section-instance data (`_sek_data` / the page-type config tree). It never walks section
> instances, so the `reconcileFields` recursive-descent mirror (lesson
> `section-callsites-must-mirror-reconciliations-recursive-descent`, weight 5) does not bind here.
> The cross-source contract that *does* bind is the pin schema (see Data Models), audited in Phase 7.

**Reopened by `frontend-flow-restructure`.** This spec closed on 2026-08-06 with its architecture
diagram flipped to `implemented` (see Closure Disposition). The `frontend-flow-restructure` spec
reopens it: its Phase 1 replaced the raw-Tailwind-HTML-in-Vite render surface with Astro in
build-then-serve mode, fenced to a static plain-`class`/`<slot>` subset, and its Phase 2 layers
composition and altitude onto that surface. Composition is the exploration mechanism, not a
convergent afterthought: a page references a section, a section references an element, each
reference a re-pointable `{ altitude, id, variant }` triple aimed through an Astro slot rather than
a copy, so re-pointing a slot swaps which child variant renders in that context and restyling a
referenced child propagates to every parent that references it with no separate recomposition step.
Altitude — previously implicit in the pin-id and the `meta.yaml` scalar — is promoted to a folder
dimension: under a target, `pages/`, `sections/`, and `elements/` sit as siblings, pages and sections
carrying `wireframes/` and `design/` subfolders while elements carry only `design/`; altitude is
config-driven and unbounded rather than a fixed three-rung vocabulary, and reconciling the
folder-encoded altitude against the existing `pin-id` scheme and `meta.yaml` scalar is Phase 3's
forthcoming work, not this note's. The pin itself splits across two trees bound by a link key: its
rendered artefact lives in the Astro tree, its durable text (`rationale.md`, `meta.yaml`,
`content.md`, the content-hierarchy) lives under `.context/`, and the link key's exact field shape is
likewise deferred to Phase 3. See `.frameworks/frontend/references/composition-model.md` (authored
by `frontend-flow-restructure` ffr-2-1) for the full narrative this paragraph summarizes.

## Data Models

`.context/frontend/subjects/wp-component-editor/targets/{target}/` holds per-target state, where
`{target}` is a build target such as `website` or `starterkit` (distinct from the brand **subject**
`wp-component-editor` the framework keys context on — one subject has many targets). Per target:
`sitemap.md` (whole-site IA; light Markdown + small YAML blocks), `wireframes/{page}.md` (Priority-
Guide content + layout notes), and `library/{pin-id}/` entries.

Each **pin** at `library/{pin-id}/` is the cross-route contract:
`index.html` (the chosen rendered Tailwind-HTML variant), `rationale.md` (why this one won, which
tokens/decisions it embodies — durable, carried for the lifetime of the component into the theme
even after Blade translation), `content.md` (the grounded copy the design carries), and `meta.yaml`
(`page`, `altitude`, `variant-basis` in-box/out-of-box, `interactivity-flags` naming any JS behaviour
to re-author downstream, and `provenance` citing the sibling-context artefacts that grounded it).
This schema stays byte-symmetric across six parity sources — both governing specs' Data Models, both pin templates under `.frameworks/frontend/templates/`, and the `design` and `library` SKILLs — audited at `frontend-flow-restructure` Phase 3 (`ffr-3-review`) under `cross-source-schema-parity` (weight 5). These five keys anchor to this spec's Data Models; the additive expressive-budget key anchors to the `frontend-quality-floor-and-budgets` spec's Data Models, and the graph reference and link keys the restructure adds anchor to the `frontend-flow-restructure` spec's Data Models; any drift across the six sources is a finding. The restructure (see the reopened-by note above) promotes the pin to a graph node and reconciles `altitude` to the folder dimension — the `altitude` scalar now reads `page` / `section` / `element` (the singular of the `pages/` / `sections/` / `elements/` folders, retiring the former `layout` value), agreeing with the `pin-id` scheme; the concrete reference-key, link-key, and reconciliation shapes are pinned in `frontend-flow-restructure` Data Models.

`playground/{target}/` holds the served surface: `{page}/{variant}.html` files, all importing the
token CSS. A single generated `index.html` nav shell lives at the `playground/` root (not per-target),
spanning every target. The framework reads, and never writes,
the sibling `.context/{brand,marketing,discovery}/subjects/wp-component-editor/` trees.

## Testing Strategy

Most phases author markdown/YAML (SKILL files, references, templates) and get **lightweight
evaluation**: house-style conformance against the canonical sibling (brand), the four-element
contract, phase-gate presence, no collisions between a route's `What This Route Does NOT Do` prose
and any evaluator grep, and pin-schema parity.

Phase 2 (playground) is **runtime code** and gets full-suite evaluation plus **browser testing via
`agent-browser`**: the Astro preview server serves the built output, the nav device roams target → page → variant, the
`--sek-*` tokens load (assert a token custom-property resolves), and screenshots are deterministic
(fixed viewport, animations disabled). This reality-tests the render surface before any route
depends on it.

The conversational route SKILLs (`sitemap`, `wireframe`, `design`, `library`) get **main-thread
behavioural validation** per `conversational-skill-validation-discipline` (the generator runs the
SKILL in the main conversation thread, records responses verbatim from SKILL prose, and an
independent evaluator re-reads source), not subagent dispatch. Phase 7 additionally runs the pin-
schema cross-source parity audit; `frontend-flow-restructure` later reopened the schema and
re-audited it across all six parity sources at that spec's Phase 3 (`ffr-3-review`) — see Data Models.

Consider which validation types apply:
- Markdown/YAML structural evaluation for the skill-authoring phases (the majority)
- Full-suite type-check / lint / test / build for Phase 2's runtime code
- Browser testing (agent-browser) for the playground render surface and the `design` visual gate
- Conversational behavioural validation for the phase-gated route SKILLs

## Acceptance Criteria

- `/frontend` dispatches: the route catalogue shows on empty-arg; an unknown route fails fast with
  the catalogue and no fuzzy-match fallback.
- `/frontend init` scaffolds `.context/frontend/` and a playground for an initial target, and
  refuses on a non-empty tree.
- The playground serves via its npm script; a human can roam target → page → variant through the nav
  device; the surface inherits `--sek-*` tokens; `agent-browser` can navigate to and screenshot any
  variant deterministically.
- Each conversational route loads sibling context by subject, runs phase-gated with explicit
  approval gates, and writes its artefact per the four-element contract.
- The `design` route fans out N Astro variants into the playground, attaches a
  recommendation, runs the model-judged `agent-browser` visual gate, and pins a committed artefact
  (`index.html` + `rationale.md` + `content.md` + `meta.yaml`) to the library.
- `frontend` is registered in `.frameworks/README.md`; the host dispatch skill exists at
  `.claude/skills/frontend/SKILL.md`; the framework conforms to the sibling house style.
- The pin schema is byte-symmetric across the `design` SKILL, the `library` SKILL, the pin template,
  and this spec's Data Models.
- All validation gates are green at each phase close (type-check / lint / test / build for any code
  touched); no baseline-red pass-through.

## Review Triggers

- After first implementation (reality-test assumptions — especially A6 the port hypothesis and A3
  the nav-index dual-consumer assumption, both first exercised at Phase 2).
- When 3+ tasks deviate from plan.
- Every parent phase completed (phase-boundary review per the praxis review pipeline).
- Full-spec review at close (Phase 7), including the pin-schema cross-source parity audit and a
  portability-residue sweep confirming `.frameworks/frontend/` carries no project-specific
  identifiers.
- User request.

## Closure Disposition

This spec closed on 2026-08-06 following `fr-review-full`'s APPROVE verdict (see
`reviews/full-spec-review.md`). At closure, all eight Acceptance Criteria were re-affirmed MET
(Appendix C of the review), with the Phase 2 code gates — type-check, lint, build, and test (131
files, 2073 tests) — confirmed green at HEAD and no baseline-red pass-through. The architecture
diagram at `architecture/frontend-framework-flow.md` was flipped from `prescriptive` to
`implemented` at closure, the review having confirmed every edge corresponds to authored
behaviour.

The Assumption Validation Log closes honestly rather than fully. Per the review's Appendix E, **A3**
(one generated nav index serves both human roaming and `agent-browser` determinism) and **A5**
(`templates/` holds design-artefact templates, not the question-corpus shape) are **Confirmed**,
each grounded in specific Phase 1/2 evidence rather than boilerplate. The remaining five rows —
**A1** (the sitemap/wireframe/design/library + init route decomposition is the right split), **A2**
(the content stage derives per-page messaging from a thin marketing layer), **A4** (model-judged
visual diff suffices for v1), **A6** (raw Tailwind HTML ports near-mechanically to Blade under the
two guardrails), and **A7** (interactivity can be judged statically and flagged for downstream
re-authoring) — remain **Pending by design**, deferred to the framework's first real non-fixture
dogfood descent as first-cycle reality-tests per the Review Triggers above, each unable to close
without a lived descent: A1, A2, and A4 need a real end-to-end run on the `website` / `starterkit`
targets (authoring-level evidence exists but the outstanding evidence — a real dogfood descent —
remains unexercised); A6's port hypothesis stays open until a pin is actually ported to a theme,
which belongs to the downstream theme-build praxis spec; A7's positive interactivity-flag case
needs a genuinely JS-dependent variant, since the flag mechanism has so far only round-tripped for
the absence case (`interactivity-flags: []`).

No row was marked a failure, and none was silently flipped to Confirmed without dogfood evidence.
The first-cycle watch-items carried forward from this closure are: the real-dogfood-descent
reality test (A1/A2/A4), the Blade-port hypothesis (A6, tracked against the downstream
theme-build spec), and the positive interactivity-flag case (A7).

**Reconciled by `frontend-flow-restructure` (Phase 9).** This spec did not stay closed. The
`frontend-flow-restructure` spec reopened it (together with `frontend-quality-floor-and-budgets`,
which had explicitly promised not to reopen this spec): it migrated the render surface from
raw-Tailwind-HTML-in-Vite to Astro build-then-serve, layered composition and altitude onto it, and
migrated the pin to the graph schema audited at six parity sources. The Architecture "Reopened by"
note and Data Models above carry the shipped shape; in Phase 9 (`ffr-9-2`) the pre-restructure prose
still asserting the retired model as current — the Problem-Statement pinned-reference medium, the
Requirements playground surface and design fan-out, and the Testing-Strategy served-surface and
parity-source count — was reconciled to the Astro / composition / six-source shape, while this
Closure Disposition, the Assumption Validation Log rows, the Epistemic-Humility record, and the
Implementation-Phases table are left as authoring-time history. The Data Models eight-key anchor
block was left untouched (parity-locked at `ffr-3-review`). For the full reopen-and-reconciliation
arc across both governing specs, see the `frontend-flow-restructure` spec's Closure Disposition. The
`active.yaml → completed.yaml` migration of the restructure is `ffr-final`'s, after its full-spec
review; this note records reconciliation, not a re-closure of this spec.
