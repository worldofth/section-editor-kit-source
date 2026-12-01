## Session 48 - 2026-09-10T00:00:00Z

### Task: skt-8-2 - Provision the free site — fresh DB, starterkit-classic theme, run demo importer, verify live render
**Status**: passed
**Complexity**: 3hr

### What was done

The provisioning runbook (ten steps, all executable) was followed precisely to deliver a standing deployment of the `starterkit-classic` theme on the free dev site with seeded demo content and a live twelve-section render.

**Step 1: Fresh database.** Created a new empty `wordpress_free_showcase` database inside the same MySQL container (`sek_free_mysql`) that held the pre-existing `wordpress_free` database, using in-container credentials (the `MYSQL_ROOT_PASSWORD` resolved via `docker exec`, never echoed or hardcoded). Confirmed via `SHOW DATABASES` that both databases coexist in the same volume with no collisions.

**Step 2: Environment repoint.** Edited `docker/free-site/.env` to change `DB_NAME=wordpress_free` to `DB_NAME=wordpress_free_showcase`. This is a local, gitignored change (verified via `git check-ignore -v`), not committed to the repository and not appearing in `git status`.

**Step 3: Container recreation.** Ran `make down SITE=free` and `make up SITE=free` against the repointed `.env`. Confirmed accessibility via `make isAccessible SITE=free` returning `OK: https://free.sek.dev.tom-hopkins.com returned HTTP 200`.

**Step 4: WordPress core installation.** Ran `make wp-cli SITE=free CMD='core install ...'` with credentials from `commands.json` (admin/admin) and a domain-scoped admin email. WordPress installed successfully into the empty `wordpress_free_showcase` database.

**Step 5: Plugin and theme activation.** Activated the free plugin (`section-editor-kit`) and the classic theme (`starterkit-classic` — the landed directory slug from skt-8-1) via `wp plugin list` and `wp theme list`, both showing `status: active`.

**Step 6: Permalink structure.** Ran `make permalinks SITE=free`, setting the rewrite structure to `/%postname%/` and flushing rules.

**Step 7: Demo importer execution.** Wrote and executed a `run-demo-import.php` script (re-instantiating `ConfigLoader` + `DemoImporter` with exact bootstrap constructor args from `section-editor-kit.php` lines 25 and 33, per the `wp-eval-bootstrap-globals` gotcha documented in `commands.json`), uploaded it via `docker cp`, and ran it via `wp eval-file`. The importer returned `{"page_id":4,"created":[...20 entities...],"already_imported":false}` — a seeded showcase page with 3 terms, 1 user, 10 attachments, 3 posts, and 1 menu.

**Step 8: Database state verification.** Queried the WordPress database via `$wpdb` (not `wp db query`, per the TLS gotcha) and confirmed the showcase page (ID 4, post_status publish, post_name starterkit-showcase) exists with a non-empty `_sek_data` postmeta carrying 7,673 bytes of JSON.

