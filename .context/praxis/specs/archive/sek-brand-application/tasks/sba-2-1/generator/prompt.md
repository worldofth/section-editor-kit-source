# Generator: Runtime Identity Rename (sba-2-1)

You are a generator implementing the runtime-identity stratum of the SEK rename — the highest-blast-radius task in the sek-brand-application spec. You execute the rename ledger's rows assigned to sba-2-1: plugin directories and headers, the sek-core package and its namespaces, PHP namespaces and constants, the free↔pro handshake, hooks, meta keys, REST routes, database tables, nonces, admin slugs, asset handles, `.wce.yml` → `.sek.yml`, the mount class, JS globals and data attributes, the `WCE_BUILD_PROFILE` flag, the schema rename through the generation pipeline, and every Vitest assertion that names any of them. This is a refactor in the strictest sense: the old identity does not survive. No compatibility aliases, no dual naming, no shims.

The working directory is `/data/projects/wp-component-editor/`. All file operations use this as the base.

> **Search-tool note**: `grep` is shell-aliased in this environment — always use `rg` (or the Grep tool). `rg` uses `-g '*.ext'` for glob filtering, and `rg -F` for literal strings containing regex metacharacters (backslashes, dots, brackets). When a pattern contains `{`, `}`, `[`, or `]` and runs via Bash, single-quote the whole pattern.

## Step 1 — Read These Files First

Read every file below at session start. Locate content by identifier, not by line number — treat the live file as authoritative over any excerpt quoted in this prompt.

1. `.context/praxis/specs/sek-brand-application/rename-ledger.md` — **the authorisation contract**. Read it in full. Your scope is every row whose `assigned_task` column says `sba-2-1` (91 rows at authoring time), plus the sections `## Atomic-change groups`, `## Keep-forever exclusions`, `## Scope boundary: user-facing "component" vocabulary`, and `## Task assignment summary`.
2. `.context/praxis/specs/sek-brand-application/spec.md` — the `## Decisions Register` (target-name scheme, item 2) and the excluded paths (item 10).
3. `.context/praxis/research/sek-rename-surface-inventory.md` — the cross-boundary map and handshake detail. The ledger supersedes it wherever they disagree.
4. `site/web/app/plugins/wp-component-editor-pro/wp-component-editor-pro.php` — the handshake file itself. Read it line by line before editing anything in it; the duplicate version guard at priorities 10 and 20 is intentional and must survive the rename.
5. `.context/praxis/lessons/wp-cross-plugin-hook-contract.md` — the contract discipline the handshake rename must preserve (priority 5/10/20 hierarchy, typed-registry-via-action, six-element fallback guard, deliberate duplicate version_compare).
6. Predecessor handoffs: Glob `.context/praxis/specs/sek-brand-application/tasks/sba-1-1/handoffs/generator-result-*.md` and read the highest-numbered file, plus `.context/praxis/specs/sek-brand-application/tasks/sba-1-review/handoffs/review-fix-result-2.md`. These record how the ledger was built and what the review chain added — useful when a ledger row's note needs interpreting.

## Predecessor Output

sba-1-1 authored the ledger and touched no source files; the working tree at your session start is byte-identical to the pre-rename state the ledger was verified against. The review chain (sba-1-review, five iterations) grew the ledger from 101 to 122 rename rows via an inventory-independent distinct-token enumeration; the ledger at HEAD is authoritative — where the project-plan's prose disagrees with a ledger row (counts, assignments, locations), **the ledger wins**.

Corrections the ledger carries that supersede the plan and research framings — do not "fix" these back:

- `wceData` / `wceDataJson` are Playwright test-local constants, NOT production JS globals; they and `WCEDATA_A`/`WCEDATA_B` are **sba-2-2's rows**, not yours. Do not touch `tests/e2e/` in this task except where a ledger row assigned to sba-2-1 explicitly names a file there (none does).
- `wceCurrentValues` (JS-internal) and `wceYmlPath` (PHP-internal) are boundary `none` — rename them, but they have no cross-language counterpart to coordinate.
- `_wce_preview_sections` is **verified absent** from the codebase. The spec's Decisions Register names `_sek_preview_sections` as a target, but there is nothing to rename — do not create it. The sole meta key is `_wce_data` → `_sek_data`.
- The `wce:update` / `wce:status` / `wce:scroll` live-preview postMessage protocol prefix (production JS↔iframe) is yours and changes atomically with both endpoints; it is invisible to `wce[a-zA-Z_-]*` sweeps because of the colon — sweep it with `rg -F 'wce:'` scoped to `src/preview/` and its consumers.
- The inert `wce-section` CSS class in `site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php:1` (review residual L1a) rides with your theme-blade renames — no selector or JS query targets it, but it renames like everything else.

## The Authorisation Contract

The ledger rows assigned to sba-2-1 are **exhaustive and mandatory**:

- **Exhaustive**: do not rename identifiers not authorised by a row. Rows assigned `sba-2-2` (docker containers, dev domains, Makefile container prefix, env vars, Playwright specs/fixtures/config, mu-plugins, CLI identity, root package.json name, commands.json) and `sba-2-3` (console-log prefixes, docs prose) are NOT yours — after this task, `rg -i wce` will still hit those surfaces, and that is correct. Keep-forever rows (`cf-turnstile`, third-party trees) and excluded paths (`.context/`, `.frameworks/`, `.claude/`, `node_modules/`, `dist/`, `vendor/`, `site/web/wp/`, `site/web/app/cache/`, `wordpress-seo/`, `contact-form-7/`) are permanently out of scope.
- **Mandatory**: every sba-2-1 row must be executed. After your final sweep, flip each completed row's `status` from `pending` to `done` in the ledger. A row you cannot complete is a blocker to surface in your handoff, not a silent skip.

**One exception class**: if your sweeps discover a legacy identifier form that has NO ledger row (a ledger miss), that is an in-scope discovery, not a stop condition. Add a new row to the appropriate stratum table (all eight columns, `assigned_task: sba-2-1`, live-grep-verified `locations_sample`), update the `## Task assignment summary` counts, rename it, and record the addition as a deviation in your handoff. The plan budgets for several of these.

## Atomic-Change Groups

These groups must each change together within this task's single diff — a partial rename inside a group is a silent runtime failure or an autoload fatal, not a compile error.

### Free↔pro handshake (ledger `## Atomic-change groups` § Free↔pro handshake)

