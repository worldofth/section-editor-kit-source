# Evaluator Result: psl-2-1 (iteration 1)

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: not-applicable
  browser: not-applicable
  check-prefix: passed-as-baseline   # exit 1 is the expected baseline; counts match the generator exactly
  overall: failed                    # one self-containment finding (F1) and one unresolved deviation (F2); no mechanical failure

verdict: iterate
iteration: 1
```

No `errors` section: every mechanical command returned its expected exit code. The qualitative findings are below.

## Phase 1: Mechanical checks

`git status --porcelain` was identical before and after every run (`status-unchanged`), so the tree did not move between my runs and the generator's.

| Check | Command | Exit | Result |
|---|---|---|---|
| type-check | `npm run type-check` | 0 | clean |
| lint | `npm run lint` | 0 | clean |
| test | `npm run test -- --run` | 0 | 135 files, 2467 tests passed |
| check-prefix (full) | `npm run check:prefix` | 1 (expected baseline) | `FAILED: 3738 hits in 262 files (1027 files scanned, 31 binary skipped)` |
| `--include-docs` | `node scripts/check-prefix-sweep.mjs --include-docs` | 1 | `3823 hits in 278 files (1147 files scanned, 64 binary skipped)` |
| `--slice psl-2-2` / `-2-3` / `-2-4` / `-2-5` / `-2-6` | | 1 | 468 / 773 / 1166 / 1325 / 6 hits, sum 3738 |
| `--slice psl-2-2 --slice psl-2-3` | | 1 | 1241 hits in 190 files |
| per-slice with docs | | 1 | 469 / 822 / 1184 / 1342 / 6, sum 3823 |

Every figure equals the generator's baseline. `commands.json` has the token `check-prefix` = `npm run check:prefix --` and `notes.check-prefix`.

## Phase 2: Independent enumeration and reconciliation audit

**Enumeration.** I built the file list from `DOMAIN_ROOTS` (`git ls-files -z`, `scripts/prefix-rename/` excluded) and ran a boundary-free, case-insensitive `rg -o -i --no-filename '[A-Za-z0-9_$\\/.-]*(sek|wcp)[A-Za-z0-9_\\/.-]*' | sort -u` over it, reading the output rather than xargs's exit code. The generator's pattern is the same boundary-free form (no `\b`), so there is no boundary-anchored enumeration finding.

| Set | Distinct forms |
|---|---|
| My domain enumeration (tracked, text, domain roots) | 1092 |
| `reconciliation.md` Forms table (domain + docs-site + unread trees) | 1141 distinct (1328 lines) |
| In mine, missing from reconciliation | **0** |

**Dispositions per form.** 138 forms carry more than one line. They are the generator's documented deviation D1 (share-split lines, `(n of total)`). About 130 of them split only because the same string also occurs in an unread tree (`plans/`, `.frameworks/`, `marketing-site/`), which is a different stratum. Six forms split inside the domain: `SEK`, `sek`, `sek_`, `SEK\\`, `sek-mass-migration`, `sek-section-usage-list`. See F2.

**Spot-check against the spec.** I checked well over 25 forms across both plugins and every class, plus every form in the four mandatory groups.

| Group | Forms checked | Result |
|---|---|---|
| Every `wcp` spelling | `wcpMassMigration` (+ `.nonce`, `.restRoot`, `window.`, `globals.`, `.`-prefixed), `WCP_GLOBAL` (+ `.nonce`), `setupWcpMassMigration`, `wcpGlobalSectionsList`, `wcpSectionUsageList`, `wcpSectionsListUsageButton`, plus the `sha512-` hashes | rows: `sekeditorpMassMigration`, `SEKEDITORP_GLOBAL`, `setupSekeditorpMassMigration`; the three dead localizations `drop: true` with `new: null`; hashes allowlisted `integrity-hashes`. Matches D6. |
| `SEK_`-bearing JS/tooling names | `SEK_CORE_ARTIFACT_SRC`, `SEK_CORE_SRC_DIR`, `SEK_CORE_PACKAGE`, `CONTAINER_SEK_CORE` (allow `sek-core-tooling-names`), `SEED_SEK_DATA*` (row `tooling-seed-sek-data` -> `SEED_SEKEDITOR_DATA`), `SEK_E2E_*`, `SEK_BUILD_PROFILE`, `WP_TESTS_LOAD_SEK_PRO` (allow `dev-environment-variables`), `SEK_PM_CAPTURE` (allow), `SEK_TIER_A_EOF`/`SEK_MU_PLUGIN_EOF` (allow `heredoc-labels`), `__SEK_BUNDLED__` (allow `sek-cli`) | consistent with D5/D6; the spec's dev-env-var, CLI and sek-core clauses cover them |
| session-007 "Phase-1 identifiers" | `sek/editor_extensions`, `sek/register_extensions`, `SEK_VERSION` and `SEK_PRO_REQUIRES_SEK_VERSION`, `sek_extension_registry`, `SEKPro\`, `SEK_PRO_PLUGIN_DIR`, temp dirs `sek-pro-global-config-test`, `sek-pro-extensions-test`, `sek-missing-ext`, the `[SEK]` collision warning, Pro manifest keys | each has a row or rule; temp dirs allow `test-temp-names`; `[SEK]` allow `log-prefix` |
| Hyphen forms (handles, page slugs, help-tab ids) | all `sek-*` / `sekpro-*` handles, the 14 slug rows, the 9 help-tab rows, the route row, screen ids | free -> `sekeditor-*`, Pro -> `sekeditorp-*` (`sek-pro-licence` -> `sekeditorp-licence`, `sek-pro-docs-*` -> `sekeditorp-docs-*`, `sekpro-*` -> `sekeditorp-*`) exactly as D5/D6 |
| Route ownership | `sek/v1/sections`, `/usage`, `/migrations`, `/global-sections` -> `sekeditorp/v1`; `/clipboard`, `/render-content`, `/shortcodes` -> `sekeditor/v1` | verified against both `RestController.php` route registrations: free registers only clipboard, render-content, shortcodes; Pro registers the rest |
| Pro tables, `sekp_fs`, hooks | `sek_global_sections`, `sek_section_usage` -> `sekeditorp_*`; `sekp_fs`, `sekp_fs_loaded` -> `sekeditorp_*`; `sek_migrations_sweep_chunk*` -> `sekeditorp_*`; `sek_gs_*`, `sek_global_section_data` -> `sekeditorp_*` | matches D6 |
| Theme helpers | `sek_image`, `sek_image_url`, `sek_resolve_attachment_id`, `sek_static_map` -> `{theme}_*`; `sek_download_url` -> `starterkit_download_url` (only the starterkit theme defines it); the classic `starterkit_classic_sek_*` rows | matches P8 |

**Allowlist audit (Sw5).** I ran every rule's pattern over the same git-listed domain and read the distinct hits per rule (`allow.out`, 25 rules with hits). Every hit is the out-of-scope thing its reason names. No rule hides an in-scope identifier:

- `css-classes` (58 distinct): `.sek-*` selectors and `className="sek-mass-migration"` values only.
- `slug-prefixed-dom-names` (28): `sek-mass-migration__*`, `-admin`, `-handle`, `sek-preview-error`, `sek-starter-install-card`, `sek-global-sections-edit-form`. These are DOM ids/classes, not page-slug strings.
- `data-attributes`, `dom-events`, `theme-init-globals`, `sekattr`, `pro-version-headers`, `selector-view-storage-key`: the spec's own list.
- `file-and-directory-names` (23), `test-temp-names` (55), `sek-cli` (4), `sek-yml-config-file` (2), `docker-names` (22), `e2e-post-types-and-shortcodes` (9), `dev-environment-variables` (6), `heredoc-labels` (2), `json-sentinels` (2), `schema-id-host` (1), `legacy-nonce-assertion` (1), `log-prefix` (1), `starterkit-composer-name` (1): file names, temp names and the other families the spec names.
- `integrity-hashes`: pure `sha512-` base64.

Completeness checks:

| Check | Result |
|---|---|
| The spec's Allowlist paragraph covered rule by rule | yes: CSS classes and variables, `data-sek-*`, `sek:*`, `sek-selector-view`, `$sekAttr`, `sekInit`/`sekDestroy`, the two headers, file/dir names incl. `packages/sek-core`, `.sek.yml`, CLI, text domains, Google Maps globals, dev env vars, Docker names, e2e post types and shortcodes |
| `[SEK]` log-prefix rule exists | yes (`log-prefix`, maker decision 2026-11-25) |
| `out-of-scope` reconciliation forms holding a sweep token (case-insensitive `wcp`) with no allowlist rule | **0** (I filtered every non-unread `out-of-scope` line) |
| `__googleMapsCallback__`, `gm_authFailure` | `example: none` with evidence; zero tracked hits (rule yields 0 matches in my run) |
| Residue: strip every allowlist span and every row match from each domain line, look for a remaining sweep token | 0 real residue. The 16 lines printed were artefacts of my own sequential stripper (`SEK_PRO_REQUIRES_SEK_VERSION` cut by the shorter row first; case-insensitive `sek\.` in `generate-tokens.mjs` and a docker host name). |

**Root namespace declarations.** `rg -P 'namespace SEK(Pro)?;'` over the domain returns 44 lines. The checker attributes 28 to `ns-root-sek` and 16 to `ns-root-sekpro`, both regex rows owned by psl-2-2.

**Row schema (my script over `mapping.yaml`).** 196 rows; ids unique; every `old` a non-empty literal; every regex row has a `pattern` that matches its own `old`; no row's `new` contains any row's `old`, any of the eight case-sensitive tokens, or `wcp` in any case; null `new` only on the three `drop: true` rows; the header states no `status` field and no Sweep Record.

**Slice assignment.** All rows are in `psl-2-2` to `psl-2-6` and follow the plan's class split. The three `wcp*` localizations carry `drop: true`. The checker derives known slices from `assigned_task` values (read the code at `runCheck`; `known = [...new Set(rows.map(r => r.assigned_task))]`). I planted a `psl-2-7` row in a scratch mapping and `--slice psl-2-7` reported it with exit 1, not exit 2. No `psl-2-6` row hits in `site/web/app/themes/`: the slice's 6 hits are `operations/release-wporg-svn.md` and `tests/e2e/premium/kitchen-sink.spec.ts`. A raw `rg -F 'sek/'` over the themes does match `sek/render_mode` and `sek/render_global_section`, but each sits inside a longer `psl-2-4` hook row, which the longest-match rule attributes to psl-2-4. `prose-theme-sek-url` (`starterkit-classic/inc/helpers.php:16`) is owned by psl-2-5, not 2-6.

**Strata outside the plan's list.** `plans/`, `.frameworks/`, `.claude/`, `skill-analysis/`, `.vscode/` and `marketing-site/` are unread, each with a reason in the script header. `cli/`, `vite-plugins/`, `playground/`, `site/config/`, `build-profiles/`, `public/`, `release-mirror/` and `wporg-assets/` are in the domain with their forms mapped or allowlisted.

## Phase 3: The checker

All plants ran in a scratch repo built with `mktemp -d -p <scratchpad>` (asserted outside the repo with `realpath`), `--root <scratch>`.

| Plant (line quoted) | Expected | Observed |
|---|---|---|
| PHP file: `<?php echo sek_render_sections($id);` | exit 1, row id | exit 1, `[fn-sek-render-sections psl-2-3]` |
| `$flat = $_sek_data; update_post_meta($id, '_sek_data', 1);` | exit 1 (underscore prefix) | exit 1, `view-sek-data` and `meta-sek-data` both reported |
| `.sek-editor { color: var(--sek-color-primary); } <div data-sek-sections="1">  $sekAttr  [SEK] x` | allowlisted alone, exit 0 | exit 0, `clean: 0 hits` |
| `echo sek_text('a'); // data-sek-sections .sek-editor --sek-color-primary` | exactly one hit | exactly one, `fn-sek-text` |
| `version_compare(SEK_VERSION, SEK_PRO_REQUIRES_SEK_VERSION, '<')` | longer row owns the long span | `SEK_VERSION` (standalone) and `SEK_PRO_REQUIRES_SEK_VERSION` each once; no extra `SEK_VERSION` hit inside the long form |
| `sek_image_url(1)`, `sek_image(2)`, `starterkit_classic_sek_download_url()` | each to its longest row | `theme-sek-image-url`, `theme-sek-image`, `theme-starterkit-classic-sek-download-url`; no shorter-row duplicates |
| `sek_text_value`, `sek_text`, `sekp_fs_loaded`, `sekp_fs`, `MARK_RE='section-editor-kit\|SEK\\\\|sek_'` | cross-slice overlaps by the longer row | `hook-sek-text-value` (2-4), `fn-sek-text` (2-3), `hook-sekp-fs-loaded` (2-4), `fn-sekp-fs` (2-3), `tooling-plugin-check-mark-re` (2-3) |
| `sek_text` with `--slice psl-2-3` / `--slice psl-2-4` | hit / no hit | exit 1 with 1 hit / exit 0, `psl-2-4: 0 hits` |
| `--slice psl-9-9` | exit 2 | exit 2, `unknown --slice psl-9-9 (known: psl-2-2 ... psl-2-6)` |
| binary file `sek_text\0\0 sek_text` | skipped and counted | exit 0, `1 binary skipped` |
| `mapping.yaml` deleted | exit 2 | exit 2, `missing scripts/prefix-rename/mapping.yaml` |
| `namespace SEK;` and `namespace SEKPro;` in `pro/` | exit 1, regex rows | `ns-root-sek`, `ns-root-sekpro`, both psl-2-2 |
| `_sek_data sek_text` in `.context/`, `plans/`, `.frameworks/`, `.claude/`, `marketing-site/`, `skill-analysis/`, `.vscode/`, `scripts/prefix-rename/` | no hit | exit 0, `36 files scanned` |
| docs-site (nested repo) `x _sek_data`: without flag / `--include-docs` | no hit / hit with `docs-site/` prefix | exit 0 / `docs-site/src/p.md:1: _sek_data [meta-sek-data psl-2-4]`, exit 1 |
| `x sek_late_thing y; <a href="?page=sek-config"> sek-config-extra` after adding a `psl-2-7` row | `--slice psl-2-7` reports it; anchored slug skips `sek-config-extra` | slice reported; `slug-sek-config` hit once (the exact `sek-config`), none for `sek-config-extra` |

