# Research: Frontend Quality Floor and Expressive Budgets

Consolidated findings from four research agents run during `create-spec` Phase 2, plus the prior architecture analysis of the "Impeccable" AI design skill (Apache-2.0, at `/home/tom/projects/frontend-ai-examples/impeccable`). Supports `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md`.

## Source system: what Impeccable is

A stateless design-quality layer for AI coding agents — an evolution of Anthropic's `frontend-design` skill. Three assets matter for us: a deterministic detector (59 rules, no LLM/API key), a design hook that auto-runs it after UI edits, and a command vocabulary plus `PRODUCT.md`/`DESIGN.md` context with four modes (Persuade/Operate/Read/Experience). Our framework differs in kind: a stateful, convergent, human-in-the-loop workshop. The transferable value sits exactly where our framework is deliberately thin — a mechanical quality floor.

## 1. Detector feasibility — verdict: borrow-with-a-compiled-contract

The detector was run against a deliberately-bad hero fixture and caught fundamentals cleanly: WCAG contrast with computed ratios, gradient-text, gray-on-colour, tiny-text, cramped padding, zero-offset glow, bounce easing, purple-slop palette. Of 59 rules, 55 are system-agnostic (zero config); only 4 (`design-system-font/color/radius/font-size` drift) need a design manifest, and 3 of those are advisory.

Licensing/consumption: Apache-2.0; the npm package ships only `cli/` (not the skill tree); runtime deps are light pure-JS (`css-select`, `css-tree`, `domutils`, `fflate`, `htmlparser2`, `marked`); `puppeteer` is optional and not needed for file-based scanning. Correct invocations: `npx impeccable detect [--json] <path>`, the bin, or the `detect-antipatterns.mjs` export. JSON output is `{antipattern, name, description, severity, category, file, line, snippet}`; exit code equals the non-advisory failure count.

Two load-bearing gotchas: (1) never invoke from a deps-less checkout — it silently degrades to a two-rule regex subset; pin the npm package or vendor `cli/` with deps installed. (2) The light static-html engine only reads inline styles / `<style>` blocks and explicitly skips any value containing `var(`; our variants use external `playground.css` + brand-mapped utility classes + `var(--sek-*)`, so scanning the raw authored file sees almost nothing. The detector must run against the rendered/computed DOM (post-Tailwind), i.e. a flatten step that inlines computed styles before invoking.

The design-system manifest it reads is `DESIGN.md` with YAML frontmatter (own constrained subset: flat maps; `colors` accepts hex or `oklch()`; `typography.scale` a px→rem step map plus named roles; `rounded` a name→px map), optionally augmented by an `.impeccable/design.json` sidecar for tonal ramps. Resolution walks up from the scanned file to a project root, so a compiled `DESIGN.md`-equivalent generated from our tokens is the natural fit.

## 2. Brand artifact shapes — the compile source

Brand is keyed on subject `wp-component-editor`; machine artifacts live at `.context/brand/subjects/wp-component-editor/system/`: `tokens.json`, `voice.yaml`, `rules.json` (plus `llms.txt`/`llms-full.txt`, `index.md`).

`tokens.json` is DTCG v1 format, namespace `sek`, three-tier (primitives → semantic light/dark → component). Colours are stored as hex (`#RRGGBB`), CAM16/HCT-derived. Type ramp `sek.font.size` xs..5xl with line-height/tracking in `$extensions.brand`. Radii `sek.radius` = none/xs/sm/pill = 0/2/4/9999px, with a hard "no 6–16px middle band" rule. Motion tokens exist: `sek.motion.easing` (cubic-bezier arrays), `duration`, `stagger`. Critically, there are no spacing tokens by explicit decision — Tailwind's native scale is the spacing vocabulary; a contract must not fabricate a spacing set.

The compile pipeline is `scripts/generate-tokens.mjs` (`npm run generate:tokens`) → writes hexes back into `tokens.json` (surgical text replacement) and emits `src/styles/tokens.generated.css`. It already runs a two-layer WCAG AA gate (tone-delta + relative-luminance, 4.5:1) at generation time. Emitted CSS custom properties: `--sek-color-*` (primitives + semantic light only; dark is check-only, never emitted), `--sek-radius-*`, `--sek-font-*`, `--sek-ease-*`/`--sek-duration-*`/`--sek-motion-stagger-*`. Consumption is via brand-mapped Tailwind utility classes (`bg-primary`, `text-on-surface`, `rounded-sm`), through a shadcn `@theme inline` bridge in `src/index.css`, not raw `var(--sek-*)` (only ~11 raw usages in the app).

