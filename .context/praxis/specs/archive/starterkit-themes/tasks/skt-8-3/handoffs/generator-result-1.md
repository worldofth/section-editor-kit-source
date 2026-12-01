# Generator Result — skt-8-3

## What was implemented

Provisioned a real, standing, screenshot-ready deployment of the flagship Sage `starterkit`
theme on the premium dev site (`sek.dev.tom-hopkins.com`), following the runbook exactly (steps
1-11), including the theme-build differentiator that distinguishes this task from skt-8-2's
no-build classic deployment.

1. **Fresh DB.** Brought `make up SITE=premium` up against the still-original `.env`
   (`DB_NAME=wordpress_premium`) — the premium site had no prior containers/volumes running, so
   `docker compose up` created a brand-new `mysql_data_premium` volume with its default
   `wordpress_premium` database auto-created. Created an empty `wordpress_premium_showcase`
   database alongside it inside `sek_premium_mysql` via the in-container `MYSQL_ROOT_PASSWORD`
   (resolved from the container env, matching the `docker-db-query` config default — never
   echoed or hardcoded). Confirmed via `SHOW DATABASES` that both `wordpress_premium` (untouched,
   empty) and the new `wordpress_premium_showcase` exist side by side in the same volume.
2. **Repointed the env.** Edited `docker/premium-site/.env`: `DB_NAME=wordpress_premium` →
   `DB_NAME=wordpress_premium_showcase`. Local, gitignored change — not committed.
3. **Recreated containers.** `make down SITE=premium` then `make up SITE=premium` against the
   repointed `.env`; `make isAccessible SITE=premium` returned
   `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`.
4. **Installed WordPress** into the empty DB via `make wp-cli SITE=premium CMD='core install
   --url=https://sek.dev.tom-hopkins.com --title="Section Editor Kit — Starter Kit Premium
   Showcase" --admin_user=admin --admin_password=admin
   --admin_email=admin@sek.dev.tom-hopkins.com'` (creds matched `commands.json`
   `wordpress.premium.credentials`; admin_email followed skt-8-2's domain-scoped convention since
   none exists elsewhere in the repo). Same non-blocking stderr noise as skt-8-2 (`[: too many
   arguments`, `sendmail: not found`), then `Success: WordPress installed successfully.`
