# Task Creation Result — ms-2-4

## Task overview

- **ID**: ms-2-4
- **Title**: Shared accessible dialog lightbox (replaces both checkbox hacks)
- **Phase**: 2 (component lift + hardening)
- **What it accomplishes**: Builds ONE shared, accessible screenshot lightbox as a reusable `Lightbox.astro` component using the native `<dialog>.showModal()` (free focus-trap / Escape / `::backdrop`), with real `<button>` triggers, backdrop-click dismiss, focus restore, alt-text labelling, and reduced-motion gating. It supersedes the two CSS checkbox-hack lightboxes in the playground design (home hero + `ProductShowcase`/`LivePreview`). Ships the component + a defined trigger contract only; ms-2-5 wires it into the media sections.

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml`.
- **Generator**: `templates/generator/general.md`, Mode-B self-contained-astro shape. This is a **from-scratch component build**, not a lift: the docs-site `lightbox.client.js` is a structural reference for the a11y mechanics (delegated clicks, aria-modal, Escape, focus restore), explicitly adapted to a component + native `<dialog>` instead of a JS-injected overlay. The prompt gives the generator latitude on internals while pinning a concrete accessibility contract.
- **Evaluator**: `templates/evaluator/prompt.md`, Isolated Sub-Package profile, browser phase re-scoped to the Astro preview server (open / focus-trap / Escape / backdrop / close-control / focus-restore / reduced-motion at 1280×900). Includes the throwaway-probe-then-revert pattern since no shipped page mounts the lightbox yet.
- **Documentation**: `templates/documentation/deviation.md` — chosen over `standard.md` because a from-scratch component with real design latitude is more likely to diverge; the deviation variant carries the deviation-recording + meta-counter machinery.

## Validations rationale

`[marketing-type-check, marketing-build, browser]`. type-check + build confirmed in `config/commands.json`; `browser` (validation flag) drives the required interactive a11y road-test the plan calls for. `marketing-test` excluded (component is outside the brand gate's `src/pages`/`src/content` scan). Corrects the create-tasks index default `[type-check, build, browser]` to the marketing-scoped tokens + browser.

## Prompt design choices

- **Trigger contract as a downstream API**: the prompt makes the `data-*` trigger scheme an explicit, documented output because ms-2-5 runtime-reads this handoff to wire the lightbox into `ProductShowcase`/`LivePreview`. Both the generator handoff and the documentation session record it.
- **Native-first accessibility**: the prompt pins `<dialog>.showModal()` as the core so focus-trap/Escape/backdrop come from the platform rather than hand-rolled JS — reducing the a11y surface area that can go wrong.
- **Probe-then-revert**: since no page mounts the lightbox at this phase, both generator and evaluator use a temporary probe page to exercise it in the browser, reverting it so only the component ships.

## Concerns and risks

- **Backdrop-dismiss on native `<dialog>`**: native `<dialog>` doesn't close on backdrop click by default; the small handler that adds it (click-target discrimination or a light-dismiss equivalent) is the most error-prone bit — the browser checkpoint covers it.
- **Deviation likelihood**: highest of the Phase-2 tasks (from-scratch build) — hence the deviation.md doc variant. The plan's Phase-2 note ("plain Astro components, no specific lesson match") still holds; no prescribed lesson.
- Depends only on ms-2-1 for optional element composition (close control); the real coupling is downstream (ms-2-5 consumes the trigger contract).