Freshness discipline: `scripts/check-tokens-freshness.js` recomputes in memory and diffs committed `tokens.json` + `tokens.generated.css`; exit-1 = stale, exit-2 = computation failed. A vitest test shells it. This mirrors the schema pipeline and is codified in lesson `schema-generation-invariant` with a dedicated praxis evaluator overlay `templates/evaluator/generative-artefact-pipeline-verification.md` (phases T0–T5) that already names "future generators." The compiled design-contract should clone this shape exactly.

Prose craft-floor material exists but is scattered: the four distilled principles in `sessions/distilled-principles-v1.md` ("The field is quiet; the moments earn their noise", etc.), `rules.json` component do/dont with `brandWeight` substrate/functional/expressive, the I1–I7 global invariants, and `voice.yaml`'s banned-vocabulary blocklist. No consolidated craft-floor artifact exists today — the contract is the missing compilation step.

## 3. Integration seams in the `design` route

The route runs four phases. Variants are authored in Phase 2 (`playground/{target}/{page}/{variant}.html`, each linking `../../playground.css`) — the seam for the per-variant budget declaration and direction-contract comment. The agent-browser visual gate runs in Phase 3 (`agent-browser set viewport 1280 800`; `set media reduced-motion`; per-variant direct-URL navigation `http://localhost:5173/{target}/{page}/{variant}.html`; screenshot; prose-compare to the human-selected reference; fix; re-screenshot; `agent-browser close`) — the seam for the detector call, per variant, between navigation and screenshot, running fine under determinism. The pin is written in Phase 4.

`playground/determinism.css` zeroes animation/transition/scroll unconditionally (`!important`, not gated on `prefers-reduced-motion`) and is imported unconditionally by `playground.css` — so a motion-measurement pass cannot observe motion while it is loaded and must be a separate non-deterministic pass outside the Phase 3 envelope.

Pin schema (four-source parity, `cross-source-schema-parity` weight 5): `meta.yaml` keys in order `page`, `altitude`, `variant-basis` (`in-box`|`out-of-box`), `interactivity-flags` (list), `provenance` (list); `rationale.md` sections "Why this one won" / "Tokens and decisions it embodies" / "Interactivity carried forward" / "Provenance". Hyphenation is load-bearing (never underscored). Evolve by adding a `budget-profile` key across all four sources in lockstep; templates + spec Data Models are canonical. Enrich-in-place on `variant-basis` (scalar → mapping) is higher-risk and rejected.

The design route already reads sibling brand context (`tokens.json`/`voice.yaml`/`rules.json`) read-only and may only propose token adjustments back to brand as a deferred soft feedback loop — the existing hook for the Phase 6 channel.

## 4. Motion measurement — lightest viable path

Impeccable's live mode is a human preview + HMR hot-swap pipeline; it performs zero quantitative motion measurement (grep confirmed no `getAnimations()`, `MediaRecorder`, `transitionend`, etc. in its live surface). Its detector flags bad motion idioms statically from source text (`bounce-easing` parses cubic-bezier overshoot `y<-0.1 || y>1.1`; `marquee`/`pulsing-dot` parse `@keyframes` bodies) — a slop linter, not a budget evaluator.

`agent-browser` (Playwright-backed) has the raw capability we need beyond static screenshots: `eval <js>` (call `document.getAnimations()`, read `effect.getTiming()`, `getComputedStyle`), `get styles`/`get box`, `record start/stop` (WebM), `trace`, `set media reduced-motion`, `wait --fn`, `scroll`/`scrollintoview`, `hover`/`click`/`focus` to trigger motion.

Three candidate approaches, lightest to heaviest: (1) `eval`-based `getAnimations()` motion manifest — deterministic, cheap, no injection/SSE; judges presence and declared magnitude (count, duration, easing, infinite loops, reduced-motion respect); can't judge perceived quality/fps. (2) multi-frame capture + perceptual diff with determinism off — proves motion renders and localizes it; non-deterministic, flakier. (3) WebM record + video/multimodal judge — closest to "watch it live", subjective, slowest. Recommendation adopted: Approach 1 as primary, Approach 2 (reduced-motion on/off diff) as an optional render-proof, Approach 3 deferred as a subjective delight tiebreak.

## Design decisions carried into the spec

The spine is a single generated dual-audience design-contract (detector frontmatter + model prose), cloning `generate:tokens`. The floor is the borrowed detector run against flattened rendered DOM at the Phase 3 gate, deps pinned. The budget layer is five expressive axes — `color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight` — chosen to stay orthogonal to the floor (contrast/legibility/a11y) and the wireframe (structure/grouping); out-of-box = maxed expressive budget with fundamentals intact. Motion is the `getAnimations()` manifest outside the determinism envelope. Nothing is deferred: the adversarial pre-read (fresh-context, sharpens-not-replaces the human) and the frontend→brand feedback loop are Phases 5 and 6.
