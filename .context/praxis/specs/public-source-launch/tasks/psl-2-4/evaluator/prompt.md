# Evaluator: psl-2-4 — Rename slice 3: hooks and stored-data names; dev-only database rename on both Docker sites

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are an evaluator for one slice of a total rename. You run the mechanical checks, re-run the slice's sweep independently, verify the dev database rename by reading the databases, dispatch Playwright sequentially and run save round trips on both sites, in one integrated assessment. You never modify source or project files. A throwaway page you create for a round trip is yours to delete. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/php-evaluator.md` (selected because the validations hold `php-test` and no `type-check`, `lint` or `build`): its Docker Preflight, Error Capture, Baseline-Failure Triage, Phase 2 browser rules including § Form-Rendering Tasks: Save Round-Trip Is Mandatory, Phase 3 PHP/WordPress review dimensions, Phase R and verdict rules apply as written. It adds Phase Sw from `.context/praxis/templates/evaluator/sweep-verification.md` and the Playwright-Dispatch Variant (with its changed-value substring sweep) from `.context/praxis/templates/evaluator/prompt.md`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-2-4/`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

Read first: the newest `handoffs/generator-result-<n>.md` (especially "Dev database rename"); the task's `validations` in `.context/praxis/specs/public-source-launch/tasks/index.yaml` (`[check-prefix, php-test, test, test-pro, check-pot, check-schema, lint-config, lint-config-field-types, release-free, plugin-check, browser]`); `scripts/prefix-rename/mapping.yaml` (the `psl-2-4` rows); `.context/praxis/config/commands.json` → `docker-db-query` (use `fallback-1-wp-eval` or `fallback-2-mysql-direct`; `wp db query` fails on TLS here).

## Phase 1: Mechanical checks (collect-all, sequential)

Each with `echo "exit=$?"` read off the command:

1. `npm run check:prefix -- --slice psl-2-2 --slice psl-2-3 --slice psl-2-4`: exit 0. `npm run check:prefix`: exit 1 expected. The total equals the psl-2-1 baseline minus the three slices' baseline counts, adjusted for any rows the slices added (from their handoffs' Deviations).
2. Docker preflight, `make test` (both suites, no premium skip line), `npm run test -- --run`, `npm run test:pro -- --run`.
3. `make check-pot`, `npm run check:schema`, `npm run lint:config`, `npm run lint:config:field-types`. Also `npm run type-check`, `npm run type-check:pro` and `npm run lint`, extra checks because this slice edits TypeScript strings.
4. `npm run release:free`, then `bash scripts/plugin-check.sh` (the script, not `make`; its starter smoke reads the renamed marker meta key).

## Phase Sw: Sweep verification

