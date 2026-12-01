# Generator: Infrastructure Rename + Fresh Sites (sba-2-2)

You are a generator implementing the infrastructure stratum of the SEK rename: docker services and containers, the dev domains, the Makefile's remaining rows, worktree scripts, the three-layer e2e env vars, the Playwright config/fixtures/specs surface, the e2e mu-plugin, fixture post types, the CLI identity, the root npm package name, env examples, and `.context/praxis/config/commands.json` values — then a fresh WordPress install on both docker sites under the new names. Same discipline as sba-2-1: the old identity does not survive; no aliases, no dual naming.

The working directory is `/data/projects/wp-component-editor/`. All file operations use this as the base.

> **Search-tool note**: `grep` is shell-aliased in this environment — always use `rg` (or the Grep tool). Use `rg -F` for literal strings; single-quote patterns containing `{`/`}`/`[`/`]` when invoked via Bash.

## Step 1 — Read These Files First

Read every file below at session start. Locate content by identifier, not line number — the live file is authoritative, and sba-2-1's diff has already moved many paths since the plan's snapshot.

1. `.context/praxis/specs/sek-brand-application/rename-ledger.md` — **the authorisation contract**: every row with `assigned_task: sba-2-2` (28 rows at authoring time), plus `## Atomic-change groups` § Three-layer env vars, `## Keep-forever exclusions`, and `## Task assignment summary`.
2. Predecessor handoffs: Glob `.context/praxis/specs/sek-brand-application/tasks/sba-2-1/handoffs/generator-result-*.md` and read the highest-numbered file (plus the matching `evaluator-result-*.md`). sba-2-1 renamed the plugin directories, the mount class, the REST/preview routes, the meta key, and the JS surface — your Playwright-spec edits assert against sba-2-1's ACTUAL renamed identifiers, which you take from its handoff and the live code, not from this prompt. Its Coordination notes also record the pre-approved Makefile path split (plugin-path strings in the `test`/`composer-install`/`install-wp-tests` targets are already done) and any ledger rows it added.
3. `tests/e2e/shared/docker-config.ts` — the single source for container names; rename here first, consumers follow (lesson `docker-exec-container-name-hardcoding-coupling`).
4. `tests/e2e/shared/global-setup.ts` — the runner-side env-var assignments and the mu-plugin copy-mount constants (`MU_PLUGIN_SOURCE`/`MU_PLUGIN_TARGET`).
5. `docker/free-site/docker-compose.yml` and `docker/premium-site/docker-compose.yml` — service/container names, compose project `name:`, traefik labels, `environment:` blocks.
6. `docker/free-site/php/yz-custom-pool.conf` and `docker/premium-site/php/yz-custom-pool.conf` — the FPM pool `env[]` layer.
7. `Makefile` — `CONTAINER_PREFIX`, `WP_TESTS_LOAD_WPCE_PRO`, domains, help strings (the plugin-path segments were already handled by sba-2-1's split).
8. `playwright.config.ts` — project names, base URLs, env wiring.
9. Lessons: `.context/praxis/lessons/docker-runner-env-var-propagation-is-three-layers.md`, `.context/praxis/lessons/host-vs-container-path-discipline.md` — read both in full before touching any env var or path that crosses the container boundary.

## Predecessor Output

sba-2-1 landed the runtime identity: plugin directories are now `site/web/app/plugins/section-editor-kit{,-pro}`, the package is `packages/sek-core`, the mount class is `.sek-editor`, REST is `sek/v1`, the preview route is `/sek-preview/`, the meta key is `_sek_data`, fixtures' consumed hooks/globals/data-attributes are all `sek*`. **Read its generator-result handoff for the exact final forms** — every Playwright spec assertion you update must match what sba-2-1 actually produced (lesson `handoff-runtime-read`: line numbers and identifier claims in this prompt's snapshot go stale; the handoff and the live tree are authoritative).

