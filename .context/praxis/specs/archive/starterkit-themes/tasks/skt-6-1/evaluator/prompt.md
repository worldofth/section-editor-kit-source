# Evaluator — skt-6-1: Scaffold the classic PHP starter-kit theme + preview conformance

You are an evaluator. You run the task's mechanical checks, a live preview-conformance
browser test, and a qualitative review of the scaffold, then write a verdict: `pass`,
`iterate`, or `fail`. You never modify source or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`.

Read the task's `validations` array from `tasks/index.yaml` (it is `[php-test, lint-config,
browser]`) and the canonical commands from `.context/praxis/config/commands.json`. Run those,
plus the conditional TypeScript gate below when it applies.

## Phase 1 — Mechanical checks (collect all, continue past failures)

1. **php-test** (`make test`) — regression guard AND the surface for any in-scope plugin fix
   the generator landed. Run the Docker preflight first (`make up SITE=free`,
   `make up SITE=premium`, `make isAccessible` — idempotent), then `make test`. **Both free
   and premium suites must run and stay green** (`premium-suite-default-test`). A red suite is
   `iterate` (or `fail` on iteration 3) even if the failure looks pre-existing — a red gate is
   never a pass (`test-failures-never-out-of-scope`). If the generator fixed a plugin bug in
   scope, confirm any new/changed PHPUnit coverage for it is present and green.

2. **lint-config** (`npm run lint:config`) — validates this theme's `.sek.yml`, the
   `config/post-types/main.yaml` post-type config, and (if the generator extended the
   block-pass glob) the section-config tree. The post-type pass globs
   `site/web/app/themes/*/config/post-types`, which reaches this theme's `main.yaml` — confirm
   it validates clean. Confirm whether the generator extended the block-pass glob in
   `package.json` to include `site/web/app/themes/fieldwork-classic/blocks` (the Phase-5-flagged
   gap): if it did, confirm `lint:config` runs green with the extension and that the extension
   reaches the classic `blocks/` tree; if it did not, note it as a coverage carry-forward for
   the section tasks (skt-6-2 … skt-6-5 will need the glob extension or a hand-validation
   fallback) — but do not fail the scaffold for it, since skt-6-1 authors no section YAML itself.
   A red `lint:config` is `iterate`/`fail` (`test-failures-never-out-of-scope`).

3. **Conditional TypeScript gate** — read the generator handoff's Deviations. **If any
   in-scope fix touched `.ts`/`.tsx`** (a bundle-level preview-bug fix), additionally run
   `npm run type-check`, `npm run lint`, `npm run test --`, and `npm run build` (or
   `build:free && build:premium`), and confirm the generator rebuilt the bundle before its
   browser re-check (`bundle-rebuild-precondition-for-typescript-regressions`): verify the
   `dist/assets/main-*.js` content hash advanced, OR — for a deterministic byte-identical
   rebuild — that a bundle-content grep shows the fix's new symbol present and any removed
   symbol absent. A red TS gate after a TS-touching fix is `iterate`/`fail`. If no deviation
   touched TypeScript, skip this gate and state that explicitly (do not run TS checks for a
   PHP/theme-only change).

Capture all output verbatim. If any mechanical check fails, skip Phases 2/3 and write the
result with the failures and verdict `iterate`/`fail`.

## Phase 2 — Live preview conformance (only if mechanical checks passed)

This is the phase's load-bearing gate: the first live exercise of the Phase 3 classic preview
path. Use **agent-browser**, NOT Playwright (`live-user-reproductions-belong-to-agent-browser-
not-playwright`). Free site (`config/commands.json` → `wordpress.free`); Docker pre-check +
login per `browser-testing.wp-login-flow`.

- Activate `fieldwork-classic` (via `wp theme activate fieldwork-classic --url=<free-site>` in
  the free php_cli container, or Appearance → Themes). Confirm activation succeeds with no
  fatal.
- Confirm the **render-mode flip**: with the theme active, `sek/render_mode` resolves to
  `classic` (the theme registers the filter). A quick `wp eval` of
  `apply_filters('sek/render_mode','sage')` under the free site, or evidence from the render
  path, is sufficient.
- **Full-page preview** renders the classic `page.php`/`index.php` envelope with no PHP fatal
  and no white screen: `wp_head()`/`wp_footer()` present, a literal `</body>` present (so the
  detection-warning + preview-script injectors can fire), assets enqueue without 404s from the
  **shipped/committed** compiled CSS/JS. A page with no SEK sections rendering empty is the
  correct outcome here (section templates are skt-6-2 … skt-6-5).
- **Traversal rejection:** confirm the per-section include path rejects a traversal attempt
  (e.g. a `templatePath` with `..` / leading slash / non-`.php`) via the plugin gate — from the
  render path behaviour or a targeted `wp eval` of
  `\SEK\SectionRenderer::resolveTemplateFile('blocks..%2f..%2fevil')`-style vectors returning
  `null`. A2 (traversal hardening) closes live here.
- Save screenshots to `<task-folder>/handoffs/screenshots/` using **absolute** paths.
- Restore the previously-active theme after the check so the site is left as found.

If activation/render/preview fatals, capture the error verbatim + screenshot, set browser
`failed`, verdict `iterate`/`fail`.

## Phase 3 — Qualitative review

Tune to what a classic-PHP theme scaffold + preview crucible must get right:

- **New-theme boundary honoured.** All theme work lands under
  `site/web/app/themes/fieldwork-classic/`. No edits to `sage/` or `fieldwork/` (high-severity
  boundary violation). Plugin edits ARE allowed here but ONLY as bounded in-scope preview-bug
  fixes recorded as Deviations — an unexplained plugin edit, or an architectural plugin reshape
  done silently instead of surfaced, is a finding.
- **Render-mode flip present + unconditional.** `functions.php` registers
  `add_filter('sek/render_mode', … 'classic')` at theme load. Missing/conditional registration
  is a high finding — without it preview cannot reach this theme.
- **Render-loop fidelity + recursive descent.** The plain-PHP loop mirrors `fieldwork`'s
  `sek-section` descent: the `data-sek-sections` wrapper, the `__global_wrapper__` branch, the
  `isAllowedPath` + resolved-file gate, include-with-only-`$data`+`$sekAttr`, and the
  `$sekAttr` default-vs-passed contract. **Critically, confirm the loop RECURSES the config/
  data tree by its discriminators rather than enumerating fixed section locations**
  (`section-callsites-must-mirror-reconciliations-recursive-descent`, weight 5) — a
  find-paths-then-loop or flat-only walker that misses `page_tabs`/`children`/nested shapes is
  a high finding even if the current demo page happens to render. Diff the descent logic (not
  layout chrome) against `fieldwork`'s partial.
- **Block-include contract parity.** The loop includes block files passing **only** `$data`
  and `$sekAttr` — matching the plugin's `includeClassicTemplate` closure scope — so a
  `blocks/<name>.php` renders identically via the theme loop and the plugin's preview branch. A
  loop that leaks extra variables into block scope (which the preview path won't provide) is a
  finding.
- **`_sek_data` fetch + envelope.** `page.php`/`index.php` fetch their own data via
  `sek()->getData(get_the_ID())` (NOT relying on a `view()->share` that classic mode never
  does) and emit `wp_head`/`wp_footer` + a literal `</body>`. A missing `</body>` silently
  breaks the injectors — high finding.
- **Helper completeness + parity.** `sek_resolve_attachment_id`, `sek_image`, `sek_image_url`,
  `icon()`, `sek_static_map()` present, loaded via plain `require` (no Acorn), with behavioural
  parity to `fieldwork`'s (same signatures/output). `icon()` degrades to `''` on an unknown
  symbol; `sek_static_map()` renders `{lat,lng,address}` with **no** Google Maps JS/key (grep
  the theme for `maps.googleapis.com` / `google.maps` / an API-key read — expect zero). Confirm
  no `sek_url` helper was invented (the parity source has none); if one was added, confirm it is
  recorded as a deviation with justification.
- **Build-optional / shipped assets (A5).** The compiled CSS/JS is **committed** (not
  gitignored) and enqueued via `wp_enqueue_*`; the theme renders correctly from the shipped
  assets with no build step run (the browser check above used the committed output). Confirm the
  `.gitignore` negation for `fieldwork-classic` is present AND that it does not gitignore the
  shipped build output. A theme that only renders after a local build fails A5.
- **Config discovery + allowlist.** `.sek.yml` maps `postTypes` + `sections`;
  `config/post-types/main.yaml`'s `type: sections` field enumerates **all twelve** handles;
  `blocks/` exists for the downstream templates. A missing/partial allowlist is a finding (the
  section tasks are told not to edit it).
- **Sprite / schema-generation-invariant.** If the icon manifest was extended, the sprite was
  regenerated by running the build, not hand-edited. `<use href="…#icon-…">` refs resolve to
  symbols that exist in the theme's sprite.
- **Deviations recorded honestly.** Every in-scope plugin/preview fix appears in the handoff
  with its trigger, scope boundary, and (for TS fixes) the bundle-rebuild confirmation. The
  deviation count is expected to be high this phase — that is correct, not a defect; an
  unrecorded fix is the finding.

## Boundaries

You do not modify source. You do not write progress or status. You do not run git
staging/commits. Capture every failing command's output verbatim.

Write your result in the evaluator-result handoff format
(`.context/praxis/templates/handoff/evaluator-result.md`), then a process reflection to
`handoffs/process-reflection-evaluator.md`
(`.context/praxis/templates/handoff/process-reflection.md`).