**Mutants.** I rebuilt the tracked tree plus the new files in a scratch git repo (`mut.aVGN`, `node_modules` symlinked; baseline 52/52 pass). I applied five of the generator's mutants with an exact-string replacement script (it refuses unless the target occurs once; each mutated line is printed) and restored the file between runs.

| Mutant | Edit | Result |
|---|---|---|
| M01 | longest-match comparator reversed | 8 tests fail (overlap, underscore-prefixed, allowlisted+old, findLineHits, per-root plants, CLI 0/1, docs prefix, no-shadow) |
| M03 | allowlist subtraction replaced by `.filter(() => true)` | 2 fail (`an allowlisted form alone is clean`, `...reports only the old form`) |
| M04 | slice filter removed | 3 fail (`limits reported hits ...`, `repeats combine`, `a slice with no hits exits 0`) |
| M05 | binary check `if (false)` | 1 fails (`a binary file is skipped and counted`) |
| M11 | unknown-slice check `if (false)` | 1 fails (`an unknown --slice`) |

All five killed. The same scratch repo gave a second self-containment proof: with the checker and its test tracked there, `node scripts/check-prefix-sweep.mjs` reported `3738 hits in 262 files (1028 files scanned)`, the same hits as the real tree plus one more scanned file, and no hit names `check-prefix-sweep` or `prefix-rename`.

