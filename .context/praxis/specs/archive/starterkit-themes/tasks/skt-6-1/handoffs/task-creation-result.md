# Task Creation Result — skt-6-1

## Task overview

- **ID / title:** skt-6-1 — "Scaffold the classic theme + plain-PHP render loop + helpers; live preview conformance test"
- **Phase:** 6 (Classic PHP starter kit — the live conformance crucible for the Phase 3 preview refactor)
- **What it accomplishes:** Stands up a NEW classic (non-Blade) PHP theme at `site/web/app/themes/fieldwork-classic/` — the plain-PHP twin of the Phase 5 Blade `fieldwork` kit — with a visible plain-PHP render loop, the render-mode flip, the five helpers, build-optional shipped Tailwind assets, config discovery + the twelve-handle allowlist, and its icon sprite. It is simultaneously the first live exercise of the Phase 3 theme-agnostic preview path, so it drives agent-browser preview against the classic theme and fixes latent preview/plugin bugs in scope. The twelve section templates are authored downstream (skt-6-2 … skt-6-5); skt-6-1 leaves them an activatable, preview-conformant theme.

## Template catalogue patterns referenced

- **Base:** `templates/base/standard-pipeline.yaml` (generator → evaluator → documentation).
- **Generator:** `templates/generator/general.md`, **adapted**. Structure clones skt-5-1 (the Sage scaffold, the direct analog) but re-points it at plain-PHP idiom and adds the Phase 3 conformance responsibility skt-5-1 lacked. No combining — a single template adapted.
- **Evaluator:** `templates/evaluator/prompt.md`, **adapted** — default TS checks stripped from the base and reintroduced as a conditional gate keyed to whether an in-scope fix touched `.ts/.tsx`; php-test (both suites) + agent-browser preview conformance kept; `{working-directory}` substituted literally.
- **Documentation:** `templates/documentation/deviation.md` — chosen because this is the most deviation-prone task in the spec (a scaffold with genuine design latitude PLUS a live conformance pass that fixes latent bugs in scope).

## Validations rationale

- **php-test** — included. Regression guard AND the surface for any in-scope plugin fix. Both free + premium suites must run (`premium-suite-default-test`); confirmed `make test` exists in `commands.json`.
- **lint-config** — included (added in the Phase-6-review fix for M1). Validates `.sek.yml` + the post-type config (`lint:config`'s post-type glob reaches `fieldwork-classic/config/post-types`) and — once the generator extends the block-pass glob to the classic `blocks/` tree — the section-config tree for the downstream tasks. The generator closes the Phase-5-flagged glob gap by extending `package.json`'s `lint:config` block glob (bounded tooling deviation). Confirmed `lint:config` in `commands.json`.
- **browser** — included. agent-browser (not Playwright) is the live-preview conformance gate on the free site (`live-user-reproductions-belong-to-agent-browser-not-playwright`).
- **Conditional TS gate (type-check/lint/test/build)** — NOT in the base validations array, but the evaluator runs it when a generator deviation touched `.ts/.tsx`, with the bundle-rebuild freshness check. This hedges the discovery-first path (a preview-bug fix that lands in the editor bundle) without spuriously invoking TS checks on a PHP/theme-only run. All commands confirmed present in `commands.json`.
- Validations array written to `tasks/index.yaml`: `[php-test, lint-config, browser]` (lint-config added in the Phase-6-review M1 fix).
- **Dependencies** (Phase-6-review L2 fix): extended to `[skt-1-3, skt-3-3, skt-4-3, skt-5-6]` — adds the explicit Phase 1 dependency to match the plan's "Phase 1, 3, 4, 5"; skt-1-3 is already passed, so scheduling is unaffected.

## Prompt design choices

- **One static context file** (`generator/phase-3-preview-contract.md`): the plugin-side classic-branch API surface verbatim. High-signal and easy to get wrong (filter name/normalisation, the `($__file,$data,$sekAttr)`-only closure scope, the `_sek_data`-not-shared full-page difference, the literal `</body>` injection anchor, the five-part traversal gate, current file:line of each seam). Everything else referenced inline (`context: []` otherwise), matching skt-5-1.
- **Boundary framing** flips skt-5-1's plugin-off-limits rule: the plugin IS editable here as bounded in-scope preview-bug fixes recorded as Deviations; an architectural reshape is a stop-and-surface.
- **spec-assumption-verification catch:** the plan (project-plan.md:302) names a `sek_url` helper; the live `fieldwork` theme has none. The prompt instructs the generator to mirror `fieldwork`'s five helpers and NOT invent `sek_url` — reality over the plan's prediction.
- **Lessons** embedded by design, not by copy: the recursive-descent lesson (w5) drives the loop shape; discovery-first drives the in-scope-fix-as-deviation discipline; bundle-rebuild rides the conditional TS path with the skt-2-2 deterministic-hash sub-case; agent-browser-not-Playwright fixes the browser-gate tool.
- **Predecessor deviations threaded:** skt-3-3's `locateClassicTemplateFile` seam (full-page uses WP-native `locate_template`, not the gated resolver), the `fieldwork` `.gitignore` negation precedent, the `@tabler` outline-glyph resolve anchor, and the `@relume` `max-w` scale override.

## Concerns and risks

- **Deviation-heavy by design.** The plan budgets Phase 6 as the heaviest deviation phase; skt-6-1 is where the Phase 3 surgery first meets a real classic theme. A high deviation count is expected — the documentation prompt explicitly tells the doc step not to under-report to keep the number low, and to update the meta `deviation_tracking` block.
- **Scope breadth.** This is an 8hr scaffold + conformance task carrying five deliverable areas and four prescribed lessons. If the live conformance pass surfaces an architectural plugin bug (not a bounded fix), the generator is instructed to stop and surface rather than silently expand — watch for that in the handoff.
- **A5 (shipped assets) is a genuine unknown.** The build-optional/committed-assets path is the theme's distinguishing requirement and is reality-tested here for the first time; if committed assets prove insufficient the row stays Pending with the gap recorded.
- **Per-section classic branch is only partially exercised here.** With no blocks yet, the per-section `includeClassicTemplate` path gets its first real fragment-render exercise in skt-6-2 — skt-6-1's conformance is the full-page envelope + the loop mechanism against an empty section set (the correct outcome, mirroring skt-5-1).
