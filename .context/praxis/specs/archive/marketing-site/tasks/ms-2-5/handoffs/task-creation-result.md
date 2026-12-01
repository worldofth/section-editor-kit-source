# Task Creation Result — ms-2-5

## Task overview

- **ID**: ms-2-5
- **Title**: Lift signature/media sections; convert screenshots to astro:assets; port per-component motion
- **Phase**: 2 (component lift + hardening), last implementation task
- **What it accomplishes**: Lifts the seven signature/media sections (`ProductShowcase`, `LivePreview`, `StarterKitHero`, `MechanismSpine`, `CompareMatrix`, `ArticleHero`, `ArticleReadingBody`), moves the three product screenshots from `public/` absolute-path `<img>` to imported, build-optimized `astro:assets` `<Image>`, wires the shared Lightbox (ms-2-4) into `ProductShowcase`/`LivePreview`, and ports each component's `prefers-reduced-motion`.

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml`.
- **Generator**: `templates/generator/general.md`, Mode-B self-contained-astro shape, with a Predecessor Output section that runtime-reads ms-2-4's handoff for the Lightbox trigger contract (the load-bearing dependency) and ms-2-1's handoff for element API.
- **Evaluator**: `templates/evaluator/prompt.md`, Isolated Sub-Package profile, browser phase re-scoped to the Astro preview server (one media-section spot-check: screenshot renders, enlarge opens the lightbox, reduced-motion suppressed), plus a must-be-zero sweep for residual absolute `/screenshots/` paths.
- **Documentation**: `templates/documentation/standard.md`.

## Validations rationale

`[marketing-type-check, marketing-build, browser]`. type-check + build confirmed in `config/commands.json`; `marketing-build` specifically validates the `astro:assets` image imports (bad import path → build failure). `browser` (validation flag) drives the media-section + lightbox spot-check. `marketing-test` excluded (sections outside the brand gate's `src/pages`/`src/content` scan). Corrects the create-tasks index default `[type-check, build, browser]` to the marketing-scoped tokens + browser.

## Prompt design choices

- **Lightbox contract consumption**: the wiring depends on the actual `data-*` trigger scheme ms-2-4 shipped, so the prompt mandates a runtime-read of ms-2-4's handoff and forbids inventing an attribute scheme — closing the cross-task contract seam.
- **astro:assets conversion as an acceptance bar**: the prompt requires zero residual absolute `/screenshots/` paths after the task, and the evaluator runs a self-signalling must-be-zero sweep. The three PNGs are copied into `src/assets/` (self-contained, committed).
- **Screenshots move, don't stay in public/**: per the plan gotcha ("screenshots move from public/ (absolute path) to src/assets/ (imported) for optimization; update every reference").

## Concerns and risks

- **Cross-task contract seam (ms-2-4 → ms-2-5)**: the highest-risk seam in the phase — a mismatch between the Lightbox trigger contract ms-2-4 shipped and what ms-2-5 wires. Mitigated by the mandated runtime-read + the evaluator's attribute cross-check against ms-2-4's handoff.
- **Probe-then-revert for the browser spot-check**: pages aren't assembled until Phase 3, so both generator and evaluator exercise a media section via a throwaway probe page and revert it. Full page-context verification recurs in Phase 3 (ms-3-1/ms-3-2 assemble these sections onto real routes).
- Low deviation expectation (plan: plain Astro components, no specific lesson match); `astro:assets` is standard Astro, first use in this tree but well-documented.

## Post-review adjustment (ms-2-review authoring-review, finding P-1)

`dependencies` was changed from `[ms-2-4]` to `[ms-2-1, ms-2-2, ms-2-4]` in `tasks/index.yaml`. This task composes ms-2-1 elements, consumes ms-2-2's `global.css` vertical-rhythm layer, and wires ms-2-4's Lightbox trigger contract; declaring all three edges makes the ordering robust rather than relying on list-position + runtime-read self-correction. The load-bearing seam (ms-2-4's `data-*` contract) is unchanged — still consumed via the mandated runtime-read of ms-2-4's handoff.
