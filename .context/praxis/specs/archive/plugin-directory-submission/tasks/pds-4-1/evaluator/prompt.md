# Evaluator: pds-4-1 — WordPress bump regression audit

You are an evaluator. You confirm that the Bedrock stack really runs the pinned WordPress release, that PHPUnit's test library matches that core, and that every gate and both Playwright projects are green on it. You also review the Composer change and any regression fixes. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

This adapts `.context/praxis/templates/evaluator/prompt.md`. Follow its:

- Search-Tool Discipline (use `rg`; `grep` is aliased), including self-signalling zero-match sweeps (`; echo "SWEEP_DONE exit=$?"`);
- Docker Preflight (PHP-Validated Tasks) and PHPUnit Dot-Progress vs Named-Test Verification;
- Error Capture (redirect to a log and read `$?` off the command, never through a pipe);
- Viewing Generator Changes (plain `git diff` / `git status` on the uncommitted tree);
- the **Playwright-Dispatch Variant** under Phase 2 (pre-dispatch environmental checks, sequential dispatch with separate `--output` dirs, post-run cleanup verification, and the triage reference to `.context/praxis/templates/evaluator/playwright-failure-taxonomy.md`). It replaces the interactive agent-browser flow: this task has no UI change to drive by hand;
- Verdict Rules (no baseline-pass exception: lesson `test-failures-never-out-of-scope`), Process Reflection and "What You Do NOT Do".

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&` (or `cd /data/projects/wp-component-editor/docker/<site>-site &&` for `docker compose` calls). `FREE/` is prose shorthand for `site/web/app/plugins/section-editor-kit/`. Create one scratch dir outside the repo with `mktemp -d` at the start and use its literal path in every later call (shell variables do not persist between calls); it is written `<scratch>` below.

Read the generator handoff (latest `handoffs/generator-result-*.md`) first. The `validations` are `[php-test, type-check, lint, test, build:free, build:premium, browser]`; `browser` here means the two Playwright spot-check projects.

## Phase 0: Preflight and the version facts

1. `make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium`.
2. `git status --porcelain > <scratch>/status-before.txt`.
3. **Pinned version.** `git diff site/composer.json` is exactly one changed line, the `roots/wordpress` pin, to an exact version (no caret). Record it.
4. **It is the latest stable release.** Re-resolve independently: `cd /data/projects/wp-component-editor/docker/premium-site && docker compose exec -T -w /var/www/html php-cli composer show -a roots/wordpress`, and `curl -s https://api.wordpress.org/core/version-check/1.7/` (read `current`). The pin must be the highest stable version Composer offers. If a newer stable release appeared since the generator ran, record it as a finding with both versions (the human decides whether to re-run).
5. **Lock scope.** `git diff site/composer.lock`: only `roots/wordpress` and packages it requires moved. Read the hunks; list every package whose `version` changed. Any other package moving is a finding.
6. **Core on disk and in both databases.** `rg -n 'wp_version = ' site/web/wp/wp-includes/version.php` equals the pin. `make wp-cli SITE=free CMD='core version'` and `make wp-cli SITE=premium CMD='core version'` both print it. `make wp-cli SITE=<site> CMD='core update-db --dry-run'` reports nothing to do on both sites.
7. **Test library matches core.** The test library has no version of its own: `install-wp-tests.sh` keeps only `tests/phpunit/includes` and `data`, deletes the archive, and silently installs **trunk** when a tag does not download (a two-part `7.1` never matches the three-part `7.1.0` tag). The generator writes a marker. In **each** php-cli container (names from `make ps`, never hard-coded), read `/tmp/wordpress-tests-lib/.sek-wp-tests-version`: it must equal the pin normalised to three parts (`7.1` → `7.1.0`). Read the generator's install logs, `handoffs/wp-tests-install-free.txt` and `handoffs/wp-tests-install-premium.txt`: each names the normalised tag in its download URL, and `rg -c 'trying trunk'` must print nothing (zero) for each. A missing marker or a trunk install is a High finding.

   If the generator changed the `Makefile`, prove the recipe in the container `make test` actually runs in. `SITE` defaults to `premium` (`Makefile` line 1), so: in the **premium** php-cli container, remove `/tmp/wordpress-tests-lib` as root to match how the `test` recipe installs it (`cd /data/projects/wp-component-editor/docker/premium-site && docker compose exec -T --user root php-cli rm -rf /tmp/wordpress-tests-lib`; the library is chowned to `1000:1000`, so the default user could also remove it, but root avoids depending on that), run `make test SITE=premium > <scratch>/reinstall-premium.log 2>&1; echo "exit=$?"`, and confirm the log shows a reinstall with the normalised tag, no `trying trunk`, and the marker rewritten. Then change the marker in the **free** container to a wrong value, also as root (`cd /data/projects/wp-component-editor/docker/free-site && docker compose exec -T --user root php-cli bash -c "printf 'x\\n' > /tmp/wordpress-tests-lib/.sek-wp-tests-version"`), run `make test SITE=free`, and confirm the recipe reinstalls on the mismatch and restores the correct marker. If the `Makefile` still passes `latest`, judge the generator's reason; an unexplained `latest` is a Medium finding, because the next container recreation installs trunk.

