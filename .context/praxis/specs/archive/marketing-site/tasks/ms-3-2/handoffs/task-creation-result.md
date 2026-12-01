# Task Creation Result — ms-3-2

## Task overview

- **ID**: ms-3-2
- **Title**: Assemble Starter kit, How it works, Compare
- **Phase**: 3 (page assembly + routing), second page-assembly task
- **What it accomplishes**: Composes three routes (`starter-kit.astro`, `how-it-works.astro`, `compare.astro`) from the hardened Phase-2 library, reproducing the canonical playground variants (`starter-kit/variant-c`, `how-it-works/variant-c`, `compare/variant-b`) under `BaseLayout`. Sheds each design's static-subset shell, re-points imports to the marketing tree, ports each page's inline page-owned parts, and wires any screenshot enlarger to the shared Lightbox trigger contract. Creating `/how-it-works` and `/compare` at those exact paths lights up SiteHeader's server-rendered active-route.

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml`.
- **Generator**: `templates/generator/general.md`, Mode-B self-contained-astro shape, with a Predecessor Output section carrying the same reality deltas as ms-3-1 (BaseLayout owns the Lightbox; relative imports only; media sections already emit their own trigger buttons) plus the active-route note (SiteHeader hardcodes `/how-it-works` + `/compare`).
- **Evaluator**: `templates/evaluator/prompt.md`, Isolated Sub-Package profile (marketing-type-check + marketing-test + marketing-build) plus a browser road-test of all three routes, with self-containment + residual-screenshot + no-second-Lightbox sweeps.
- **Documentation**: `templates/documentation/standard.md` (most mechanical of the three page tasks).

## Validations rationale

`[marketing-type-check, marketing-test, marketing-build, browser]` — same rationale as ms-3-1 (typed props/imports → type-check; real page copy in `src/pages` → the always-on voice gate; route compilation + any astro:assets import → build; visual + active-route + lightbox on real routes → browser). Expands the create-tasks index default (`[marketing-build, browser]`), human-confirmed, to hold the voice gate green continuously rather than deferring to Phase 4.

## Prompt design choices

- **One prompt, three pages, uniform discipline**: the three routes share the identical translation shape (shed shell → re-point imports → compose sections → port page-owned parts → wire lightbox), so a single generator prompt handles all three with per-page source references rather than three near-duplicate tasks.
- **Active-route is a deliverable side-effect made explicit**: the prompt states that creating `/how-it-works` and `/compare` at exactly those paths is what lights up SiteHeader's `aria-current`, and the evaluator verifies it on the live routes — closing the seam where a page authored at a slightly-off path (e.g. `/how_it_works`) would silently break active-state.
- **Reuse over re-implement for media**: the prompt directs the generator to compose the existing `LivePreview`/`ProductShowcase` media sections (which already emit trigger buttons + astro:assets) rather than re-implement enlargers, and only convert a genuinely page-owned inline screenshot if one exists.

## Concerns and risks

- **Low deviation expectation**: plain composition of already-hardened sections; the main variability is per-page page-owned parts and whether any page-owned screenshot needs converting.
- **Active-route path exactness**: the one real seam — a route authored at a path SiteHeader does not reference would silently fail active-state; mitigated by the explicit path callout + the evaluator's live active-route check.
- **Voice-gate over-trigger (A3 evidence)**: three pages of real copy may surface allowlist/rewording needs; recorded as running A3 context by the documentation step, closure reserved for Phase 4.

## Lessons prescribed

`[test-failures-never-out-of-scope]` (weight 5) — added at the Phase-3 authoring review so the downstream review's Lesson-Alignment step is non-vacuous. The discipline is already named verbatim in the generator/evaluator Verify sections (the always-on `marketing-test` voice gate is a fail-eligible mechanical check across all three new pages); the prescription makes the alignment explicit.