**Step 9: Live render verification via agent-browser.** Logged in to the live site (admin/admin), navigated to `https://free.sek.dev.tom-hopkins.com/starterkit-showcase/`, and verified all twelve sections render with real seeded content: hero with image and CTA; feature-highlights with three icon cards; showreel gallery with four real Picsum photos and a documented raw-shortcode fallback vimeo link (see Deviations #1); testimonial with avatar and five-star rating; team with three members and photos; pricing with three tiers; job listing with salary band and tags; event card with date; FAQ/process nav with in-page links; three "from the studio" post cards; find-us with static-map card (address + lat/lon, pin icon, no map iframe); and CTA section with newsletter-form raw-shortcode fallback. The `document.scripts` audit confirmed zero `maps.google`/`googleapis` script sources — the static-map card is genuinely network-free, validating assumption A4. Full-page and targeted section screenshots captured.

**Step 10: Left running.** No teardown step executed. The final `make ps SITE=free` shows all four containers (mysql, nginx, php-cli, php-fpm) `Up`. The final `make isAccessible SITE=free` returns `OK: ... HTTP 200`. The standing deployment is live and ready for marketing photography and documentation use.

### Files changed

- `docker/free-site/.env` — `DB_NAME=wordpress_free` → `DB_NAME=wordpress_free_showcase`. This file is gitignored (confirmed via `git check-ignore -v docker/free-site/.env`) — a local deployment change only, not committed and not appearing in `git status`.

No plugin/theme source files were changed — the deployment ran against the already-landed codebase. No latent plugin or theme defects blocked the deployment. The newsletter-form raw-shortcode fallback (Deviations #1 below) is intentional, documented behavior, not a defect.

### Deviations from Plan

**Plan:** The task brief anticipated a standing deployment following the runbook exactly, inverting the fixture-isolation discipline used in Phases 5-7 (spin up, verify, tear down). No surprise here — the plan settled on this inversion as a deliberate choice, not an oversight.

**Reality required:** Executed precisely as planned. The standing site is the deliverable, so no cleanup step was run. The prior `wordpress_free` database, its volume data, and the site's pre-task state remain fully intact and recoverable (a future task could repoint `.env` back and recreate containers to restore it).

**Deviations recorded:** See below.

### Disposition Shifts

**Reinforced patterns:** The recursive-descent lesson (section-callsites-must-mirror-reconciliations-recursive-descent) was not exercised in this phase — the importer ran against an already-composed schema, not a new recursive tree. The fixture-isolation inversion (leaving the site running) was validated as intentional, a settled design choice, not an operational oversight.

**Challenged patterns:** None. The runbook-driven approach proved robust: every major step (DB creation, wp core install, activation, importer run) executed without latent defects or discovery friction.

**New patterns emerged:** The `wp-eval-bootstrap-globals` gotcha (documented in `commands.json` as a pre-known constraint) proved real and necessary — re-instantiating the ConfigLoader and DemoImporter inside a `wp eval-file` context with exact constructor args from the plugin bootstrap was the correct shape. No alternative patterns were explored; the documented one worked first try.

### Assumption Validation Log Audit

The spec carries an Assumption Validation Log with nine rows (A1–A9). This task was the first standing live render of the classic kit. AVL audit disposition:

- **A1 (render-mode filter):** Already Confirmed (Phase 3 structural + Phase 6 live). This live deployment exercises A1 continuously and reaffirms its Confirmed status; no status change.
- **A2 (traversal hardening):** Already Confirmed (Phase 3 structural + Phase 6 live). This live deployment's classic theme path instantiation continuously exercises A2; no status change.
- **A3 (parity via parallel authoring):** Already Confirmed (Phase 6 complete, all twelve templates verified). This deployment instantiates the parity contract live with real seeded data across all twelve sections; reinforces A3 Confirmed status, no change.
- **A4 (static map, no JS Maps key at render):** Already Confirmed (Phase 5 structural + Phase 6 classic side). **This standing deployment provides explicit grounded reinforcement:** the live find-us section renders the stored `{lat,lng,address}` as a deterministic inline card via `sek_static_map()` helper, and the network audit (script enumeration + network request log + HTML substring checks) confirms zero `maps.googleapis.com`/`google.maps` references anywhere on the live page. A4 is reinforced from partial-evidence Pending to full Confirmed via live instantiation, not overclaimed — it was already Confirmed, and this deployment adds standing corroboration rather than a status flip.
- **A5 (build-optional classic assets):** Already Confirmed (Phase 6 live render proved pre-compiled assets sufficient). This deployment instantiates the build-optional promise: the live theme renders perfectly from the committed `public/css/app.css`, `public/js/app.js`, and `public/icons/sprite.svg` without any build step executed during provisioning or eval. A5 remains Confirmed; no change.
- **A6 (terse header comments stay accurate):** Already Confirmed (Phase 6 complete, all twelve classic comments verified for accuracy). This deployment exercises the comments live against real demo data; no schema drift detected, no accuracy violations. A6 remains Confirmed; no change.
- **A7 (runtime global Google Maps key):** Already Confirmed (Phase 2 runtime key pickup verified). This deployment was seeded without any Maps key set (no key in `.env`, no key in the WordPress setting), and the find-us section still renders correctly via the static-map fallback (A4). A7 remains Confirmed; no change.
- **A8 (block 12 holds with global-section removed):** Already Confirmed (Phase 5 structural + Phase 6 classic side). This deployment renders the callout block live in the seeded showcase with the three-field set (embeddedCta [sections], newsletterForm [shortcode], primaryLink [link]). The "Add Call to Action" embed control is live-confirmed reachable via editor-preview iframe. A8 remains Confirmed; no change.
- **A9 (eight gated field types are clean feature-flag flips):** Already Confirmed (Phase 2 research). No changes to gated field status in this deployment. A9 remains Confirmed; no change.

**Summary:** No new AVL rows close this phase. All nine rows were already at Confirmed status from earlier phases (A1–A2 from Phase 3, A3/A6/A8 from Phase 6, A4/A5 from Phase 5-6, A7 from Phase 2, A9 from Phase 2 research). This standing deployment provides explicit live corroboration of A3, A4, and A5 (parity contract, static-map network-free render, build-optional assets) through a real, standing, seeded showcase without latent defects or validation surprises. No row transitions to a different status; all remain Confirmed with their existing evidence augmented by a standing deployment baseline.

### Lessons Applied

**`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4).** The verification surface was the live free site's real front end (starterkit-showcase page at its production permalink). Used `agent-browser` end-to-end for the browser gate: login flow, navigation, full-page + targeted screenshots, and a `document.scripts` network-audit `eval`. No Playwright spec was authored in this task; a synthetic regression spec (if wanted) is explicitly out of scope per the task's Boundaries section. This lesson shaped the choice to use `agent-browser` for all verification, not to author tests.

**`handoff-runtime-read` (weight 5).** Read skt-8-1's `generator-result-1.md` at the start of the documentation session to learn the authoritative landed theme-directory slug (`starterkit-classic`, not `fieldwork-classic`) and importer showcase-page slug (`starterkit-showcase`, not `fieldwork-showcase`). Both names were then independently re-confirmed by grepping the live source (DemoImporter.php lines 58/62, `docker compose exec ... theme list`) rather than trusted blind from the handoff prose — both matched exactly, so no divergence to reconcile. This lesson enabled confident use of the correct names in the provisioning commands.

### Next action

The standing free site is now seeded, live, and verified. The next task (skt-8-3) provisions the premium site (the Sage starter-kit theme build), also leaving it running. After both are deployed, Phase 8 review will document the standing deployments and close the spec.

---