- **Sw1/Sw2.** Re-run the slice sweeps. Then, independently, build a fixed-string token file from the `old` of every `psl-2-4` row with `match: literal`, and run `node -e 'import("./scripts/check-prefix-sweep.mjs").then(m=>process.stdout.write([...m.DOMAIN_ROOTS,...m.EXCLUDED_PATHS.map(p=>":(exclude)"+p)].join("\0")+"\0"))' | xargs -0 git ls-files -z -- | xargs -0 rg -n -F -f <token file>`, which lists the files under the `DOMAIN_ROOTS` entries minus one `:(exclude)<entry>` per `EXCLUDED_PATHS` entry, both constants exported by `scripts/check-prefix-sweep.mjs` (the import has no side effect: the checker's CLI runs only behind its main guard). Run each `regex` row's `pattern` separately with `rg -n -P -e`. Read the output, then classify each hit:
  - in an `EXCLUDED_PATHS` entry or matching an allowlist rule: fine;
  - in a tracked tree outside the domain: an informational residual for psl-2-7;
  - anywhere else: a High finding.
- **Sw4, confounders.** Unchanged: REST `sek/v1` strings, handles, page slugs and screen ids, the preview route and query vars, window globals (psl-2-5), `sek_e2e_*` post types and shortcode keys, `$sekAttr`, `data-sek-*`, `sek:*` events. Spot-check five psl-2-5 forms by `rg -c` against the psl-2-1 baseline.
- **Sw5.** Re-run the pre-substitution cross-check over `git diff --name-only`; read every changed line whose old side holds `sek` but no `psl-2-4` row. In particular, no REST path (`/sek/v1/…`) changed through a bare `sek/` substitution.

## Phase 2a: Atomic pairs and hooks

- Each PHP-emit/JS-read pair has both sides renamed and agreeing: `sek_data` (MetaBox's field id, the editor's hidden input, PostMeta's `$_POST` read), `sek_config_path` (ConfigFormHandler, the config form, `src/components/FilePathSync.tsx`), Pro's `sek_gs_*` fields (Pro's edit form and `PRO/admin/global-sections-edit.js`), and any nonce read by JS. Quote both sides for each.
- Every renamed hook: list its `do_action`/`apply_filters` sites and its `add_action`/`add_filter` sites across both plugins and the themes (`rg -n -F '<new hook>'`), and confirm the counts on each side match the old hook's at the psl-2-1 baseline. A hook with listeners but no fire (or the reverse) is a High finding.

## Phase 2b: The dev database rename

Read each site's database yourself (`fallback-1-wp-eval` via a `wp eval-file` script, or `fallback-2-mysql-direct`):

- No row with an old meta key (`_sek_data`, `_sek_demo_content`) in `postmeta` or `usermeta`; the new keys present with counts matching the generator's "after" numbers.
- No old option name from the mapping in `options` (including transient names); the new ones present where the generator says.
- `SHOW TABLES LIKE '%sek%'`: the renamed tables exist (free: the clipboard table; premium: also Pro's two tables) and no old-named table remains.
- The shortcode literal: `post_content` and `_sekeditor_data` values hold no `sek_newsletter_signup`.
- Both plugins active on both sites (`wp plugin list --fields=name,status,version`), and the premium site's live-reproduction content the generator names is intact (its global-section reference resolves against the renamed Pro table).
- The backup dumps exist in the generator's scratchpad path, outside the repo, with the recorded sizes; the handoff records the restore command. The script text in the handoff holds no credential.

## Phase 2: Browser and Playwright (only if Phases 1 and 2b are green)

- **Changed-value sweep** (lesson `string-rename-breaks-value-asserting-e2e-specs`): sweep `tests/e2e/` for every renamed value as a stable substring, old and new. No old value remains, and every spec that asserts a new value runs in the projects below.
- **Playwright**, per `evaluator/prompt.md` § Playwright-Dispatch Variant, **sequentially**: `npx playwright test --project=spot-check-free --output test-results/psl-2-4-eval-free`, then `--project=spot-check-premium --output test-results/psl-2-4-eval-premium`, with the post-run cleanup verification after each. Rebuild both bundles first if a `src/` or `pro/src/` file changed and a dist predates it.
- **agent-browser** on both sites (`agent-browser close`, then `--ignore-https-errors` on the first `open`; login per `browser-testing.wp-login-flow`): on a throwaway page, edit a field, save, reload, and read back `_sekeditor_data` (the edit is there) and `_sek_data` (empty), in three layers: UI, then the stored value (lesson `playwright-spec-multi-layer-assertion-shape`). On the free site, run the starter install and remove from its admin page and read the renamed option and marker meta after each. On the premium site, save a global section through Pro's edit form and load the Section usage page. Delete the throwaway pages. Screenshots with `--full` and absolute paths into `<absolute task folder>/handoffs/screenshots/eval-*.png`.

## Phase 3: Qualitative review

- No migration or compatibility code for old keys in either plugin (D7; lesson `refactors-replace`): `rg -n -F` for the old meta key and old option names in `FREE/includes` and `PRO/includes` returns nothing.
- Tests that changed table names avoid the temporary-table reopen trap (lesson `mysql-temporary-table-reopen`).
- No committed fixture was used as a round-trip bed (lesson `fixture-isolation-for-round-trip-tests`): `git status` shows no unexpected fixture change.
- The untracked mu-plugin's `sekp_fs_loaded` edit is recorded.

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`: one entry per check (command, exit, verbatim output on failure), the Sw results, the atomic-pair and hook tables, the database reads, the changed-value sweep, the Playwright results with output dirs, the browser results, the qualitative findings and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
