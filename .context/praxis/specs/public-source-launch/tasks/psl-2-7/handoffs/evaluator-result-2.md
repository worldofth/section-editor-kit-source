counted_evaluation: true

# Evaluator Result: psl-2-7 (iteration 2, verification mode)

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: passed            # vitest 135 files / 2468 tests (incl. check-prefix-sweep.test.ts 53); test:pro 17 files / 163 tests
  build: not-applicable   # not in validations; no .ts/.tsx/packaged file changed (iteration 1 built green at this HEAD)
  php-test: passed        # make test: free Tests 872, Assertions 8280, Skipped 1 (existing); premium OK (342 tests, 1736 assertions)
  check-prefix: passed    # whole domain and every slice psl-2-2..psl-2-6 exit 0
  check-pot: passed
  check-schema: passed
  lint-config: passed
  lint-config-field-types: passed
  release-free: passed
  release-pro: passed
  plugin-check: passed    # exit 0; only first-party PrefixAllGlobals item is the accepted F1 artefact (decision-1 (a)), V/V_repo only
  browser: passed         # iteration-1 checkpoints stand: no runtime file changed (see Phase 5)
  overall: passed
verdict: pass
iteration: 2
```

No mechanical check exited non-zero, so there is no `errors` section, and no qualitative issue was found, so there is no `feedback` section.

**Scope of this round.** The generator's change set against HEAD `b23b4f9f` (unchanged, nothing committed) is three files:
- `scripts/prefix-rename/allowlist.yaml`: rule `slug-prefixed-dom-names` gains `|sek-pro-rebuild-(?:button|progress)`, and a new rule `repo-and-site-names` (`\bsek-(?:docs|marketing)-site\b`, example `operations/README.md:29`) is added (F2).
- `scripts/prefix-rename/reconciliation.md`: twelve form lines move from `out-of-scope:` to `allow:`, the summary moves to allow 479 and out-of-scope 355, and a dated psl-2-7 note is added (F2).
- `scripts/plugin-check.sh`: 13 comment lines under the Pass V entry, `:34-46` (F1, decision-1 (a)). `git diff -U0` shows no changed line that is not a `#` comment, and `bash -n` exits 0.

None of these files is PHP, TS, a schema, a `.pot` file or a packaged file, and `scripts/` is excluded from both artifacts. The only readers of the two prefix-rename files are the checker and `reconcile.mjs`. I re-ran Phases 1, 2 and 3 in full, and every Phase 4 gate except the builds and Playwright. Phase 5 got a plugin-list re-read; the rest of Phase 5 carries over (see that section).

## Verification of iteration-1 findings

**F1 (Medium): first-party `PrefixAllGlobals.InvalidPrefixPassed` "sekeditor/theme" in Pass V and V_repo. Status: resolved as recorded, per decision-1 option (a).**
- The maker accepted the item as a Plugin Check 2.1.0 artefact and kept the D5 `sekeditor/*` hook convention (`decision-1.md`). Option (a) asks for no code change, a harness note, and an A3 limit-2 entry.
- **Harness note.** It is at `scripts/plugin-check.sh:34-46`, under the `V` pass entry. I checked each claim against the installed source and today's report:
  - The item, code and location (`includes/AdminPages.php:1`) match the real-run report below.
  - The split rule is accurate. `Prefix_Scanner.php:503-505` calls `check_prefixes_add_possible_prefixes` with `_`, `-` and `\`. `:673` folds `-` and `\` to `_`, and `:681` explodes. `/` is never a separator.
  - The subset pruning at `:742-746` and the threshold at `:647-658` are where the note says.
  - `Prefixing_Check.php:110-111` still forces `$error = false; $severity = 6;`.
  - The note's guard sentence is present: "Any other first-party PrefixAllGlobals item in any pass is real".
- **A3 limit 2.** The documentation step owns this entry. The wording is under `## A3 evidence` below, and it also appears in generator-result-2's coordination notes.
- **The real artifact (re-measured).** First-party PrefixAllGlobals items are A 0, A_repo 0, V 1, V_repo 1, K 0 and K_repo 0. The V and V_repo item is exactly the accepted one. No new first-party item appeared.

