counted_evaluation: false

# Evaluator Result: psl-2-7 (iteration 1, assessment mode)

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: passed            # vitest 135 files / 2468 tests; test:pro 17 files / 163 tests
  build: passed           # build:free main-ZxLgxEhh.js, build:premium main-J_BPAy3B.js (same hashes as psl-2-5)
  php-test: passed        # make test: free 872 tests (1 existing skip), premium OK (342 tests, 1736 assertions)
  check-prefix: passed    # whole domain and every slice psl-2-2..psl-2-6 exit 0
  check-pot: passed
  check-schema: passed
  lint-config: passed
  lint-config-field-types: passed
  release-free: passed
  release-pro: passed
  plugin-check: passed-exit-0-with-finding   # exit 0 as expected; report carries 1 first-party PrefixAllGlobals WARNING (F1)
  browser: passed
  overall: failed         # no red gate, but two numbered findings (F1 Medium, F2 Low)
verdict: iterate
iteration: 1
```

No mechanical check exited non-zero, so there is no `errors` section. The verdict is `iterate` because of two numbered findings: one first-party prefix item on the real artifact (F1), which the prompt's verdict rule excludes from `pass`, and one allowlist gap from the old-slug sweep (F2). **F1 needs a maker decision.** The generator should open with `decision: needed` (rule (d)), because both ways to fix it are outside the D5/D6/P8 rename mapping.

Read first: psl-2-1 `generator-result-1.md`/`-2.md` and `evaluator-result-2.md`; psl-2-3 `generator-result-1.md` (A8 evidence); psl-2-4 `evaluator-result-1.md`; psl-2-5 `generator-result-1.md` and `evaluator-result-1.md`; psl-2-6 `generator-result-1.md` and `evaluator-result-1.md`; sessions 009 to 013; `scripts/prefix-rename/{reconciliation.md,mapping.yaml,allowlist.yaml,reconcile.mjs}`; spec AVL A3/A8. HEAD `b23b4f9f`, tree clean at start. At the end, the only untracked path is this task's `handoffs/screenshots/`. docs-site and marketing-site are clean.

## Numbered findings (for the generator)

**F1 (Medium, needs a decision): a first-party `PrefixAllGlobals` WARNING on the real artifact, in Pass V and V_repo.**
- Item: `WordPress.NamingConventions.PrefixAllGlobals.InvalidPrefixPassed`, `includes/AdminPages.php:1`: "The "sekeditor/theme" prefix is not a valid namespace/function/class/variable/constant prefix in PHP." It is a WARNING with severity 6, as `Prefixing_Check.php:110-111` forces.
- Cause, measured from the installed source. I ran 2.1.0's own `Prefix_Scanner` standalone over the real `build/section-editor-kit` in the free php-cli container, with Plugin Check's default ignore list and then without `vendor`:
  - The Pass A view (vendor ignored, 32 files) gives `final_prefixes = ["sekeditor"]`.
  - The Pass V view (vendor read, 274 files) gives `["sekeditor/theme","sekeditor","composer","symfony","ctype","opis"]`.
  - The scanner splits names only on `_`, `-` and `\` (`Prefix_Scanner.php:503-505`, `:673`). So the filter names `sekeditor/theme_directory` (7 fires in free) and `sekeditor/theme_uri` (1) both yield the candidate `sekeditor/theme`.
  - In the vendor-inclusive candidate pool, that candidate survives the "prefix inside another prefix" pruning (`:743-761`). PHPCS then rejects it as invalid and reports the rejection on the first file it processes.
- A stock reviewer run uses the default ignore list, which is the Pass A view. Pass A and A_repo are empty on the real artifact, so a wp.org reviewer would not see this item. It appears only in the harness's vendor-inclusive Pass V. Even so, the prompt counts any first-party item in any pass as a finding.
- Options for the maker:
  - (a) Accept it as a Pass V artefact. Record it in the A3 limit and in a harness note, so later readers of `build/pcp-report.json` know to expect it. No code change.
  - (b) Rename the two theme filters to a form whose split yields a valid prefix, for example `sekeditor_theme_directory` and `sekeditor_theme_uri`. This matches the underscore style of `sekeditor_text_value` and `sekeditor_docs_url`. It needs new mapping rows and coordinated edits in free (`includes/helpers.php`, `ConfigLoader`/`AdminPages` callers), Pro (`includes/` has 1 `apply_filters('sekeditor/theme_directory')`), the three themes, the tests and the docs.
  - A hyphen does not help: `-` is normalised to `_` at `:673`.
- I recommend (a) for this task. (b) is beyond the rename mapping (rule (e)).

**F2 (Low): 27 old-slug sweep hits that no allowlist rule covers.**
- The sweep is Phase 2 check 3, and these hits all come from its Data Models literals `sek-docs-` and `sek-pro-`. `reconciliation.md` already dispositions every one of them as out-of-scope:
  - "GitHub repository or Netlify site name" (`reconciliation.md:943,1001,1415-1418`);
  - "CSS class or DOM element id" (`:1051-1052`).
- So none of them is rename residue. However, `allowlist.yaml`'s own header contract says every remaining hit of an old slug, route or handle must sit inside a rule. These hits sit outside every rule:
  - `sek-docs-site` and `sek-marketing-site` repo and Netlify names, 10 hits: `operations/accounts.md:133,154,171,186`, `operations/launch.md:134,144`, `operations/README.md:29`, `operations/site-deploys.md:105`, `README.md:69` (x2).
  - DOM ids `sek-pro-rebuild-button` and `sek-pro-rebuild-progress`, 17 hits:
    - `site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php:178,181,795` (x2)
    - `site/web/app/plugins/section-editor-kit-pro/admin/usage-rebuild.js:2,3`
    - `site/web/app/plugins/section-editor-kit-pro/tests/AdminPagesTest.php:234,240`
    - `pro/src/admin/mass-migration/MassMigrationPage.tsx:22,23,384,390`
    - `pro/src/admin/mass-migration/MassMigrationPage.test.tsx:225,229`
    - `tests/e2e/premium/mass-migration-admin.spec.ts:181,318,323`
- Fix: extend `slug-prefixed-dom-names` with `sek-pro-rebuild-(?:button|progress)`, and add a documentary rule such as `repo-and-site-names` with the pattern `\bsek-(?:docs|marketing)-site\b`. Each needs a real `example` line, because the contract tests assert examples. Then re-run `npm run test -- --run scripts/check-prefix-sweep.test.ts` and `npm run check:prefix`.
- No identifier is renamed. Element ids are out of scope under D5 ("PHP and PHP-registered names only"), and the repo names are external.

Observation, not a finding: Phase 2 check 1's case-insensitive `wcp` sweep also hits `playground/public/screenshots/editor-fullscreen-midedit.png` (rg: "binary file matches"). That is pixel data in a binary, which the checker skips by design (31 binary skipped). `reconciliation.md`'s trees table already records it ("its one `wcp` spelling is inside a binary PNG"). No rule applies.

## Phase 1: a fresh, inventory-independent enumeration

**Method.** I used psl-2-1's recorded command per stratum over tracked files, `git ls-files -z -- <stratum> | xargs -0 rg -o -i --no-filename -- '[A-Za-z0-9_$\\/.-]*(sek|wcp)[A-Za-z0-9_\\/.-]*' | rg -v '^binary file matches' | sort | uniq -c`, with the stratum pathspecs copied from `reconcile.mjs`. The pattern has no `\b`. docs-site and marketing-site were read with `git ls-files` from inside each repo. I reconciled the result against `reconciliation.md`'s form table, then `mapping.yaml` (`new` forms), then `allowlist.yaml`. I did not start from the mapping. The script lives in the scratchpad (`enum.mjs`) and nothing was written to the repo.

**Per-stratum distinct forms, now against psl-2-1.** Only the changed strata are listed. Every other stratum is identical in files, distinct forms and occurrences.

| Stratum | Files | Distinct now / psl-2-1 | Occurrences now / psl-2-1 | Why |
|---|---|---|---|---|
| free-includes | 28 | 174 / 173 | 583 / 583 | renamed forms replace old ones one for one; bare `SEKEditor`/`sekeditor` split |
| free-tests | 42 | 272 / 273 | 1370 / 1378 | `sage_resolve_attachment_id` and similar lost `sek` |
| pro-code | 27 | 135 / 139 | 459 / 468 | three `wcp*` localizations dropped (psl-2-5) |
| theme-sage | 72 | 28 / 30 | 93 / 103 | P8 helpers `sek_image` and others became `sage_*` (no `sek`) |
| theme-starterkit | 72 | 113 / 119 | 404 / 422 | P8 helpers became `starterkit_*` |
| theme-starterkit-classic | 51 | 126 / 135 | 564 / 593 | P8 helpers became `starterkit_classic_*` |
| scripts | 66 / 64 | 133 / 120 | 352 / 315 | `check-prefix-sweep.mjs` and its test are now tracked (they were untracked at psl-2-1) |
| operations | 9 | 49 / 51 | 152 / 155 | `sek_url` and similar prose renamed |
| docs-site | 153 | 171 / 171 | 563 / 563 | unchanged; psl-5-1's (except the manifest slugs psl-2-5 changed in place) |
| unread: plans 13, .frameworks 13, .claude 2, marketing-site 142 | | unchanged | unchanged | |

**Reconciliation (1141 forms then, 1158 now).**
- 443 forms left. Every one carried a `row:` disposition in `reconciliation.md`, so the renamed forms left and no allowlisted or out-of-scope form was renamed. The count of departed forms with no `row:` disposition is 0.
- 460 forms arrived:
  - 445 contain a `mapping.yaml` `new` form.
  - 7 are bare context-split new forms (`SEKEditor`, `sekeditor`, `SEKEditorPro`, `sekeditor-editor-`, `sekeditorp-editor-`, `SEKEDITORP_`, `sekeditorp`). These are namespace declarations, `sekeditor()` calls, string-built handle prefixes, and checker comment prose.
  - 8 contain no `sekeditor`. All 8 are in the newly tracked `scripts/check-prefix-sweep.test.ts`: row ids (`meta-sek-data`, `fn-sek-text`, `ns-sek`, `hook-sek-text-value`, `ns-root-sek`, `ns-root-sekpro`, `fn-sek`) and the `t('SEKP','ro\\')` fragment. None holds a sweep token or an old literal (the test file's literal self-scan guards this). They are tooling scaffolding, not residue.
- 698 forms persisted. 675 carry only `allow`/`out-of-scope` dispositions. 23 carry a `row:` share; each was checked:
  - docs-site only (19 forms): `sek_render_sections`, `sek_text`, `_sek_data`, `sek/render_mode`, `sek_image`, `$sek_starter_sections`, `$sek_out`, `wp_sek_section_usage`, `/sek/v1/*`, `sek_text_value`, `SEKPro\UsageIndexer`, `sek_image_url`. These are psl-5-1's starting inventory (below).
  - Unread trees only: `sek/v1` and `sek_section_usage` (plans), `sekp_fs` (.frameworks).
  - Context-split bare words whose in-domain occurrences are now all non-row:
    - `SEK`: an independent `namespace SEK(Pro)?;` probe finds none (Phase 2 check 2).
    - `sek`: `rg -P '(?<![\w$>:.\\-])sek\s*\('` over the domain gives 0 hits, so no `sek()` call remains.
    - `sek_`: 5 in-domain occurrences, all `docker-names` (`Makefile:3`, `scripts/worktrees/{wp-setup,nginx,db}.sh`).
    - `sek-mass-migration`: the one `className` value at `pro/src/admin/mass-migration/MassMigrationPage.tsx:365`, covered by `css-classes`.
- **New residue: none. Unrenamed residue: none.** The only gap is the F2 allowlist coverage.

**`npm run check:prefix -- --include-docs`:** exit 1, `FAILED: 73 hits in 16 files (1149 files scanned, 64 binary skipped)`. By slice: psl-2-2 1, psl-2-3 49, psl-2-4 18, psl-2-5 5, psl-2-6 0. All 73 are in docs-site, so they are psl-5-1's (see the inventory below).

## Phase 2: zero-hit sweep (Phase Sw)

`npm run check:prefix`: exit 0, `clean: 0 hits (1029 files scanned, 31 binary skipped)`. `--slice psl-2-2`, `psl-2-3`, `psl-2-4`, `psl-2-5` and `psl-2-6` each exit 0 with 0 hits. `--slice nope` exits 2, listing the known slices psl-2-2 to psl-2-6, so the mapping has no later slice id. The domain from `DOMAIN_ROOTS` (36 roots) less `EXCLUDED_PATHS` (`scripts/prefix-rename/`, `.context/`) is 1060 tracked files: 1029 scanned plus 31 binary.

**Check 1, the spec sweep tokens.** Each covering span was attributed by applying every `allowlist.yaml` regex myself, per line (scratch `attr.mjs`):

| Token | Lines | Covering rule(s) (occurrences) |
|---|---|---|
| `sek_` | 217 | e2e-post-types-and-shortcodes 187; docker-names 20; sek-yml-config-file 10; sek-core-tooling-names 4; test-temp-names 4; legacy-nonce-assertion 2; json-sentinels 1 |
| `SEK_` | 119 | dev-environment-variables 91; sek-core-tooling-names 25; e2e-console-tag 8; heredoc-labels 4; sek-cli 3 |
| `sek/` | 3 | schema-id-host 3 (`includes/AdminPages.php:744,816,819`) |
| `SEK\`, `sekp_`, `SEKPro\`, `SEK_PRO_`, `sekpro-` | 0 | none |
| `wcp` (case-insensitive) | 5 | integrity-hashes 4 (the two theme `package-lock.json` files); 1 binary PNG (observation above) |

No hit is uncovered. **Do any rules cover in-scope identifiers? No.** The covered spans are e2e-only post types and locals (`sek_e2e_*`, `sek_descent_test`), Docker container names, `sek_yml` inside test method names, sek-core tooling names, temp-dir names, the legacy nonce assertion, the `__sek_global_sections` JSON sentinel, dev environment variables, the `SEK_PM_CAPTURE` tag, heredoc labels, `__SEK_BUNDLED__` and `schemas.sek/`. The only shipped plugin file with a sweep token is Pro `includes/RestController.php:2830` (`'__sek_global_sections'`, a string sentinel, not a PHP global).

**Check 2, root namespace declarations.** `rg -n -P 'namespace SEK(Pro)?;'` over the domain prints nothing (xargs 123 = every batch exited 1). Positive control: 44 files carry `namespace SEKEditor(Pro)?;`, which equals psl-2-1's 44 lines.

**Check 3, old slugs, routes and handles.** The token file holds 54 distinct tokens: 38 literal handle, slug, screen-id, help-tab and route rows; 12 plain display forms of the anchored slug and route regex rows; and the 12 Data Models literals. It gave 198 hit lines:

| Rule | Occurrences |
|---|---|
| slug-prefixed-dom-names | 89 |
| css-classes+slug-prefixed-dom-names | 43 |
| data-attributes | 21 (`data-sek-global-sections-row`, `data-sek-preview`) |
| css-classes | 10 |
| docker-names | 7 (`sek-pro-sandbox`) |
| test-temp-names | 7 |
| **UNCOVERED** | **27, which is F2** |

**Check 4, tracked trees outside the domain** (informational):
- `plans/rest-security-hardening.md`: 6 lines, at 4, 8, 23, 41, 42 and 47 (`sek/v1`, `sek_section_usage`, `_sek_data`). Reason: a dated planning record. Still holds.
- `.frameworks/praxis/routes/create-next-tasks/SKILL.md:221`: `sek_pro_fs`/`sekp_fs`, cited as a dated go-live example. Still holds.
- `.claude/`, `skill-analysis/`, `.vscode/`: 0.
- `marketing-site/`: 2 integrity hashes (`package-lock.json:2196,4105`) and 1 binary PNG. The kit ZIP is compressed; psl-2-6 swept its extracted text and found 0. Still holds.
- `.context/` (excluded by rule): 1681 files carry a token. These are historic praxis records. psl-2-6 reported the template and framework residue for psl-2-review.

## Phase 3: Plugin Check with prefixes enforced

**Version.** `site/composer.json:50` pins `wpackagist-plugin/plugin-check` at `2.1.0`, and the installed `plugin.php:8` reads `Version: 2.1.0`. The report's `plugin_check_version` is the same pin.

**`includes/Scanner/Prefix_Scanner.php` (814 lines), read from the installed copy:**
- **Minimum length:** `:547-553`, `array_filter(... strlen( $item ) >= 4 ...)` at `:551`, applied after selection. Then `:556` drops `not_valid_prefixes`.
- **Namespaces always count:** `:530`, `if ( $incidences_count >= $minimum_quantity_for_considering_prefix || reset( $incidences ) === 'namespace' )`. Also `:727-735` keeps a single-incidence candidate when it is a namespace. Namespaces are logged as `prefixes_code` at `:411-414`, and the length filter still applies.
- **Case-insensitive:** `:487-488` calls `lowercase_item_names`, which applies `strtolower` at `:632` before candidates are extracted, so `SEKEditor\`, `SEKEDITOR_` and `sekeditor_` all become `sekeditor`.
- **Candidate extraction:** split on `_`, `-` and `\` (`:503-505`; `-` and `\` normalised to `_` at `:673`), not on `/`. This is the source of F1.
- **The threshold** is `calculate_minimum_prefix_quantity` at `:647-658`.

**Prefixes the scanner detects for the free artifact after the rename** (standalone run of the installed scanner, described under F1):
- Pass A view: `["sekeditor"]`.
- Pass V view: `["sekeditor/theme","sekeditor","composer","symfony","ctype","opis"]`.
- Before the rename, the only first-party candidate `sek` failed `:551`. Pass A then had no prefix, so PrefixAllGlobals enforced nothing, which matches the spec. Pass V enforced only the vendor prefixes.

**`includes/Checker/Checks/Plugin_Repo/Prefixing_Check.php` (115 lines):**
- `get_args` (`:49-65`) runs only the sniff `WordPress.NamingConventions.PrefixAllGlobals` with `runtime-set prefixes` taken from `get_potential_prefixes`.
- `add_result_message_for_file` spans `:108-114`, with `$error = false;` at `:110` and `$severity = 6;` at `:111`. So every PrefixAllGlobals item is a WARNING, and `plugin-check.sh`, which gates on `plugin_repo` ERRORs, exits 0 regardless.

**Ignore layers that could hide first-party PHP:**
1. Plugin Check's default ignored directories: `Plugin_Request_Utility::get_directories_to_ignore` (`includes/Utilities/Plugin_Request_Utility.php:165-185`) lists `.git`, `vendor`, `node_modules`, `vendor_prefixed` and `vendor-prefixed`. Two places apply it:
   - prefix-candidate discovery, `Traits/Prefix_Utils.php:90-101`;
   - PHPCS `--ignore` patterns, `Checks/Abstract_PHP_CodeSniffer_Check.php:221-233`.
   It hides `vendor/section-editor-kit/sek-core` from Passes A and A_repo. The default `get_files_to_ignore` list is empty (`:193`).
2. The ruleset's `<exclude-pattern>` entries: `phpcs-rulesets/plugin-review.xml:19-28` (`*/vendor/*`, `*/freemius/*` and others) apply only to the `plugin_review_phpcs` check. Prefixing_Check uses `standard: WordPress` with a single sniff, not that ruleset. The artifact ships no phpcs.xml.
3. The harness passes in `scripts/plugin-check.sh:28-39` and `:527-543`, and the partitions each reaches:
   - **A and A_repo:** the stock view, vendor ignored. They reach `includes/`, the main file, `starter/` and every other non-vendor PHP file.
   - **V and V_repo:** a throwaway mu-plugin (`:275-278`) removes `vendor` from the filter. They reach everything A does, plus `vendor/section-editor-kit/sek-core` and the third-party `vendor/`.
   - **K and K_repo:** `vendor/section-editor-kit/sek-core/src` is copied behind a stub header outside any `vendor/` path (`:539-541`). K exists for `plugin_review_phpcs`, which V cannot apply to vendor.
   - **`starter/`** is reached by A and V. No separate pass covers it, so one plant run covered both partitions.
   - **`vendor/section-editor-kit/sek-core`** is reached by V for the prefix sniff and by K for the sek-core `src/`.

**Planted control.**
- **Setup.** I ran a fresh `npm run release:free` (exit 0, `OK: every rule passed`) and copied `build/section-editor-kit/` to the scratchpad (`.../scratchpad/e/plant/section-editor-kit`). I used the Edit tool to append these two plants:
  - `includes/helpers.php:186-189`: `function psl_planted_control()` / `{` / `    return 1;` / `}`
  - `starter/sections/sek-hero.php:89`: `<?php function zzplant_starter_probe() { return 1; }`
- **Run.** `ARTIFACT=<scratch> bash scripts/plugin-check.sh` exited 0 with `gate result: pass`, as expected. Summary: A 0/2 (ERROR/WARNING), A_repo 0/2, V 477/16, V_repo 477/16, K 3/0, K_repo 3/0. `path_forms` was relative in all six passes.
- **First-party PrefixAllGlobals items (step 1 `node -e`):** A 2, A_repo 2, V 3, V_repo 3, K 0, K_repo 0.
  - In A, A_repo, V and V_repo: `WARNING ...PrefixAllGlobals.NonPrefixedFunctionFound includes/helpers.php:186 ... Found: "psl_planted_control"`.
  - In the same four passes: `WARNING ...NonPrefixedFunctionFound starter/sections/sek-hero.php:89 ... Found: "zzplant_starter_probe"`.
  - In V and V_repo only, the F1 item.
- **Result.** Enforcement is proven in every pass that reaches each partition. The plant run also proves Pass A is functional, so A's emptiness on the real artifact is genuine. Before the rename, A was empty because no prefix was detected.

**The real run.**
- **Command.** `npm run release:free`, then `bash scripts/plugin-check.sh` with no ARTIFACT, never beside a packaging command.
- **Result.** Exit 0. Last line: `[plugin-check] exit=0 PASS: zero plugin_repo errors on the artifact, clean activation and smoke, teardown complete`.

| Pass | ERROR | WARNING | path form | First-party PrefixAllGlobals |
|---|---|---|---|---|
| A | 0 | 0 | empty | 0 |
| A_repo | 0 | 0 | empty | 0 |
| V | 477 | 14 | relative | 1 (F1) |
| V_repo | 477 | 14 | relative | 1 (F1) |
| K | 3 | 0 | relative | 0 |
| K_repo | 3 | 0 | relative | 0 |

- **Why A and A_repo are `empty`.** `parse.php` (`plugin-check.sh:243-260`) maps "No errors found" to `[]`. `commands.A` is `wp --path=/tmp/pcp-wp plugin check section-editor-kit --format=strict-json --fields=... --require=.../cli.php`, and A_repo adds `--categories=plugin_repo`. The planted run proves these exact commands report first-party prefix items when they exist, so the empty result is a clean result, not a broken pass.
- **Pass V.** Its 477 ERRORs and 13 of its 14 WARNINGs are third-party `vendor/` items (`ExceptionNotEscaped` 457, `missing_direct_file_access_protection` 12, `OutputNotEscaped` 8; the composer autoload globals and `trigger_deprecation`). They are diagnostic output, never gated. V has no first-party ERROR.
- **Pass K.** Its 3 ERRORs are stub scaffolding outside `src/` (`sek-core-check.php` header ×2 and `readme.txt`), which `pass_k_ignored` lists.
- **Gate.** `plugin_repo_errors=0`, `sek_core_plugin_repo_errors=0`, `sek_core_stub_plugin_repo_errors=0`. No `inlined_react_dom` item appears in any pass.
- **Activation and smoke.** Both are clean: `SMOKE PASS bootstrap-ran`, `autoload-sek-core-class :: SEKEditor\Core\ValueObjects\FieldTypeImpl`, `install-ok`.
- `build/pcp-report.json` now reflects the real artifact (`artifact.path: build/section-editor-kit`, generated 2026-11-25T14:15:14Z).

## Phase 4: full suites (sequential, each exit read off its own command)

**Docker preflight:** `make up SITE=free` exit 0; `make up SITE=premium` exit 0; `make isAccessible` HTTP 200 (premium) and HTTP 200 (free).

| Command | Exit | Result |
|---|---|---|
| `make test` | 0 | free `Tests: 872, Assertions: 8280, Skipped: 1` (existing skip); premium `OK (342 tests, 1736 assertions)`. The "skipping premium suite" text is the recipe's echo, not a skip. |
| `npm run test -- --run` | 0 | 135 files, 2468 tests |
| `npm run test:pro -- --run` | 0 | 17 files, 163 tests |
| `make check-pot` | 0 | both `.pot` up to date |
| `npm run check:schema` | 0 | Schemas are up to date |
| `npm run lint:config` | 0 | 6/6 |
| `npm run lint:config:field-types` | 0 | 38/38 and 1/1 |
| `npm run check:free-source` | 0 | 277 files, 0 hits |
| `npm run check:docs-links` | 0 | docs-links.json is up to date |
| `npm run release:free` | 0 | OK: every rule passed (run twice: before the plant, and again here) |
| `npm run release:pro` | 0 | OK: every rule passed |
| `npm run build:free` / `build:premium` | 0 / 0 | `main-ZxLgxEhh.js` / `main-J_BPAy3B.js` |
| `npx playwright test --project=spot-check-free --output test-results/psl-2-7-free` | 0 | 25 passed, 2 skipped (existing premium-only chains); 28956 ms against a 120000 ms budget |
| `npx playwright test --project=spot-check-premium --output test-results/psl-2-7-premium` | 0 | 33 passed; 48303 ms |

Runtime-notice check: there are 10 `PHP Notice: Function wp_is_block_theme was called incorrectly` lines. All come from WP core (`wp-includes/functions.php:6260`) and appear before `Installing...` in the test-lib install subprocess, the same baseline psl-2-4 and gl-2.5 recorded. They are an observation, not attributable to plugin code.

Playwright: the project names were verified in `playwright.config.ts`, and no mu-plugin was left over before the dispatch. After each run, `ls site/web/app/mu-plugins` shows only the three pre-existing entries, and `git status` on mu-plugins and themes is clean.

## Phase 5: cross-plugin agreement and the browser pass

- **Plugin list.** `wp plugin list` on premium shows `section-editor-kit active 1.0.0` and `section-editor-kit-pro active 1.0.0`, both before and after the admin and editor requests below.
- **Version predicates.** `rg -n 'version_compare\(' PRO/section-editor-kit-pro.php | rg -v -F '//'` prints exactly three lines (124, 164, 182). Each is `!defined('SEKEDITOR_VERSION') || version_compare(SEKEDITOR_VERSION, SEKEDITORP_REQUIRES_SEKEDITOR_VERSION, '<')`.
- **Hooks.**
  - Free fires `sekeditor/register_extensions`, `sekeditor/editor_extensions` (`MetaBox.php:78`, `AdminPages.php:576`), `sekeditor/render_mode`, `sekeditor_text_value`, `sekeditor/theme_directory`, `sekeditor/theme_uri`, `sekeditor_docs_url` and `sekeditor/render_global_section` (`SectionRenderService.php:665`, plus the three themes).
  - Pro listens on `sekeditor/register_extensions`, `sekeditor/editor_extensions` (`Bootstrap.php:126`) and `sekeditor/render_global_section` (`Bootstrap.php:148`). Each name matches a free fire.
  - Pro fires `sekeditorp_fs_loaded`. The untracked dev mu-plugin listens on `sekeditorp_fs_loaded` and calls `sekeditorp_fs`.
  - A sweep for any `sek/`, `sek_` or `sekp_` hook literal in either plugin's runtime finds nothing.
- **REST.**
  - Free `RestController::NAMESPACE` is `'sekeditor/v1'`, and Pro's is `'sekeditorp/v1'`.
  - Pro runtime and `pro/src` carry 123 `sekeditorp/v1` lines and no `sekeditor/v1` caller; the one mention is the D6 docblock at `RestController.php:29`.
  - Free `src/` carries 15 `sekeditor/v1/` callers and no `sekeditorp/v1` caller; the one mention is a docblock at `ConfigLoader.php:138`.
- **Handles.** Pro `AssetLoader.php:46,47,56,57,62` dequeues `sekeditor-editor-script`, `sekeditor-editor-style` and `sekeditor-editor-style-{n}`, and `:130` uses `sekeditor-fonts`. Free registers the same names (`AssetLoader.php:44,54,89`).

**agent-browser.** I ran `agent-browser close`, then `--ignore-https-errors` on the first `open`, and logged in per `browser-testing.wp-login-flow` as admin/admin. I used throwaway draft pages built from existing `_sekeditor_data`: free 568, copied from Fieldwork (4); premium 1028, copied from 730.

```yaml
browser_checkpoints:
  - description: "Free editor (page 568): handles sekeditor-editor-style-css, sekeditor-fonts-css, sekeditor-editor-script-js only; window.sekeditorCurrentValues object, sekCurrentValues undefined; live preview iframe (12 sections) POSTed https://free.sek.dev.tom-hopkins.com/sekeditor-preview/568/fragments (200, request body carried the edit, iframe text shows 'PSL27 eval free headline'); Save Draft -> _sekeditor_data contains the edit, _sek_data 0 bytes"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-2-7/handoffs/screenshots/eval-free-editor-preview.png"
  - description: "Premium editor (page 1028): sekeditor-fonts-css, sekeditorp-editor-style-css, sekeditorp-editor-script-js, exactly one module bundle main-J_BPAy3B.js (Pro's dequeue of free's renamed handle holds); preview POST https://sek.dev.tom-hopkins.com/sekeditor-preview/1028/fragments 200 with the edit, iframe shows it; Save Draft -> _sekeditor_data contains 'PSL27 eval premium headline', _sek_data 0 bytes"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-2-7/handoffs/screenshots/eval-premium-editor-preview.png"
  - description: "Pro island admin.php?page=sekeditorp-section-usage: body class config-editor_page_sekeditorp-section-usage, island sectionUsageList-Bd6r3LSJ.js, fetched /wp-json/sekeditorp/v1/usage/sections-ranked, table rendered (16 rows)"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-2-7/handoffs/screenshots/eval-premium-sekeditorp-section-usage.png"
```

**Restored.** Pages 568 and 1028 are deleted. The active themes are unchanged (free `starterkit-classic`, premium `starterkit`). The browser is closed, and `make isAccessible` returns 200. No committed fixture was written.

## A3 evidence

A3: "Zero-hit sweep plus Plugin Check prefix enforcement proves rename completeness."

- **Phase 1 reconciliation.** It ran fresh and independent of the inventory: 1158 distinct forms now against 1141. All 443 departed forms were `row:` forms, and all 460 arrivals are renamed forms or checker-test row ids. No new residue and no unrenamed residue; the only gap is allowlist coverage (F2). docs-site holds 73 old-form hits, which are psl-5-1's.
- **Phase 2 sweep.** `npm run check:prefix` exit 0, and each of the five slices exit 0. The nine spec tokens give 0 uncovered hits, and no rule covers an in-scope identifier. The root-namespace probe gives 0 hits (44 new declarations as the positive control). The old slug, route and handle sweep gives 27 uncovered hits, all out-of-scope repo names and DOM ids (F2).
- **Phase 3 Plugin Check.** Read from the installed 2.1.0 source:
  - Candidates need 4 or more characters (`Prefix_Scanner.php:551`).
  - A namespace always counts (`:530`).
  - Matching is case-insensitive (`:488`, `:632`).
  - The stock-view prefix after the rename is `sekeditor`, where before it was none.
  - The planted unprefixed functions in `includes/` and `starter/` were reported in A, A_repo, V and V_repo.
  - The real run has 0 first-party prefix items in the stock-view passes (A and A_repo). It has 1 harness-only `InvalidPrefixPassed` (`sekeditor/theme`) in V and V_repo (F1).
- **Proposed status: `Refined`.** The two layers together establish completeness for PHP globals, with these limits:
  1. Plugin Check judges only PHP globals (functions, classes, constants, globals, namespaces). Wire names (REST namespaces, handles, slugs, screen ids, window globals, hooks, meta and option keys) rest on the sweep, the cross-plugin checks and the browser pass alone.
  2. The vendor-inclusive Pass V derives extra prefixes from third-party code (`composer`, `symfony`, `ctype`, `opis`). That loosens V's first-party enforcement, and the `sekeditor/theme` artefact comes from the `/`+`_` hook names (F1, pending the maker's decision). Pass A is the strict, reviewer-faithful first-party check.
  3. Plugin Check never judges the sek-core package's namespaced classes; only Pass V or K reach that code at all.
- If the maker picks F1 option (b) and a re-run of V shows 0 first-party items, limit 2 narrows to the vendor-prefix loosening only.

## A8 evidence

A8: "The docs-links contract stays byte-stable through the rename."

- psl-2-3 recorded the run under "A8 evidence (psl-2-3)": `npm run check:docs-links`, then `[export-docs-links] .../docs-site/src/lib/plugin-links/docs-links.json is up to date.`, exit 0, after renaming `SEKEDITOR_DOCS_BASE_URL` and the exporter regex. `git -C docs-site status` was clean at that point.
- Today: `npm run check:docs-links` exits 0 with the same "is up to date" line. `git -C docs-site status --porcelain` is empty.
- `git -C docs-site log --format='%h %ci' -- src/lib/plugin-links/docs-links.json` gives one commit, `988b048 2026-10-15 12:40:17 +0100` ([gl-3-4]). Phase 2 runs from `1c85efb0` (2026-11-25 12:35) to `b23b4f9f` (2026-11-25 14:06), so no commit touched the JSON during Phase 2.
- **Proposed status: `Confirmed`.** The exporter's renamed constant regex regenerates the committed JSON byte-for-byte, and the JSON was never edited during the rename.

## Docs-site starting inventory for psl-5-1

`npm run check:prefix -- --include-docs` gives exit 1 and 73 hits in 16 files (psl-2-2 1, psl-2-3 49, psl-2-4 18, psl-2-5 5):

| Hits | File |
|---|---|
| 17 | `src/content/docs/defining-sections/render-pipeline.mdx` |
| 13 | `src/content/docs/defining-sections/render-sections-template-tag.mdx` |
| 9 | `src/content/docs/getting-started/your-first-section.mdx` |
| 8 | `src/content/docs/core-concepts/handles-and-blade.mdx` |
| 6 | `src/content/docs/getting-started/demo-sections.mdx` (includes the `$sek_out` `PAGE_PHP_REPLACEMENT` pin) |
| 4 | `src/assets/screenshots/RECIPE.md` |
| 3 | `src/content/docs/schema-evolution/mass-migration.mdx` |
| 3 | `src/content/docs/core-concepts/config-as-source-of-truth.mdx` |
| 2 | `src/content/docs/getting-started/install.mdx` |
| 2 | `src/content/docs/core-concepts/reconciliation.mdx` |
| 1 each | `reconciliation-in-depth.mdx`, `config-and-yaml.mdx`, `sections-and-fields.mdx`, `global-sections.mdx`, `src/assets/screenshots/manifest.yaml:551` (`_sek_data`), `astro.config.mjs:86` (`sek_render_sections`) |

The forms are `sek_render_sections`, `sek_text`, `sek_image`, `sek_image_url`, `sek()`, `$sek_starter_sections`, `$sek_out`, `_sek_data`, `sek/render_mode`, `sek_text_value`, `wp_sek_section_usage`/`sek_section_usage`, `SEKPro\`, `sek/v1/{usage,render-content,migrations}`. Theme helpers become `starterkit_*` per the row notes. This matches the open coordination notes `[psl-2-3 → psl-5-1]` and `[psl-2-5 → psl-5-1]`, and extends them to the psl-2-4 `_sek_data`/`sek/render_mode` hits and `astro.config.mjs`.

## Verdict

`iterate` (assessment mode, `counted_evaluation: false`).
- The rename itself is complete: no residue, every gate green, and enforcement proven by a reported plant.
- **F1** is a first-party PrefixAllGlobals item on the real artifact. It appears only in the vendor-inclusive harness pass, and its fix is a maker decision: (a) accept and record it, or (b) rename the two `sekeditor/theme_*` filters. The generator should escalate with `decision: needed`.
- **F2** is a Low allowlist-coverage gap with a mechanical fix: two allowlist patterns.
- If the maker chooses (a), the verification evaluator can pass once F2 is fixed and F1 is recorded.
