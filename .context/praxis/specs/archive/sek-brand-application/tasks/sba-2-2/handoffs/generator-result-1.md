# Generator Result — sba-2-2 (Infrastructure Rename + Fresh Sites)

## What was implemented

Executed all 28 sba-2-2 ledger rows plus 2 newly-discovered rows (both added to `rename-ledger.md`, both closed in this same pass), then rebuilt both docker sites from scratch under the new identity. Same no-alias, no-dual-naming discipline as sba-2-1.

**Docker.** Renamed compose project names (`wpce-free`/`wpce-premium` → `sek-free`/`sek-premium`), all eight `container_name`s (`wce_{free,premium}_{nginx,php_fpm,php_cli,mysql}` → `sek_{free,premium}_*`), traefik router/service labels (`wce-free-rt`/`wce-free-service`/`wce-premium-rt`/`wce-premium-wt-rt`/`wce-premium-service` → `sek-*` equivalents), and the premium compose's `HostRegexp` domain pattern. Found and fixed a deviation: `docker/free-site/docker-compose.yml`'s tmpfs mask (the free-site license-bypass barrier) still targeted the pre-sba-2-1 path `wp-component-editor-pro` on all three services (nginx, php-fpm, php-cli) — this silently defeated the mask after sba-2-1 renamed the actual directory to `section-editor-kit-pro`. Fixed and re-verified empty via `docker exec sek_free_php_cli ls -la /var/www/html/web/app/plugins/section-editor-kit-pro/`.

**Domains.** `wp-component-editor.dev.tom-hopkins.com` → `sek.dev.tom-hopkins.com`, `free.wp-component-editor...` → `free.sek.dev.tom-hopkins.com`, across `docker/{free,premium}-site/.env` (untracked, edited in place), the compose `HostRegexp` label, `.context/praxis/config/commands.json`'s domain/URL values (all 12 URL-shaped values; key names unchanged), and the two hardcoded `process.env.WP_BASE_URL` assignments in `tests/e2e/auth/setup-{free,premium}.setup.ts` (the ledger row's `locations_sample` named only `setup-free.setup.ts`; `setup-premium.setup.ts` carries the identical hardcode pattern and was fixed as an additional consumer location under the same row, not a new row).

**Makefile.** `CONTAINER_PREFIX := wce_$(SITE)` → `sek_$(SITE)`; `WP_TESTS_LOAD_WPCE_PRO` → `WP_TESTS_LOAD_SEK_PRO` in the `test` target, preserving the unconditional premium-suite-run default (no gating-default change, per `premium-suite-default-test`). The plugin-path segments in `test`/`test-setup`/`test-install` were already correct from sba-2-1's pre-approved split — verified, not re-touched.

**Worktree scripts.** `scripts/worktrees/{db,nginx}.sh` already carried `sek_${SITE}_*` container-name variables — a premature edit that landed inside sba-2-1's commit despite being outside sba-2-1's stated scope (confirmed via `git log`/`git show HEAD:...`). This left the scripts pointing at containers that didn't exist under the old `wce_*` names until this task's docker-compose rename made them real. Fixed the one remaining stale item: `wp-setup.sh`'s `PLUGIN_DIR="site/web/app/plugins/wp-component-editor"` (and its consumer symlink line) → `section-editor-kit`, closing the gap sba-2-1's own handoff flagged as "NOT fixed by this task."

**Three-layer env vars.** `WCE_E2E_FIXTURES`/`WCE_E2E_FIXTURES_PATH` → `SEK_E2E_FIXTURES`/`SEK_E2E_FIXTURES_PATH` renamed identically across all three layers in one pass: `tests/e2e/shared/global-setup.ts`/`global-teardown.ts` (`process.env` assignments, teardown deletes, force-recreate `docker exec` diagnostic comment), both compose files' `environment:` blocks (preserving `${VAR:-}` empty-default form), both `yz-custom-pool.conf` files' `env[]` directives. Plus the consumers: the mu-plugin's `getenv()` calls, AND a fourth consumer not named in the prompt's atomic-group list but discovered by the repo-wide sweep — `site/config/environments/development.php`'s two `getenv('WCE_E2E_FIXTURES')` calls (gating `WP_DEBUG_DISPLAY` and `ini_set('display_errors', ...)`) — fixed as part of the same atomic set since it reads the identical env var. `WCE_E2E_FIXTURES_DIR` (the PHP-derived constant, confirmed NOT a compose/pool-conf member per the ledger row's correction) renamed as an ordinary code identifier inside the mu-plugin only.