**Self-containment (token file).** I built `tokens.txt` from every row's `old` plus the eight sweep tokens (200 lines) and ran `rg -n -F -f tokens.txt scripts/check-prefix-sweep.mjs scripts/check-prefix-sweep.test.ts`:

```
scripts/check-prefix-sweep.test.ts:232:      const slug = rowById('slug-sek-config').old;
scripts/check-prefix-sweep.test.ts:235:      expect(hitLines(result)).toEqual([`src/y.ts:2: ${slug} [slug-sek-config psl-2-5]`]);
```

The row id `slug-sek-config` contains the literal old slug `sek-config`. The checker's own run does not flag it (the slug row is anchored and the preceding `-` fails the lookbehind), but the prompt's literal `rg -F` check does, and `scripts/` is inside the domain, so a closing sweep that greps the old slug as a plain string would report this file after the rename. See F1. `rg -i wcp` over both files: no hit. The checker script itself has no hit.

**Subprocess discipline.** `rg -n -F` for `exec(`, `execSync`, `spawnSync`, `spawn(`, `execFileSync`, `shell: true`: the only matches are the policy comment (`execSync` at `check-prefix-sweep.mjs:84`) and a `RegExp.exec` call in the test (`:492`). The one process call is `execFileAsync('git', ['-C', cwd, 'ls-files', '-z', '--', ...pathspecs], ...)` at line 337: args array, no shell, no template literal. No finding.