**F2 (Low): 27 old-slug sweep hits outside every allowlist rule. Status: fixed.**
- Phase 2 check 3 now reads 198 hits and 0 uncovered (iteration 1: 198 hits, 27 uncovered).
- `slug-prefixed-dom-names` now covers 106 hits (89 + 17), and the new `repo-and-site-names` covers 10.
- The new rule covers no in-scope identifier. Its pattern matches only the two nested-repo names. The contract test "no allowlist rule matches any mapping row old form" passes (`check-prefix-sweep.test.ts`: 53 passed). So does "every allowlist example is a real tracked line its pattern matches".
- The reconciliation lines are consistent. The 12 re-dispositioned forms are exactly the `sek-docs-site`/`sek-marketing-site` family and the two `sek-pro-rebuild-*` ids, and none of them was or is a `row:` form.

## Phase 1: fresh, inventory-independent enumeration (re-run)

**Method.** This is the same as iteration 1: psl-2-1's per-stratum command, `git ls-files -z -- <stratum> | xargs -0 rg -o -i --no-filename -- '[A-Za-z0-9_$\\/.-]*(sek|wcp)[A-Za-z0-9_\\/.-]*' | rg -v '^binary file matches' | sort | uniq -c`, with no `\b`. The strata come from `reconcile.mjs`. The script is scratch `e2/enum.mjs`, a copy of iteration 1's with a new output directory. Nothing was written to the repo.

**Per-stratum counts.** These are identical to iteration 1 in every stratum except `scripts`:

| Stratum | Files | Distinct now / iter 1 / psl-2-1 | Occurrences now / iter 1 / psl-2-1 | Why |
|---|---|---|---|---|
| scripts | 66 | 136 / 133 / 120 | 358 / 352 / 315 | the plugin-check.sh harness note (see below), plus checker files tracked since psl-2-1 |
| free-includes | 28 | 174 / 174 / 173 | 583 | unchanged since iter 1 |
| free-tests | 42 | 272 / 272 / 273 | 1370 | unchanged since iter 1 |
| pro-code | 27 | 135 / 135 / 139 | 459 | unchanged since iter 1 |
| theme-sage / starterkit / starterkit-classic | 72 / 72 / 51 | 28 / 113 / 126 | 93 / 404 / 564 | unchanged since iter 1 (P8 helpers renamed) |
| operations | 9 | 49 / 49 / 51 | 152 | unchanged since iter 1 |
| docs-site | 153 | 171 | 563 | unchanged; psl-5-1's |
| every other stratum, plus the unread trees | | unchanged | unchanged | |

**Reconciliation (1141 forms at psl-2-1, 1159 now).**
- **Departed: 443.** This is the same set as iteration 1, and every form carries a `row:` disposition. Departed forms with no `row:`: 0.
- **Arrived: 461.**
  - 460 are iteration 1's arrivals, unchanged: 445 contain a mapping `new` form, 7 are bare context-split new forms, and 8 are checker-test row ids in `scripts/check-prefix-sweep.test.ts`.
  - The one new arrival is `sekeditor/theme` (scripts 2). It is the prose in the new `plugin-check.sh` harness note, which names the scanner's derived candidate. It contains the renamed `sekeditor/` stem and no old form, so it is not residue.
- **Persisted with a `row:` share: 23.** This is the same list as iteration 1, with each form checked there: the docs-site-only forms, the unread-tree forms, and the context-split bare words with no in-domain row occurrence.
- **Persisted with other dispositions: 675.** The 12 F2 forms are among them, now `allow:`.
- **Result: no new residue and no unrenamed residue.**

**`npm run check:prefix -- --include-docs`:** exit 1, `FAILED: 73 hits in 16 files (1149 files scanned, 64 binary skipped)`. By slice: psl-2-2 1, psl-2-3 49, psl-2-4 18, psl-2-5 5, psl-2-6 0. This is identical to iteration 1, and every hit is in docs-site (inventory below).

## Phase 2: zero-hit sweep (Phase Sw, re-run)