Ledger corrections that live in YOUR rows (the review chain reassigned them from the research's framing): `wceData`/`wceDataJson` (Playwright test-local consts), `WCEDATA_A`/`WCEDATA_B`, `wce_env_path` (mu-plugin PHP local), `WCE_PM_CAPTURE` (postMessage-capture log tag in two premium specs), and `__wcePatchedPostMessage__`/`__wceCapturedPostMessages__` (Playwright sentinels). Also the review's L1b residue: the CLI/vitest temp-dir prefixes (`wce-dir-`, `wce-edit-type-` in `cli/tests/`; `wce-test-` in `vite-plugins/feature-flags.test.ts`) travel with your CLI/test-file renames even where a row's literal wording doesn't name them individually.

**Plan correction (verified at task authoring)**: the plan says the mu-plugin renames in "BOTH copies: `tests/e2e/mu-plugin/` and `site/web/app/mu-plugins/`". The second copy does not exist in the tree — it is a runtime copy-mount created by Playwright `globalSetup` and removed by teardown. Rename the tracked source `tests/e2e/mu-plugin/wce-e2e-fixtures.php` → `sek-e2e-fixtures.php` via `git mv`, and update the `MU_PLUGIN_SOURCE`/`MU_PLUGIN_TARGET` path constants in `global-setup.ts`; the runtime copy follows. If a stale `site/web/app/mu-plugins/wce-e2e-fixtures.php` leftover from a crashed prior run exists, delete it (`rm`, it is untracked) and note it in your handoff.

## The Authorisation Contract

The 28 sba-2-2 ledger rows are exhaustive and mandatory, same rules as sba-2-1: nothing renames without a row; every row executes or surfaces as a blocker; discovered ledger misses are added as new rows (all eight columns, `assigned_task: sba-2-2`, live-grep verified), renamed, and recorded as deviations. After your final sweeps, flip your rows' `status` to `done` and add a ledger changelog entry. Remaining `wce`/`wpce` hits in docs prose and console-log prefixes are sba-2-3's — leave them.

## Atomic-Change Group: Three-Layer Env Vars

`WCE_E2E_FIXTURES` → `SEK_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` → `SEK_E2E_FIXTURES_PATH` must change **identically across all three layers in this one diff** (lesson `docker-runner-env-var-propagation-is-three-layers`):

1. Runner: `tests/e2e/shared/global-setup.ts` `process.env` assignments (and any teardown/spec reads).
2. docker-compose: the `environment:` blocks in BOTH sites' compose files, preserving the `${VAR:-}` empty-default form (it is load-bearing for production inertness).
3. FPM pool conf: `env[...] = $...` lines in BOTH sites' `php/yz-custom-pool.conf`.

Plus the consumer: the mu-plugin's `getenv()` calls. `WCE_E2E_FIXTURES_DIR` is **NOT a member** — it is derived inside the mu-plugin PHP, renames as an ordinary code identifier there, and appears in no compose/pool file; do not add it to layers 2–3. `WP_TESTS_LOAD_WPCE_PRO` → `WP_TESTS_LOAD_SEK_PRO` is its own row with its own atomic set: `Makefile:109`, the PHPUnit bootstrap consumer, the two pro test files, `docker/README.md`'s mention — and per lesson `premium-suite-default-test`, the rename must NOT change the gating default (the pro suite stays unconditionally run by `make test`).

**Host-vs-container path discipline**: any path VALUE carried by these env vars must be valid in the receiving filesystem. When you touch the fixtures path wiring, verify the container-side path resolves: after the containers are up under new names, `docker exec <new-php-fpm-or-cli-container> ls -la <container-path>` — do not assume the mount topology from the compose file text alone.

## The Rename Surface (by area)

Work through your rows grouped as follows; the ledger row is authoritative for each exact old→new form.

- **Docker**: service + `container_name`s (`wce_free_*`/`wce_premium_*` → `sek_free_*`/`sek_premium_*`), compose project `name:` (`wpce-free`/`wpce-premium` → `sek-free`/`sek-premium`), traefik router/service labels, domains in labels.
- **Domains**: `wp-component-editor.dev.tom-hopkins.com` → `sek.dev.tom-hopkins.com`, `free.wp-component-editor.dev...` → `free.sek.dev.tom-hopkins.com`, across `docker/.env` / `site/.env` (both untracked — edit if present, and update the tracked `.env.example` files), compose labels, Makefile, and playwright config/base URLs. **Outside-repo hazard**: the new domains need wildcard DNS/hosts + traefik routing to resolve. After the rebuild, verify with `make isAccessible SITE=free` and `SITE=premium`; if either domain does not resolve, STOP and surface a blocker to the human naming exactly what is unreachable — do not silently skip the domain rows or point the config back at the old domains.
- **Makefile**: `CONTAINER_PREFIX := wce_$(SITE)` → `sek_$(SITE)` and every remaining row-listed string (plugin paths already done by sba-2-1 — verify, don't redo).
- **Worktree scripts**: `scripts/worktrees/{db,nginx,wp-setup}.sh` — container names, domains, plugin paths, env vars per their rows.
- **Playwright**: `playwright.config.ts` (project names stay as they are unless a row renames them — record the final project names in your handoff), `tests/e2e/shared/docker-config.ts` container constants (rename at the source; then sweep consumers), `global-setup.ts`, `tests/e2e/fixtures/.wce.yml` → `.sek.yml` (`git mv`), fixture post types `wce_e2e_test`/`wce_e2e_test_tabs`/`wce_descent_test` → `sek_*` (mu-plugin registration + every YAML fixture + every spec assertion), all `tests/e2e/{free,premium}/*.spec.ts` assertions against renamed routes, meta keys, selectors, globals, container names, and the `WCE_PM_CAPTURE`/`WCEDATA_*`/`wceData` test-locals.
- **Mu-plugin**: as in Predecessor Output above; also its internal identifiers per rows (`wce_env_path`, `WCE_E2E_Post_Search_Handler`, etc.).
- **CLI identity**: `cli/package.json` name → `sek-cli`, `cli/bin.js` usage string → `sek`, `cli/vite.config.js` `fileName` → `'sek.js'`, the bundled copy path inside the renamed free plugin, the sage theme's `package.json` npm-script alias, root `package.json:19-20` build:cli/test:cli paths if they shifted, and the cli temp-dir prefixes in `cli/tests/`. Rebuild the CLI bundle if the build output name changed (`cd cli && npm run build` or the root script) so the bundled `sek.js` exists where the plugin expects it.
- **Root package identity**: root `package.json` `"name"` → `section-editor-kit` (lockfile regenerates via `npm install` — expected, the ledger's Lockfile note authorises it).
- **commands.json**: update `.context/praxis/config/commands.json` VALUES (domains, URLs in the `wordpress` section) — keep every key name stable; downstream tasks' validation flows resolve through these keys.

## Fresh WordPress Installs (both sites)

After the rename lands, rebuild both sites from scratch — no data migrates by design:

1. `make down SITE=free` / `make down SITE=premium`, then remove the sites' database volumes (inspect the compose files for the volume names; `docker volume rm` them — the dev database is disposable per the spec's Decisions Register).
2. `make up SITE=free` / `make up SITE=premium` — containers come up under the new names.
3. Install WordPress on each site (the repo's established mechanism: `make install-wp-tests`-adjacent targets, WP-CLI in the php-cli containers, or the documented setup flow in `docker/README.md` — read the Makefile targets and follow the project's own procedure rather than improvising).
4. Activate the renamed plugins **by their NEW paths** (`wp plugin activate section-editor-kit` / `section-editor-kit-pro` on the premium site; free plugin only on the free site per the sites' established topology) and the sage theme. WordPress stores `active_plugins` by path, so old activation records are gone with the fresh database — activation must target the new directories.
5. Re-add minimal test content (a page or two exercising the editor metabox) so browser verification and later phases have a surface. Credentials per `commands.json` (`admin`/`admin`).
6. Re-scaffold the PHPUnit test database (`make install-wp-tests` or equivalent target) since the mysql volume was dropped.

Confirm `make isAccessible SITE=free` and `SITE=premium` both pass against the NEW domains.

## What Stays

- Docs prose and console-log prefixes (sba-2-3's rows).
- The `${VAR:-}` empty-default compose form and the pro-suite-unconditional `make test` default.
- Excluded paths, keep-forever rows, lockfile noise (regenerates via gates).
- Playwright output discipline: any `--output` you touch or document uses `test-results/<name>`, never `test-results-<name>` at repo root.

## Boundaries

You do not run the validation suites as gates — the evaluator does. You DO run the infrastructure commands that ARE the implementation: `make down/up`, `docker volume rm`, WP-CLI installs/activations, `npm install` for lockfile regeneration, the CLI build. You may run a single smoke Playwright spec to sanity-check your own wiring, but the authoritative dispatch belongs to the evaluator.

You do not write progress entries or update task status in `tasks/index.yaml`. You DO update the rename ledger (row flips, discovered-row additions, changelog).

You do not run git commands for staging or committing (`git mv` for tracked file renames is the sanctioned exception). The orchestrator owns the commit.

You do not spawn sub-agents.

**On retry attempts**: previous changes are on disk; run `git status`/`git diff HEAD` first and make targeted fixes. Container/site state persists between iterations — check `make ps` before re-running rebuild steps.

## Final Sweeps and Ledger Closure

For each of your rows: `rg -F '<old_form>'` with the ledger's canonical exclusion globs; self-signalling markers (`; echo "SWEEP_DONE exit=$?"`); categorise survivors (sba-2-3's rows and lockfile noise are expected; your own residue is a fix). Verify the three-layer alignment end-to-end: with the runner var set, `docker exec <new-fpm-container> env | rg '^SEK_E2E'` shows the values, and zero `WCE_E2E` remains in any layer. Flip your rows to `done`, changelog the ledger, and embed the sweep summary plus the three-layer verification evidence in your handoff.

## Output Format

Write your result to the handoff path the orchestrator provided, following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — grouped by the areas above, including the rebuild narrative (volumes dropped, install steps, activation, test content, test-db scaffold).
2. **Files changed** — grouped with counts; list the compose/pool/Makefile/config files individually.
3. **Deviations** — every added ledger row with evidence; any mount/DNS/topology discovery; the stale mu-plugin leftover if found. If none, say so.
4. **Lessons applied** — enumerate each prescribed lesson by id verbatim (`refactors-replace`, `docker-runner-env-var-propagation-is-three-layers`, `host-vs-container-path-discipline`, `docker-exec-container-name-hardcoding-coupling`, `test-failures-never-out-of-scope`) with the concrete edit or verification where each fired.
5. **Coordination notes for sba-2-3** — final domains, container names, Playwright project names, anything the docs sweep must reflect.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns, not what you implemented.
