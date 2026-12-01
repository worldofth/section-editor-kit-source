# Task Creation Result — ms-3-1

## Task overview

- **ID**: ms-3-1
- **Title**: Assemble Home at /
- **Phase**: 3 (page assembly + routing), first page-assembly task
- **What it accomplishes**: Composes the Home route (`marketing-site/src/pages/index.astro`) from the hardened Phase-2 component library, reproducing the playground editorial home design (`home/designs/design-c.astro`) under the shared `BaseLayout`. Sheds the design's static-subset shell (own `<!doctype>`/`<head>`/Google-Fonts `@import`/`playground.css`), ports the inline asymmetric hero + entrance motion, replaces the checkbox-hack hero enlarger with the ms-2-4 `data-lightbox-full` trigger button, re-copies + converts the split-pane hero screenshot (deleted by ms-2-review L1) to `astro:assets`, and builds `ArticlesTeaser` into the page (its hide is ms-3-3's single-flag job).

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml`.
- **Generator**: `templates/generator/general.md`, Mode-B self-contained-astro shape (empty `context[]` + runtime-read list), with a Predecessor Output section that runtime-reads the ms-2-* handoffs but hard-states the three load-bearing reality deltas (BaseLayout owns the Lightbox; the split-pane PNG was deleted and must be re-copied; relative imports only).
- **Evaluator**: `templates/evaluator/prompt.md`, Isolated Sub-Package profile (marketing-type-check + marketing-test + marketing-build) plus a browser road-test of `/` against the Astro preview server, with must-be-zero sweeps for residual absolute `/screenshots/` paths and checkbox-hack remnants and a no-second-Lightbox check.
- **Documentation**: `templates/documentation/deviation.md`.

## Validations rationale

`[marketing-type-check, marketing-test, marketing-build, browser]`. All four confirmed in `config/commands.json`. This EXPANDS the create-tasks index default (`[marketing-build, browser]`), a deliberate human-confirmed correction:

- `marketing-type-check` — the page passes typed props to `BaseLayout` and imports typed components; `astro check` catches prop/import type errors `astro build` does not.
- `marketing-test` — the always-on voice gate scans `src/pages` (this file) and reads whole files including comments. Real page copy lands here, so the gate must stay green as it does. The DEEP editorial reshaping stays in Phase 4 (ms-4-1); this task only holds the gate mechanically green (em-dash substitution, reword bare banned terms, per-line `block` allowlist entries) — the same discipline every Phase-2 lift applied. Keeping `marketing-test` here honours `test-failures-never-out-of-scope` (weight 5) and the spec's "gate runs in CI from Phase 1 onward" posture rather than letting the suite go red until Phase 4.
- `marketing-build` — validates the `astro:assets` hero screenshot import (a bad path fails the build) and that the route compiles.
- `browser` — road-tests `/` on the preview server (hero render, lightbox open/Escape/focus-restore, active-route, reduced-motion).

## Prompt design choices

- **Reality over stale handoff prose**: the generator is told explicitly that BaseLayout owns the single `<Lightbox/>` (ms-2-review M1) and that the ms-2-5 "each section mounts its own Lightbox" text is stale — the page mounts none and emits only trigger buttons. This closes the highest-risk seam (a page double-mounting the dialog or inventing an attribute scheme).
- **Split-pane screenshot re-copy as an explicit deliverable**: because ms-2-review L1 deleted the unreferenced split-pane PNG, the prompt names the canonical source (`playground/public/screenshots/editor-live-preview-split-pane.png`) and mandates re-copy + astro:assets conversion + zero residual absolute paths, mirroring `ProductShowcase.astro`'s existing pattern.
- **ArticlesTeaser built but not pre-hidden**: the prompt forbids introducing any hide flag here, reserving the single `SHOW_ARTICLES` toggle for ms-3-3 so the article-hide mechanism lands in exactly one place.
- **Voice-gate discipline embedded**: the Verify section spells out the mechanical-green posture (ASCII dash substitution, reword bare banned terms, per-line allowlist for genuine Tailwind `block` collisions) and explicitly scopes the deep editorial pass to Phase 4, so the generator does not over-reach into Phase-4 work while still keeping the gate green.

## Lessons prescribed

`[test-failures-never-out-of-scope]` (weight 5) — added at the Phase-3 authoring review so the downstream review's Lesson-Alignment step is non-vacuous. The discipline is already named verbatim in the generator/evaluator Verify sections (the always-on `marketing-test` voice gate is a fail-eligible mechanical check, never passed-through); the prescription makes the alignment explicit.

## Concerns and risks

- **Deviation surface (expected)**: the split-pane re-copy and page-owned hero lift are genuine adaptation points; the documentation step uses the deviation variant so these are recorded, not smoothed over.
- **Voice gate over-trigger (A3 evidence)**: this is the first task landing substantial real page copy; the generator may need allowlist entries or rewordings. That evidence feeds A3's eventual closure at the Phase-4 editorial pass — documentation records it as running context, not a premature closure.
- **Browser road-test is now against a real route** (unlike Phase 2's throwaway probe pages), so it doubles as the first real assembled-page reality-test ahead of the Phase-3 review's Appendix A.
