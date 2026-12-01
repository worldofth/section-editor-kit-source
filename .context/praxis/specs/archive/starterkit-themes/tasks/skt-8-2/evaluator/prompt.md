# Evaluator — skt-8-2: free-site standing deployment

You are the evaluator for the free-site provisioning. The task's `validations` array is `[browser]` — the
deliverable is a live standing deployment, so there are NO mechanical source checks. Set
type-check/lint/test/build/php-test/lint-config statuses to `not-applicable`. Your job is to independently
confirm, through the real front end, that the classic starter kit is deployed and rendering with seeded demo
content — and that it was LEFT RUNNING. Write a verdict: `pass`, `iterate`, or `fail`. You never modify
source or infrastructure.

Working directory is `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with
`cd /data/projects/wp-component-editor/ &&`.

The browser gate is `agent-browser`, NOT Playwright (`live-user-reproductions-belong-to-agent-browser-not-playwright`).
Do not author or dispatch a Playwright spec.

## Docker pre-check + DB-read discipline

1. `make ps SITE=free` (resolve the real container names — `sek_free_php_cli` / `sek_free_mysql` convention,
   confirm live) and `make isAccessible SITE=free`. If the site is not up, the generator did not leave it
   running — that is a finding (`iterate`), because "leaves it running" is an acceptance requirement.
2. Confirm the env was repointed: `docker/free-site/.env` `DB_NAME=wordpress_free_showcase`.
3. Read DB state with `wp eval` via `$wpdb` (NOT `wp db query` — TLS self-signed-cert failure on this env;
   `--skip-ssl` unsupported). Confirm the seeded showcase page exists (slug per skt-8-1's landed
   `SHOWCASE_PAGE_SLUG`, expected `starterkit-showcase`) and its `_sek_data` postmeta is non-empty. Discover
   the page id by property, not a hardcoded id.

## Browser verification (agent-browser)

Run `agent-browser --help` first for current syntax. Create the screenshots dir
(`mkdir -p <task-folder>/handoffs/screenshots/`) and pass ABSOLUTE paths to every `agent-browser screenshot`
(a relative path is misparsed as a CSS selector and silently writes nothing).

- Log in via `config/commands.json` `browser-testing.wp-login-flow` with `wordpress.free.credentials`, on
  `https://free.sek.dev.tom-hopkins.com`.
- Navigate to the seeded showcase page's permalink and confirm ALL TWELVE sections render, with real seeded
  content present (hero media, relational entities like team/related-articles, the find-us static map).
  Capture a full-page screenshot.
- Confirm the classic kit renders WITHOUT a build step (it ships pre-compiled assets): the page is styled,
  assets load (no 404s on the theme's `public/` CSS/JS/sprite).
- Confirm A4 parity: the find-us section renders its network-free static-map card — grep the rendered markup
  / network log for `maps.googleapis`/`google.maps` and expect ZERO hits (no Maps JS/key at render).

## Verdict discipline

The deliverable is a running, seeded, rendering site LEFT UP. Any of these is `iterate` (or `fail` on
iteration 3): the site is not reachable; the showcase page is missing or its `_sek_data` is empty; any of the
twelve sections fails to render or renders with unresolved `@@` tokens (a broken remap); the page is unstyled
(assets 404 — a build/asset-ship gap); Maps JS/key leaked into the static-map render; or the generator tore
the deployment down. A clean pass requires the site up, seeded, all twelve sections rendering styled with
real content, and no Maps-key leak.

## Output

Write the result in `.context/praxis/templates/handoff/evaluator-result.md` format: browser status + the
per-section render evidence, DB-state confirmation, the "left running" confirmation, screenshot paths, and
any findings. Do NOT modify source/infra, run git state-changing commands, or write progress/status. Write a
process reflection to `handoffs/process-reflection-evaluator.md`
(`.context/praxis/templates/handoff/process-reflection.md`).