**The checker.**
- `npm run check:prefix`: exit 0, `clean: 0 hits (1029 files scanned, 31 binary skipped)`.
- `--slice psl-2-2`, `psl-2-3`, `psl-2-4`, `psl-2-5` and `psl-2-6`: each exit 0 with 0 hits.
- `--slice nope`: exit 2, which lists the known slices as psl-2-2 to psl-2-6. There is no later slice id.
- The domain list from `DOMAIN_ROOTS` and `EXCLUDED_PATHS` has 38 entries (36 roots, plus `:(exclude)scripts/prefix-rename/` and `:(exclude).context/`). It resolves to 1060 tracked files.

**Check 1, the spec sweep tokens.** I attributed hits per line by applying every `allowlist.yaml` regex (scratch `e2/attr.mjs`):

| Token | Lines | Covering rule(s) (occurrences) |
|---|---|---|
| `sek_` | 217 | e2e-post-types-and-shortcodes 187; docker-names 20; sek-yml-config-file 10; sek-core-tooling-names 4; test-temp-names 4; legacy-nonce-assertion 2; json-sentinels 1 |
| `SEK_` | 119 | dev-environment-variables 91; sek-core-tooling-names 25; e2e-console-tag 8; heredoc-labels 4; sek-cli 3 |
| `sek/` | 3 | schema-id-host 3 |
| `SEK\`, `sekp_`, `SEKPro\`, `SEK_PRO_`, `sekpro-` | 0 | none |
| `wcp` (case-insensitive) | 5 | integrity-hashes 4 (the two theme `package-lock.json` files); 1 binary PNG, `playground/public/screenshots/editor-fullscreen-midedit.png`, already recorded in `reconciliation.md`'s trees table |

No hit is uncovered, and no rule covers an in-scope identifier. This is identical to iteration 1.

**Check 2, root namespace declarations.** `rg -n -P 'namespace SEK(Pro)?;'` over the domain prints nothing (xargs 123, meaning every batch found no hit). The positive control, `namespace SEKEditor(Pro)?;`, finds 44 lines.

**Check 3, old slugs, routes and handles.** I used iteration 1's 54-token file: 38 literal handle, slug, screen-id, help-tab and route rows; 12 plain display forms of the anchored regex rows; and the 12 Data Models literals. It gives 198 hit lines:

| Rule | Occurrences |
|---|---|
| slug-prefixed-dom-names | 106 |
| css-classes+slug-prefixed-dom-names | 43 |
| data-attributes | 21 |
| repo-and-site-names | 10 |
| css-classes | 10 |
| docker-names | 7 |
| test-temp-names | 7 |
| UNCOVERED | **0** (iteration 1: 27) |

**Check 4, tracked trees outside the domain** (informational, unchanged, every reason still holds):
- `plans/`: 6 lines, all in `plans/rest-security-hardening.md` (`sek/v1`, `sek_section_usage`, `_sek_data`). It is a dated planning record.
- `.frameworks/`: 1 line, `praxis/routes/create-next-tasks/SKILL.md:221`, a dated go-live example.
- `.claude/`, `skill-analysis/` and `.vscode/`: 0.
- `marketing-site/`: 0 tokens, plus 2 integrity hashes (`package-lock.json:2196,4105`) and 1 binary PNG. These are a nested repo outside the spec domain.
- `.context/`: excluded by rule. It holds historic praxis records.

## Phase 3: Plugin Check with prefixes enforced (re-run)

**Version.** `site/composer.json:50` pins `"wpackagist-plugin/plugin-check": "2.1.0"`, and the installed `plugin.php:8` reads `Version: 2.1.0`.

**`includes/Scanner/Prefix_Scanner.php` (814 lines), re-read from the installed copy:**
- **Minimum length.** `:547-553` holds the filter, with `strlen( $item ) >= 4` at `:551`. `:556` then drops `not_valid_prefixes`.
- **Namespaces always count.** `:530`: `if ( $incidences_count >= $minimum_quantity_for_considering_prefix || reset( $incidences ) === 'namespace' )`.
- **Case-insensitive.** `:488` calls `lowercase_item_names`, which applies `strtolower` at `:632`.
- **Candidate split.** `:503-505` passes the separators `_`, `-` and `\`. `:673` folds `-` and `\` to `_`, and `:681` explodes. `/` is never a separator.
- **Subset pruning.** `:742-746`.
- **Threshold.** `calculate_minimum_prefix_quantity`, `:647-658`.
- **Detected prefixes for the free artifact after the rename** (iteration 1's standalone run of the installed scanner; no PHP has changed since):
  - Pass A view: `["sekeditor"]`.
  - Pass V view: `["sekeditor/theme","sekeditor","composer","symfony","ctype","opis"]`.
  - Before the rename, the only first-party candidate was `sek`, which failed `:551`.

**`includes/Checker/Checks/Plugin_Repo/Prefixing_Check.php` (115 lines):**
- `get_args` (`:49-65`) runs only `WordPress.NamingConventions.PrefixAllGlobals`, with `runtime-set prefixes`.
- `add_result_message_for_file` spans `:108-114`, with `$error = false;` at `:110` and `$severity = 6;` at `:111`. Every prefix item is a WARNING, so `plugin-check.sh` exits 0 regardless.

**Ignore layers.** These are unchanged from iteration 1. The `plugin-check.sh` edit is comment-only, so its line numbers shifted by 13 after `:33` (for example, the ignore filter is now at `:291` and the `_repo` passes at `:543`, `:548` and `:556`).
1. Plugin Check's default ignored directories (`Plugin_Request_Utility.php:165-185`: `.git`, `vendor`, `node_modules`, `vendor_prefixed` and `vendor-prefixed`) hide `vendor/section-editor-kit/sek-core` from A and A_repo.
2. The `plugin-review.xml` `<exclude-pattern>` entries apply only to `plugin_review_phpcs`, not to Prefixing_Check.
3. The harness passes reach these partitions:
   - A and A_repo reach `includes/`, the main file and `starter/`.
   - V and V_repo reach the same, plus all of `vendor/`.
   - K and K_repo reach `sek-core/src` behind a stub.
   - `starter/` is reached by A and V.
   - `vendor/section-editor-kit/sek-core` is reached by V (prefix sniff) and by K (`src/`).

**Planted control (fresh this round).**
- **Setup.** I ran `npm run release:free` (exit 0, `OK: every rule passed`) and copied `build/section-editor-kit` to the scratchpad (`.../scratchpad/e2/plant/section-editor-kit`). I made both plants with the Edit tool:
  - `includes/helpers.php:186-189`: `function psl_planted_control_v2()` / `{` / `    return 1;` / `}`
  - `starter/sections/sek-hero.php:89`: `<?php function zzplant_starter_probe_v2() { return 1; }`
- **Run.** `ARTIFACT=<scratch> bash scripts/plugin-check.sh` exited 0. Last line: `[plugin-check] exit=0 PASS: zero plugin_repo errors on the artifact, clean activation and smoke, teardown complete`.
  - `pass_counts` (ERROR/WARNING): A 0/2, A_repo 0/2, V 477/16, V_repo 477/16, K 3/0, K_repo 3/0.
  - `path_forms` was `relative` in all six passes.
- **First-party PrefixAllGlobals items (step 1 `node -e`):** A 2, A_repo 2, V 3, V_repo 3, K 0, K_repo 0.
  - A, A_repo, V and V_repo: `WARNING WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedFunctionFound includes/helpers.php:186 ... Found: "psl_planted_control_v2"`.
  - The same four passes: `WARNING ...NonPrefixedFunctionFound starter/sections/sek-hero.php:89 ... Found: "zzplant_starter_probe_v2"`.
  - V and V_repo only: the accepted F1 item.
- **Result.** Enforcement is re-proven in every pass that reaches each partition. Pass A is functional, so its emptiness on the real artifact is a clean result.

**The real run (fresh this round).**
- `npm run release:free` exited 0. Then `bash scripts/plugin-check.sh` with no ARTIFACT exited 0, last line `[plugin-check] exit=0 PASS: zero plugin_repo errors on the artifact, clean activation and smoke, teardown complete`. No packaging command ran alongside it.
- The report is `build/pcp-report.json`, with `artifact.path` `build/section-editor-kit` and `generated_at` `2026-11-25T15:33:27+00:00`.

| Pass | ERROR | WARNING | path form | PrefixAllGlobals (all) | First-party PrefixAllGlobals |
|---|---|---|---|---|---|
| A | 0 | 0 | empty | 0 | 0 |
| A_repo | 0 | 0 | empty | 0 | 0 |
| V | 477 | 14 | relative | 14 | 1 (accepted F1 item) |
| V_repo | 477 | 14 | relative | 14 | 1 (accepted F1 item) |
| K | 3 | 0 | relative | 0 | 0 |
| K_repo | 3 | 0 | relative | 0 | 0 |

- **The one first-party item.** In V and V_repo: `WARNING WordPress.NamingConventions.PrefixAllGlobals.InvalidPrefixPassed includes/AdminPages.php:1 The "sekeditor/theme" prefix is not a valid namespace/function/class/variable/constant prefix in PHP`. It is the only first-party item of any kind in V. It is accepted per decision-1 (a) and documented at `plugin-check.sh:34-46`.
- **V's 13 third-party prefix items.** `vendor/autoload.php` 1, `vendor/composer/platform_check.php` 2, `autoload_classmap.php` 2, `autoload_files.php` 2, `autoload_namespaces.php` 2, `autoload_psr4.php` 2, `autoload_real.php` 1, and `vendor/symfony/deprecation-contracts/function.php` 1. These are diagnostic output, never gated.
- **Why A and A_repo are `empty`.** `parse.php` (`plugin-check.sh:258`, `:270`) maps "No errors found" to `[]`. The planted run proves these exact pass commands report first-party prefix items when they exist.
- **Gate.** `plugin_repo_errors` 0, `sek_core_plugin_repo_errors` 0, `sek_core_stub_plugin_repo_errors` 0, `result: pass`. No `inlined_react_dom` item appears anywhere in the report.
- **Smoke.** Every line is `SMOKE PASS` (`bootstrap-ran`, `autoload-sek-core-class :: SEKEditor\Core\ValueObjects\FieldTypeImpl`, `install-ok`). Teardown is complete, and `/tmp/pcp-wp` and `/tmp/pcp-sek-core-check` are gone.
- **Against the spec acceptance.** "No prefix finding and no error other than `inlined_react_dom`" holds for the reviewer-faithful stock passes A and A_repo. In the harness-only vendor-inclusive pass, the single item is the maker-accepted artefact. Under decision-1 it is no longer a finding.

## Phase 4: suites (sequential, each exit read off its own command)

**Docker preflight:** `make up SITE=free` exit 0; `make up SITE=premium` exit 0. `make isAccessible` returned HTTP 200 for premium, and `curl` to `https://free.sek.dev.tom-hopkins.com/` returned 200.

