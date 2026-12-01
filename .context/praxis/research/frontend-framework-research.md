# Research: Frontend Design-Exploration Framework

Consolidated research context gathered during `/praxis create-spec` (Phase 2) for the
`frontend` framework spec. Four research agents ran in parallel: two codebase explorations
and two web/prior-art investigations. The prior grounding document — the deep-research
harness output on AI-in-design workflows — lives at
[`plans/frontend-framework/ai-design-workflow-research.md`](../../../plans/frontend-framework/ai-design-workflow-research.md)
and should be read alongside this file; it establishes the "sequencing inversion" thesis
(render variants → human selects → the selection is the pinned contract → downstream applies
against a rendered reference, with a visual gate inside the agent loop).

## 1. Sibling `.context/` consumption surface

The subject id on disk is `wp-component-editor` (SEK is the brand-level name; the directory id
predates the rename). All three sibling frameworks key on this subject. A consumer resolves by
`{subject-id}` plus a framework-specific sub-path; marketing additionally by `{cycle-id}`.

**Brand** — fully populated bundle at `.context/brand/subjects/wp-component-editor/system/`:
`tokens.json` (DTCG v1 / W3C Design Tokens; root `sek.*`; primitive tone ramps plus semantic
`light`/`dark` role tokens as alias refs like `{sek.color.green.40}`; **deliberately ships no
spacing tokens** — Tailwind's native scale is the spacing vocabulary; regenerated from a CAM16
seed by `scripts/generate-tokens.mjs`, "do not hand-edit"), `voice.yaml` (persona, voice-chart,
spectra, tone-by-context, a `terminology-bank` with **preferred/banned** words, 13 do/don't
pairs `ddp-NN`), `rules.json` (component-level do/don't across atoms→organisms→recipes),
`prompts/` (per-content-type priming: `system-prompt.md`, `hero-headline.md`, `button.md`,
`error-message.md`, `onboarding.md`, `social-post.md`, `blog-opener.md`), `index.md`,
`index.html`, `llms.txt` (recommended consumption order), `llms-full.txt`. **Gap:** `theme.json`
is absent — the `synthesise-system` route advertises it for WordPress targets but did not emit it;
a consumer wanting a WP-native token file must derive it from `tokens.json`.

**Marketing** — `cycles/2026-h2/` holds `cycle.yaml`, `kpis.yaml`, and a synthesised `plan.md`.
There is **no structured sitemap anywhere**; page/campaign ideas live in prose session files. The
load-bearing one is `conversion-hub-v1.md` — a "conversion-critical page inventory the site must
ship with" naming the **starter-kit page** (primary conversion door + main entry), a **docs page**,
and **in-product WP admin pages** (post-install nurture). `pillar-cluster-architecture-v1.md`
carries a single content pillar ("sections as version-controlled config") plus ~6 derivative
articles; `campaign-plan--launch-v1.md` is the only planned campaign. **Empty (pre-active cycle,
start-date 2026-08-23):** `syntheses/`, `calendar/pieces/`, `logs/`, `reviews/`. So marketing
exposes page *intent in prose*, not a machine-readable page list — confirming the frontend
framework must **author** the sitemap itself.

**Discovery** — `foundation.md` (fully populated, the artefact downstream frameworks consume):
brand purpose (four altitudes), positioning ("**section editor for WordPress**" for Roots/Sage
devs), audience tiers, core message (three stacked problem layers), brand narrative, and the
three words — IS-axis *flow / agency / grounded*, SOUNDS-axis *considered / grounded / precise*.
Backed by four category syntheses (`identity`/`positioning`/`audience`/`messaging`) and 15 session
files.

**Populated-vs-skeleton:** brand bundle fully populated (minus `theme.json`); discovery fully
populated; marketing plan/cycle/kpis/sessions populated but calendar/syntheses/logs/reviews empty.
Machine-legible surfaces: `tokens.json`, `voice.yaml`, `rules.json`, `cycle.yaml`, `kpis.yaml`.
Everything else is prose/Markdown the consumer must parse for intent. The **starter-kit page** is
the single most concrete named page-target marketing exposes.

## 2. Framework house style and render-surface reality

**House style.** Every framework is `routes.md` + `routes/<route>/SKILL.md` +
`templates/{categories,frameworks,questions}/` + `references/communication-style.md` +
`docs/README.md` (no `diagrams/` in brand/marketing). `routes.md` = preamble + `## Status` +
`##`-grouped `### [route](routes/<route>/SKILL.md)` entries each ending "Trigger phrases: …".
Two SKILL archetypes: (a) **conversational workshop** — frontmatter `name` / `description` /
`argument-hint` / `user-invocable: true` / `model: opus` / `effort: max`; sections Philosophy →
Context Loading → Pre-init Refusal → Phase-Gated Flow → Four-Element Contract → Boundaries →
What-This-Route-Does-NOT-Do; each phase ends with a verbatim gate sentence ("Wait for user to
explicitly approve moving forward, then proceed to Phase N"); and (b) **deterministic scaffold**
(`init`) — pre-flight idempotence refusal, create dirs, write scaffold files inline, verification
+ success report. `init` is subject-agnostic and refuses on a non-empty tree. Registration:
append an entry to `.frameworks/README.md`; add a host dispatch skill at
`.claude/skills/<name>/SKILL.md` (three sections — Dispatch / Empty Arg / Unknown Route, no
fuzzy-match fallback). Checklist to add a framework: create the `.frameworks/<name>/` tree; author
`init`; give conversational routes the full frontmatter + phase-gated structure + Boundaries;
register in the README; add the host dispatch skill; run `/<name> init` to produce `.context/<name>/`.

**Render surface.** The repo root has **no dev server** — `package.json` has no `dev`/`preview`;
`vite.config.ts` is a multi-entry *library* build emitting a manifest into the plugin `dist/`. The
old dev harness was deliberately deleted in two commits (`d222b968`, `4b5d57dc`): `index.html`,
`src/dev/DevApp.tsx`, `DevCmsProvider`, sample data, dev configs; `main.tsx` now errors without a
`data-cms` script and `WordPressProvider`/`cmsData` are mandatory. `server.watch.ignored` excludes
`site/**` (a self-referencing symlink causes ELOOP). The Sage theme has the only working Vite dev
server (`dev: vite`, Vite v6) but a different plugin stack (`laravel-vite-plugin` + Roots +
Relume Tailwind preset) not wired to the `--sek-*` tokens — awkward to host SEK design work.
The compiled tokens live at `src/styles/tokens.generated.css` (generated from the brand
`tokens.json` via `generate-tokens.mjs`), imported by `src/index.css` which uses `@theme inline`
to map shadcn slots onto `--sek-*`. **Clean path:** a separate, root-level playground Vite
config/entry that imports `src/index.css` (inheriting the real tokens for free) and stays isolated
from the plugin manifest build — a scoped, framework-owned surface, *not* a revival of the removed
app harness (which rendered the React editor with a fake CMS; the playground renders static
frontend HTML and never touches the app).

## 3. Prototype medium, variant curation, visual gate

**Prototype medium (High confidence):** the Tailwind→Blade portability hypothesis holds, sharpened
— author in **raw Tailwind HTML, not React/JSX**. The `class="…"` payload (the actual design)
ports unchanged; only the templating envelope changes (static markup → Blade `@if`/`@foreach`/
`{{ }}`). Raw HTML ports more cleanly than JSX because JSX also carries a React runtime model
(state, effects, handlers, `className`, hooks) that has no Blade equivalent and becomes throwaway
work at port time. Two hard guardrails: (a) only **complete literal** Tailwind class strings or
full-class lookup maps — never interpolated fragments like `bg-${color}-500` (Tailwind's compiler
only emits CSS for literal classes it can scan; interpolation looks right in dev and breaks
silently in the production build); (b) any JS interactivity (accordions, tabs, modals) is
explicitly **re-authored downstream** (Alpine.js at Blade-port time), flagged in the pin, not
assumed to port.

**Variant fan-out + curation (Medium-High):** the validated pattern is fan out N *real rendered*
variants viewable side by side, attach a machine-written **recommendation** so the human curates
from an opinionated anchor rather than a flat gallery (the Claude Design pattern — "N directions +
a recommended family"), and make the **pin a committed artefact** (rendered HTML + a rationale
README), not a UI toggle. v0 is the closest prior-art analog (component-first visual iteration).

**Visual gate (High):** Anthropic's agentic-coding guidance is explicit — give the model a way to
screenshot, implement, screenshot the result, compare against an approved reference, list
differences, fix; a self-verification loop improves UI quality ~2–3×. Use this repo's existing
**`agent-browser`** (Playwright, page-scoped — the right granularity for full-page design curation)
rather than Storybook MCP (component-scoped, needs a harness we don't want). `agent-browser`
already does navigate + screenshot + snapshot. Net-new work is only: (a) deterministic local render
targets (trivial with static per-variant HTML routes), (b) treating the pinned reference as the
golden image, (c) a thin compare-and-iterate orchestration — **model-judged diff first** (the
"diff" is the AI enumerating visual differences), pixel/perceptual diff optional later. Determinism
hygiene: fixed viewport, disabled animations, seeded/stable content, wait for fonts/layout before
capture.

## 4. Content-first wireframing grounded in brand voice

**Content-first (High):** a well-established practice with a canonical lineage (Zeldman: "content
precedes design; design in the absence of content is decoration"). The B&W stage has a direct
ancestor — **Priority Guides** (A List Apart / Drew Clemens): "content and elements sorted by
hierarchy from top to bottom, without layout specifications." The lo-fi guardrail is quotable —
*"no colour, no real font, no final copy; if it starts looking designed, stop"* — and the anti-goal
is *premature design commitment that's difficult to reverse* and *polished-generic convergence*
(the "sea of digital sameness" the AI-design literature independently attests). The remedy across
sources: start from brand strategy and original content before any design/copy generation.

**Grounding copy (High):** two brand inputs, not one — `voice.yaml` (how copy *sounds*: voice
principles, tone-by-context, preferred/banned vocabulary, annotated do/don't pairs) *and* a
messaging framework (value-prop → 3–5 pillars → proof points; the "what each section *says*"
layer). What keeps AI copy off-generic: vocabulary constraints, contrastive/annotated examples,
proprietary proof AI can't invent, and human review. **StoryBrand SB7** is a ready-made default
section skeleton for marketing pages (Character → Problem → Guide → Plan → CTA → Success/Failure),
with an associated homepage section-order convention.

**Sitemap/page-intent (High on IA-from-goals; Medium on a single canonical artefact):** IA derives
from goals → user flows → sitemap; each page gets a purpose/intent/primary-CTA; campaign landing
pages follow Rule-of-One (one page/offer/goal/CTA) and message-match (headline mirrors the ad/email
that drove the visitor — up to a reported 212% conversion lift). This validates a sitemap stage
that *ingests* marketing objectives + core messages but *owns* the whole-site map itself.

## Net recommendations carried into the spec

Raw Tailwind HTML in an isolated root-level Vite playground importing `src/index.css`; two hard
authoring guardrails (literal classes; interactivity re-authored downstream). Fan-out-then-recommend
with the pin as a committed artefact (rendered HTML + durable `rationale.md` + captured content).
`agent-browser` as the model-judged visual gate. A taste-free Priority-Guide B&W content stage
before any visual exploration. Two brand inputs for copy (voice + derived messaging), with SB7 as a
default marketing-page skeleton. A sitemap stage that owns IA while ingesting marketing page-intent.
The framework consumes but never writes the sibling `.context/` trees; it keys context on subject
`wp-component-editor` while organizing its own deliverables by **target** (e.g. `website`,
`starterkit`).