**Domain.** `DOMAIN_ROOTS` (36 pathspecs) and `EXCLUDED_PATHS` (`scripts/prefix-rename/`, `.context/`) are exported, and `notes.check-prefix` names both. The domain covers both plugins, the three themes, `packages/`, `src/`, `pro/`, `tests/`, `scripts/`, `operations/`, root config files and readmes, plus `docs-site/` behind `--include-docs`. Every excluded or unread class has a reason in the header. No finding.

## Phase 4: Qualitative review

- The reconciliation head records the commands, date, HEAD `cd3116fe`, per-stratum counts and the baseline table, so psl-2-7 can re-run it. I did not run `reconcile.mjs` (it rewrites `reconciliation.md`; I never modify project files).
- Overlap pairs: the cross-slice pairs the generator lists (`hook-sek-text-value` over `fn-sek-text`, `hook-sekp-fs-loaded` over `fn-sekp-fs`, the mark-re row over `ns-sek`, the `sek_config*` nonce and field rows over `slug-snake-sek-config`, `slug-snake-sek-global-sections` over `table-sek-global-sections`) attribute correctly in my plants. My own naive substring count over display olds is 187 pairs because it ignores the regex anchors; the real match-based set the generator reports (51) is consistent with the plants.
- `notes.check-prefix` is true against the script: flags, exit codes, domain and exclusion constants, the unread classes, and "the full sweep exits 1 until psl-2-7".
- Scope: `git status --porcelain` shows only the expected files (`commands.json`, `package.json`, the task handoffs, the checker and test, `scripts/prefix-rename/`).
- `decision: needed` item, presented here for the orchestrator and maker, not resolved: **`"sek/starterkit"` (`site/web/app/themes/starterkit/composer.json:2`).** Default applied: allowlisted (`starterkit-composer-name`). Option (b): rename the vendor (for example `starterkit/starterkit`) as a psl-2-5 theme-tree row, which needs a theme Composer refresh before psl-2-6 rebuilds the kit ZIP. Nothing blocks on the answer.

