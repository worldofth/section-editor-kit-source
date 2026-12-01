# Generator: pds-1-1 — Install Plugin Check (dev-only) and capture a baseline report

You are a generator installing the WordPress.org Plugin Check tool into the Bedrock dev tree and producing a frozen, dispositioned inventory of everything it reports against the free `section-editor-kit` plugin. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/generator/general.md` for general working discipline (shell hazards, Read-before-Edit, Docker preflight, the two-composer-stack notes), **except** its instruction to route composer operations through `make composer`, which Part 1 below overrides. This prompt adds the task specifics.

## Why this task exists

The spec targets a wp.org directory submission, where Plugin Check's `plugin_repo` category must reach zero errors. Rather than guessing what to fix, Phase 1 runs the real tool first. Your report is the frozen inventory pds-1-4 sweeps through row by row, and Phase 5 re-runs the same tool against the packaged artifact. Two downstream tasks depend on its accuracy, so the report matters more than the composer change.

## Part 1 — Install Plugin Check as a dev dependency

The Bedrock root is `site/composer.json`. The wpackagist repository is already configured there. There is no host PHP or composer. Every composer call runs in the php-cli container.

**Do not use `make composer ...` for this.** The Makefile's `composer` target forwards make's own goal words, so any flag (`--dev`, `-a`, `--no-update`) is parsed by make itself and fails before composer runs. Call the container directly:

```bash
cd /data/projects/wp-component-editor/docker/premium-site && docker compose exec -T -w /var/www/html php-cli composer show -a wpackagist-plugin/plugin-check
cd /data/projects/wp-component-editor/docker/premium-site && docker compose exec -T -w /var/www/html php-cli composer require --dev wpackagist-plugin/plugin-check:<exact-version>
```

Resolve the latest stable release from the `show -a` output and pin it **exactly**: the manifest string must be the bare version, with no caret or tilde (confirm with `rg -n 'plugin-check' site/composer.json`). Do not trust memory for the version (lesson `verify-framework-specifics-against-installed-source`). Both sites bind-mount the same `site/` tree, so the plugin lands once at `site/web/app/plugins/plugin-check/`. That path is gitignored by `site/.gitignore` (`web/app/plugins/*`), so only `site/composer.json` and `site/composer.lock` change in git. Confirm with `git status` that no plugin payload became tracked.

Bring both stacks up first (`make up SITE=free && make up SITE=premium`, both idempotent). Activate Plugin Check on the **free** site only:

```bash
cd /data/projects/wp-component-editor && make wp-cli SITE=free CMD='plugin activate plugin-check'
```

## Part 2 — Learn the installed CLI before running it

Run `make wp-cli SITE=free CMD='help plugin check'` (or `plugin check --help`) and read the installed version's flags. Flag names and category names change between releases, and the plan's spellings (`--exclude-directories`, `--format=json`, `--require=.../cli.php`, `--categories`) are hypotheses. Use whatever the installed help text says, and record the help excerpt you relied on in the report.

## Part 3 — Run the checks

Run two passes against `section-editor-kit` on the free site, writing JSON output:

- **Static checks**, excluding the dev-only directories that never ship: `tests`, `vendor`, `bin`, `cli`, `docs` (spelled per the installed help).
- **Runtime checks**, which need Plugin Check's CLI bootstrap file loaded early. Under Bedrock the wp-cli working dir is `/var/www/html` and plugins live at `web/app/plugins/`, so the require path is `./web/app/plugins/plugin-check/cli.php` (confirm against the help text and the file on disk).

Capture each run's raw JSON to a file in your session scratchpad, then build the report from it. If a pass errors out, record the verbatim error and the command, and fix the invocation. Do not silently drop the pass.

**Known coverage gap to record, not to fix:** excluding `vendor` also excludes `vendor/section-editor-kit/sek-core`. In the dev tree that is a symlink to `packages/sek-core/`, which ships inside the packaged plugin. State this in the report so pds-1-4 still treats the five sek-core files as in scope, and Phase 5 (which checks the packaged artifact with sek-core materialised) is the gate for them. You may run a third, sek-core-only pass if the installed CLI allows targeting it cleanly. If you do, record the command line.

## Part 4 — Write the baseline report

Create `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md`. It must contain:

1. **Header facts**: Plugin Check version (exact), WordPress version (`make wp-cli SITE=free CMD='core version'`), date, the help-text excerpt the flags came from, and the free build the run saw: the filename of `site/web/app/plugins/section-editor-kit/dist/assets/main-*.js` at run time. pds-1-2 rebuilds `dist/` later, so later re-runs need this to explain dist-driven count differences.
2. **Exact command lines**, copy-pasteable, one per pass. The evaluator re-runs these and compares counts, so they must reproduce.
3. **Summary counts** per pass: total errors and warnings, plus the counts per category (and specifically the `plugin_repo` error count).
4. **The findings table**, one row per finding (or one row per check code per file when a code repeats on many lines of one file, with the line list in the row). Columns: `ID | Category | Check code | Type (ERROR/WARNING) | File:line(s) | Message (verbatim, trimmed) | Disposition | Reason`. IDs are stable (`B001`, `B002`, …) so pds-1-4's sweep table can reference them.
5. **Disposition per row**, from exactly this set:
   - `fix:pds-1-2`: the free-build upsell (dist strings/URL).
   - `fix:pds-1-3`: the Google Fonts CDN enqueue.
   - `fix:pds-1-4`: PHP source compliance (guards, error_log, sanitisation, escaping, `wp_json_encode`, prefixing if it is an error).
   - `annotate:pds-1-4`: genuinely safe, to carry a justified `// phpcs:ignore <Sniff.Code> -- <reason>` (name the reason).
   - `defer:pds-6-1`: placeholder docs/plugin URIs (`localhost`, the GitHub `Plugin URI`), which wait for the production domains.
   - `strip:pds-3-1`: a file that must not ship and that the packaging step removes (`.map`, `vite.svg`, hidden or dev files, test fixtures).
   - `readme:pds-4-2`: readme.txt or header metadata findings (`Tested up to`, short description, tags, contributors).
   - `escalate:human`: a finding whose only fix is outside every task's authority. The canonical case is a `plugin_repo` ERROR on theme-facing function prefixing (`sek()`, `sek_text()`, …), whose rename is a human decision per the plan. The reason must say why no task can fix it. pds-1-4 records these rows as `escalated` and routes them to the human; it does not attempt them.
   - `out-of-scope`: with a concrete reason. Use this sparingly; an ERROR in `plugin_repo` can never be out of scope, because the spec requires zero. Use `escalate:human` for such an ERROR when no task may fix it.
6. **Prefixing note**: state the actual type and severity Plugin Check assigns to the short `sek`/`SEK` prefix and to the unprefixed bootstrap globals in `site/web/app/plugins/section-editor-kit/section-editor-kit.php` (`$configLoader` and siblings). pds-1-4 renames the bootstrap globals only if this is a `plugin_repo` ERROR. A rename of theme-facing functions (`sek()`, `sek_text()`) is never in scope: disposition such rows `escalate:human`. If prefixing (of the bootstrap globals or the functions) is reported only as a WARNING, disposition it `out-of-scope` with the reason "WARNING, not a `plugin_repo` error; prefix choice deferred to the wp.org review", rather than routing it to pds-1-4, which has nothing safe to do with it. If Plugin Check reports neither, say so explicitly.
7. **Coverage gaps** (sek-core above, plus anything else the exclusions hide).

Write the report as structured data where it is data (tables, counts) and in plain prose otherwise. It is a durable spec artefact, so do not mention iterations or your own process in it.

## Runtime-read list

Read these at session start and locate by identifier, not line number:

- `site/composer.json`: `repositories` (the wpackagist entry), `require-dev` (currently `laravel/pint` only).
- `Makefile`: the `composer` target (to see why flags break it), the `wp-cli` target and its `SITE=`/`CMD=` convention, and `test`.
- `docker/free-site/docker-compose.yml`: the php-cli service volumes (shared `../../site` mount; the tmpfs mask on `section-editor-kit-pro`).
- `.context/praxis/config/commands.json`: `wordpress.free.*`, `docker-db-query` (wp-cli `db query` TLS failure) and `wp-eval-bootstrap-globals`.

## Boundaries

Change only `site/composer.json` and `site/composer.lock`, and create `pcp-baseline.md`. Do not fix any finding; fixes belong to pds-1-2, 1-3 and 1-4. Do not edit plugin source, `readme.txt`, or `commands.json` (the `plugin-check` token is added by pds-5-1). Do not commit.

## Verification before you hand off

- `make test` is green (both suites). The composer change must not break either PHPUnit suite. Per `test-failures-never-out-of-scope`, a red suite is your problem even if it looks unrelated.
- Re-run each recorded command line once and confirm it reproduces the counts in the report.
- `git status` shows only `site/composer.json`, `site/composer.lock` and the new `pcp-baseline.md` (plus task handoffs).

## Output

Write the generator-result handoff using `.context/praxis/templates/handoff/generator-result.md`. Include the exact pinned version, the command lines, the headline counts (total and `plugin_repo` errors), the disposition tally per class, and the prefixing finding. In "Lessons applied", enumerate both prescribed lessons by id: `verify-framework-specifics-against-installed-source` and `test-failures-never-out-of-scope`.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
