# Session 049: skt-8-3 Documentation — Premium Site Showcase (Standing STYLED Deployment)

## Summary

Documented the completion of skt-8-3, the premium showcase deployment that stands as the first STYLED live render of the flagship Sage starter-kit theme. The premium dev site (`sek.dev.tom-hopkins.com`) has been provisioned with a fresh database, a rebuilt Sage theme against `themes/starterkit`, demo content seeded via the importer, and all twelve sections rendering with real content under the live compiled CSS/JS assets. The site remains running for ongoing marketing and verification use.

## Deviations from Plan

The generator reported five deviations, all pre-approved or settled design patterns:

1. **Makefile theme-build targets pinned to `themes/sage`, not `starterkit`** (pre-approved, budget-counted: false). The task prompt explicitly flagged this: the `composer-theme` and `npm` Makefile targets were locked to the development theme (`THEME_DIR = web/app/themes/sage`) at plan time. The generator confirmed this at runtime via a grep of Makefile line 55, then ran the Sage build directly against `themes/starterkit` rather than through the Makefile targets. This was anticipated friction, not a surprise; the build succeeded cleanly once the target was confirmed.

2. **npm build ran on the host instead of inside a container** (pre-approved, budget-counted: false). The task prompt anticipated runtime discovery of the build mechanism. The generator confirmed that the `php-cli` container has no `node`/`npm` binary (`exec: "node": executable file not found`). Rather than adding Node to the container (out of scope), the generator ran the Vite build on the host (Node v24.9.0 available) and verified the output was visible identically in the containers via the bind-mount (`../../site:/var/www/html`). The live page's asset URLs matched the manifest hashes exactly, and both returned HTTP 200 — no host-vs-container path mismatch occurred.

3. **`package-lock.json` regenerated during `npm install`** (pre-approved, budget-counted: false). Running `npm install` (a build precondition) regenerated the tracked, non-gitignored `site/web/app/themes/starterkit/package-lock.json` with two incidental `"peer": true` metadata lines — an npm-11 vs older-npm lockfile-normalization artifact, not a real dependency change. The generator caught this via a final `git status --short` sweep and reverted it with `git checkout --`, keeping the file clean while the already-installed `node_modules/` (gitignored) proceeded to the build.

4. **Fixture-isolation inversion is by design** (pre-approved, budget-counted: false). Same pattern as skt-8-2: the premium site's standing deployment inverts the fixture-isolation discipline used in Phases 5-7 (spin up, verify, tear down). The fresh `wordpress_premium` database (auto-created by the container default) was never used; only the new `wordpress_premium_showcase` database holds content. No prior premium state existed to preserve, and the deliverable here IS the standing site.

5. **Newsletter-form and vimeo-link raw-shortcode renders are documented fallback behavior** (pre-approved, budget-counted: false). The generator observed that the showreel's vimeo link and the closing CTA's newsletter form render as literal `[tag]...[/tag]` shortcode text. This is the same documented, intentional fallback the evaluator investigated in skt-8-2 (unregistered shortcode tags in the fixture trigger `do_shortcode()`'s raw-string fallback branch) — re-confirmed here rather than re-investigated from scratch.

## Assumption Validation Log Audit

The spec's Assumption Validation Log contains A1–A9, all already Confirmed. This phase closes no new rows. However, the live premium deployment **reinforces** two existing assumptions as grounded evidence:

- **A3 (Theme parity):** The twelve sections rendered identically on the premium engine as on the free site. The Sage theme's field accesses remained byte-identical to the classic twin (skt-6-2 through skt-6-5), and both themes' live renders showed identical content shapes and visual layout.

- **A4 (Static map no-key render):** The find-us section on the premium site rendered the static map card from stored coordinates (51.4545, -2.5879, "Unit 4, Bench Works, Bristol BS1") without any Google Maps JS or API key request. The evaluator re-confirmed the network audit (`performance.getEntriesByType('resource')`) contained zero `maps.googleapis.com`/`google.maps`/`googleapis` hits (excluding the benign `fonts.googleapis.com` webfont request). Full-page and crop screenshots confirmed the static-map card rendering with no iframe.

Both rows remain at **Confirmed** status (not upgraded, not changed). The premium deployment serves as live grounded reinforcement of findings already established via the free-site and classic-template phases — reinforcement rather than a new validation round.

## Disposition Shifts

**Reinforced patterns:**
- Live deployment validation via `agent-browser` continues to be the load-bearing verification surface for showcase sites. The generator and evaluator's handoff-runtime-read discipline (mirroring skt-8-2's proven sequence for DB provisioning, importer invocation, and live verification) worked cleanly without iteration.
- Capturing full-page and targeted screenshots of live renders is the source of truth for marketing and stakeholder review. Both screenshots (skt-8-3-showcase-full.png, skt-8-3-find-us.png) are preserved at absolute paths in the handoff for later use.