## Feedback (iterate)

```yaml
feedback:
  - issue: "F1 (Medium). The test file holds a literal old-slug spelling: the row id `slug-sek-config` contains `sek-config`."
    why: "The prompt's self-containment check (`rg -F -f <token file from every row old>` over the checker and its test, expecting no hit) returns two hits in scripts/check-prefix-sweep.test.ts lines 232 and 235. The checker's anchored slug row does not flag them, so they pass the test's own self-scan, but scripts/ is in the sweep domain and a closing sweep that greps the old slug as a plain string would report this file after the rename (lesson detector-must-not-contain-its-own-token)."
    suggestion: "Stop spelling the slug in the test. Either rename the row id (for example `slug-config`, in mapping.yaml and wherever reconciliation.md cites it, then regenerate with reconcile.mjs) or have the test look the row up by class and assigned_task instead of by id. Then re-run the token-file `rg -F -f` check; it must return nothing."
    files: ["scripts/check-prefix-sweep.test.ts", "scripts/prefix-rename/mapping.yaml"]
  - issue: "F2 (High per the prompt's wording, accepted as a reasonable documented deviation; needs the orchestrator's confirmation). Six in-domain forms carry two or more dispositions in the reconciliation."
    why: "The prompt requires exactly one disposition per distinct form. The generator's deviation D1 splits `SEK`, `sek`, `sek_`, `SEK\\\\`, `sek-mass-migration` and `sek-section-usage-list` into share lines `(n of total)` that sum to the form's total, because the enumeration cuts bare words away from their context. A psl-2-7 reader who greps the table for one disposition per form will see these as ambiguous. The deviation is marked `pre_approved: false`. About 130 further multi-line forms split only because the same text also occurs in an unread tree, which I do not count as a defect."
    suggestion: "The orchestrator accepts D1 as recorded, or asks the generator to add a one-line note under the Forms table heading saying that a form with several lines is a context split whose shares sum to its total (the Method section already says so, so this is a pointer, not new content). No data change is needed if accepted."
    files: ["scripts/prefix-rename/reconciliation.md"]
  - issue: "F3 (Low, note only). The gitignored dev mu-plugin `site/web/app/mu-plugins/sek-dev-hide-fs-activation-notice/*.php` uses `sekp_fs` and `sekp_fs_loaded` and is untracked, so no sweep reads it."
    why: "The plan's psl-2-3 scope lists the edit as maker-owned. Neither the mapping notes for `fn-sekp-fs` / `hook-sekp-fs-loaded` nor the generator's coordination notes mention it, so psl-2-3 depends on its own task prompt to remember."
    suggestion: "Add one sentence to the `fn-sekp-fs` row notes pointing at the untracked mu-plugin. Optional."
    files: ["scripts/prefix-rename/mapping.yaml"]
  - issue: "F4 (Low, note only). `npm run check:prefix` on the real repo does not read the checker, its test or `scripts/prefix-rename/` while they are untracked, so the plain run cannot show its own self-scan."
    why: "The generator disclosed this and proved it in a scratch clone; I reproduced it (scratch repo, files tracked: no self hit). Once committed the plain run covers them."
    suggestion: "None for this task; later evaluators should run the self-scan after the files are committed."
    files: ["scripts/check-prefix-sweep.mjs"]
```

## Verdict

**iterate** (iteration 1 of 3). Everything mechanical is green and the baseline matches exactly. My independent enumeration found no form missing from the reconciliation, the mapping and allowlist follow D5, D6 and P8, no allowlist rule hides an in-scope identifier, and the checker passed every plant and all five mutants I applied. The one concrete fix required is F1 (a literal old-slug spelling in the test file, a one-token change). F2 needs the orchestrator to accept or reject the generator's documented deviation D1. The `sek/starterkit` Composer-name decision is open and does not block the fix.