| Command | Exit | Result |
|---|---|---|
| `npm run test -- --run scripts/check-prefix-sweep.test.ts` | 0 | 53 passed (allowlist contract tests over the edited `allowlist.yaml`) |
| `make test` | 0 | free `Tests: 872, Assertions: 8280, Skipped: 1` (the existing skip); premium `OK (342 tests, 1736 assertions)`. The "skipping premium suite" text is the recipe's echo. 10 `wp_is_block_theme` core notices, the same baseline as iteration 1; no other PHP notice. |
| `npm run test -- --run` | 0 | 135 files, 2468 tests |
| `npm run test:pro -- --run` | 0 | 17 files, 163 tests |
| `make check-pot` | 0 | both `.pot` up to date |
| `npm run check:schema` | 0 | Schemas are up to date |
| `npm run lint:config` | 0 | 6 files, 6 passed |
| `npm run lint:config:field-types` | 0 | 38/38 and 1/1 |
| `npm run check:free-source` | 0 | 277 files, 0 hits |
| `npm run check:docs-links` | 0 | docs-links.json is up to date |
| `npm run release:free` | 0 | `OK: every rule passed` (run twice: before the plant, and before the real run) |
| `npm run release:pro` | 0 | `OK: every rule passed` |

**Not re-run:** `build:free`, `build:premium`, and both Playwright projects. Neither round changed a `.ts`/`.tsx` file, a PHP file, or any file that ships or that the e2e harness reads; `scripts/` is excluded from the artifact, and `release:free` re-packaged it clean. Iteration 1 ran these green at this HEAD:
- `main-ZxLgxEhh.js` / `main-J_BPAy3B.js`;
- `test-results/psl-2-7-free` (25 passed, 2 skipped);
- `test-results/psl-2-7-premium` (33 passed).

