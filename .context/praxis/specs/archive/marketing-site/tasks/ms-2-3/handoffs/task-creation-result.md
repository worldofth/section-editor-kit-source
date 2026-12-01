# Task Creation Result — ms-2-3

## Task overview

- **ID**: ms-2-3
- **Title**: Lift + harden SiteHeader (mobile nav a11y + server-rendered active-route)
- **Phase**: 2 (component lift + hardening)
- **What it accomplishes**: Lifts the site header from the playground and hardens it out of the static design subset — a keyboard-accessible mobile nav with production `:focus-visible` and reduced-motion-gated disclosure, and server-rendered `aria-current="page"` active-route highlighting computed from `Astro.url.pathname` with zero JavaScript. First browser-validated task in the spec.

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml`.
- **Generator**: `templates/generator/general.md`, Mode-B self-contained-astro shape, with a Predecessor Output section that runtime-reads ms-2-2's handoff (where the rhythm block landed) and ms-2-1's handoff (element API). The hardening brief (mobile-nav a11y, server-rendered active-route) is layered on top of the lift with concrete acceptance criteria per the source's annotated backlog.
- **Evaluator**: `templates/evaluator/prompt.md`, Isolated Sub-Package profile, PLUS a browser phase **re-scoped from the base template's WP-admin assumptions to the Astro preview server** (`npm run build && npm run preview` of `dist/`): the WP login flow, `wce-config` slugs, docker `make up`, and `_sek_data` seeding are all explicitly declared inapplicable. Reduced-motion capture is set FIRST; screenshots use absolute paths; preview server stopped and confirmed via port-probe.
- **Documentation**: `templates/documentation/standard.md`.

## Validations rationale

`[marketing-type-check, marketing-build, browser]`. type-check + build confirmed in `config/commands.json`; `browser` is a validation flag (not a `commands.json` command) meaning an agent-browser road-test is required, matching the plan's call for a SiteHeader reality-test (mobile nav + active-route + reduced-motion). `marketing-test` excluded (header is outside the brand gate's `src/pages`/`src/content` scan). This corrects the create-tasks index default `[type-check, build, browser]` (generic root type-check/build) to the marketing-scoped tokens + browser.

## Prompt design choices

- **Rhythm-block boundary**: authored to lift SiteHeader WITHOUT the vertical-rhythm `is:global` block, since ms-2-2 relocated it to `global.css`. The generator runtime-reads ms-2-2's handoff to confirm placement, and the evaluator sweeps SiteHeader for the rhythm tokens (must be zero — no duplicate).
- **Plan-accuracy correction**: the survey confirmed there is no `determinism.css` import in SiteHeader (only a code comment mentions `determinism`); the prompt says so, so the generator doesn't hunt for a nonexistent import to drop.
- **Browser target correction**: the single most load-bearing evaluator adaptation is retargeting the browser phase from WP-admin to the static preview server — the base template's browser guidance would otherwise send the evaluator into a WordPress login loop against a site that doesn't exist for this deliverable.

## Concerns and risks

- **Sparse routes at Phase 2**: pages don't exist yet (Phase 3 assembles them), so `dist/` may contain only the placeholder index. The evaluator is told to verify the `aria-current` pathname logic against whatever routes `dist/` contains and to confirm the `/` exact-match handling, rather than assuming all four nav routes are built. Full multi-route active-route verification naturally recurs in Phase 3.
- **Checkbox-hack → accessible upgrade**: if the source mobile disclosure is a checkbox-hack, hardening it to a keyboard-operable, labelled control is the main judgment surface; the browser checkpoint (keyboard open/close + visible focus) is the net.
- Low deviation expectation (plan: plain Astro component, no specific lesson match).

## Post-review adjustment (ms-2-review authoring-review, finding P-1)

`dependencies` was changed from `[ms-2-1]` to `[ms-2-1, ms-2-2]` in `tasks/index.yaml`. This task's prompt asserts a hard sequencing relationship with ms-2-2 (it lifts SiteHeader WITHOUT the vertical-rhythm block that ms-2-2 relocated to `global.css`, and runtime-reads ms-2-2's handoff). Declaring the ms-2-2 edge makes the ordering robust (guaranteed by the dependency graph) rather than incidental (previously relying on list-position ordering + the runtime-read self-correcting a missing handoff).
