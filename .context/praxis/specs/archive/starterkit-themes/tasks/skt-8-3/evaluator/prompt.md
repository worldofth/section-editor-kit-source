# Evaluator — skt-8-3: premium-site standing STYLED deployment

You are the evaluator for the premium-site provisioning of the flagship Sage kit. The `validations` array is
`[browser]` — the deliverable is a live standing STYLED deployment, so there are NO mechanical source checks
(set type-check/lint/test/build/php-test/lint-config to `not-applicable`). Independently confirm, through the
real front end, that the Sage starter kit is deployed, BUILT (styled), rendering with seeded demo content,
and LEFT RUNNING. Write a verdict: `pass`, `iterate`, or `fail`. You never modify source or infrastructure.

Working directory is `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with
`cd /data/projects/wp-component-editor/ &&`. The browser gate is `agent-browser`, NOT Playwright.

## Docker pre-check + DB-read discipline

1. `make ps SITE=premium` (resolve real container names — `sek_premium_php_cli` / `sek_premium_mysql`,
   confirm live) and `make isAccessible SITE=premium`. Site not up ⇒ the generator did not leave it running ⇒
   finding (`iterate`); "leaves it running" is an acceptance requirement.
2. Confirm `docker/premium-site/.env` `DB_NAME=wordpress_premium_showcase`.
3. Confirm plugins + theme: `wp plugin list` shows `section-editor-kit` AND `section-editor-kit-pro` active;
   `wp theme list` shows `starterkit` (skt-8-1's landed Sage slug) active.
4. Read DB state via `wp eval` + `$wpdb` (NOT `wp db query` — TLS self-signed-cert failure; `--skip-ssl`
   unsupported): the seeded `starterkit-showcase` page exists with non-empty `_sek_data`. Discover the page
   id by property.

## Build-freshness check (the premium differentiator)

Unlike the no-build classic site, the Sage `starterkit` theme MUST have been built or it renders unstyled.
Confirm the theme's compiled assets exist and are fresh in `site/web/app/themes/starterkit/public/` (or the
theme's build-manifest dir — confirm the path from the theme's `vite.config`/`package.json`). A missing or
stale build manifest means step 5 of the runbook did not run against the renamed theme (the Makefile
`composer-theme`/`npm` targets are pinned to `themes/sage`) — that is a finding, because the front end will
render unstyled.

## Browser verification (agent-browser)

`agent-browser --help` first. `mkdir -p <task-folder>/handoffs/screenshots/`; pass ABSOLUTE paths to every
`agent-browser screenshot` (a relative path is misparsed as a CSS selector and writes nothing).

- Log in via `config/commands.json` `browser-testing.wp-login-flow` with `wordpress.premium.credentials`, on
  `https://sek.dev.tom-hopkins.com`.
- Navigate to the seeded showcase page's permalink; confirm ALL TWELVE sections render WITH STYLING (the Sage
  build's compiled CSS/JS loaded — check the network log for the theme's `public/`/build assets returning 200,
  no 404s) and with real seeded content. Capture a full-page screenshot. Unstyled render (raw HTML, missing
  Tailwind classes taking effect, asset 404s) is a finding — it means the build did not land.
- Confirm A4: the find-us static-map card renders network-free — grep rendered markup / network log for
  `maps.googleapis`/`google.maps`, expect ZERO hits.

## Verdict discipline

A clean pass requires: site up and left running; free + pro plugins + `starterkit` theme active; the theme
BUILT (fresh compiled assets, styled render, no asset 404s); the `starterkit-showcase` page seeded with
non-empty `_sek_data`; all twelve sections rendering with real content and no unresolved `@@` tokens; no Maps
JS/key leak. Any of: site down/torn-down, unstyled render / missing build, missing or empty seeded page, a
section failing to render, or a Maps-key leak ⇒ `iterate` (or `fail` on iteration 3).

## Output

Write the result in `.context/praxis/templates/handoff/evaluator-result.md` format: browser status + the
per-section STYLED render evidence, the build-freshness confirmation, DB + plugin/theme-active confirmation,
the "left running" confirmation, screenshot paths, and any findings. Do NOT modify source/infra, run git
state-changing commands, or write progress/status. Write a process reflection to
`handoffs/process-reflection-evaluator.md` (`.context/praxis/templates/handoff/process-reflection.md`).