## Phase 5: cross-plugin agreement and the browser pass

- `wp plugin list` on premium shows `section-editor-kit active 1.0.0` and `section-editor-kit-pro active 1.0.0`, re-read this round.
- The version predicates, the hook fire and listener agreement, the REST namespaces and Pro's dequeues of free's renamed handles are all unchanged. No PHP or TS file changed in either generator round. Iteration 1 recorded the detail:
  - `version_compare` at Pro `:124,164,182`;
  - `sekeditor/*` fires and Pro listeners;
  - `sekeditor/v1` and `sekeditorp/v1`;
  - `sekeditor-editor-*` dequeues.
- **agent-browser was not re-run.** The change set cannot reach a rendered page, so iteration 1's three checkpoints stand at this HEAD:
  - free editor, preview and save (`eval-free-editor-preview.png`);
  - premium editor, preview and save (`eval-premium-editor-preview.png`);
  - the Pro section-usage island (`eval-premium-sekeditorp-section-usage.png`).

  All three screenshots are in `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-2-7/handoffs/screenshots/`.

## A3 evidence

A3: "Zero-hit sweep plus Plugin Check prefix enforcement proves rename completeness."

- **Phase 1 reconciliation.** A fresh run, independent of the inventory, gives 1159 distinct forms against psl-2-1's 1141.
  - All 443 departed forms are `row:` forms.
  - Of the 461 arrivals, 460 are renamed forms or checker-test row ids. The one new form is `sekeditor/theme` in the `plugin-check.sh` harness note, which is prose.
  - There is no new residue and no unrenamed residue.
  - docs-site holds 73 old-form hits, which are psl-5-1's.
