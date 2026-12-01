# Evaluator Result: psl-2-3

status:
  typecheck: not-applicable
  lint: not-applicable
  test: passed
  build: not-applicable
  browser: passed
  overall: passed

## Mechanical checks (all exit read from the command)

1. `npm run check:prefix -- --slice psl-2-2 --slice psl-2-3`: exit 0 (`clean: 0 hits`). `npm run check:prefix`: exit 1, 2497 hits in 181 files (psl-2-4 1166, psl-2-5 1325, psl-2-6 6). psl-2-1 baseline 3738 - psl-2-2 468 - psl-2-3 773 = 2497. No rows added by either slice (psl-2-2 and psl-2-3 report no deviations on rows). Matches.
2. `make test`: exit 0. Free `OK, but incomplete, skipped, or risky tests! Tests: 872, Assertions: 8280, Skipped: 1`. Premium `OK (342 tests, 1736 assertions)`; no premium skip result (the "skipping premium suite" line is the recipe echo). `npm run test -- --run`: exit 0, 135 files / 2468 tests. `npm run test:pro -- --run`: exit 0, 17 files / 163 tests.
3. `npm run check:docs-links`: exit 0 ("is up to date"). `git -C docs-site status --porcelain -- src/lib/plugin-links/docs-links.json`: empty (A8 holds, JSON byte-identical).
4. `make check-pot` exit 0 (free generated, Pro up to date); `check:schema` exit 0; `lint:config` exit 0 (6/6); `lint:config:field-types` exit 0 (1/1).
5. `npm run release:free`: exit 0, `OK: every rule passed`. `bash scripts/plugin-check.sh`: exit 0, `gate result: pass`, plugin_repo_errors=0 for all three, all SMOKE lines PASS including `bootstrap-ran` (asserts `function_exists('sekeditor')` and `sekeditor_render_sections`) and the starter install/uninstall flow.

## Phase Sw

- Sw1/Sw2: token file from the 45 literal psl-2-3 rows swept over DOMAIN_ROOTS minus EXCLUDED_PATHS: 16 hits in 5 files, every one a psl-2-4 form (`sek_text_value` hook in HelpersTest, helpers.php, docker/README.md; `sekp_fs_loaded` in the Pro main file and dev-environment.md; the substring tokens `sek_text` and `sekp_fs` are prefixes of those). No High finding. The three regex rows: `fn-sek` zero hits; `fn-sek-runbook-inventory` zero hits; `MARK_RE` row zero hits (line 62 reads the new form).
- Sw4 confounders, HEAD vs working-tree occurrence counts identical: `WP_TESTS_LOAD_SEK_PRO` 280, `SEK_E2E_` 191, `sek_e2e_` 245, `SEK_TIER_A_EOF` 21, `SEK_MU_PLUGIN_EOF` 21, `SEK requires at least` 73, `SEK tested up to` 71, `$sekAttr` 970, `sek/register_extensions` 111, `_sek_data` 1463, `sek_config_nonce` 67, `sek-editor-script` 63.
- Sw5: every sek-containing token on a removed diff line was either a psl-2-3 old form or an unchanged sibling-owned token sharing a line with one (`sek/`, `_sek_data`, `.sek.yml`, `SEK_E2E_*`, CSS vars). No unmapped substitution found. One edit beyond the mapping (release-wporg-svn.md "all prefixed `sek`" to `sekeditor`) was declared and is correct.

## Phase 2a: version gate and contract

- `version_compare(` in Pro main file, comment filtered: exactly three (lines 124, 164, 182), each `!defined('SEKEDITOR_VERSION') || version_compare(SEKEDITOR_VERSION, SEKEDITORP_REQUIRES_SEKEDITOR_VERSION, '<')`; `$required = SEKEDITORP_REQUIRES_SEKEDITOR_VERSION` (line 188). No old name remains.
- `wp plugin list` (premium) before and after a real request (`make isAccessible SITE=premium`, HTTP 200): `section-editor-kit active 1.0.0`, `section-editor-kit-pro active 1.0.0`.
- `wp eval-file` on premium (script docker-cp'd, removed afterwards): `{"fn":true,"old":false,"slot":true,"dirs":["/var/www/html/web/app/plugins/section-editor-kit-pro/configs/field-types/"]}`. Accessor and `$GLOBALS['sekeditor_extension_registry']` slot agree; Pro's directory registered.

## Playwright (sequential, separate output dirs; spot-check flavour, budget 120000 ms)

- `--project=spot-check-free --output test-results/psl-2-3-eval-free`: exit 0, 25 passed, 2 skipped, 28688 ms.
- `--project=spot-check-premium --output test-results/psl-2-3-eval-premium`: exit 0, 33 passed, 48502 ms.
- Cleanup after each: mu-plugins dir lists only bedrock-autoloader, bedrock-disallow-indexing and the dev hide-notice plugin (no leftover); `git diff --stat site/web/app/themes` stays at the generator's 46 files / 270 +/- 270; no untracked theme files.

## Themes (checkpoints)

Screenshots in `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-2-3/handoffs/screenshots/`: `eval-free-starterkit-classic.png`, `eval-free-starterkit.png`, `eval-premium-sage.png` (all `--full`, absolute).
- starterkit-classic (free, original active theme), `/starterkit-showcase/`: 12 `<section>` elements, hero headline once; `_sek_data` holds 12 sections. Passed.
- starterkit (free): 12 sections, hero headline once; screenshot viewed, all sections render (no `the_content()` fallback). Passed.
- sage (premium): the showcase page uses starterkit handles, so I seeded a throwaway page (header-5 + cta-1, `_sek_data` envelopes, fallback marker in `post_content`). Rendered "EVAL header heading", "EVAL cta description", `section_cta1`, `data-sek-sections`; the fallback marker is absent. Passed. Page deleted.
- Restored: free `starterkit-classic`, premium `starterkit` (both verified by `wp theme list --status=active`). `agent-browser close` run. Seed script removed from the container.

## Starter

Smoke in `plugin-check.sh` passed install and uninstall. The smoke theme (twentytwentyone) reports `pagePhpEdited:false`, so the page.php rewrite itself is not exercised there; I read the written replacement from source instead: `StarterInstaller::PAGE_PHP_REPLACEMENT` calls `sekeditor_render_sections` with `$sekeditor_out`, and `StarterInstallerTest` pins it (suites green).

## Qualitative

- `scripts/pro-test-build.mjs` regex applied read-only to the Pro main file prints `define('SEKEDITORP_VERSION', '1.0.0');`.
- `export-docs-links.mjs` regex and error text read `SEKEDITOR_DOCS_BASE_URL` (check passes live). `MARK_RE='section-editor-kit|SEKEditor\\|sekeditor_'` and the smoke checks name the new forms.
- Runbook seds in release-free.md (lines 87, 90), release-pro.md (61) and release-wporg-svn.md (203) run read-only against the live files and print `1.0.0`, `1.0.0`, `1.0.0` and `https://docs.sectioneditorkit.com/`, matching their stated expectations.
- Dev mu-plugin (untracked): `sekp_fs` gone; `sekeditorp_fs` used (lines 4, 14, 23); `sekp_fs_loaded` kept (line 13) for psl-2-4. Recorded in the generator handoff.
- No compatibility aliases for old functions (`function_exists("sek_extension_registry")` is false); `$GLOBALS[...]` slots remain explicit.
- Informational residuals (not findings): praxis config/lessons and docs-site still carry old names (generator coordination notes to psl-2-5/2-6/2-7); release-wporg-svn.md Block J reasoning is stale ("keep the name" framing), for psl-2-7.

## Verdict

verdict: pass
iteration: 1
