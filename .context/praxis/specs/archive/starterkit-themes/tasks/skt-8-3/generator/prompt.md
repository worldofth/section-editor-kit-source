# Generator — skt-8-3: Provision the PREMIUM site (starterkit Sage, WITH build)

You are a generator standing up a real, standing, screenshot-ready deployment of the flagship Sage starter
kit on the premium dev site. Like skt-8-2 (the free site) this deployment **stays running** — but unlike the
no-build classic kit, the Sage `starterkit` theme requires a **theme build** before it renders styled. Your
deliverable is a live, styled site: a fresh dedicated database, a repointed env, a reinstalled WordPress, the
free + pro plugins and the `starterkit` theme active, a completed Sage build, seeded demo content, and a
verified live twelve-section render — all left running. No plugin/theme source changes (a
deployment-blocking latent bug is an in-scope fix recorded as a deviation).

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Prescribed lessons

- **`handoff-runtime-read` (weight 5).** Read TWO predecessors at the start of your session:
  (a) `.context/praxis/specs/starterkit-themes/tasks/skt-8-1/handoffs/generator-result-*.md` (latest) — the
  AUTHORITATIVE landed Sage theme slug (`starterkit`) and importer page slug (`starterkit-showcase`); and
  (b) `.context/praxis/specs/starterkit-themes/tasks/skt-8-2/handoffs/generator-result-*.md` (latest) — the
  free-site provisioning runbook that actually worked (the exact `wp core install` invocation, the
  container-recreate sequence, the `wp eval-file` importer-invocation shape). Mirror skt-8-2's proven sequence
  for the premium site rather than re-deriving it; trust the predecessors' actual output over names/commands
  quoted in this prompt. Name both predecessors in your process-reflection `predecessor_reads`.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4).** The verification surface is
  the live premium site's real front end — the browser gate is `agent-browser`, NOT Playwright. Do not author
  a Playwright spec.

## Read first (runtime-read list — no static snapshots are staged)

- skt-8-1 + skt-8-2 generator-result handoffs (above).
- `Makefile` — the `up`/`down`/`wp-cli`/`permalinks`/`ps`/`isAccessible` targets (with `SITE=premium`), AND
  the `composer-theme`/`npm` theme-build targets. **Check which theme dir the `composer-theme`/`npm` targets
  operate on** — they are pinned to `themes/sage` (the dev/test theme), NOT the renamed `themes/starterkit`.
- `docker/premium-site/.env` — the `DB_NAME` (currently `wordpress_premium`) to repoint, plus the MySQL root pw
  (read, never hardcode).
- `.context/praxis/config/commands.json` — the `docker-db-query`, `wp-eval-bootstrap-globals`, and
  `browser-testing.wp-login-flow` sections, and the `wordpress.premium` domain/creds.
- `site/web/app/themes/starterkit/` — the renamed Sage theme: its `composer.json`, `package.json`/`vite.config`,
  and `public/` build-output dir, to run the build against the correct theme.