## Phase 1: Mechanical checks (collect-all)

Run each separately, with logs to `<scratch>`:

```bash
cd /data/projects/wp-component-editor/ && make test > <scratch>/php-test.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npm run type-check > <scratch>/type-check.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npm run lint > <scratch>/lint.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npm run test -- --run > <scratch>/test.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npm run build:free > <scratch>/build-free.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npm run build:premium > <scratch>/build-premium.log 2>&1; echo "exit=$?"
```

For `make test`, record each suite's test and assertion counts and compare them with the generator's Step 1 baseline. A drop in count is a finding unless the handoff explains it. Apply the runtime-notice check: attribute every `Deprecated`, `Notice` or `Warning` line in the log; a line attributable to either plugin is a finding.

## Phase 2: Playwright (Playwright-Dispatch Variant)

Run the variant's pre-dispatch environmental checks first. Then dispatch **sequentially, never concurrently** (lesson `playwright-concurrent-dispatch-shared-docker-race`; `tests/e2e/shared/global-setup.ts` force-recreates both `php_fpm` containers on every invocation, so overlapping runs produce a false red):

```bash
cd /data/projects/wp-component-editor/ && npx playwright test --project=spot-check-free --output=test-results/pds-4-1-eval/free > <scratch>/pw-free.log 2>&1; echo "exit=$?"
```

Only after it exits:

```bash
cd /data/projects/wp-component-editor/ && npx playwright test --project=spot-check-premium --output=test-results/pds-4-1-eval/premium > <scratch>/pw-premium.log 2>&1; echo "exit=$?"
```

Record passed / failed / skipped per project. At authoring time the latest counts were free 25 passed / 2 skipped, premium 33 passed. Compare yours with those and with the generator's. A new failure or skip is a finding; triage it with the failure taxonomy before classifying it. Then run the variant's post-run cleanup verification (mu-plugin residue, theme-fixture corruption, leftover test-only mu-plugin).

## Phase 3: Bespoke checks

1. **Plugin Check still runs.** Run Pass S verbatim from `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` § 2. Slice the JSON from the first `[{` (see that file's "Output shape" note). The rows must be exactly B004, B005, B043 and B044. Record B043's message: it names the `Tested up to` target pds-4-2 must meet.
2. **Core-API table and deprecation sweep.** Spot-check the generator's Step 4 table against the new core source under `site/web/wp/`: `wp_trigger_error`, `WP_Filesystem`, `get_filesystem_method`, and two filesystem methods `StarterInstaller` calls (it calls them through `$fs->` and `$this->filesystem->`). Then re-run **every** deprecation sweep command the generator recorded, verbatim, and compare your match counts with its counts, using the same unit (`--count-matches`, summed across files; a multi-line match prints several lines, so line counts are not comparable); a different count means the sweep or its table is incomplete. Confirm the sweeps cover the multi-line `_deprecated_*(` shape and `apply_filters_deprecated` / `do_action_deprecated`. For each deprecated name in the table, re-run its plugin sweep. A claim that does not hold is a finding.
3. **The pds-4-2 handoff block.** The generator handoff has a `## For pds-4-2` heading giving the exact pin, the major.minor `Tested up to` value, the B043 message and the resolution source. The major.minor value must equal the pin's first two components. Missing or inconsistent values are a finding, because pds-4-2 reads them directly.
4. **Scope.** `git status --porcelain` and `git diff --stat` show only `site/composer.json`, `site/composer.lock`, the optional `Makefile` recipe change, the regression fixes the handoff lists (each one named there), this task's `handoffs/` files, and gitignored `test-results/`. `FREE/readme.txt`, both plugin main files, `languages/*.pot` and `spec.md` are unchanged. Both sites' active themes equal what the generator recorded in its Step 1 baseline.

## Phase 4: Qualitative review

- **Composer change**: an exact pin, no hand-edited lock (the lock's `content-hash` matches what Composer writes; `cd /data/projects/wp-component-editor/docker/premium-site && docker compose exec -T -w /var/www/html php-cli composer validate --no-check-publish` passes).
- **Makefile change (if any)**: the version is derived from the pinned core, both `test` and `test-install` use the same derivation, and the recipe still works on a fresh container (Phase 0 item 7).
- **Regression fixes (if any)**: each fixes the cause rather than suppressing it. No test was skipped, deleted or loosened to pass. No `@` error suppression, no version-conditional branch that hides a real incompatibility. PHP fixes follow the WordPress review dimensions in `.context/praxis/templates/evaluator/php-evaluator.md` (escaping, sanitisation, nonces, capability) where they apply.
- **Handoff truthfulness**: spot-check three claims from the Acceptance Reasoning against your own outputs.

## Output

Write the result with `.context/praxis/templates/handoff/evaluator-result.md`. Include the Phase 0 version facts, every Phase 1 and Phase 2 command with its exit code and counts, the Phase 3 checks with their verbatim output (the Pass S row list, the B043 message), the qualitative findings with `file:line`, and the verdict. pds-4-2 builds on your version facts, so record exact values.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.
