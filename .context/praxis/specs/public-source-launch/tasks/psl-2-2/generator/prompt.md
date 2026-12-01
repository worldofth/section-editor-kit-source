# Generator: psl-2-2 — Rename slice 1: namespaces and Composer autoload

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator executing one slice of a ledger-authorised total rename. Follow `.context/praxis/templates/generator/refactor.md` § Ledger-Authorised Rename Sub-Variant (the `assigned_task` column is your authorisation contract; atomic change groups move together; the pre-substitution cross-check is mandatory before any blanket substitution) and its § How to Work and § Boundaries. One clause does not apply: the sub-variant's "flip each owned row's status to `done` and update the ledger's Sweep Record". This mapping has no status field and no Sweep Record; the `check:prefix -- --slice` counts are the record. Never edit an existing row; only add a row for a straggler. You run the slice's gates yourself; the evaluator re-runs them.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

## Why this task exists

Spec D5/D6: `SEK\` (with `SEK\Core\`, `SEK\Migrations\`, `SEK\Tests\`) becomes `SEKEditor\`, and `SEKPro\` becomes `SEKEditorPro\`, across both plugins, `packages/sek-core`, the three themes, tests, scripts and runbooks. This slice renames the namespace class only, in every consumer at once, so free and Pro never disagree (plan: "a class renamed in one commit across every consumer"). Every other class keeps its old name until its own slice.

## Predecessor output: read live before you plan

psl-2-1 wrote the contract. Glob `.context/praxis/specs/public-source-launch/tasks/psl-2-1/handoffs/generator-result-*.md`, read the highest number, and its progress session's "check:prefix baseline (psl-2-1)" heading (lesson `handoff-runtime-read`). From it take:

- `scripts/prefix-rename/mapping.yaml`: **your scope is exactly the rows with `assigned_task: psl-2-2`**. The mapping is authoritative over this prompt's examples and over the plan's file list.
- `scripts/prefix-rename/allowlist.yaml` and `reconciliation.md`: what must stay (for example the `packages/sek-core` directory and its Composer package name `section-editor-kit/sek-core`, which are file and package names, D5).
- `npm run check:prefix -- --slice psl-2-2`: the baseline count for this slice, which you drive to zero. The slice rule set at psl-2-1's task creation: a slice renames every occurrence of its rows across the sweep domain, prose included (a readme, a runbook or a test comment that names `SEK\Foo` is yours).

If psl-2-1's handoff records a deviation that changed the mapping's shape or the checker's flags, follow the handoff.

## Read first (runtime-read list)

Read each before changing it; locate by identifier, not line number.

- The three PSR-4 maps: `FREE/composer.json` (`"SEK\\": "includes/"`, `"SEK\\Tests\\": "tests/"`), `PRO/composer.json` (`"SEKPro\\"`, `"SEKPro\\Tests\\"`), `packages/sek-core/composer.json` (`"SEK\\Core\\": "src/"`).
- `FREE/composer.lock`: the `section-editor-kit/sek-core` package entry, whose `autoload` block copies the package's map and whose `dist` has a relative `url` and `transport-options` (`symlink: true`, `relative: true`).
- String class references the namespace rows must reach: Pro's `register_activation_hook(__FILE__, ['\SEKPro\UsageTable', 'install'])` and its `GlobalSectionsTable` twin in `PRO/section-editor-kit-pro.php`; `FREE/tests/PluginActivationTest.php`; the inline composer fixtures in `scripts/check-package.test.ts` and `scripts/check-package-pro.test.ts`; `scripts/export-docs-links.test.ts`; the e2e specs that name `SEKPro\` (`tests/e2e/premium/kitchen-sink.spec.ts`, `tests/e2e/premium/migrations-recursive-descent.spec.ts`) and `tests/e2e/shared/section-editor-warning-diagnosis.md`.
- The themes' fully qualified `\SEK\SectionRenderer` calls in seven files: `site/web/app/themes/sage/resources/views/partials/sek-section.blade.php` and `sage/app/helpers.php`; the same partial and `app/helpers.php` in `starterkit`; and in `starterkit-classic`, `inc/render.php`, `index.php` and `page.php`. The mapping and `--slice` are authoritative over this list.
- The root namespace declarations, which carry no backslash: `namespace SEK;` in free's `includes/` and `tests/`, and `namespace SEKPro;` in Pro's `includes/` and inside a string in `scripts/check-package-pro.test.ts`. psl-2-1 gave them regex rows owned by this slice.
- `scripts/plugin-check.sh`: `MARK_RE='section-editor-kit|SEK\\|sek_'` near the top, used to attribute debug-log lines to the artifact (psl-2-3's row `tooling-plugin-check-mark-re`; leave it), and the smoke PHP it writes (`\SEK\StarterInstaller`, `\SEK\Core\Support\ArrayRegistry` with its quoted twin `'SEK\\Core\\Support\\ArrayRegistry'`, `\SEK\Core\ValueObjects\FieldTypeImpl`, `\SEK\ConfigLoader`, `\SEK\DemoImporter`, `\SEK\DemoDescriptor`).
- `scripts/package-free.mjs` `checkClassmap` and `scripts/check-package.mjs` (the classmap smoke the release gate runs).
- `.context/praxis/lessons/composer-path-repo-install-follows-the-lock.md` and `host-vs-container-path-discipline.md`.

## What to do

### 0. Bring the stacks up

`make up SITE=free && make up SITE=premium`. Every later `docker compose … exec` needs the containers. `make up` makes no request to WordPress, so it does not break the no-request rule below. Run no `make isAccessible` until that rule's window closes.

### 1. Pre-substitution cross-check (before any blanket edit)

Enumerate the distinct case-insensitive forms in the files you will touch (`rg -oiI '[A-Za-z0-9_$\\/.-]*sek[A-Za-z0-9_\\/.-]*' <owned paths> | sort -u`) and diff them against the mapping's `assigned_task` column. Every form owned by another slice (constants such as `SEK_PLUGIN_DIR` and `SEK_VERSION`, functions such as `sek_text`, hooks, meta keys, handles) is excluded from your substitution. A namespace substitution must match `SEK\` and `SEKPro\` exactly (with their escaped spellings `SEK\\`, `SEKPro\\` and longer runs in JSON and test strings), never `SEK` followed by anything else. Record the cross-check output in the handoff.

### 2. The rename

Rename every `psl-2-2` row in every file the sweep domain holds: class declarations' `namespace` lines, `use` lines, fully qualified references, string class references in PHP, JSON, TypeScript and shell, PHPDoc `@see`/`@var` types, comments and prose. Atomic group: free, Pro, `packages/sek-core`, the themes, the tests and the scripts move together. Pro `use`s `SEK\Core\Contracts\ExtensionRegistry` and other free classes, so a half-renamed state fatals on any request.

**Make no request to either dev site** (no browser, no `make isAccessible`, no WP-CLI call that boots WordPress) until the rename, the Composer regeneration (§3) and both autoloaders are complete. A fatal from a half-renamed state on a real request can put a plugin into WordPress's recovery mode. PHPUnit (`make test`) does not touch the dev sites' state, so it is safe at any point.

`scripts/plugin-check.sh`: every smoke class reference follows the rename. Leave `MARK_RE` alone: it is psl-2-3's (psl-2-1's row `tooling-plugin-check-mark-re` matches the whole `section-editor-kit|SEK\\|sek_` span and wins over `ns-sek` by length, so `--slice psl-2-2` does not count it). Until psl-2-3 renames it in one edit, its `section-editor-kit` alternative still attributes path-bearing debug lines.

### 3. Composer

1. Edit the three `composer.json` maps.
2. Regenerate the free lock's `sek-core` entry in the free php-cli container: `docker compose -f docker/free-site/docker-compose.yml exec -T -w /var/www/html/web/app/plugins/section-editor-kit php-cli composer update section-editor-kit/sek-core --no-interaction`. Contract read (lesson `composer-path-repo-install-follows-the-lock`): read the lock diff afterwards (`git diff -- FREE/composer.lock`). The expected changes are:

- the `sek-core` entry's `autoload` block;
- its `dist.reference`, which for a path repository is Composer's hash of the package's config, not a git commit, so it changes when `packages/sek-core/composer.json` changes;
- possibly the `content-hash`. The plan records that the hash does not cover `autoload`, so it may stay unchanged; record what you see.

The `dist.url` must stay relative, `transport-options` must keep `symlink: true` and `relative: true`, and no other package's version may move. If another package moved, restore the lock with `git checkout -- FREE/composer.lock` and re-run with the package name only. Never hand-edit the lock. `composer validate --no-check-publish` decides whether it is fresh. The release packager rewrites the staged lock for its mirrored install and never the committed one, so the committed lock keeps the dev symlink.
3. `composer dump-autoload` in the free plugin (free container) and in the Pro plugin. The free container tmpfs-masks the Pro plugin directory (`docker/free-site/docker-compose.yml`), so Pro's Composer commands run in the premium container: `docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html/web/app/plugins/section-editor-kit-pro php-cli composer dump-autoload`.
4. `composer validate --no-check-publish` in both plugin directories (Pro's lock has no `sek-core` entry; confirm its `content-hash` state, since Pro's `composer.json` map changed too, and regenerate it with `composer update --lock` in the premium container only if `validate` reports it stale).
5. Confirm the generated `vendor/composer/autoload_psr4.php` in each plugin names `SEKEditor\\`, `SEKEditor\\Core\\` and `SEKEditorPro\\`. Then confirm it names no old namespace: `rg -uu -n -F -e 'SEK\\' -e 'SEKPro\\' FREE/vendor/composer/autoload_psr4.php PRO/vendor/composer/autoload_psr4.php` prints nothing. Both patterns are needed, because `SEKPro\\` does not contain `SEK\\`. The command printed 5 lines before the rename. The `-uu` is needed because `vendor/` is gitignored.

### 4. Sweep to zero

`npm run check:prefix -- --slice psl-2-2` exits 0. Record the before (baseline) and after counts. A form the sweep reports that has no row (impossible by construction) or that you believe is wrongly owned goes to the handoff; a row-less straggler you find by reading gets a new mapping row with `assigned_task: psl-2-2`, is renamed in scope, and is recorded as a `budget_counted: true` deviation (refactor.md's rule).

## Gates you run yourself (sequential)

1. `npm run check:prefix -- --slice psl-2-2` (exit 0), then `npm run check:prefix`. Record the total; it falls by exactly this slice's baseline count. Then list the domain files from the `DOMAIN_ROOTS` and `EXCLUDED_PATHS` constants exported by `scripts/check-prefix-sweep.mjs` (one `:(exclude)<entry>` per `EXCLUDED_PATHS` entry): `node -e 'import("./scripts/check-prefix-sweep.mjs").then(m=>process.stdout.write([...m.DOMAIN_ROOTS,...m.EXCLUDED_PATHS.map(p=>":(exclude)"+p)].join("\0")+"\0"))' | xargs -0 git ls-files -z -- | xargs -0 rg -n -P 'namespace SEK(Pro)?;'` prints nothing; read the output, not `xargs`'s exit code.
2. `make isAccessible SITE=free`, `make isAccessible SITE=premium` (the stacks are already up from §0). Then `docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli wp plugin list --fields=name,status,version` on the premium site: both plugins `active` (lesson `wp-cross-plugin-hook-contract`: a missing class in Pro's guard path would deactivate it).
3. `make test` (both suites; the premium suite runs, no skip line). `npm run test -- --run`, `npm run test:pro -- --run`.
4. `make check-pot`. The `.pot` is a byte diff that includes `#:` line references. A namespace rename moves no line, so it should stay fresh. If it is stale, run `make make-pot`, read the diff, and keep the regenerated file only if the diff is line references or a rename you made. Then `npm run check:schema`, `npm run lint:config` and `npm run lint:config:field-types` (the Phase 1 review asked every rename slice to run the schema and config lints).
5. `npm run release:free`, then `npm run release:pro` (never concurrently). `checkClassmap` fails on a stale map.
6. `bash scripts/plugin-check.sh` (it reads `build/section-editor-kit/` from step 5; run the script, not `make`, so exit 1 and 2 stay distinct). Its smoke asserts the renamed classes load.
7. `npm run build:free && npm run build:premium` if any `.ts` changed (string fixtures in tests do not need it; the e2e specs run against the bundles), then Playwright **sequentially, never in parallel** (lesson `playwright-concurrent-dispatch-shared-docker-race`): `npx playwright test --project=spot-check-free --output test-results/psl-2-2-free`, then `npx playwright test --project=spot-check-premium --output test-results/psl-2-2-premium`.
8. agent-browser smoke on both sites (`agent-browser close`, then `--ignore-https-errors` on the first `open`, per `commands.json` → `browser-testing.dev-site-tls`; login per `browser-testing.wp-login-flow`; quote any URL with a `?`): the page editor loads and a section round-trips (save, then `wp post meta get <id> _sek_data` through the site's `docker compose … php-cli` prefix); a page that renders sections returns them on the front end (the themes call `\SEKEditor\SectionRenderer`); on the premium site, Pro's Global Sections list page and the Section usage page load. Screenshots with `--full` and absolute paths into `<absolute task folder>/handoffs/screenshots/`.

## Boundaries

- Rename only `psl-2-2` rows. A sibling slice's form in a line you edit stays as it is.
- Directory and file names stay (D5): `packages/sek-core/`, `sek-section.blade.php`, the e2e mu-plugin filename.
- Never stage or commit; never run two Playwright processes or two packaging commands at once; no sub-agents.

## Lessons to apply

The task's `lessons` array is `[composer-path-repo-install-follows-the-lock, host-vs-container-path-discipline, sequential-single-file-reshape, handoff-runtime-read, test-failures-never-out-of-scope]`. Read each detail file. `host-vs-container-path-discipline` applies to every Composer command: paths are container paths (`/var/www/html/web/app/plugins/…`, `/var/www/packages/sek-core`), and the lock's relative `dist.url` must stay valid from the plugin directory inside the container. `sequential-single-file-reshape` applies to the files every slice edits (both main plugin files, `scripts/plugin-check.sh`, the themes' helpers): you are the first slice, so record each such file's state for psl-2-3.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`: the cross-check output; the files changed, grouped by stratum; the Composer section (commands, the lock diff summary, `validate` results, the `autoload_psr4.php` reads); the sweep before and after counts; the `## Gates` section with every exit code and the Playwright output dirs; the browser results; a "State for psl-2-3" note on the shared files; a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`); Lessons applied with each lesson id verbatim and the concrete step that applied it.

Write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