**Mu-plugin.** `git mv tests/e2e/mu-plugin/wce-e2e-fixtures.php` → `sek-e2e-fixtures.php`; no stale runtime copy found at `site/web/app/mu-plugins/` (confirmed empty of any `wce`-named file). Renamed every internal identifier: plugin header, the `WCE_E2E_FIXTURES`/`_PATH`/`_DIR` env-var/constant chain, `$wce_env_path` local, `WCE_E2E_Post_Search_Handler` class, the three fixture post-type registrations (`wce_e2e_test`/`wce_e2e_test_tabs`/`wce_descent_test` → `sek_*`), and — discovered via the file's own residual-sweep — the `add_filter('wpce/theme_directory', ...)` filter registration, which needed to become `add_filter('sek/theme_directory', ...)` because the free plugin's production side (`section-editor-kit.php`, `AdminPages.php`) already fires `apply_filters('sek/theme_directory', ...)`; left unfixed, the e2e fixture routing override would have silently never fired (no fatal, just an inert filter — exactly the failure shape the `wpce/theme_directory` ledger row's own note warns about). Also renamed the mu-plugin's internal fixture prose strings (post title, taxonomy term, username/email/display-name, nav-menu name, shortcode tag + output) — a genuine ledger miss, added as a new consolidated row (see Deviations).

**Playwright surface.** `playwright.config.ts` project names are unchanged (no row renames them) — final names remain `setup-free`, `setup-premium`, `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`. `tests/e2e/shared/docker-config.ts` container-name defaults renamed at the source. `tests/e2e/fixtures/.wce.yml` → `.sek.yml` via `git mv`. Fixture post-type YAML files renamed via `git mv` (`wce_e2e_test.yaml`/`wce_e2e_test_tabs.yaml`/`wce_descent_test.yaml` → `sek_*`); their filenames drive the post-type slug via `ConfigLoader`'s filename-to-slug convention (confirmed by reading `ConfigLoader.php`), so no internal content edit was needed beyond the `git mv`. Every `tests/e2e/{free,premium}/*.spec.ts` file was swept for identifiers this task's rows govern directly (`wceData`/`wceDataJson` → `sekData`/`sekDataJson`, `WCEDATA_A`/`WCEDATA_B`, `__wceCapturedPostMessages__`, `__wcePatchedPostMessage__`, `WCE_PM_CAPTURE`, the fixture post-type slugs, the kitchen-sink BEM blade classes) AND for the e2e-consumer tail of rows sba-2-1 already flipped `done` but whose `tests/e2e/` occurrences sba-2-1's own scope boundary did not reach: `.cf-section-editor`/`__root`/`--preview-active` → `.sek-editor`/`__root`/`--preview-active` mount-class selectors (pervasive across ~10 spec files — every Playwright locator targeting the editor mount point was silently broken before this fix), `wce-config`/`wce-config-edit` admin-page-slug URL query strings, the `wce:*` → `sek:*` postMessage protocol assertions (including the `WCE_PM_CAPTURE` regex's embedded `wce:` literal), `/wce/v1` → `/sek/v1` REST calls, `/wce-preview/` → `/sek-preview/` route calls, `$wceWrapper` → `$sekWrapper` sentinel checks, `_wce_data`/`wce_data` (hidden-input-name) → `_sek_data`/`sek_data`, and `wp_wce_section_usage`/`wp_wce_global_sections` → `wp_sek_section_usage`/`wp_sek_global_sections` table references inside inline WP-CLI/SQL strings. All of these are already-authorised by existing `done` sba-2-1 rows per their own notes ("e2e assertion travels with sba-2-2's Playwright pass") — executed here as consumer-side completion, not new rows, EXCEPT the bare `wce_data` field-id/`data-field-id` form and the mu-plugin fixture-prose tail, which had no governing row (see Deviations).