**New pattern:**
- Standing deployments (skt-8-2, skt-8-3) as first-class deliverables that remain running for ongoing verification and marketing use, in contrast to the Phases 5–7 spin-up/verify/tear-down pattern. The `.env` repoint and the Sage build are local, gitignored changes; the audit trail lives in the task-folder handoffs and the progress session, not in `git log`.

## Files Changed (Git-Tracked vs Local)

**Git-tracked changes (will be committed):**
- Task-folder handoffs: `tasks/skt-8-3/handoffs/generator-result-1.md`, `process-reflection-generator.md`, `process-reflection-evaluator.md`, and `screenshots/` subdirectory
- Progress session: this file (`progress/session-049.md`)
- Progress index: `progress/index.yaml` (incremented total_sessions, updated last_session, appended session entry)
- Task index: `tasks/index.yaml` (advanced current_phase to 8, set next_task to skt-8-review, set skt-8-3 status to passed)

**Local, gitignored changes (not committed, remain on disk for ongoing dev-site use):**
- `docker/premium-site/.env`: `DB_NAME=wordpress_premium` → `DB_NAME=wordpress_premium_showcase` (local repoint, confirmed via `git check-ignore -v`)
- `site/web/app/themes/starterkit/public/build/`: Rebuilt Vite output (manifest.json, assets/app-*.{css,js}, editor.js/css) — gitignored per the theme's `.gitignore` blanket-exclude `/public/*`
- `site/web/app/themes/starterkit/vendor/`: Composer-installed Acorn/Illuminate dependencies — gitignored per `/vendor` line
- `site/web/app/themes/starterkit/node_modules/`: npm-installed devDependencies — gitignored per `/node_modules` line

The deployment's full scope (new database, `.env` repoint, Sage build) is legible from the audit trail (generator handoff + this session + screenshots) even though `git log` shows only the task-folder artefacts.

## Lessons Applied

**`handoff-runtime-read` (weight 5).** Read both skt-8-1 and skt-8-2 generator results at session start to lift:
- From skt-8-1: the authoritative theme-dir slug `starterkit` (was `fieldwork`) and the importer's showcase-page slug `starterkit-showcase`, then independently re-confirmed against live source (DemoImporter.php constants, wp theme list) rather than trusted blind.
- From skt-8-2: the proven free-site provisioning runbook — the exact `wp core install` invocation shape (admin_email domain-scoped convention), the create-DB → repoint-.env → recreate-containers ordering, the `wp eval-file` importer re-instantiation pattern (docker cp, not multi-line wp eval CMD), the `$wpdb`/`wp eval` DB-verification approach (not `wp db query`, per the TLS gotcha), and the precedent that newsletter/vimeo raw-shortcode renders are documented fallback behavior.

No re-derivation was done from first principles; skt-8-2's proven sequence was mirrored exactly and only diverged where the Sage build (the task's own differentiator) required new steps.

**`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4).** The premium site's live front end (`starterkit-showcase` page, styled Sage render) was the verification surface. Used `agent-browser` end-to-end: login flow, navigation, `document.scripts`/stylesheet inspection, network-audit eval for Maps-key leak, and full-page + targeted screenshots. No Playwright regression spec was authored (explicitly out of scope per task boundaries); the live render became the audit trail itself.

## Final State

- `make ps SITE=premium` — all four containers (`sek_premium_mysql`, `sek_premium_nginx`, `sek_premium_php_cli`, `sek_premium_php_fpm`) remain `Up`.
- `make isAccessible SITE=premium` — `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`.
- `git status --short` — clean. All local changes (`.env`, theme `public/build/vendor/node_modules`) are gitignored and do not appear in status.
- The `wordpress_premium_showcase` database contains the seeded demo content (starterkit-showcase page, 20 imported entities, 7,622 bytes of `_sek_data` postmeta).
- The live page loads the compiled Sage build assets (`app-CxKT2VwT.css`, `app-l0sNRNKZ.js`) and renders all twelve sections with real seeded content: hero, feature-highlights, showreel, testimonial, team, pricing, job-listing, event, FAQ, related-articles, find-us (static map, network-free), and closing CTA — no unresolved tokens, no 404s.
