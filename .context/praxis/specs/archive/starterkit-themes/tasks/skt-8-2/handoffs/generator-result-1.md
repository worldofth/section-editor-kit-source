# Generator Result — skt-8-2

## What was implemented

Provisioned a real, standing deployment of the no-build `starterkit-classic` theme on the
free dev site, following the runbook exactly (steps 1-10).

1. **Fresh DB.** Started the free site's existing containers (against the still-`wordpress_free`
   `.env`, so the mysql container's data volume was reachable), then created an empty
   `wordpress_free_showcase` database inside `sek_free_mysql` via the in-container
   `MYSQL_ROOT_PASSWORD` (never echoed or hardcoded — resolved with
   `docker exec sek_free_mysql sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" ...'`). Confirmed via
   `SHOW DATABASES` that both `wordpress_free` (untouched) and the new
   `wordpress_free_showcase` exist side by side in the same volume.
2. **Repointed the env.** Edited `docker/free-site/.env`: `DB_NAME=wordpress_free` →
   `DB_NAME=wordpress_free_showcase`. Local, gitignored change — not committed.
3. **Recreated containers.** `make down SITE=free` then `make up SITE=free` against the
   repointed `.env`; `make isAccessible SITE=free` returned `OK: https://free.sek.dev.tom-hopkins.com
   returned HTTP 200`.
4. **Installed WordPress** into the empty DB via `make wp-cli SITE=free CMD='core install
   --url=https://free.sek.dev.tom-hopkins.com --title="Section Editor Kit — Starter Kit Classic
   Showcase" --admin_user=admin --admin_password=admin
   --admin_email=admin@free.sek.dev.tom-hopkins.com'` (creds matched `commands.json`
   `wordpress.free.credentials`; no admin_email convention existed anywhere in the repo, so I
   picked a domain-scoped address). `Success: WordPress installed successfully.`