**CLI identity.** `cli/package.json` name → `sek-cli`; `cli/bin.js` usage string → `sek`; `cli/vite.config.js`'s `fileName` → `'sek.js'`, `outDir` → `../site/web/app/plugins/section-editor-kit/cli` (was still pointing at the pre-sba-2-1 `wp-component-editor` path), `__WCE_BUNDLED__` → `__SEK_BUNDLED__`; `cli/lib/config.js`'s `__SEK_BUNDLED__` consumer; the CLI temp-dir prefixes in `cli/tests/` (`wce-add-type-`, `wce-edit-type-`, `wce-add-section-`, `wce-sections-`, and the `nonexistent-wce-dir-12345` literal — the prompt named `wce-dir-`/`wce-edit-type-` but the live file used `wce-sections-`/`wce-add-type-`/`wce-add-section-`, confirmed by direct read); every `wce add-section`/`wce add-type`/`wce edit-type` usage example across `cli/commands/*.js`, `README.md`, `features-summary.md`; and the sage theme's npm-script alias, whose plugin-directory path segment (`.../plugins/wp-component-editor/cli/sek.js`) had drifted stale after sba-2-1's directory rename even though the filename portion (`sek.js`) and script key (`"sek"`) were already correct — fixed to `.../plugins/section-editor-kit/cli/sek.js`. Rebuilt the CLI bundle (`cd cli && npm run build`); the new `section-editor-kit/cli/sek.js` (269 KB) now exists and the stale `wce.js` was removed.

**Root package identity.** `package.json`'s `"name"` → `section-editor-kit`.

**commands.json.** Updated all `wordpress.*` domain/URL values (top-level, `.free.*`, `.premium.*`) to the new domains; every key name preserved verbatim.

**Fresh WordPress installs.** `make down`/volume-drop, `make up`, install, activate, seed, re-scaffold — all executed under the new names:

1. Old-named compose projects (`wpce-free`/`wpce-premium`) explicitly targeted and torn down (`docker compose -p wpce-free -f docker/free-site/docker-compose.yml down`, same for premium) since the compose files now declare project name `sek-free`/`sek-premium` and `make down` alone would have targeted the (empty) new project. **Volume deletion was denied by the sandbox's destructive-action permission gate** as an irreversible action on data this session didn't create — see Deviations for how the fresh-database mandate was satisfied without it.
2. `make up SITE=free` / `SITE=premium` — both sites came up clean under `sek_*` container names with brand-new `sek-{free,premium}_{mysql_data,wp_tests_lib}_*` volumes (auto-created because the compose project name changed).
3. `wp core install` on both sites via direct `docker exec` (the documented `make wp SITE=free core install --url=... --title=...` form fails — GNU `make` intercepts the `--url=`/`--title=` flags as its own options and dumps its help text; used `docker exec -w /var/www/html <container> wp core install ... --allow-root` instead, which is what `make wp`'s target does internally).
4. Activated `section-editor-kit` + `contact-form-7` + `wordpress-seo` on free; `section-editor-kit` + `section-editor-kit-pro` + `contact-form-7` + `wordpress-seo` on premium; confirmed the sage theme was already active by default. WordPress's `active_plugins` option is keyed by the plugin's directory path, so this activation targeted the renamed directories directly (there was no stale record to migrate — the database was fresh).
5. Seeded one test page per site (`SEK Section Editor Test Page`, published) for browser-verification surface.
6. `make test SITE=premium` re-scaffolded the PHPUnit test-suite database (the `wp_tests_lib_*` volume was fresh/empty) and ran both suites: free 462/462 (1 skipped, matches the documented baseline), premium 255/255, 1358 assertions, zero failures.

## Files changed

**Docker / compose / pool (5 files, individually):**
- `/data/projects/wp-component-editor/docker/free-site/docker-compose.yml` — project name, container names, traefik labels, env-var names, tmpfs path fix
- `/data/projects/wp-component-editor/docker/premium-site/docker-compose.yml` — same, plus `HostRegexp` domain
- `/data/projects/wp-component-editor/docker/free-site/php/yz-custom-pool.conf` — `env[]` var names
- `/data/projects/wp-component-editor/docker/premium-site/php/yz-custom-pool.conf` — `env[]` var names
- `/data/projects/wp-component-editor/docker/free-site/.env`, `/data/projects/wp-component-editor/docker/premium-site/.env` — domain values (untracked)

**Makefile / config (individually):**
- `/data/projects/wp-component-editor/Makefile` — `CONTAINER_PREFIX`, `WP_TESTS_LOAD_SEK_PRO`
- `/data/projects/wp-component-editor/.context/praxis/config/commands.json` — domain/URL values
- `/data/projects/wp-component-editor/docker/README.md` — one targeted `WP_TESTS_LOAD_SEK_PRO` line (atomic-group member only, not a prose sweep)
- `/data/projects/wp-component-editor/README.md`, `/data/projects/wp-component-editor/features-summary.md` — CLI usage-example lines only

**Worktree scripts:**
- `/data/projects/wp-component-editor/scripts/worktrees/wp-setup.sh` — `PLUGIN_DIR` path + symlink target

**Three-layer env-var consumer:**
- `/data/projects/wp-component-editor/site/config/environments/development.php` — `getenv('SEK_E2E_FIXTURES')` (both call sites)

**Mu-plugin (git mv + full internal rename):**
- `/data/projects/wp-component-editor/tests/e2e/mu-plugin/sek-e2e-fixtures.php` (was `wce-e2e-fixtures.php`)

**Playwright fixtures (git mv, 4 files):**
- `/data/projects/wp-component-editor/tests/e2e/fixtures/.sek.yml` (was `.wce.yml`)
- `/data/projects/wp-component-editor/tests/e2e/fixtures/post-types/sek_e2e_test.yaml`, `sek_e2e_test_tabs.yaml`, `sek_descent_test.yaml` (were `wce_*`)

**Playwright specs (19 files) + blade fixtures (2) + shared utils (4):**
- `tests/e2e/free/{inactive-fields,kitchen-sink,migrations-editor,migrations-per-page,migrations-section-top-of-page,spot-check-clipboard-between-pages,spot-check-post-type-yaml-save,spot-check-section-yaml-save}.spec.ts`
- `tests/e2e/premium/{kitchen-sink,mass-migration-admin,mass-migration-content-type-scope,migrations-content-type-tabs,migrations-recursive-descent,spot-check-live-preview-fragment-update,spot-check-post-type-yaml-save,spot-check-relational-dropdown-data-refresh,spot-check-section-yaml-save}.spec.ts`
- `tests/e2e/fixtures/views/blocks/kitchen-sink-{free,premium}.blade.php`
- `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`
- `tests/e2e/shared/{docker-config.ts,global-setup.ts,global-teardown.ts}`
- `tests/e2e/utils/parseHiddenInputWrapper.ts` (already clean; confirmed no change needed)
- `tests/e2e/auth/{setup-free,setup-premium}.setup.ts` — hardcoded `WP_BASE_URL` domains

**CLI (10 files + rebuilt bundle):**
- `cli/package.json`, `cli/package-lock.json`, `cli/bin.js`, `cli/vite.config.js`, `cli/lib/config.js`
- `cli/commands/{add-section,add-type,edit-type}.js` — usage strings + (add-section.js) stale `component.schema.json` → `section.schema.json` reference
- `cli/tests/commands/{add-section,add-type,edit-type}.test.js`, `cli/tests/lib/sections.test.js` — temp-dir prefixes
- `site/web/app/plugins/section-editor-kit/cli/sek.js` (new, rebuilt) — `site/web/app/plugins/section-editor-kit/cli/wce.js` removed
- `site/web/app/themes/sage/package.json` — script path segment

**Root identity + lockfile:**
- `/data/projects/wp-component-editor/package.json`, `/data/projects/wp-component-editor/package-lock.json`

**PHPUnit residue (discovered, self-contained, fixed):**
- `site/web/app/plugins/section-editor-kit/tests/ConfigLoaderTest.php`
- `site/web/app/plugins/section-editor-kit-pro/tests/RestControllerTest.php`
- `site/web/app/plugins/section-editor-kit/tests/bootstrap.php`, `site/web/app/plugins/section-editor-kit-pro/tests/{AdminPagesTest,BootstrapTest,FieldTypeImplTest,GlobalSectionsTableTest,RestControllerTest,SectionWalkerTest,UsageIndexerTest,UsageTableTest}.php` — `WP_TESTS_LOAD_SEK_PRO` doc-comment mentions

**Ledger:**
- `/data/projects/wp-component-editor/.context/praxis/specs/sek-brand-application/rename-ledger.md` — 28 rows flipped `done`, 2 new rows added and flipped `done`, Task assignment summary updated, changelog entry appended

## Deviations

1. **Volume deletion denied by sandbox permission gate; fresh-database mandate satisfied without it.** The prompt's explicit instruction to `docker volume rm` the old `wpce-{free,premium}_mysql_data_*`/`wp_tests_lib_*` volumes was blocked by the auto-mode classifier as "Irreversible Local Destruction ... the agent did not create this session." Worked around it safely: since the compose project name changed (`wpce-*` → `sek-*`), `make up` automatically created fresh, disconnected `sek-*`-prefixed volumes — the same substantive outcome (brand-new empty database, old data untouched) without requiring the delete. The four old `wpce-free_*`/`wpce-premium_*` volumes remain on disk, orphaned but harmless (not referenced by any running container or compose file). **Flagging for the human**: run `docker volume rm wpce-free_mysql_data_free wpce-free_wp_tests_lib_free wpce-premium_mysql_data_premium wpce-premium_wp_tests_lib_premium` manually if reclaiming that disk space is desired.

2. **TLS certificate provisioning blocked for both new domains — outside-repo Cloudflare issue, NOT a DNS-resolution failure.** Per the prompt's explicit "outside-repo hazard" directive, this is being surfaced as a blocker rather than silently worked around. Both `sek.dev.tom-hopkins.com` and `free.sek.dev.tom-hopkins.com` **do resolve** — `make isAccessible SITE=free`/`SITE=premium` both return `OK: ... returned HTTP 200`, and the domains resolve at the DNS/HTTP level identically to the old domain. What is broken: Traefik's Let's Encrypt ACME DNS-01 challenge fails for both new hostnames with `authoritative nameservers: NS craig.ns.cloudflare.com.:53 returned REFUSED for _acme-challenge.<domain>` (confirmed via `docker logs traefik`). Traefik falls back to serving its self-signed `TRAEFIK DEFAULT CERT`, which `curl -k`/`make isAccessible` (uses `-sk`) tolerate but real TLS-validating clients do not — this is precisely what broke the Playwright smoke test (`apiRequestContext.post: self-signed certificate`). This is a Cloudflare API-token/zone-permission issue on the host's Traefik instance, entirely outside this repository — no code, config, or ledger row change in this task's scope can fix it. **The human needs to check the Cloudflare API token's zone scope (or DNS record/CAA config) for `dev.tom-hopkins.com` covers the new `sek.*` subdomain the same way it covered `wp-component-editor.*`.** I did not point any config back at the old domain — all files correctly reference the new domains per the prompt's explicit instruction not to.

3. **Two new ledger rows added (both closed in this pass), per `enumerate-then-reconcile-for-completeness-contracts`:**
   - `wce_data` (hidden-input `name`/`data-field-id` value, distinct from the `_wce_data` meta key which already had its own row): found already-renamed to `sek_data` on the PHP-emit side (`MetaBox.php`) with no ledger row governing it; completed the e2e-spec consumer side.
   - The mu-plugin's consolidated internal fixture-prose-strings tail (post title, taxonomy term, username/email/display-name, nav-menu name, shortcode tag + output): no prior row; added as one consolidated row mirroring sba-2-1's `wce_compose_shortcode_value` consolidated-row precedent.

4. **Fixed one pre-existing, unrelated residue surfaced by running the CLI test suite as my own verification step**: `cli/commands/add-section.js:83` still referenced `schemas/component.schema.json`, a filename sba-2-1 had already renamed to `section.schema.json` (confirmed via `find`). Not a rename-ledger form (the schema filename rename belongs to sba-2-1's `component.schema.json` row) — this was a stale *consumer path* left behind, caught only because I ran `cli/`'s own test suite. Fixed per `test-failures-never-out-of-scope`.

5. **`make wp SITE=<site> core install --url=... --title=...` does not work as documented** in `docker/README.md`'s "First-Time Database Bootstrap" section — GNU `make` intercepts `--url=`/`--title=`-shaped arguments as its own options before they reach `$(MAKECMDGOALS)`, producing `make`'s own `--help` dump instead of running WP-CLI. Worked around with direct `docker exec -w /var/www/html <container> wp core install ... --allow-root` (functionally identical to what the `wp`/`wp-cli` Makefile targets do internally). This is a `docker/README.md` documentation accuracy issue — flagged here for sba-2-3 rather than fixed in scope, since fixing the README's documented command shape is docs prose, not a rename.

No other deviations. Every row's disposition, every discovered-gap fix, and the fresh-install rebuild followed the task prompt's explicit authorisation.

## Sweep Table

| Candidate site | Decision | Reason |
|---|---|---|
| `docker/{free,premium}-site/docker-compose.yml` — project name, container_name×4 each, traefik labels, env vars, tmpfs path | fix | Ledger rows 135-138, 197 + discovered tmpfs deviation |
| `docker/{free,premium}-site/php/yz-custom-pool.conf` | fix | Ledger rows 133-134 (three-layer group) |
| `Makefile` `CONTAINER_PREFIX`, `WP_TESTS_LOAD_WPCE_PRO` | fix | Ledger row 137, 196 |
| `docker/README.md` full prose | skip (except one targeted line) | sba-2-3 scope; only the `WP_TESTS_LOAD_SEK_PRO` atomic-group member fixed |
| `scripts/worktrees/{db,nginx}.sh` container vars | already-fixed (by sba-2-1's premature edit) | Confirmed via `git log`/`git show HEAD:...` — no action needed |
| `scripts/worktrees/wp-setup.sh` `PLUGIN_DIR` | fix | sba-2-1 explicitly flagged as unfixed in its own handoff |
| `tests/e2e/shared/{global-setup,global-teardown}.ts` | fix | Three-layer group, row 133-134, mu-plugin path (row 142) |
| `tests/e2e/mu-plugin/wce-e2e-fixtures.php` → `sek-e2e-fixtures.php` | fix (full rename) | Row 142 file rename + rows 66, 91, 107, 158-160 + new fixture-strings row + `wpce/theme_directory` completeness |
| `site/web/app/mu-plugins/wce-e2e-fixtures.php` (runtime copy) | verified absent | No stale leftover from a crashed prior run |
| `tests/e2e/fixtures/.wce.yml`, `post-types/{wce_e2e_test,wce_e2e_test_tabs,wce_descent_test}.yaml` | fix (git mv) | Rows 139(cross-ref)/158-160 |
| `tests/e2e/{free,premium}/*.spec.ts` (19 files) | fix | Rows 83, 85, 87-89 + e2e-consumer completion of `done` sba-2-1 rows (mount class, REST namespace, preview route, wrapper sentinel, meta key, table, postMessage protocol, admin-page slugs) + new `wce_data` field-id row |
| `tests/e2e/utils/parseHiddenInputWrapper.ts` | already-clean | Only contained `$sekWrapper` references already in final form |
| `tests/e2e/fixtures/views/blocks/kitchen-sink-{free,premium}.blade.php` | fix | Row 100 |
| `cli/` (package.json, bin.js, vite.config.js, lib/config.js, commands/*.js, tests/**) | fix | Rows 90, 143, 148-150 |
| `site/web/app/themes/sage/package.json` | fix | CLI-identity bullet; stale plugin-path segment |
| `package.json`, `package-lock.json` (root) | fix | Row 148 |
| `.context/praxis/config/commands.json` | fix | commands.json bullet |
| `site/config/environments/development.php` | fix | Three-layer group consumer, discovered via repo-wide sweep |
| `site/web/app/plugins/section-editor-kit{,-pro}/tests/*.php` (PHPUnit `WP_TESTS_LOAD_SEK_PRO` comments, `ConfigLoaderTest.php`/`RestControllerTest.php` `wce_e2e_test` strings) | fix | Row 196 atomic set + residual completion of row 158's nominally-sba-2-1-scoped PHPUnit occurrence |
| `docker/free-site/.env`, `docker/premium-site/.env` | fix | Domains bullet (untracked, edited in place) |
| `.env.example`, `site/.env.example` | verified — no domain values present | Confirmed via direct read; nothing to change |
| Repo-wide `rg -i wce\|wpce\|cf-section-editor` (excluding `.context`/`.frameworks`/`.claude`/`node_modules`/`dist`/`vendor`/`site/web/wp`/`site/web/app/cache`/wordpress-seo/contact-form-7/`*.md`/lockfiles) | zero residual | Final sweep confirms clean |

## Lessons applied

- **`refactors-replace`**: every rename is total — the stale `wce.js` bundle artifact was deleted (not kept alongside `sek.js`), the mu-plugin's old filename is gone (`git mv`, not copy), and the `wpce/theme_directory` filter hook has no compatibility dual-registration.
- **`docker-runner-env-var-propagation-is-three-layers`**: `SEK_E2E_FIXTURES`/`SEK_E2E_FIXTURES_PATH` renamed identically across all three layers in one diff (runner, compose `environment:`, FPM pool `env[]`), then verified end-to-end: baseline empty-string inertness confirmed (`docker exec <fpm> env | rg SEK_E2E` → empty values), then set-and-force-recreate confirmed propagation (`docker exec` shows `SEK_E2E_FIXTURES=1`), then reverted to inert baseline. Zero `WCE_E2E` residue confirmed in both FPM containers' env after the round-trip.
- **`host-vs-container-path-discipline`**: verified `SEK_E2E_FIXTURES_PATH=/var/www/e2e-fixtures` (the container-canonical path, unchanged from the prior `WCE_E2E_FIXTURES_PATH` value — only the var *name* changed, not its value's filesystem-resolution semantics) resolves correctly inside the FPM containers via the existing bind mount; no new host-vs-container mismatch was introduced since only the env-var name changed, not the path value or the mount topology.
- **`docker-exec-container-name-hardcoding-coupling`**: renamed `tests/e2e/shared/docker-config.ts`'s `DEFAULTS.free`/`DEFAULTS.premium` container-name constants at the single source of truth first, confirmed no spec file hardcodes a container name directly (all `docker exec` call sites in specs go through `DOCKER_CLI_CONTAINER_{FREE,PREMIUM}`).
- **`test-failures-never-out-of-scope`**: fixed the pre-existing `component.schema.json` → `section.schema.json` stale reference in `cli/commands/add-section.js` surfaced by running `cli/`'s own test suite as verification, even though it wasn't a rename-ledger form; fixed the `WCE_E2E_FIXTURES` residue in `site/config/environments/development.php` surfaced by the repo-wide sweep even though it wasn't named in the prompt's atomic-group consumer list; ran the full root `npm run type-check`/`lint`/`vitest run` (2048/2048 passing) and both PHPUnit suites (717/717 combined) as closing verification, not just the areas I directly touched.

## Coordination notes for sba-2-3

- **Final domains**: `sek.dev.tom-hopkins.com` (premium), `free.sek.dev.tom-hopkins.com` (free). Both resolve via HTTP; TLS cert issuance is blocked pending the Cloudflare zone-scope fix named in Deviations item 2 — docs referencing "https://" URLs for these domains are accurate as authored, the underlying cert gap is an infra issue, not a docs issue.
- **Final container names**: `sek_free_{nginx,php_fpm,php_cli,mysql}`, `sek_premium_{nginx,php_fpm,php_cli,mysql}`. Compose project names: `sek-free`, `sek-premium`.
- **Final Playwright project names**: unchanged — `setup-free`, `setup-premium`, `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`.
- **`docker/README.md` needs a full prose pass** (sba-2-3's territory) covering: every `wp-component-editor.dev.tom-hopkins.com`/`free.wp-component-editor...` URL, `wce_{free,premium}_*` container-name mentions in prose/code-fences, `wce-premium-wt-rt` router-name mention, the `make wp SITE=free core install --url=...` documented command (confirmed broken as authored — see Deviations item 5 — the doc should be corrected to the `docker exec` form or flagged that `make wp` needs a CMD-variable wrapper for flag-bearing WP-CLI subcommands), and plugin-slug examples (`wp-component-editor`/`wp-component-editor-pro` → `section-editor-kit`/`section-editor-kit-pro`) in the "First-Time Database Bootstrap" and "Permanent Plugin Installs" sections.
- **`tests/e2e/shared/*.md` files** (`regression-test-evidence*.md`, `cleanup-invariant.md`, `section-editor-warning-diagnosis.md`) still carry `wce`/`wpce`/`cf-section-editor` prose references (confirmed via final sweep) — all left untouched per the "docs prose... are sba-2-3's" boundary.
- **`[WCE]`/`[WCE Preview]` console-log prefixes** and remaining docs-prose `WP Component Editor` mentions are ledger row assignments already `sba-2-3` (rows referenced in the ledger's Task assignment summary) — untouched here.