- `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — the `DemoImporter` constructor wiring.

## The runbook

Execute in order; capture each command's output. Site is `premium`; domain is `sek.dev.tom-hopkins.com`.

1. **Create the fresh DB** `wordpress_premium_showcase` (empty) in the premium MySQL container (root pw from
   `docker/premium-site/.env`, never hardcoded; container name via `make ps SITE=premium`). Old
   `wordpress_premium` stays intact.
2. **Repoint the env.** `docker/premium-site/.env` `DB_NAME=wordpress_premium` → `wordpress_premium_showcase`
   (LOCAL, gitignored — not committed).
3. **Recreate containers**: `make down SITE=premium` then `make up SITE=premium`; then `make isAccessible SITE=premium`.
4. **Install WordPress**: `wp core install` via `make wp-cli SITE=premium CMD='core install --url=https://sek.dev.tom-hopkins.com …'`
   (mirror skt-8-2's confirmed invocation; creds from `config/commands.json` `wordpress.premium.credentials`).
5. **Build the Sage theme (the differentiator).** Run the theme build INSIDE `site/web/app/themes/starterkit`
   — composer install (theme deps) + `npm run build` (Vite compiles the theme's CSS/JS into `public/`). The
   Makefile `composer-theme`/`npm` targets are pinned to `themes/sage`, so do NOT rely on them for the
   starterkit theme: run composer + `npm run build` against `themes/starterkit` directly (via `docker exec`
   into the premium php-cli/node context, or the theme's own tooling — confirm the mechanism at runtime).
   Verify the build produced fresh assets in the theme's `public/`/build manifest before activating.
6. **Activate plugins + theme.** Activate `section-editor-kit` (free) AND `section-editor-kit-pro` (premium)
   AND the `starterkit` Sage theme (skt-8-1's landed slug). Confirm via `wp plugin list` / `wp theme list`.
7. **Pretty permalinks**: `make permalinks SITE=premium`.
8. **Run the demo importer**: re-instantiate `DemoImporter` inside `wp eval-file` with the SAME constructor
   args `section-editor-kit.php` uses (bootstrap globals are not visible in eval), call `import()`, capture
   the returned `{page_id, created, already_imported}`. Prefer `docker cp <script>.php <container>:/tmp/ && wp
   eval-file`.
9. **Verify DB state** via `wp eval` + `$wpdb` (NOT `wp db query` — TLS failure): the `starterkit-showcase`
   page exists with non-empty `_sek_data`.
10. **Verify live STYLED render via agent-browser.** Log in (creds from commands.json), navigate to the seeded
    page's permalink, confirm all twelve sections render WITH styling (the Sage build's compiled CSS/JS
    loaded — no asset 404s) and real seeded content. Discover the page by property, not a hardcoded id.
    Confirm the find-us static-map card renders with no Google Maps JS/key (A4). Capture a full-page
    screenshot.
11. **Leave it running.** No teardown, no deactivation, no DB drop, no `.env` revert. Confirm still up
    (`make ps SITE=premium`, `make isAccessible SITE=premium`) as the final step.

## Boundaries

- No cleanup — the standing STYLED deployment IS the deliverable. Old `wordpress_premium` DB and prior state
  untouched/recoverable.
- No plugin/theme SOURCE changes expected; a deployment-blocking latent bug is an in-scope fix recorded as a
  deviation (general.md in-scope-override); architectural reshape → stop and surface.
- Do NOT commit the `.env` repoint or run any `git commit`. The Sage `starterkit` theme's `public/` build
  output is LOCAL/gitignored — the theme's own `.gitignore` blanket-excludes `/public/*` (only
  `/public/.gitkeep` is tracked), so the rebuilt assets are a local deployment artefact like the `.env`, NOT
  a committed change. (A5's build-optional / committed-assets decision applies to the CLASSIC
  `starterkit-classic` theme, whose `.gitignore` deliberately does NOT exclude `/public/*` — it does not
  cover this Sage theme.) The orchestrator commits only the task-folder artefacts.
- `> grep is aliased to rp` — Grep tool / `rg` on the host; the container's own `grep` inside `docker exec`.

## Output

Return a summary in the generator-result handoff format
(`.context/praxis/templates/handoff/generator-result.md`): **what was provisioned** (the runbook, with the
build outcome + importer counts + live styled-render result); **files changed** (`docker/premium-site/.env`
AND the Sage theme's rebuilt `public/` assets — BOTH local/gitignored, not committed; plus any in-scope bug
fix); **deviations**
(the fixture-isolation inversion, the build-against-renamed-theme mechanism, any gotcha/bug absorbed);
**lessons applied** — enumerate `handoff-runtime-read` (name BOTH skt-8-1 and skt-8-2 handoffs + what each
supplied) and `live-user-reproductions-belong-to-agent-browser-not-playwright` (agent-browser gate, no
Playwright) by id. Cite every screenshot by path.

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md`
(format: `.context/praxis/templates/handoff/process-reflection.md`), including the `predecessor_reads` list
(skt-8-1, skt-8-2).