- **Phase 2 sweep.**
  - `npm run check:prefix` exit 0, and the five slices each exit 0.
  - The nine spec tokens give 0 uncovered hits, and no rule covers an in-scope identifier.
  - The root-namespace probe gives 0 hits, with 44 `SEKEditor(Pro)` declarations as the control.
  - The old slug, route and handle sweep gives 198 hits and **0 uncovered**. F2 is fixed by the `slug-prefixed-dom-names` extension and the new `repo-and-site-names` rule.
- **Phase 3 Plugin Check, from the installed 2.1.0 source.**
  - Candidates need 4 or more characters (`Prefix_Scanner.php:551`).
  - A namespace always counts (`:530`).
  - Matching is case-insensitive (`:488`, `:632`).
  - Candidates split on `_` only (`:503-505`, `:673`, `:681`).
  - The stock-view prefix after the rename is `sekeditor`; before it was none.
  - The plants `psl_planted_control_v2` (`includes/helpers.php:186`) and `zzplant_starter_probe_v2` (`starter/sections/sek-hero.php:89`) were reported in A, A_repo, V and V_repo.
  - On the real artifact, A and A_repo have 0 first-party prefix items. V and V_repo have exactly 1, the accepted artefact.
- **Proposed status: `Refined`.** The two layers together establish rename completeness for PHP globals, within these limits:
  1. Plugin Check judges PHP globals only (functions, classes, constants, globals, namespaces). Wire names (REST namespaces, handles, slugs, screen ids, window globals, hooks, and meta and option keys) rest on the sweep, the cross-plugin checks and the browser pass alone.
  2. On the real artifact, the stock-view passes A and A_repo carry 0 first-party PrefixAllGlobals items. The harness's vendor-inclusive passes V and V_repo carry one accepted `InvalidPrefixPassed` "sekeditor/theme" WARNING.
     - Cause: Plugin Check 2.1.0's `Prefix_Scanner` splits candidate names on `_` (folding `-` and `\`) and never on `/`. The hooks `sekeditor/theme_directory` and `sekeditor/theme_uri` therefore yield the invalid candidate `sekeditor/theme`. It survives the subset pruning in V's vendor-inclusive pool.
     - The maker kept the D5 `sekeditor/*` convention (psl-2-7 decision-1, option (a)). The item is documented at `scripts/plugin-check.sh:34-46`.
     - V also derives the third-party prefixes `composer`, `symfony`, `ctype` and `opis`, which loosens its first-party enforcement. Pass A is the strict, reviewer-faithful first-party check.
  3. Plugin Check never judges the sek-core package's namespaced classes. Only Pass V (prefix sniff) or K reach that code.