5. **Activated plugin + theme.** `section-editor-kit` (free plugin) and `starterkit-classic`
   (skt-8-1's landed theme-directory slug — see Lessons applied below) both activated and
   confirmed via `wp plugin list` / `wp theme list` (`status: active` on both rows).
6. **Pretty permalinks.** `make permalinks SITE=free` — rewrite structure set to `/%postname%/`,
   rules flushed.
7. **Ran the demo importer.** Wrote `run-demo-import.php` (re-instantiating `ConfigLoader` +
   `DemoImporter` with the exact bootstrap constructor args from `section-editor-kit.php` lines
   25 and 33 — `wp-eval-bootstrap-globals` gotcha), `docker cp`'d it into `sek_free_php_cli:/tmp/`,
   ran it via `wp eval-file`. Returned `{"page_id":4,"created":[...20 entities...],
   "already_imported":false}` — 3 terms, 1 user, 10 attachments, 3 posts, 1 menu.
8. **Verified DB state** via `$wpdb` (not `wp db query`, per the TLS gotcha): the
   `starterkit-showcase` page exists (`ID: 4`, `post_status: publish`, `post_name:
   starterkit-showcase`) and its `_sek_data` postmeta is non-empty (7,673 bytes, JSON starting
   with the seeded `page_tabs.content_tab.content[]` array).
9. **Verified live render via agent-browser.** Logged in via the `wp-login-flow`
   (`admin`/`admin` from `commands.json`), navigated to
   `https://free.sek.dev.tom-hopkins.com/starterkit-showcase/`. All twelve sections render with
   real seeded content: hero image, feature-highlights icons, showreel gallery (4 real Picsum
   photos + a documented raw-shortcode-fallback vimeo link — see Deviations #1), testimonial
   with avatar, three team members with photos, three pricing tiers, job listing, event card,
   FAQ/process nav, three "from the studio" post cards, and the find-us static-map card (address
   + lat/lon, no map iframe). Confirmed `document.scripts` contains zero `maps.google`/
   `googleapis` script sources — the static-map card is genuinely network-free (A4). Screenshots
   captured (see below).
10. **Left it running.** No teardown. Final `make ps SITE=free` shows all four containers `Up`;
    final `make isAccessible SITE=free` returns `OK: ... HTTP 200`.

## Files changed

- `docker/free-site/.env` — `DB_NAME=wordpress_free` → `DB_NAME=wordpress_free_showcase`. This
  file is gitignored (confirmed via `git check-ignore -v docker/free-site/.env`) — a local
  deployment change only, not committed and not appearing in `git status`.

No plugin/theme source files were changed — no latent bug blocked the deployment (see
Deviations #1 for a behavior that looked bug-like on first glance but is documented, intentional
fallback behavior, not a defect).

## Deviations

1. **Newsletter-form raw-shortcode fallback is NOT a bug.** The final CTA section renders the
   literal text `[sek_newsletter_signup source="starterkit-showcase"]Get occasional notes on
   building sites that last.[/sek_newsletter_signup]` instead of a rendered form. I initially
   flagged this as a possible blocking defect and investigated before concluding it is correct,
   documented behavior: both theme templates
   (`site/web/app/themes/starterkit-classic/blocks/callout.php` line 6 and
   `site/web/app/themes/starterkit/resources/views/blocks/callout.blade.php` line 5) carry the
   identical inline comment "`newsletterForm shortcode {tag, atts, content?} -> right-column
   newsletter form, expanded via sek_text() -> do_shortcode(); the render is whatever the stored
   tag resolves to (a registered form plugin, or the raw [tag]...[/tag] string when
   unregistered)". The fixture's `newsletterForm.atts` intentionally uses an unregistered tag
   (`sek_newsletter_signup`) to demonstrate this exact fallback — no newsletter-form plugin is
   installed or expected to be. `contact-form-7` is present but inactive on this site, matching
   the "unregistered tag" branch precisely. No fix applied; this is expected demo-content
   behavior, not a deployment blocker.
2. **Fixture-isolation inversion is by design, not an oversight.** Per the task prompt, this
   deployment deliberately inverts the discipline used in Phases 5-7 (spin up, verify, tear
   down for fixture isolation) — the standing site IS the deliverable, so no cleanup step was
   run. The prior `wordpress_free` DB, its volume data, and the site's pre-task state remain
   fully intact and recoverable (a future task could repoint `.env` back to `DB_NAME=wordpress_free`
   and recreate containers to restore it).
3. **`wp core install` stderr noise, non-blocking.** The install command printed `/bin/sh: line
   1: [: too many arguments` and `sh: 1: /usr/sbin/sendmail: not found` to stderr before the
   `Success: WordPress installed successfully.` line. Both are pre-existing environment
   artifacts (no sendmail binary in the php-cli container; a wp-cli internal shell-test quirk)
   unrelated to this task's changes — the install succeeded and every subsequent step confirmed
   a healthy install, so no fix was in scope.
4. **`admin_email` had no established convention.** `commands.json` and both `docker/*-site/.env`
   files specify only `username`/`password` for admin creds, no email. I used
   `admin@free.sek.dev.tom-hopkins.com` (domain-scoped, matches the `APP_URL` host) since nothing
   else in the repo names a convention for it.

## Lessons applied

**`handoff-runtime-read` (weight 5).** Read skt-8-1's `generator-result-1.md` at the start of
the session (the latest and only iteration) for the authoritative landed names. Confirmed
against skt-8-1's own runtime-verified output: theme directory slug `starterkit-classic` (was
`fieldwork-classic`) and importer showcase-page slug `starterkit-showcase` (was
`fieldwork-showcase`). Both names were then independently re-confirmed by grepping the live
source (`DemoImporter.php` lines 58/62, `docker compose exec ... theme list`) rather than trusted
blind from the handoff prose — both matched exactly, so no divergence to reconcile.

**`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4).** The
verification surface was the live free site's real front end (`starterkit-showcase` page at its
production permalink). Used `agent-browser` end-to-end for the browser gate: login flow,
navigation, full-page + targeted screenshots, and a `document.scripts` network-audit `eval`. No
Playwright spec was authored in this task; a synthetic regression spec (if wanted) is explicitly
out of scope here per the task's Boundaries section.

## Screenshots

- `/tmp/claude-1000/-data-projects-wp-component-editor/7f64d40a-186d-4ad8-9658-9ac249ae678f/scratchpad/skt-8-2-showcase-full.png`
  — full-page capture of all twelve sections on the live `starterkit-showcase` permalink.
- `/tmp/claude-1000/-data-projects-wp-component-editor/7f64d40a-186d-4ad8-9658-9ac249ae678f/scratchpad/skt-8-2-selected-work.png`
  — viewport crop of the showreel section (gallery photos + the documented raw-shortcode
  vimeo-link fallback, unrelated field).
- `/tmp/claude-1000/-data-projects-wp-component-editor/7f64d40a-186d-4ad8-9658-9ac249ae678f/scratchpad/skt-8-2-find-us-full.png`
  — viewport crop of the find-us section showing the network-free static-map card (address +
  lat/lon, pin icon, no map iframe) and the newsletter-form raw-shortcode fallback discussed in
  Deviations #1.

These are scratchpad paths (session-local `/tmp`), not committed to the repo — cite for review
but do not expect them to persist beyond this session; re-capture via the same `agent-browser`
flow if a future session needs fresh screenshots.

## Final state confirmation

- `make ps SITE=free` — `sek_free_mysql`, `sek_free_nginx`, `sek_free_php_cli`,
  `sek_free_php_fpm` all `Up`.
- `make isAccessible SITE=free` — `OK: https://free.sek.dev.tom-hopkins.com returned HTTP 200`.
- `git status --short` — clean (the only change, `docker/free-site/.env`, is gitignored and does
  not appear).
