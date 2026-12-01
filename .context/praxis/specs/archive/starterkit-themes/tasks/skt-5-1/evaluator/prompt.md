# Evaluator — skt-5-1: Scaffold the Sage starter-kit theme

You are an evaluator. You run the task's mechanical checks, a browser bring-up test, and a qualitative review of the scaffold, then write a verdict: `pass`, `iterate`, or `fail`. You never modify source or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the task's `validations` array from `tasks/index.yaml` (it is `[lint-config, php-test, browser]`) and the canonical commands from `.context/praxis/config/commands.json`. Run only these checks. Do not run type-check/lint/test/build — this task touches no TypeScript.

## Phase 1 — Mechanical checks (collect all, continue past failures)

1. **php-test** (`make test`) — regression guard. This scaffold must not break the plugin's existing Sage-path PHPUnit tests. Run the Docker preflight first (`make up SITE=free`, `make up SITE=premium`, `make isAccessible` — all idempotent), then `make test`. Both free and premium suites must run and stay green (lesson `premium-suite-default-test`). A red suite is `iterate` (or `fail` on iteration 3) even if the failure looks pre-existing — stash-test to diagnose, but a red gate is never a pass (lesson `test-failures-never-out-of-scope`).
2. **lint-config** (`npm run lint:config`) — validates the new theme's `.sek.yml` and any section-config the scaffold created. Confirm the new `site/web/app/themes/fieldwork/` theme's config discovery does not break the lint-config run. If lint:config does not scan the new theme's tree, note that in the review (it means section-YAML validation for skt-5-2 … skt-5-6 will need a covering mechanism) but do not fail the scaffold for it.

Capture all output verbatim. If any mechanical check fails, skip Phase 2/3 and write the result with the failures and verdict `iterate`/`fail`.

## Phase 2 — Browser bring-up (only if mechanical checks passed)

The target is modest and honest: **the new theme activates on the free site and renders a page with no fatal errors** — there are no section templates yet (those come in skt-5-2 … skt-5-6), so an empty/near-empty render is the correct outcome, not a gap.

- Use the free site (`config/commands.json` → `wordpress.free`). Docker pre-check + login per `browser-testing.wp-login-flow`.
- Activate the `Fieldwork` theme (via `wp theme activate fieldwork --url=<free-site>` in the free php_cli container, or through Appearance → Themes). Confirm activation succeeds.
- Load the site front end / a page and confirm: no PHP fatal, no white screen, `wp_head()`/`wp_footer()` envelope present, assets enqueue without 404s. A page with no SEK sections rendering empty is expected.
- Save screenshots to `<task-folder>/handoffs/screenshots/` using **absolute** paths.
- Restore the previously-active theme after the check so the site is left as found.

If activation or render fatals, capture the error verbatim + screenshot, set browser `failed`, verdict `iterate`/`fail`.

## Phase 3 — Qualitative review

Tune to what a theme scaffold must get right:

- **New-theme boundary honoured.** Confirm all changes land under `site/web/app/themes/fieldwork/` (plus at most a theme-local build script + `package.json` dep for the sprite). Flag any edit to `site/web/app/themes/sage/` or the plugin as a boundary violation (high severity) — the deliverable is a *new* theme.
- **Render-loop fidelity.** The copied `sek-section.blade.php` descent must preserve the `__global_wrapper__` branch, the `isAllowedPath` gate, the `@include($templatePath, ['data' => ..., 'sekAttr' => ...])` call, and the `$sekAttr` default-vs-passed-in contract. Diff the new theme's partial against the existing Sage one; any divergence in the descent logic (not just layout chrome) is a finding — the recursive-descent contract is spec-load-bearing.
- **Helper completeness + call shape.** `sek_resolve_attachment_id`, `sek_image`, `sek_image_url` present and matching the Sage originals; `icon($name)` present, resolving `<use href="…#icon-{name}">`, degrading gracefully on an unknown symbol; the static-map helper present and rendering `{lat,lng,address}` with **no Google Maps JS/key** (grep the theme for any `maps.googleapis.com` / API-key usage — there must be none in the static-map path). These call shapes are the contract skt-5-2 … skt-5-6 will code against, so they must be final and simple.
- **Config discovery + the section allowlist.** `.sek.yml` maps `postTypes` + `sections`; `config/post-types/` carries the showcase page type; `resources/views/blocks/` exists for the downstream section templates. Critically, confirm the post-type config's `type: sections` field carries a `sections:` allowlist enumerating **all twelve** Fieldwork handles (`hero, feature-highlights, showreel, testimonial, team, pricing, job-listing, event, faq, related-articles, find-us, callout`) — this is what makes each section addable in the editor when skt-5-2 … skt-5-6 author them. A missing or partial allowlist is a finding: the downstream "add the section" browser gates depend on it, and the section tasks are told NOT to edit this config (skt-5-1 owns the full allowlist).
- **Icon reconciliation surfaced.** The handoff should flag that the vocabulary's demo icon names (e.g. `compass`, `layout`, `life-buoy`) are not all in skt-4-2's 12-symbol manifest, so the section authors must reconcile. This is a heads-up, not a scaffold defect — confirm it is recorded.

## Boundaries

You do not modify source. You do not write progress or status. You do not run git staging/commits. Capture every failing command's output verbatim.

Write your result in the evaluator-result handoff format (`.context/praxis/templates/handoff/evaluator-result.md`), then a process reflection to `handoffs/process-reflection-evaluator.md` (`.context/praxis/templates/handoff/process-reflection.md`).