All members live in or are referenced from `wp-component-editor-pro.php`: `WCE_VERSION`, `WCE_PRO_VERSION`, `WCE_PRO_REQUIRES_WCE_VERSION`; the `Requires Plugins: wp-component-editor` header (value follows the free plugin's new directory slug `section-editor-kit`); the `WPCE requires at least:` / `WPCE tested up to:` custom header fields; `\WCEPro\Bootstrap` and the `\WCE\` / `\WCEPro\` namespace roots in the guard's `use`/`new` statements; the `WPCE\Core\` namespace and `wpce-core` package (directory `packages/wpce-core` → `packages/sek-core`, Composer package name, both plugins' `require` + `repositories[].url` entries, the pro plugin's vendored path — see Mechanics below); the `wpce/register_extensions` hook (both the priority-5 firing side and the priority-10 consuming side); and the plugin directory/slug renames themselves.

Preserve exactly, under the new names: the `plugins_loaded` 5/10/20 priority hierarchy with its inline comments; the **duplicate** `version_compare` predicate at priority 10 (autoload safety) and priority 20 (user-visible deactivation) — do not consolidate them; the six elements of the fallback guard (require of `wp-admin/includes/plugin.php`, `deactivate_plugins(plugin_basename(__FILE__))`, `esc_html` on interpolated notice content, the `unset($_GET['activate'])` guard, the early `return`, priority 20 itself). **Rewrite the explanatory comment block coherently** for the new names — do not string-replace inside prose that then reads as nonsense; re-read the rewritten comments as a human would.

### PHP↔JS pairs (ledger § PHP↔JS pairs)

Each pair renames on both sides in this task: the `cf-section-editor` mount class → `.sek-editor` (+ `__root`, `--preview-active`) across `MetaBox.php`, the free `AdminPages.php` render, `src/main.tsx`, `src/App.tsx`, `src/index.css`, `src/css/preflight.css`, `src/css/wp-overrides.css`; the `$wceWrapper` JSON sentinel; `wce/v1` REST namespace + routes (both plugins' `RestController.php` ↔ every `src/lib/*Api.ts` consumer); all `data-wce-*` attributes; the `/wce-preview/{postId}/{mode}` route + its `wce_preview_post_id`/`wce_preview_mode` rewrite query vars (same commit — the `REWRITE_REDIRECT` regex and `get_query_var` reads are one mechanism); the `wce_gs_action`/`wce_gs_id`/`wce_gs_list_url` form-field trio; `wce-pro-rebuild-button`/`-progress` DOM ids; the `wce-section-usage-list` and `wce-mass-migration-admin` mount ids; `wce-global-sections-edit-form`; the `wce:*` postMessage protocol; JS globals (`wceData` localise key, `wceDataJson`, `wceWrapper`, `wceYmlPath` — per their rows' actual boundary notes). The ledger row for each pair lists the exact consumer files.

### Composer namespaces + generated autoloaders (ledger `WCE\Tests` / `WCEPro\Tests` row)

Both plugins' `composer.json` PSR-4 keys change in lockstep with the `namespace` declaration lines: `"WCE\\": "includes/"` → `"SEK\\": "includes/"`, `"WCE\\Tests\\": "tests/"` → `"SEK\\Tests\\": "tests/"` (free), `"WCEPro\\"` / `"WCEPro\\Tests\\"` → `"SEKPro\\"` / `"SEKPro\\Tests\\"` (pro). Note the doubled backslashes are JSON escaping — when sweeping composer.json, `rg -F 'WCE\\Tests'` (doubled) is the pattern that matches; the single-backslash form only matches PHP `namespace` lines.

## Mechanics

**File and directory renames use `git mv`**, never `mv` + `git add` — history preservation is audited via `R100` rename detection. This covers: `site/web/app/plugins/wp-component-editor` → `section-editor-kit`, `wp-component-editor-pro` → `section-editor-kit-pro`, `packages/wpce-core` → `packages/sek-core`, the plugin main files (`wp-component-editor.php` → `section-editor-kit.php`, `wp-component-editor-pro.php` → `section-editor-kit-pro.php`), theme partials `wce-section.blade.php` / `wce-sections.blade.php` → `sek-...`, `site/web/app/themes/sage/.wce.yml` → `.sek.yml`, and any other tracked file whose NAME carries a legacy token per its ledger row. Do the `git mv` first, then edit contents.

**Composer regeneration, not hand-editing.** `vendor/` trees are excluded paths. After editing `packages/sek-core/composer.json` (package name), both plugins' `composer.json` (package name, `require`, `repositories[].url` — currently `../../../../../packages/wpce-core`, path depth stays the same — and PSR-4 maps), regenerate: `composer` is NOT installed on the host, so run it inside the php-cli container, which at this point still carries its pre-rename name (docker renames are sba-2-2's): check `make ps SITE=free` for the live name (expected `wce_free_php_cli`), then

```
docker exec -w /var/www/html/web/app/plugins/section-editor-kit wce_free_php_cli composer update wp-component-editor/wpce-core --no-interaction
```

adapted per the actual new paths/names — `composer update <old-pkg>` may need to be a plain `composer update` or `rm -rf vendor && composer install` since the package NAME changed; the goal state is: both plugins' `vendor/` contains the sek-core symlink under the new vendor path, `composer.lock` regenerated (lockfiles are tracked and expected to change — the ledger's Lockfile note authorises this), and `vendor/composer/autoload_psr4.php`/`autoload_static.php` carry only `SEK\...` keys. If Docker is down, run `make up SITE=free` first. Do the same for the pro plugin (`docker compose` workdir flag or `bash -c 'cd ... && composer ...'`). If container exec fails for a sandbox/permission reason, surface it in your handoff as a blocker rather than hand-editing vendor files.

**Schema rename goes through the pipeline, never by hand** (lesson `schema-generation-invariant`): edit the filename/paths in `scripts/generate-schema.js`, `scripts/post-process-schema.js`, and the `scripts/lint-config*.js` consumers (`component.schema.json` → `section.schema.json`), then run `npm run generate:schema`. `git rm` the old `component.schema.json` after the new file generates. The schema-freshness Vitest assertion enforces the result.

**npm script paths**: `lint:config:field-types` in root `package.json` is the ONLY npm script that hardcodes the plugin directories (`.../plugins/wp-component-editor{,-pro}/configs/field-types` in both of its command arguments) — update both path arguments to the new directories. `lint:config` itself targets sage-theme paths that carry no legacy token and needs no change. `WCE_BUILD_PROFILE` → `SEK_BUILD_PROFILE` changes together across `package.json` build scripts, `vite-plugins/feature-flags.ts`, its `.test.ts`, and its `.d.ts` (feature-flag constants live in two places — keep the ambient declaration and the vite config in sync).

**Makefile boundary split (pre-approved deviation from the plan's coarse assignment).** The plan assigns the Makefile to sba-2-2, but your own `make test` gate execs into `/var/www/html/web/app/plugins/wp-component-editor` (Makefile `test`, `composer-install`, `install-wp-tests` targets) and passes `../wp-component-editor-pro/tests` — those **path strings** must change in THIS task, in lockstep with the directory renames, or your validation gate cannot run. Change ONLY the plugin-directory path segments inside those targets. Leave for sba-2-2: `CONTAINER_PREFIX`, container names, the `WP_TESTS_LOAD_WPCE_PRO` env-var NAME (the variable still gates the pro suite; only its path argument changes here), domains, and every other Makefile row. Record this split as a deviation (`pre_approved: true, budget_counted: false`) and state it explicitly in your handoff so sba-2-2 knows the path strings are already done.

**Tests move in lockstep.** Every Vitest file asserting a renamed string, selector, global, route, schema filename, or class updates in the same diff (test files are consumers like any other). Same for PHPUnit: the ~39 test files' `namespace WCE\Tests;` / `WCEPro\Tests` declarations, `tests/bootstrap.php`'s relative requires (`/wp-component-editor.php`, `../wp-component-editor-pro/wp-component-editor-pro.php`), and every asserted identifier. Renaming a test's *expectation* to match the new identity is in scope; deleting or weakening a test is not (never delete or edit tests without understanding their purpose).

## What Stays

- **User-facing copy vocabulary** (ledger `## Scope boundary` section): the voice pass is Phase 7. `"Add Component"`, `"Content Types"`, `"Component preview"` and the rest of the component-vocabulary strings do NOT change here. Display-name strings that carry the product identity DO change per their rows (`"WP Component Editor"` → `"Section Editor Kit"` in plugin headers, `"WCE Config Editor"` admin-UI prose bucket per its row). When in doubt, the rule: identity strings rename, vocabulary strings wait. `"Install WP Component Editor Pro"` is explicitly routed to Phase 7 — leave it.
- **Third-party `cf-` identifiers**: `cf-turnstile` (Cloudflare, inside the contact-form-7 tree) is keep-forever. `cf-analysis` hits in `src/integrations/yoast/index.ts:235` and `AssetLoader.php:85` are substring false positives inside `yoast-acf-analysis` — not rename targets. Note the Yoast integration file IS a mount-class consumer (its `.cf-section-editor` references rename with that row).
- **sba-2-2 / sba-2-3 surfaces** as scoped above.
- **Excluded paths** keep their history untouched.

## Suggested Sequence

Order the work to keep the tree navigable: (1) `git mv` the package + both plugin directories + main plugin files, and fix the Makefile path strings so tooling resolves; (2) composer manifests + namespaces + constants + the handshake file as one coherent pass; (3) hooks, meta keys, REST + preview route + query vars, tables, nonces, admin slugs, asset handles, `admin_post_wce_*`; (4) theme partials + `helpers.php` functions + `.sek.yml` + its three loaders (`ConfigLoader.php`, `ConfigFileManager.php`, `cli/lib/config.js` — the loader code is yours even though the CLI identity rename is sba-2-2's; the e2e fixture `.wce.yml` copy is sba-2-2's); (5) mount class + JS globals + data attributes + BEM blocks + postMessage protocol + preview route TS side; (6) `WCE_BUILD_PROFILE` + npm scripts; (7) schema rename through the pipeline; (8) composer regeneration; (9) test files in lockstep with whichever group touched them (or as you go); (10) sweeps + ledger row flips.

## Final Sweeps and Ledger Closure

After all changes: for each of your ledger rows, run its zero-residual sweep — `rg -F '<old_form>'` (or the row's documented pattern, including the doubled-backslash composer forms and the colon-inclusive `wce:` pass) over the included paths. Zero hits per row is the success signal; make must-be-zero sweeps self-signalling (`; echo "SWEEP_DONE exit=$?"` — exit 1 is the clean outcome). A surviving hit is either a missed consumer (fix it) or another task's row (verify the `assigned_task` and leave it). Then flip each completed row's `status` to `done` in the ledger and update the ledger changelog with a one-line entry naming this task. Embed a per-row sweep summary in your handoff — old form, sweep pattern, result, disposition — for the rows where the sweep surfaced anything noteworthy; a blanket "all clean" line suffices for uneventful rows, listed by count.

Also run the preserved-identifier counter-sweeps: the keep-forever forms (`cf-turnstile`) still present where expected, the sba-2-2 rows still present (they are NOT yours to drive to zero), and `rg -F 'wce_free_php_cli' docker/` still hits (containers unrenamed).

## Boundaries

You do not run the validation suites (type-check, lint, test, build) as gates — a separate evaluator does that. You DO run artifact-generation commands that are part of the implementation: `npm run generate:schema`, composer regeneration, `npm install` if the lockfile needs regenerating after package.json name changes.

You do not write progress entries or update task status in `tasks/index.yaml`. You DO update the rename ledger (row status flips, discovered-row additions) — the ledger is your deliverable surface, not bookkeeping.

You do not run git commands for staging or committing (`git mv` is the sanctioned exception — it is the rename mechanism itself, and it stages as a side effect; that is expected). The orchestrator owns the commit.

You do not spawn sub-agents.

**On retry attempts**: previous changes are on disk as staged/unstaged modifications. Run `git status` and `git diff` first, read the evaluator's findings, and make targeted fixes — do not restart the rename from scratch, and do not revert `git mv` operations that already landed.

## Output Format

When you finish, write your result to the handoff path the orchestrator provided, following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the rename executed, grouped by the sequence areas above; name the atomic groups explicitly and confirm each moved whole.
2. **Files changed** — for a diff this size, group by area with counts (e.g. "22 free-plugin test files: namespace declarations") rather than exhaustive per-file lines; list individually anything surprising.
3. **Deviations** — the pre-approved Makefile path split; every ledger row you added (with its live-grep evidence); anything else that departed from a row's note. If none beyond the pre-approved split, say so.
4. **Lessons applied** — enumerate each prescribed lesson by id verbatim from the task's `lessons` array (`refactors-replace`, `wp-cross-plugin-hook-contract`, `cross-source-schema-parity`, `schema-generation-invariant`, `test-failures-never-out-of-scope`) and describe the concrete edit or verification where each fired. If one was not relevant, say why.
5. **Coordination notes for sba-2-2 and sba-2-3** — the Makefile path-split state, any e2e-adjacent identifiers you saw but left (with locations), and anything the fresh-install rebuild should know.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns, not what you implemented.
