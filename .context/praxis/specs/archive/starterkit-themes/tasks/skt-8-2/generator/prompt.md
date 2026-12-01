# Generator — skt-8-2: Provision the FREE site (starterkit-classic, no build)

You are a generator standing up a real, standing, screenshot-ready deployment of the no-build classic
starter kit on the free dev site. Unlike Phases 5-7 (which activated a theme, verified, and tore everything
down for fixture isolation), **this deployment stays running** — a standing showcase is the goal. Your
deliverable is a live site, not source code: you create a fresh dedicated database, repoint the site's env,
reinstall WordPress, activate the classic kit, seed the demo content, and verify the twelve-section showcase
renders live through the real front end. No plugin/theme code changes — if you find a bug that blocks the
deployment, that is an in-scope fix (record it as a deviation), but the task's deliverable is the running site.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Prescribed lessons

- **`handoff-runtime-read` (weight 5).** skt-8-1 just renamed the classic theme to `starterkit-classic` and
  the importer's showcase page slug to `starterkit-showcase`. Read
  `.context/praxis/specs/starterkit-themes/tasks/skt-8-1/handoffs/generator-result-*.md` (latest iteration)
  at the start of your session for the AUTHORITATIVE landed names — the theme directory slug you activate and
  the page slug the importer creates. Trust skt-8-1's actual output over any name quoted in this prompt; if
  skt-8-1 landed different names, use those. Name skt-8-1 in your process-reflection `predecessor_reads`.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4).** The verification surface
  is the live free site's real front end — the browser gate is `agent-browser`, NOT Playwright. Do NOT author
  a Playwright spec in this task. If a synthetic regression spec is wanted it is a separate downstream task.

## Read first (runtime-read list — no static snapshots are staged)

- skt-8-1's generator-result handoff (above) — landed theme slug + page slug.
- `Makefile` — the provisioning targets: `up`/`down` (with `SITE=free`), `wp-cli SITE= CMD=`, `permalinks SITE=`,
  `ps`, `isAccessible`, `up-all`. Confirm exact target names/args live; they are the canonical wrappers.
- `docker/free-site/.env` — the `DB_NAME` (currently `wordpress_free`) you will repoint, plus the MySQL root
  password (for the mysql-direct fallback — read it, never hardcode it).
- `.context/praxis/config/commands.json` — the `docker-db-query`, `wp-eval-bootstrap-globals`, and
  `browser-testing.wp-login-flow` sections (the gotchas + login flow), and the `wordpress.free` domain/creds.
- `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — the `DemoImporter` constructor wiring
  (the exact constructor args the bootstrap passes), needed to re-instantiate the importer inside `wp eval-file`.

## The runbook

Execute in order; capture each command's output. Site is `free`; domain is `free.sek.dev.tom-hopkins.com`.

1. **Create the fresh DB.** Create an empty database `wordpress_free_showcase` in the free site's MySQL
   container (via the mysql container with the root pw from `docker/free-site/.env` — never hardcode it;
   resolve the container name via `make ps SITE=free`). The old `wordpress_free` DB stays intact in the same
   volume — do not drop it.
2. **Repoint the env.** Edit `docker/free-site/.env` `DB_NAME=wordpress_free` → `DB_NAME=wordpress_free_showcase`.
   This is a LOCAL deployment change (`.env` is gitignored — it will not and should not be committed).
3. **Recreate containers** so the new DB_NAME takes effect: `make down SITE=free` then `make up SITE=free`
   (recreates the containers against the repointed env). Then `make isAccessible SITE=free`.
4. **Install WordPress** into the empty DB: run `wp core install` via `make wp-cli SITE=free CMD='core install
   --url=https://free.sek.dev.tom-hopkins.com --title="…" --admin_user=admin --admin_password=admin
   --admin_email=…'` (confirm the exact wp-cli invocation shape against the Makefile `wp-cli` target; read the
   admin creds from `config/commands.json` `wordpress.free.credentials`).
5. **Activate plugin + theme.** Activate `section-editor-kit` (free plugin) and the `starterkit-classic` theme
   (use skt-8-1's landed slug). Confirm both active via `wp plugin list` / `wp theme list`.
6. **Pretty permalinks.** `make permalinks SITE=free` (required on every fresh install — REST + front-end
   routing 404 on the default empty permalink structure).
7. **Run the demo importer.** Invoke `DemoImporter::import()`. Because the plugin-bootstrap globals
   (`$configLoader`) are NOT visible inside `wp eval`/`wp eval-file`, re-instantiate the importer with the
   SAME constructor args `section-editor-kit.php` uses (read that file for the exact wiring), then call
   `import()`. Prefer writing the script to a file and running it via `docker cp <script>.php <container>:/tmp/
   && wp eval-file /tmp/<script>.php` over a multi-line `make wp-cli CMD='wp eval "…"'` (nested-quote escaping
   breaks on multi-statement scripts). Capture the returned `{page_id, created, already_imported}`.
8. **Verify DB state** with `wp eval` via `$wpdb` (NOT `wp db query` — it fails with a TLS self-signed-cert
   error on this env, and `--skip-ssl` is unsupported): confirm the `starterkit-showcase` page exists and its
   `_sek_data` postmeta is non-empty.
9. **Verify live render via agent-browser.** Log in via the `wp-login-flow` (creds from commands.json),
   navigate to the seeded showcase page's permalink, and confirm all twelve sections render with real seeded
   content (media, relational entities). Discover the page by property (the `starterkit-showcase` slug / the
   importer's returned `page_id`), not a hardcoded id. Capture at least a full-page screenshot; the classic
   kit ships pre-compiled assets so it renders without a build step. Confirm the static-map section renders
   its network-free card (no Google Maps JS / key required — A4).
10. **Leave it running.** Do NOT tear down, deactivate, drop the DB, or revert the `.env` repoint. Confirm the
    site is still up (`make ps SITE=free`, `make isAccessible SITE=free`) as your final step.

## Boundaries

- No cleanup — the standing deployment IS the deliverable (inverts the fixture-isolation discipline
  deliberately). The old `wordpress_free` DB and the site's prior state are untouched and recoverable.
- No plugin/theme SOURCE changes are expected. If a latent bug blocks the deployment (a fatal on activation,
  an importer failure), fix it in scope per the general.md in-scope-override for deliverable-blocking latent
  bugs and record it as a deviation; if it needs an architectural reshape, stop and surface.
- Do NOT commit the `.env` repoint or run any `git commit` — the orchestrator commits the task-folder
  artefacts; the `.env` change is a local, gitignored deployment change.
- `> grep is aliased to rp` — use the Grep tool or `rg` directly on the host. Inside `docker exec … sh -c`
  probes, use the container's own `grep` (`rg` is not installed in the Alpine containers).

## Output

Return a summary in the generator-result handoff format
(`.context/praxis/templates/handoff/generator-result.md`): **what was provisioned** (the runbook steps, with
the importer's returned counts and the live-render outcome); **files changed** (only `docker/free-site/.env`
— note it is gitignored/local; and any in-scope bug fix); **deviations** (the fixture-isolation inversion as
a design choice, plus any gotcha absorbed or bug fixed in scope); and **lessons applied** — enumerate
`handoff-runtime-read` (name the skt-8-1 handoff read + the landed slugs) and
`live-user-reproductions-belong-to-agent-browser-not-playwright` (agent-browser was the gate; no Playwright
authored) by id. Cite every screenshot by path and keep the files present.

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md`
(format: `.context/praxis/templates/handoff/process-reflection.md`), including the `predecessor_reads` list
(skt-8-1).