- **Wording correction for the documentation step.** The documentation prompt's Validation Method parenthetical "the real run's prefix findings (none)" should read "none in A/A_repo; one accepted harness artefact in V/V_repo", so the record matches `build/pcp-report.json`. generator-result-2 raises the same point.

## A8 evidence

A8: "The docs-links contract stays byte-stable through the rename."

- psl-2-3's recorded run ("A8 evidence (psl-2-3)") was `npm run check:docs-links`, which printed `... docs-links.json is up to date.` and exited 0 after the `SEKEDITOR_DOCS_BASE_URL` and exporter-regex rename. docs-site was clean then.
- Today, `npm run check:docs-links` exits 0 with `[export-docs-links] /data/projects/wp-component-editor/docs-site/src/lib/plugin-links/docs-links.json is up to date.`, and `git -C docs-site status --porcelain` is empty.
- `git -C docs-site log --format='%h %ci' -- src/lib/plugin-links/docs-links.json` returns one commit, `988b048 2026-10-15 12:40:17 +0100` ([gl-3-4]). Phase 2 ran from `1c85efb0` to `b23b4f9f`, both on 2026-11-25, so no Phase 2 commit touched the JSON.
- **Proposed status: `Confirmed`.**

## Docs-site starting inventory for psl-5-1

`npm run check:prefix -- --include-docs` gives exit 1 and 73 hits in 16 files (psl-2-2 1, psl-2-3 49, psl-2-4 18, psl-2-5 5). This is identical to iteration 1:

| Hits | File (under `docs-site/`) |
|---|---|
| 17 | `src/content/docs/defining-sections/render-pipeline.mdx` |
| 13 | `src/content/docs/defining-sections/render-sections-template-tag.mdx` |
| 9 | `src/content/docs/getting-started/your-first-section.mdx` |
| 8 | `src/content/docs/core-concepts/handles-and-blade.mdx` |
| 6 | `src/content/docs/getting-started/demo-sections.mdx` |
| 4 | `src/assets/screenshots/RECIPE.md` |
| 3 | `src/content/docs/schema-evolution/mass-migration.mdx` |
| 3 | `src/content/docs/core-concepts/config-as-source-of-truth.mdx` |
| 2 | `src/content/docs/getting-started/install.mdx` |
| 2 | `src/content/docs/core-concepts/reconciliation.mdx` |
| 1 each | `schema-evolution/reconciliation-in-depth.mdx`, `defining-sections/config-and-yaml.mdx`, `core-concepts/sections-and-fields.mdx`, `core-concepts/global-sections.mdx`, `src/assets/screenshots/manifest.yaml:551`, `astro.config.mjs:86` |

The forms are those listed in evaluator-result-1 (`sek_render_sections`, `sek_text`, `sek_image`, `sek_image_url`, `sek()`, `$sek_starter_sections`, `$sek_out`, `_sek_data`, `sek/render_mode`, `sek_text_value`, `sek_section_usage`, `SEKPro\`, `sek/v1/{usage,render-content,migrations}`).

## State at exit

- HEAD is `b23b4f9f`. `git status` is unchanged from the start of this round: the generator's three modified scripts files and the psl-2-7 handoffs. I wrote nothing to the repo besides this result and the reflection.
- `build/pcp-report.json` reflects the real artifact, generated at 15:33:27Z.
- The mu-plugins directory holds only its three pre-existing entries.
- Both stacks are up.

## Verdict

`pass` (verification mode, `counted_evaluation: true`, iteration 2).
- F2 is fixed, and the old-slug sweep reads 0 uncovered.
- F1 is resolved per the maker's decision-1 option (a): the harness note is present and accurate against the installed source and the fresh report, and the A3 limit-2 wording is supplied above for the documentation step.
- Phases 1 to 3 re-ran in full with no residue, every checker run exit 0, and enforcement re-proven by two reported plants.
- Every validation gate is green.