5. **Built the Sage theme (the differentiator).** Confirmed the Makefile's `composer-theme`/`npm`
   targets are pinned to `THEME_DIR = web/app/themes/sage` (not `starterkit`), so ran the build
   directly against `themes/starterkit` rather than through those targets:
   - `docker exec -w /var/www/html/web/app/themes/starterkit sek_premium_php_cli composer
     install` — installed Acorn 5.1.1 + Illuminate/* deps (92 packages) into the theme's own
     `vendor/` (gitignored).
   - The `php-cli` container has no `node`/`npm` binary (`OCI runtime exec failed: exec: "node":
     executable file not found`), so ran the Vite build on the **host** instead, inside
     `site/web/app/themes/starterkit` (the directory is bind-mounted into all three PHP/nginx
     containers, so a host-side build is visible identically to a container-side build): `npm
     install` (386 packages) then `npm run build`. Output:
     `public/build/manifest.json` mapping `resources/js/app.js` → `assets/app-l0sNRNKZ.js` and
     `resources/css/app.css` → `assets/app-CxKT2VwT.css` (plus `editor.css`/`editor.js` entries).
     Verified the manifest and asset files exist on disk before activating the theme.
6. **Activated plugins + theme.** `make wp-cli SITE=premium CMD='plugin activate
   section-editor-kit section-editor-kit-pro'` → `Success: Activated 2 of 2 plugins.`; `make
   wp-cli SITE=premium CMD='theme activate starterkit'` → `Success: Switched to 'Starterkit'
   theme.` Confirmed via `wp plugin list` (`section-editor-kit` and `section-editor-kit-pro` both
   `status: active`) and `wp theme list` (`starterkit` `status: active`; `sage`,
   `starterkit-classic`, `twentytwentyfive` all `inactive`).
7. **Pretty permalinks.** `make permalinks SITE=premium` — rewrite structure set to
   `/%postname%/`, rules flushed.
8. **Ran the demo importer.** Wrote `run-demo-import.php` re-instantiating `ConfigLoader` +
   `DemoImporter` with the exact bootstrap constructor args from `section-editor-kit.php` (`new
   \SEK\ConfigLoader(apply_filters('sek/theme_directory', get_template_directory()))` then `new
   \SEK\DemoImporter($configLoader)`), `docker cp`'d it into `sek_premium_php_cli:/tmp/`, ran via
   `wp eval-file`. Returned `{"page_id":4,"created":[...20 entities...],
   "already_imported":false}` — 3 terms, 1 user, 10 attachments, 3 posts, 1 menu — identical
   entity-count shape to skt-8-2's free-site run.
9. **Verified DB state** via `$wpdb`/`wp eval` (not `wp db query`, per the TLS gotcha): the
   `starterkit-showcase` page exists (`ID: 4`, `post_status: publish`, `post_name:
   starterkit-showcase`) and its `_sek_data` postmeta is non-empty (7,622 bytes, JSON starting
   with the seeded `page_tabs.content_tab.content[]` array).
10. **Verified live STYLED render via agent-browser.** Logged in via the `wp-login-flow`
    (`admin`/`admin` from `commands.json`), navigated to
    `https://sek.dev.tom-hopkins.com/starterkit-showcase/`. Confirmed via `document.scripts` /
    `document.querySelectorAll('link[rel=stylesheet]')` that the page loads the **compiled Sage
    build assets** — `app-CxKT2VwT.css` and `app-l0sNRNKZ.js` — at
    `/app/themes/starterkit/public/build/assets/...`, matching the manifest hashes from step 5
    exactly (not stale/cached filenames); `curl` confirmed both return HTTP 200 (no asset 404s).
    All twelve sections render with real seeded content and full styling: hero (headline +
    Norway fjord image), feature-highlights (Design/Build/Care), showreel gallery (4 real Picsum
    photos + a raw-shortcode vimeo-link fallback, same documented behavior as skt-8-2), testimonial
    with avatar + star rating, three team members with photos, three pricing tiers (Starter /
    Studio "Most popular" / Partner), job listing with salary-range slider, event card ("Studio
    open house", Sep 12), FAQ/process nav (Process/Tech/Handover), three "from the studio" post
    cards, the find-us section, and the closing CTA with the same raw-shortcode newsletter-form
    fallback. Confirmed `document.scripts` contains zero `maps.google`/`googleapis` script
    sources — the find-us static-map card (address "Unit 4, Bench Works, Bristol BS1" + lat/lon
    "51.4545, -2.5879", no map iframe) is genuinely network-free (A4). Full-page and find-us-crop
    screenshots captured (see below).
11. **Left it running.** No teardown. Final `make ps SITE=premium` shows all four containers
    `Up`; final `make isAccessible SITE=premium` returns `OK: ... HTTP 200`; `git status --short`
    is clean.

## Files changed

- `docker/premium-site/.env` — `DB_NAME=wordpress_premium` → `DB_NAME=wordpress_premium_showcase`.
  Gitignored (confirmed via `git check-ignore -v docker/premium-site/.env`) — local deployment
  change only, not committed, does not appear in `git status`.
- `site/web/app/themes/starterkit/public/build/` — rebuilt Vite output (`manifest.json` +
  `assets/{app,editor}-*.{css,js}` + `theme.json`). Gitignored (the theme's `.gitignore` blanket-
  excludes `/public/*`, tracking only `/public/.gitkeep`) — confirmed via `git check-ignore -v`.
- `site/web/app/themes/starterkit/vendor/` — Composer-installed Acorn/Illuminate dependencies.
  Gitignored (`/vendor` line in the theme's `.gitignore`).
- `site/web/app/themes/starterkit/node_modules/` — npm-installed devDependencies. Gitignored
  (`/node_modules` line in the theme's `.gitignore`).

No plugin/theme source files were changed — no latent bug blocked the deployment.

## Deviations

1. **`composer-theme`/`npm` Makefile targets confirmed unusable, build ran directly.** Per the
   task prompt's explicit warning, verified `THEME_DIR = web/app/themes/sage` in the Makefile
   (line 55) before attempting the build — the `composer-theme`/`npm` targets are pinned to the
   dev/test `sage` theme, not `starterkit`. Ran `composer install` via `docker exec -w
   /var/www/html/web/app/themes/starterkit sek_premium_php_cli composer` directly instead.
2. **`npm run build` ran on the HOST, not inside a container.** The prompt anticipated running
   the build "via `docker exec` into the premium php-cli/node context, or the theme's own
   tooling — confirm the mechanism at runtime." Confirmed the `php-cli` container has no
   `node`/`npm` binary at all (`exec: "node": executable file not found in $PATH`). The host has
   Node v24.9.0 / npm 11.6.0 available, and `site/web/app/themes/starterkit/` is bind-mounted
   identically into all three PHP/nginx containers (`../../site:/var/www/html` in
   `docker-compose.yml`), so a host-side `npm install && npm run build` writes to the exact same
   filesystem path the containers serve from. Verified this worked by confirming the live page's
   loaded asset URLs (`app-CxKT2VwT.css`, `app-l0sNRNKZ.js`) match the manifest hashes the host
   build produced, and both return HTTP 200 — no container-vs-host path mismatch (the
   `host-vs-container-path-discipline` lesson's failure mode did not occur here because the mount
   is a live bind, not a path env var that could diverge).
3. **`package-lock.json` normalization reverted.** Running `npm install` regenerated
   `site/web/app/themes/starterkit/package-lock.json` with two added `"peer": true` metadata
   flags on transitive deps (an npm-11-vs-older-npm lockfile normalization artifact, no version
   or dependency changes). This is a committed, non-gitignored file, unlike `public/`/`vendor/`/
   `node_modules/`, so I reverted it via `git checkout --` after the build succeeded (the revert
   does not undo the already-installed `node_modules/` the build ran against) to keep `git
   status` clean of unintended committed-file drift. `npm run build`'s output was unaffected by
   the revert since the build had already completed against the resolved `node_modules`.
4. **Fixture-isolation inversion is by design, not an oversight.** Same as skt-8-2: this
   deployment deliberately inverts the discipline used in Phases 5-7 (spin up, verify, tear down
   for fixture isolation) — the standing site IS the deliverable, so no cleanup step was run. No
   prior premium state existed to preserve (the premium site had never been provisioned with
   containers/volumes before this task — `make ps SITE=premium` returned empty at session start),
   so there was no pre-existing `wordpress_premium` data to protect; the freshly-created empty
   `wordpress_premium` database (auto-created by the container's `MYSQL_DATABASE` env default)
   remains intact and untouched alongside `wordpress_premium_showcase` in the same volume.
5. **Newsletter-form and vimeo-link raw-shortcode fallbacks are NOT bugs (same as skt-8-2).**
   Both the showreel's vimeo link and the closing CTA's newsletter form render as literal
   `[tag]...[/tag]` shortcode text rather than an embedded player/form. This is the same
   documented, intentional fallback behavior skt-8-2 investigated and confirmed on the free site
   (unregistered shortcode tags in the fixture demonstrate the `do_shortcode()` raw-string
   fallback branch) — re-confirmed here rather than re-investigated from scratch, since the
   fixture and theme templates are shared between both sites.

## Lessons applied

**`handoff-runtime-read` (weight 5).** Read both predecessors at session start:
- **skt-8-1** `generator-result-1.md` — supplied the AUTHORITATIVE landed Sage theme directory
  slug `starterkit` (was `fieldwork`) and the importer's `SHOWCASE_PAGE_SLUG`/fixture filename
  `starterkit-showcase` (was `fieldwork-showcase`). Independently re-confirmed against the live
  source (`DemoImporter.php` `SHOWCASE_PAGE_SLUG` constant, `wp theme list` output) rather than
  trusted blind — both matched exactly.
- **skt-8-2** `generator-result-1.md` — supplied the proven free-site provisioning sequence I
  mirrored for the premium site: the exact `wp core install` invocation shape (including the
  `admin_email` domain-scoped convention with no established repo precedent), the
  create-DB-then-repoint-`.env`-then-recreate-containers ordering, the `wp eval-file` importer
  re-instantiation shape (`docker cp` + `wp eval-file`, not multi-line `wp eval` CMD), the
  `$wpdb`/`wp eval` DB-verification approach (not `wp db query`, per the TLS gotcha), and the
  precedent that the newsletter/vimeo raw-shortcode renders are documented fallback behavior, not
  bugs — which let me confirm rather than re-derive that finding on this site. I did NOT
  re-derive any of these from first principles; I mirrored skt-8-2's proven sequence throughout
  and only diverged where the task's own differentiator (the Sage build) required new steps
  (composer/npm build, THEME_DIR verification, no-node-in-php-cli discovery).

**`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4).** The verification
surface was the live premium site's real front end (`starterkit-showcase` page at its production
permalink, requiring a styled Sage-theme render). Used `agent-browser` end-to-end for the browser
gate: login flow, navigation, `document.scripts`/stylesheet asset-URL inspection, a
`maps.google`/`googleapis` network-audit `eval`, and full-page + targeted screenshots. No
Playwright spec was authored in this task; per the task's Boundaries section a synthetic
regression spec (if wanted) is explicitly out of scope here.

## Screenshots

- `/tmp/claude-1000/-data-projects-wp-component-editor/7f64d40a-186d-4ad8-9658-9ac249ae678f/scratchpad/skt-8-3-showcase-full.png`
  — full-page capture of all twelve styled sections on the live `starterkit-showcase` permalink
  (Sage theme, compiled CSS/JS loaded).
- `/tmp/claude-1000/-data-projects-wp-component-editor/7f64d40a-186d-4ad8-9658-9ac249ae678f/scratchpad/skt-8-3-find-us.png`
  — viewport crop of the find-us section showing the network-free static-map card (address + lat/
  lon, no map iframe) alongside the "Studio open house" event card and the Process/Tech/Handover
  detail nav.

These are scratchpad paths (session-local `/tmp`), not committed to the repo — cite for review
but do not expect them to persist beyond this session; re-capture via the same `agent-browser`
flow if a future session needs fresh screenshots.

## Final state confirmation

- `make ps SITE=premium` — `sek_premium_mysql`, `sek_premium_nginx`, `sek_premium_php_cli`,
  `sek_premium_php_fpm` all `Up`.
- `make isAccessible SITE=premium` — `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`.
- `git status --short` — clean (the only local changes — `docker/premium-site/.env`, the theme's
  `public/`/`vendor`/`node_modules` — are all gitignored and do not appear).
