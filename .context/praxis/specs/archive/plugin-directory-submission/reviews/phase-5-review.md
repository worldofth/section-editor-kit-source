# Code Review: plugin-directory-submission - Phase 5: Plugin Check gate

## Summary

Phase 5 built the spec's load-bearing compliance gate and ran it to green on the packaged artifact.

- **pds-5-1** (`98135171`) added `make plugin-check`, a one-line wrapper over `scripts/plugin-check.sh` (716 lines). It builds a disposable stock WordPress inside the free php-cli container, with its own database and harness user. It copies in `build/section-editor-kit/`, activates it on `twentytwentyone` with debug logging on, and runs a starter install and removal smoke. It then runs six Plugin Check passes under production, `WP_DEBUG`-off conditions: A and A-repo; the vendor-inclusive V and V-repo; and K and K-repo, a stub copy of the bundled `sek-core` outside `vendor/`. It writes `build/pcp-report.json` and tears down from an EXIT trap.
- **pds-5-2** (`c2abd24b`) ran the evaluator-first loop. The assessment inventoried P001 to P065. The gate was already green on the unmodified tree: there were no `plugin_repo` ERRORs in our own code. The only Pass A item was `missing_composer_json_file` (P001). It was escalated, decided by the maker (`decision-1.md`, Option 2), and fixed at the packaging contract: `package:free` now ships a generated production-only `composer.json`, and `check:package` verifies it byte for byte. The decided `DISALLOW_FILE_MODS` guard landed on the manual setup form, covering both render callers and the handler, with PHPUnit and a new `Strings` key. `pcp-report.md` is the submission record. A6 and A7 were flipped terminal, and the four notes addressed to pds-5-2 were closed across 24 copies.

**My independent re-run agrees with the report on every count.** `make plugin-check` exits 0. Pass A and A-repo report **0 items**. The three gated partitions are 0. The environment is `production 0`, the activation and its debug log are clean, and all 22 smoke assertions pass. Teardown is clean when checked from outside. My own planted controls prove every gated route: the harness counted a root `case_sensitive_files` ERROR (exit 1) and stopped on a missing main file (exit 2). A sek-core `library_core_files`, a `late_escaping` pair and a raw `chmod()` were counted in their partitions, with `chmod` absent from V-repo and nothing in Pass A. I also stripped all 58 annotations from a scratch copy and reproduced the A6 control: 82 items (18 ERROR, 64 WARNING), each on its annotation's governed line, none elsewhere. Every regression gate is green, and the counts equal pds-5-2's.

The findings are four Lows. All are documentation or bookkeeping drift. None touches the gate.

## Changes Overview

Phase range: `55ba25d0..c2abd24b` (pds-5-1 `98135171`, pds-5-2 `c2abd24b`; pre-phase task-folder commit `9b2c3cdf [ce]`). Out-of-pipeline sweep: `git log --oneline 9b2c3cdf~1..HEAD -- .context/praxis/specs/plugin-directory-submission scripts Makefile site/web/app/plugins/section-editor-kit packages/sek-core docker .context/praxis/config .context/praxis/diagrams | rg -v '\[pds-'` prints only `9b2c3cdf [ce]`. That is the standard task-folder creation commit, and it touches only `tasks/pds-5-*/` and the pds-5 task index. No unreviewed phase material.

| File | Changes | Assessment |
|------|---------|------------|
| `scripts/plugin-check.sh` | +716/-0 | PASS: trap before the first state change, exact-name sweep, per-resource teardown verification, secrets on stdin and env only, compose service names only, smoke that can fail (proven) |
| `Makefile` | +3/-0 | WARN: the target is correct, but its help text promises 0/1/2 from `make` (L1) |
| `.context/praxis/config/commands.json` | +3/-1 | WARN: `plugin-check` and `check-package` notes are accurate; `package-free` note not updated for the generated `composer.json` (L2) |
| `scripts/package-free.mjs` | +81/-6 | PASS: pure projection, packager-side byte assert, staged lock still deleted |
| `scripts/check-package.mjs` | +71/-8 | PASS: shares the packager's projection; names non-production keys on a mismatch |
| `scripts/check-package.test.ts` | +142/-4 | PASS: 13 new cases, mutation-checked by the generator (18 failures against HEAD) |
| `site/.../includes/AdminPages.php` | +52/-6 | PASS: guard in the shared `renderCreateConfigForm()` plus both intros and the handler |
| `site/.../includes/Strings.php` | +6/-1 | PASS: one new msgid |
| `site/.../languages/section-editor-kit.pot` | +133/-129 | PASS: msgid set changed by exactly the one new string (location churn otherwise); `make check-pot` green |
| `site/.../tests/AdminPagesTest.php` | +201/-0 | PASS: both branches, both callers, handler, `--testdox` re-run |
| `.context/praxis/specs/plugin-directory-submission/pcp-report.md` | +390/-0 | PASS: § 3 identical to the assessment, § 4 complete, § 6 and § 7 reconcile with my sweeps |
| `.context/praxis/diagrams/architecture/release-pipeline.md` | +37/-13 | WARN: implemented harness drawn correctly; one count and one stale key point (L3) |
| `.context/praxis/specs/plugin-directory-submission/spec.md` | +3/-3 | PASS: A5, A6, A7 rows only |
| `.context/praxis/specs/plugin-directory-submission/tasks/index.yaml` | +28/-12 | WARN: pds-5-2 D1 carries `pre_approved: true` with `budget_counted: true` (L4) |
| `progress/session-030.md`, `session-031.md`, `progress/index.yaml`, ten earlier sessions (note flips) | register | PASS: 24 flips, every copy |

## Validation Results

All commands were run from `/data/projects/wp-component-editor/`, strictly one after another. The scratch dir was `/tmp/claude-1000/-data-projects-wp-component-editor/d7ec6942-dbc9-4b56-a188-be27ba1f24ee/scratchpad/pds5rev.8PX4`.

| Check | Status | Notes |
|-------|--------|-------|
| `make up SITE=free && make up SITE=premium && make isAccessible` (both) | PASS | all exit 0 |
| `npm run package:free` | PASS | exit 0; 411 files, Version 1.2.0; ZIP sha256 `ae9b91ab0987474fe166fb21829f679f569778f0f91280dc93756ca9c277ef71`, byte-identical to pds-5-2's final artifact |
| `npm run check:package -- --allow-placeholder-urls` | PASS | exit 0. BYPASSED hit list is exactly `section-editor-kit.php:31: define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');`. The two `example.com` lines are allowlisted entries, not BYPASSED hits |
| `npm run check:package` (no flag) | PASS (expected red) | exit 1; `FAILED rules: placeholder-urls` only, every other rule PASS |
| `make plugin-check` | PASS | exit 0 (three clean runs: first, after the mutants, after the strip control); last line `exit=0 PASS: zero plugin_repo errors on the artifact, clean activation and smoke, teardown complete` |
| Teardown from outside (after every run) | PASS | `SHOW DATABASES LIKE 'wordpress_pcp'` empty; `SELECT user FROM mysql.user WHERE user='pcp_harness'` empty (the mysql user table holds 5 rows, the positive control); `test -e /tmp/pcp-wp` exit 1; `test -e /tmp/pcp-sek-core-check` exit 1 (`test -e /tmp` exit 0) |
| Input immutability | PASS | artifact tree hash `5a4d14d9…2888` before the mutants and after all five harness runs |
| Mutant: `section-editor-kit.php` deleted | PASS | exit 2, `ARTIFACT lacks section-editor-kit.php at its root`, preflight, no state touched |
| Mutant: `assets/RevPlanted.txt` + `assets/revplanted.txt` | PASS | exit 1; `gate.plugin_repo_errors.items` = `assets/revplanted.txt` ERROR `case_sensitive_files` |
| Planted sek-core controls | PASS | exit 1. See the § "The sek-core gates" observation below for the items |
| Annotation strip control (58 removed, lines kept) | PASS | exit 1, `18 plugin_repo ERROR(s) on the artifact (Pass A-repo)`; Pass A 82 items (18 ERROR / 64 WARNING), 58/58 governed lines matched, 0 items elsewhere, 0 extra codes |
| `make test` | PASS | free `Tests: 849, Assertions: 8242, Skipped: 1`; premium `OK (317 tests, 1659 assertions)`. Only the known WordPress test-bootstrap `wp_is_block_theme` notices appear; the plugin does not call that function |
| PHPUnit `--testdox --filter "file_mod\|blockers_suppress\|starter_blockers" tests/AdminPagesTest.php` | PASS | 6 tests, 48 assertions, every one ✔ (both handler branches, both empty-state branches, both starter-screen branches) |
| `make check-pot` | PASS | both `.pot` up to date |
| Type-check (`npm run type-check`) | PASS | exit 0 |
| Lint (`npm run lint`) | PASS | exit 0 |
| Tests (`npm run test -- --run`) | PASS | 137 files, 2272/2272 |
| Build (`npm run build:free`, `npm run build:premium`) | PASS | both exit 0 |
| `npx playwright test --project=spot-check-free --output=test-results/pds-5-review/free` | PASS | 25 passed, 2 skipped (equal to pds-5-2) |
| `npx playwright test --project=spot-check-premium --output=test-results/pds-5-review/premium` | PASS | 33 passed (equal to pds-5-2); run only after free exited |
| Dev sites untouched | PASS | free: plugins `contact-form-7 plugin-check section-editor-kit`, theme `starterkit-classic`. Premium: `section-editor-kit section-editor-kit-pro`, theme `starterkit`. Identical before and after. `git status --porcelain -- site/web/app/themes/` and `git status --porcelain` are empty. `test-results/pds-5-review` was removed |
| WordPress currency | PASS (information) | `offers[0].current` = `7.1.3`; readme `Tested up to: 7.1`; same major.minor. The 7.1.3 patch against the 7.1.2 pin does not bring back B043 |

**Reviewer's `build/pcp-report.json`** (first clean run, `generated_at 2026-10-07T11:43:24+00:00`; the two later clean runs gave identical counts):

| Pass | ERROR | WARNING | total | `pcp-report.md` § 5 |
|---|---|---|---|---|
| A | 0 | 0 | 0 | 0 / 0 / 0 |
| A_repo | 0 | 0 | 0 | 0 / 0 / 0 |
| V | 477 | 82 | 559 | 477 / 82 / 559 |
| V_repo | 477 | 82 | 559 | 477 / 82 / 559 |
| K | 3 | 0 | 3 | 3 / 0 / 3 |
| K_repo | 3 | 0 | 3 | 3 / 0 / 3 |

The fields agree with § 5 exactly; nothing needed explaining.

- **Gate:** `plugin_repo_errors` 0, `sek_core_plugin_repo_errors` 0, `sek_core_stub_plugin_repo_errors` 0, `third_party_vendor_items` 490 / 490, `result: pass`, `reasons: []`.
- **Environment:** `check_environment.probe` = `production 0` (`environment_type: production`, `wp_debug: 0`).
- **WordPress:** pinned `7.1.2`, `latest_offer` `7.1.3`, `latest_major_minor` `7.1`, `readme_tested_up_to` `7.1`, `latest_major_minor_newer_than_tested_up_to: false`.
- **Plugin Check and theme:** Plugin Check `2.1.0`, theme `twentytwentyone` 2.9.
- **Activation:** exit 0. `baseline_log_lines`, `debug_log_lines`, `artifact_lines` and `environment_lines` are all empty.
- **Smoke:** 22 `SMOKE PASS` lines plus `SMOKE DONE smoke-complete`, 0 FAIL, and both smoke debug-log lists empty.
- **`pass_k_ignored`:** the stub's own `plugin_header_missing_plugin_description`, `plugin_header_no_license` and `no_plugin_readme`.

## What's Good

- **The gate is built so that a green result can be trusted.** Six passes each exist for a reason read from installed source: Plugin Check's default `vendor` ignore, and `plugin-review.xml`'s own `*/vendor/*` exclude-pattern. Three actors planted controls with disjoint codes, and each proved a partition. My plants confirm that `chmod` reaches only Pass K-repo, which is exactly why Pass K exists.
- **The harness is clean.** The trap is installed before any state change. The pre-run sweep uses exact names only. Teardown is one statement per resource, verified from outside, and a failure there forces exit 2. Random passwords travel on stdin (`--prompt=dbpass`, `--prompt=admin_password`, SQL piped into the mysql service), and the root password stays in the mysql container's environment. The grant is `GRANT ALL ON wordpress_pcp.* TO 'pcp_harness'@'%'` only. No container names are used; everything goes through `docker compose -f docker/free-site/docker-compose.yml exec|cp` on service names.
- **The smoke is a real test.** It constructs the same objects with the same inputs as `sek_bootstrap()` (`section-editor-kit.php:90-107`). It calls the handlers' services in their order (`DemoContentHandler.php:151,169-170,183` then `229,248`). It asserts the theme writes, the page's creation and starter marker, the removal of both, and a sha1 snapshot of the theme directory restored. The pds-5-1 evaluator's `starter/`-removed mutant already showed it fail with 6 FAILs.
- **The evaluator-first loop ran as designed.** The assessment was uncounted. The single decision round was recorded verbatim in `decision-1.md`. There was one counted verification pass. The frozen inventory was copied into `pcp-report.md` § 3 unchanged: `diff -w` shows only a trailing blank line.
- **P001 was fixed at its cause, not annotated or accepted.** The packager and the checker share one projection function (`productionComposerJsonText`), so they cannot disagree. The generator proved it with negative controls.
- **Honest scope handling.** The decided fix covers both `renderCreateConfigForm()` callers by guarding the shared form, and hides the now-untrue intros. The out-of-scope theme-write paths (`ConfigFileManager`, `StarterInstaller::uninstall()`) are listed in § 7 and routed by note rather than silently changed or ignored.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1. `Makefile:196` help text promises an exit contract that `make` cannot deliver, and pds-5-1's D1 says it documents the limit there.** The target's `##` comment reads "exit 0 green, 1 gate red, 2 harness could not run". GNU make returns 2 for any failing recipe, so `make plugin-check` gives 0 or 2. The generator's D1, the evaluator's feedback and `tasks/index.yaml` all say the limit is "Documented in the Makefile help text, the script header and notes.plugin-check". The script header (`scripts/plugin-check.sh:17-26`) and `notes.plugin-check` do say so, but the Makefile help text does not. **Fix:** append to the help text: "(make itself returns 0 or 2; run `bash scripts/plugin-check.sh` for the 1-versus-2 split)". This is a comment-only edit, so no harness re-run is needed.

**L2. `commands.json` → `notes.package-free` does not mention the generated `composer.json`.** pds-5-2 changed what `package:free` produces. The staged `composer.json` is no longer deleted; it is overwritten with `productionComposerJsonText()` of the committed file, and `assertFinalTree()` requires it. The documentation step updated `notes.plugin-check` and `notes.check-package`, but `notes.package-free` still describes only the tree, the ZIP and the Composer step. The generator's coordination block asked for "the commands.json package-free/check-package notes". The canonical notes are runtime-read by agents, and this is the packaging contract the open `[pds-5-2 → pds-5-review]` note asks this review to confirm. **Fix:** add one sentence, for example: "The artifact's root `composer.json` is generated (production keys only: name, description, type, license, require, autoload, projected from the committed file by `productionComposerJsonText()`); the committed `composer.json`/`composer.lock` never ship (pds-5-2, decision-1)."

**L3. `release-pipeline.md` has a wrong count and a stale key point.**
- The `PCSMOKE` node says "23 install / import / remove / uninstall assertions". The smoke prints 22 assertions plus one `SMOKE DONE` line (my run; also `pcp-report.md` § 5).
- The "Dashed means planned" key point still reads in the future tense: "pds-5-2 drives `make plugin-check` over the packaged artifact. When `check:package` exits 0 without the flag (after pds-6-1), pds-5-2 can drop `--allow-placeholder-urls` from its loop." pds-5-2 has passed, so the flag is now pds-6-1's to drop.

**Fix:** "22 assertions"; reword the bullet to say that after pds-6-1, `check:package` runs without the flag. Re-run the mermaid parse check.

**L4. pds-5-2's deviation D1 carries `pre_approved: true` with `budget_counted: true`, which violates `documentation/deviation.md`'s invariant.** The template says (line 292): "`pre_approved: true` always implies `budget_counted: false`." The task's documentation prompt (line 51) told the step to count it anyway. The step followed the prompt and flagged the conflict for the orchestrator, but nobody reconciled it. `meta.deviation_tracking.current_count` is 7, so a sanctioned deviation is counted twice, in both `current_count` and `sanctioned_count`. **Fix:** in `tasks/index.yaml`, set D1's `budget_counted: false`, drop it from the `current_count` comment and set `current_count` to 6, and keep the `notes` sentence recording why. Session-031's deviation paragraph needs the same flag change.

### Observations (no action)

- **Annotation inventory and truth audit.** `rg -uu -n 'phpcs:ignore' build/section-editor-kit -g '!vendor/**'` returns 58 lines, 12 of them under `starter/`. `rg -n 'phpcs:ignore' packages/sek-core/src` returns 0, and the artifact's `vendor/section-editor-kit/` has no `phpcs:` text at all. The positive control (`dist/` visible under `-uu`) hit. Reconciled both ways with § 6 on `file:line`, the sniff list and the verbatim reason text: 58 = 58, no difference in either direction. Phase 5 added or changed no annotation (`git diff -U0 55ba25d0..HEAD -- site packages | rg phpcs` is empty), so the "added in Phase 5" audit set is empty. I audited 12 pre-existing annotations against the live code and found every reason true and every sniff the exact reported code, with no tool-accepted fix available. The 12, grouped by what each reason claims:
  - **The chained exception is not output:** `ConfigFileManager.php:199` and `:271`. The message text is `esc_html()`'d, and `$e` is only the previous exception.
  - **Both paths pass the validator:** `ConfigFileManager.php:310`. `validatePath()` runs on both paths, and the extension whitelist plus the null-byte check are at `:321-344`.
  - **Called only after the nonce and capability checks:** `ConfigFormHandler.php:145`. Every `redirectWithError()` call (`:44,57,83,98,101`) follows the nonce check at `:29` and the capability check at `:38`.
  - **Static or prepared queries on the custom table:** `ClipboardRepository.php:134` (a static `START TRANSACTION`) and `:180` (`$wpdb->insert()` with a format array).
  - **The query is capped:** `DemoImporter.php:449` sets `posts_per_page => 1`.
  - **Escaped where it is built:** `PreviewController.php:327` (the URL is `esc_url()`'d) and the `sek-hero.php:53` `$sekAttr`, composed with `esc_attr()` at `SectionRenderService.php:644`.
  - **Read-only screen gate:** `AdminPages.php:911` compares `page` against a fixed whitelist.
  - **Core does the escaping:** `sek-hero.php:84`, where `imageTag()` returns `wp_get_attachment_image()` (`SectionRenderer.php:221`).
  - **`includes/PostMeta.php:65`** is judged on the live code below.
- **`includes/PostMeta.php:65`, judged against the live code.** The reason reads "raw JSON body, json_decode()d and sanitised per field by SectionDataSanitizer below (non-array bodies are rejected for users without unfiltered_html)". The live code at `:66-108` matches each clause:
  - non-array bodies are rejected only for users without `unfiltered_html` (`:94-96`);
  - arrays from those users go through `SectionDataSanitizer` (`:102-106`);
  - users with `unfiltered_html` store the raw string verbatim (`:86-89`).

  On its own the reason line leaves that last branch implicit. The five-line comment directly above it (`:60-64`) states it outright, and a reviewer reads the two together. I judge it true, not false, and not worth a PHP edit that would force a re-package and re-check.
- **The sek-core gates, proven by my own plants.** I planted controls in a scratch copy's `vendor/section-editor-kit/sek-core/src/`, using codes neither evaluator used. They were `jquery.js`, plus `ReviewerControl.php` with an ABSPATH guard, `_e()` at line 13, `echo $reviewer_html` at line 14 and `chmod(__FILE__, 0644)` at line 15. `ARTIFACT=<copy> bash scripts/plugin-check.sh` exited 1.
  - `gate.sek_core_plugin_repo_errors.items` = `jquery.js` `library_core_files`; `ReviewerControl.php:13` `EscapeOutput.UnsafePrintingFunction`; `:14` `EscapeOutput.OutputNotEscaped`.
  - `gate.sek_core_stub_plugin_repo_errors.items` = the same three, plus `src/ReviewerControl.php:15` `WordPress.WP.AlternativeFunctions.file_system_operations_chmod`.
  - `chmod` items in `passes.V_repo` and in `passes.V`: 0. Planted items in Pass A and A-repo: 0 (Pass A stayed at 0 items). Third-party count stayed at 490.
- **The harness ignores Plugin Check's own exit status.** `run_pass` writes `<pass>.rc` (`scripts/plugin-check.sh:521`) but never reads it. The gate does not depend on it: a crash with no parsable output already exits 2 through `parse.php`, and strict-json prints one array of all results (`Plugin_Check_Command.php:400-407`, verified). Reading it would be belt-and-braces, not a fix.
- **The "no exclusions" wording for Pass A** (script header `:30`, `notes.plugin-check`) means "no `--exclude-directories` flag". Plugin Check's default `vendor` ignore still applies, which the very next lines (Pass V) explain, and `pcp-report.md` § 2 states it correctly. It is clear in context.
- **The `ConfigFileManager` / `StarterInstaller::uninstall()` file-mod inconsistency.** The decided scope (item 5) covered the manual setup form only, so leaving these unchanged is the decision, implemented as decided. § 7's table matches my re-run of its exact recorded command: 20 lines in four files, including `wp_delete_file` and `unlink(`. The live note `[pds-5-2 → pds-review-full]` carries it. My read: locking the config editor under `DISALLOW_FILE_MODS` is defensible, because it writes theme files the same way the setup form does. Allowing the starter *removal* is arguably correct, because it only reverts the plugin's own recorded writes. The full-spec review should treat the two separately.
- **The frozen § 3 says "four rows P063-P066"** when the table has three (P063-P065). It was inherited from the assessment and copied faithfully, and § 3 is frozen by design, so this is not to be edited. § 4 has 65 rows, each P-ID exactly once (42 accepted-warning, 20 third-party, 1 packaging, 1 fixed, 1 observation). No `plugin_repo` ERROR is dispositioned `accepted-warning`: P002-P043 are all WARNINGs, as my run confirms. That is 69 own-code items, every one a `PrefixAllGlobals.*` WARNING across 36 files. `git log -- pcp-baseline.md` ends at `79cdbe20 [pds-2-review]`, so no Phase 5 commit touched it.
- **Full-spec review dependencies.** `pds-review-full`'s dependencies (`tasks/index.yaml:835`) still lack `pds-2.5-review`. Record this for whoever authors that task (sign-off point 7).

### Process Observations

#### Common Friction Points

- **zsh does not word-split a command held in a variable.** The pds-5-2 evaluator hit `dc="docker compose -f …"; $dc …` three times across both calls, and this review hit it once. `generator/general.md` § Shell (zsh) hazards covers command *strings in a loop*, but not a compose prefix in a variable.
- **`docker compose exec -T` swallows a `while read` loop's stdin.** pds-5-1's generator lost 21 of 23 debug-log lines this way (bug B2) and found it only through a mutant. It is not in any template.
- **A harness control run overwrites the shared report.** The pds-5-1 generator (D2) and the pds-5-2 generator both re-ran the real loop after an `ARTIFACT=` control. It is now in `notes.plugin-check`.
- **`make` masks the script's 1-versus-2 exit split** (pds-5-1 generator and evaluator reflections; L1 is its residue).
- **Hand-picked sweep roots under-count the domain.** The assessment counted 46 annotations because `starter/` was outside its paths. The real count is 58.

#### Effective Patterns

- `ARTIFACT=<scratch copy> bash scripts/plugin-check.sh` makes every mutant a one-liner, and `jq` over `gate.*.items` gives exact verdicts. Both evaluators and this review used it without friction.
- Planted controls with disjoint codes per actor. Each layer proved something the previous one did not.
- Diffing pass items as ID sets keyed on file, type, code and message (pds-5-2 generator and evaluator). It turns "the counts match" into "the same items".
- A byte-identical frozen-inventory copy checked with `diff`.

#### Prompt Improvement Recommendations

See Section 3, Recommendations 1 to 4. Each cites the reflections behind it.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

| Task | Prescribed (`tasks/index.yaml`) | Self-reported (`lessons_applied`) | Code evidence | Verdict |
|---|---|---|---|---|
| pds-5-1 | `docker-exec-container-name-hardcoding-coupling` | that, plus `handoff-runtime-read`, `host-vs-container-path-discipline`, `verify-framework-specifics-against-installed-source`, `test-failures-never-out-of-scope` | My hygiene sweep (`rg -n -e 'mysql8' -e 'sek_free_' -e 'sek_premium_' -e 'docker exec ' -e 'password' scripts/plugin-check.sh`) returns 5 hits, all benign: `:41-42` header comment, `:202` and `:204` variable names and the "random password" text, `:222` the wp-cli flag name `--prompt=admin_password`. There are no container names and no `docker exec`. The `plugin-check` target is the only Makefile change. The copy into the container is verified by file count (`:235-236`). The vendor ignore, the ruleset exclude-pattern and the environment branches were all read from the installed source | Confirmed, and effective. The compose-service addressing is the better form of the lesson's remedy (see the summary rewrite below) |
| pds-5-2 | `out-of-scope-validation`, `flip-avl-row-at-validating-phase-not-closure` | both, plus `test-failures-never-out-of-scope`, `sweep-table-in-handoff`, `prefer-escaping-fix-over-annotation` | P001 stayed `escalated` until `decision-1.md`; it was not passed with a caveat. A6 is `Confirmed`; A7 is in the split-evidence form with a live `[pds-5-2 → pds-6-3]` note; A5 is `Pending` with an explicit deferral (`spec.md` A5-A7). The TS2352 that the packaging change caused was fixed in the same pass | Confirmed, and effective. Neither lesson was violated |

No non-prescribed lesson was violated. `prefer-escaping-fix-over-annotation` was honoured by default: there was nothing to annotate, and P001 was fixed at its cause.

### Suggested Actions

1. **New lesson: `scanner-default-ignores-hide-first-party-code`** (category platform, weight 2). A scanner's default ignore list can hide your own bundled code, and so can its ruleset's own exclude-patterns. Plugin Check skips `vendor/` by default, and `plugin-review.xml` excludes `*/vendor/*` again inside the phpcs ruleset, so a filter on one layer leaves the other in place. A first-party package mirrored under `vendor/` is never scanned, and the run looks green.
   - **Positive form:** list every ignore layer from the installed source (the tool's default list, its CLI filter and each ruleset's `<exclude-pattern>`). Add a pass that reaches the code past each layer. Then prove each gated partition with a planted ERROR, because third-party noise keeps a vendor-inclusive pass non-empty on every run.
   - **It generalises:** ESLint and Prettier default-ignore `node_modules`, PHPCS rulesets commonly exclude `vendor/`, and axe skips hidden nodes.
   - **Evidence:** pds-5-1 Passes V and K. Planted controls from three actors. `chmod` and `unlink` are absent from V-repo but present in K-repo (the generator's controls, the evaluator's, and this review's).
2. **Sharpen `verify-framework-specifics-against-installed-source` with an "environment branches" facet.** Add: "for a checking tool, `rg` its source for `wp_get_environment_type`/`WP_DEBUG` (or the equivalent) and run the gate under the conditions the real reviewer uses. Severity can depend on the environment, so a dev-site baseline under-reports." Evidence: `File_Type_Check.php:194,227` raises `vcs_present` and the `.gitignore` `hidden_files` finding to ERROR only in production with debug off. B044 was a WARNING on the dev site. The pds-5-1 evaluator's `.gitignore` mutant was an ERROR under the harness.
3. **Rewrite the summary of `docker-exec-container-name-hardcoding-coupling` into the positive form.** It currently ends "Extract container names to a shared config module or env var". Lead with the form that needs no name at all: "address containers by compose service through `docker compose -f <compose-file> exec -T <service>` / `cp`; a container name is then never written". Keep weight 2: one clean application this phase. Evidence: pds-5-1, whose sweep is clean.
4. **Sharpen `enumerate-then-reconcile-for-completeness-contracts` with a "domain = what ships" facet.** For an inventory over a packaged deliverable, enumerate from the artifact (`rg -uu` over `build/…`), not from hand-picked source roots. Evidence: the pds-5-2 assessment counted 46 annotations, while the artifact holds 58; `starter/` was missed. The generator caught it.
5. **No new lesson for the evaluator-first decision side channel.** It worked as written at run time: the assessment was uncounted, `decision-1.md` was recorded verbatim and registered with the schema fields, and there was one counted pass. Its cost fell at task creation (seven revision rounds of routing rules). That is a template gap, so it goes to Section 3, Recommendation 1.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**pds-5-1.**
- **Prompt effectiveness:** high. Every intent in `task-creation-result.md` landed: the six passes, the gate over the `-repo` runs, production and debug-off conditions, the smoke in the handlers' order, the exact-name sweep, secrets on stdin, the derived versions and the planted controls.
- **Prompt issues:** generator friction traces to two unknowns. The prompt said nothing about `make` masking the exit code, and nothing about `ArrayRegistry` being a trait. Neither is a prompt error, but both are now known and could be pre-stated.
- **Template catalogue usage:** a good fit. `general.md` was adapted as a harness brief and `php-evaluator.md` had its browser phase replaced. One thing did not fit: the task was framed as "Task A of the Tool-baseline-then-sweep pairing", but it built a harness and recorded no inventory. The inventory moved to pds-5-2's assessment (Recommendation 2).
- **Validations accuracy:** `[php-test, plugin-check]` was right. The evaluator went beyond it usefully: an idempotence run with `SITE=premium`, a leftover-state sweep test and a smoke-failure mutant.

**pds-5-2.**
- **Prompt effectiveness:** high. The single decision-class item was escalated, the decided fix covered both callers, and the deliverable mirrors `pcp-baseline.md`.
- **Prompt issues:** the prompts said V's non-vendor items duplicate Pass A, and the live run contradicted that: 69 V-only prefix artefacts. The evaluator needed a source read to explain it. The documentation prompt told the step to count a pre-approved deviation, against the template (L4).
- **Template catalogue usage:** `base/evaluator-first-pipeline.yaml` fitted the shape, but its 48 lines say nothing about the loop's routing. The task's `index.yaml` had to carry five comment rules, refined over seven create-next-tasks revision rounds (N2, N3, N13, N14, R2, R3, S3-S5, T1, T2, T5 in the manifest).
- **Validations accuracy:** `[php-test, check-pot, check-package, plugin-check, browser]` was right. `check-pot` caught the new msgid, and `browser` was justified by the non-comment PHP change.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| pds-5-1 | `templates/base/standard-pipeline.yaml` | 12 (harness brief, topology, credentials, derived versions, smoke decision, Pass V/K, evaluator adaptation, four post-review revisions) | Generator framed as the pairing's Task A but recorded no inventory; documentation used `deviation.md` content (D1-D3) via `standard.md` |
| pds-5-2 | `templates/base/evaluator-first-pipeline.yaml` | 17 (loop rules in `index.yaml` comments, escalation channel, sweep-half framing, two maker decisions, added validations, deliverable, two-mode evaluator, models, seven post-review revisions) | Loop routing and the escalation side channel lived entirely in task-level comments; evaluator carried a counted-evaluation field the base does not define |
| pds-5-review | `templates/base/review-pipeline.yaml` | 15 (spine-preserving overlay plus seven revision rounds) | None at review time |

### Pattern Observations

- **Customisation candidates:** loop routing for the evaluator-first pipeline. pds-5-2 needed it, and pds-4-3 (Phase 4) carried a similar first-line routing token. That makes two tasks across two phases, which points to `base/evaluator-first-pipeline.yaml`.
- **Context removal candidates:** none. Both tasks used Mode B (empty `context[]`, runtime reads).
- **Optional step candidates:** none. pds-5-2's generator was optional by design and ran twice.
- **Handoff format candidates:** large handoffs were truncated on `cat`. The pds-5-2 evaluator fell back to the report JSON, and this review hit the output limit on three handoffs. A `## Key facts` block at the top of generator results (counts, hashes, exit codes) would keep them consumable. This is a low priority: the facts were always recoverable.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/base/evaluator-first-pipeline.yaml`, the header comment block (lines 1-15, "The orchestrator checks the evaluator verdict after step 1").
- **Change**: replace the three-line verdict table with the loop rules pds-5-2 proved:
  - (a) the first evaluator call may run in an *assessment* mode whose `iterate` is uncounted, with the evaluator emitting `counted_evaluation`;
  - (b) every generator result that changed work carries `next_step: evaluator`, and verification runs before anything else;
  - (c) documentation runs only after a verification-mode `pass`, or on the guardrail's failure intent;
  - (d) the escalation channel: a generator result whose first line is `decision: needed` stops the loop, and the orchestrator writes `handoffs/decision-<n>.md` (step `decision`, `iteration`, `status`, `timestamp`) before re-dispatching the generator;
  - (e) work outside the task is a stop with `next_task` pointed at the follow-up the human chose, never back at the stopped task.
- **Evidence**: pds-5-2's `index.yaml` comments 1-5 and its manifest's post-review entries. N2, N3, N13, N14, R2, R3, S3-S5, T1, T2 and T5 are all routing fixes, across seven revision rounds. At run time the rules worked first time.
- **Rationale**: the rules are generic to any evaluator-first task that can escalate. Writing them once removes most of the per-task routing churn.

**Recommendation 2** (priority: low)
- **Template**: `templates/generator/general.md`, the paragraph "**Tool-baseline-then-sweep pairing.**" (line 17).
- **Change**:
  - Add a third shape, "Task 0 (harness)": a task that builds a disposable environment for the tool, proves it with planted controls and exit-code mutants, and hands the next task a command, not an inventory.
  - Say that when the sweep task runs on `base/evaluator-first-pipeline.yaml`, the baseline inventory is the assessment-mode evaluator's frozen record rather than Task A's.
  - Replace "The shape recurs at pds-5-1 → pds-5-2" with "pds-5-1 (Task 0 harness) → pds-5-2 (evaluator-first: assessment inventory, then sweep)".
  - Add one line to Task A: "enumerate the domain from what ships (`rg -uu` over the artifact), not from hand-picked source roots".
- **Evidence**: pds-5-1's framing mismatch, recorded in its task-creation result. The 46-versus-58 annotation count in pds-5-2's assessment, from the generator's process reflection.
- **Rationale**: the next tool-driven sweep would otherwise copy a shape that no longer describes what happened.

**Recommendation 3** (priority: medium)
- **Template**: `templates/generator/general.md` § `### Shell (zsh) hazards`.
- **Change**: add three bullets, each in positive form:
  - "**Feed `</dev/null` to every `docker compose exec -T` inside a `while read … < file` loop**: exec reads the caller's stdin and swallows the rest of the file."
  - "**Wrap a compose prefix in a function** (`dc() { docker compose -f <file> "$@"; }`), never a string variable: zsh does not word-split `$dc`."
  - Change the existing "Lint PHP with `docker exec sek_free_php_cli php -l`" bullet to `docker compose -f docker/free-site/docker-compose.yml exec -T php-cli php -l <container-path>`, which is consistent with lesson `docker-exec-container-name-hardcoding-coupling`.
- **Evidence**:
  - pds-5-1's generator reflection (B2: 21 of 23 debug-log lines lost; its suggestion 3).
  - pds-5-2's evaluator reflection (`$dc` failure, three counts across two calls); this review hit it once.
  - The existing bullet hard-codes the container name that the pds-5-1 hygiene sweep forbids.
- **Rationale**: B2 was silent: it produced a plausible but wrong classification, caught only by a mutant.

**Recommendation 4** (priority: medium)
- **Template**: `templates/evaluator/php-evaluator.md` § `### PHP/WordPress Review Dimensions (pre-filled)`, the "**Plugin Check / PHPCS annotations**" list (items (a) to (d)).
- **Change**: add two items.
  - "(e) **Prove suppression, not just absence**: when the gate reports nothing on annotated lines, run the gate once on a scratch copy with every annotation comment removed and line numbers kept. Each annotation must yield exactly its named sniff on its governed line (the next line for a standalone comment, the same line for a trailing one), and nothing may appear elsewhere."
  - "(f) **Audit the domain that ships**: count annotations with `rg -uu -n 'phpcs:ignore' <artifact> -g '!vendor/**'` plus the bundled first-party package's source, and reconcile against the report both ways on file:line, sniff list and reason text."
- **Evidence**: pds-5-2's generator ran (e) and this review reproduced it independently (82 items, 58/58 matched). (f) would have prevented the assessment's 46-versus-58 miscount. My two-way reconcile ran as three `diff`s with no friction.
- **Rationale**: Plugin Check verifies an annotation's placement, never its reason, and an empty Pass A cannot tell "suppressed" from "never fired". Both checks are cheap and decisive.

**Recommendation 5** (priority: low)
- **Template**: `templates/documentation/deviation.md` § the flag definitions (line 292, `budget_counted`).
- **Change**: add one sentence: "A task prompt cannot override this invariant; if a prompt asks for `pre_approved: true` with `budget_counted: true`, record `budget_counted: false`, quote the prompt line in `notes`, and flag it in the session." Task creators (create-next-tasks) should not author such an instruction.
- **Evidence**: pds-5-2's documentation prompt line 51, the documentation step's reflection ("Prompt versus template conflict on deviation flags"), and L4.
- **Rationale**: it settles the conflict at the point of writing instead of leaving it to an orchestrator who never reconciles it.

---

## Phase 5-Specific Analyses

### Appendix A — Plugin Check Gate Acceptance Closure

The environment for every pass below was stock WordPress 7.1.2 from `wp core download`, non-Bedrock, at `/tmp/pcp-wp` inside the free php-cli container (PHP 8.2), with theme `twentytwentyone` 2.9 and Plugin Check 2.1.0. Passes ran with `wp_get_environment_type()` = `production` and `WP_DEBUG` = 0 (probe `production 0`). Activation and the smoke ran with debug on. The report is the reviewer's `build/pcp-report.json` from the final clean run. Its counts are identical to the first run.

**(a) Spec AC 6, first clause: `plugin_repo` returns zero errors against the packaged artifact. MET.**

| Partition | Domain enumeration (command) | Domain size | ERRORs |
|---|---|---|---|
| Pass A-repo | `jq '[.passes.A_repo[]] \| length'` | 0 items | 0 |
| sek-core in Pass V-repo | `jq '[.passes.V_repo[] \| select(.file\|startswith("vendor/section-editor-kit/"))]'` | 5 items, all WARNING (`NonPrefixedNamespaceFound`, P039-P043) | 0 |
| `src/` in Pass K-repo | `jq '[.passes.K_repo[] \| select(.file\|startswith("src/"))] \| length'` | 0 items (the 3 stub items are `pass_k_ignored`) | 0 |

A zero cannot prove its own partition works, so my planted run proved each one. The case-sensitive file fired A-repo with exit 1. `library_core_files`, `UnsafePrintingFunction` and `OutputNotEscaped` were counted under V-repo. `chmod` was counted only under K-repo.

**(b) Spec AC 6, second clause: remaining warnings are resolved or carry justified `phpcs:ignore`. MET only provisionally, pending the maker's sign-off on the AC 6 reading.** Every WARNING in my run, enumerated with `jq -r '.passes[k][] | select(.type=="WARNING")'` for each pass:

- **Pass A / A-repo: 0 WARNINGs.** The default wp.org view has no warning left at all. P001, the only one, was resolved by the packaging fix.
- **Pass K / K-repo: 0 WARNINGs.**
- **Pass V / V-repo: 82 WARNINGs** (V and V-repo are item-for-item identical).
  - **69 own-code `PrefixAllGlobals.*` items** (P002-P043: 31 `NonPrefixedNamespaceFound`, 20 `NonPrefixedVariableFound`, 11 `NonPrefixedHooknameFound`, 7 `NonPrefixedFunctionFound`; 36 files). Disposition: `accepted-warning`, no annotation. Every name already carries `sek`/`SEK`, and the items exist only when `vendor/` enters the prefix inference.
  - **13 third-party items** (P047 composer 11, P055 symfony/deprecation-contracts 1, P062 `vendor/autoload.php` 1). Disposition: `third-party`, no annotation, unmodified upstream code.

None of these 82 is annotated, and none can truthfully be. The prefix items would need an ignore asserting a problem the code does not have, and the vendor items sit in upstream code. This is a reading of AC 6 ("resolved" taken to mean "absent from the default view, with a written reason for the vendor-inclusive diagnostic view"). It is not a literal satisfaction of it. It stays provisional until the maker signs (sign-off point 2).

**(c) The Review Trigger: "a mandatory green `plugin_repo` Plugin Check run gating the Phase 5 → Phase 6 transition". MET.** The gate is green on an independent re-run (exit 0, three times) and is proven to go red on planted ERRORs in every partition. Phase 6 may start once the human decision gate approves. That approval is the trigger's own gate, not an open defect.

**(d) The Phase 5 goal (`project-plan.md:270`): "The packaged artifact, installed in a stock (non-Bedrock) WordPress with a stock classic theme, activates cleanly, runs the starter install, and returns zero `plugin_repo` errors." MET.**
- `wp plugin activate` exits 0, and the post-activation debug-log line count is 0.
- 22/22 smoke assertions pass. They cover the 7 files written into `twentytwentyone`, the starter page created and marked, the removal of both, and the theme directory restored by sha1 snapshot. The debug log during the smoke has 0 lines.
- (a) holds.

**(e) Success Criteria line (`project-plan.md:482`): "`plugin_repo` returns zero errors against the packaged artifact in a stock WordPress install; remaining warnings are resolved or carry justified `phpcs:ignore`." First clause MET (as (a)); second clause MET only provisionally (as (b)).**

**What is MET only provisionally:**
- `check:package` passes only with `--allow-placeholder-urls` until pds-6-1 swaps the domains. Without the flag it exits 1, with only `placeholder-urls` failing, on `section-editor-kit.php:31`.
- A7's human-review dimension belongs to pds-6-3, carried by `[pds-5-2 → pds-6-3]`.
- A WordPress release with a newer major.minor than `Tested up to: 7.1` would bring back B043 (`outdated_tested_upto_header`, an ERROR). Today's 7.1.3 patch does not. Re-check before upload (`pcp-report.md` § 9).
- AC 6's second clause, pending the maker's reading, as (b).

### Appendix B — Coordination-Note Dispositions

The sweep was `rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/plugin-directory-submission/progress .context/praxis/specs/plugin-directory-submission/spec.md`. Each note is dispositioned against its newest copy. Superseded re-carry copies of the Phase 6 and full-spec notes also sit in sessions 005, 007, 009, 012, 015, 017, 018, 020, 023, 025, 026, 027 and 028; the live ledger is `session-029.md` plus `session-031.md`.

**Addressed to Phase 5 (pds-5-2): found closed. Closure confirmed by fresh evidence.** No `(open)` copy remains (`rg -n 'COORDINATION-NOTE \(open\)[^\n]*→ pds-5-2'` exits 1). There are 24 `(closed: pds-5-2)` copies across sessions 004, 005, 007, 015, 016, 018, 023, 025, 027 and 029.

| Note | Fresh evidence from this review |
|---|---|
| `[pds-3-1 → pds-5-2]` vendor file types | My run's full code set across all passes has no File_Type_Check code at all (it holds only the `PrefixAllGlobals.*`, `EscapeOutput.*` and `missing_direct_file_access_protection` codes plus the three stub codes) |
| `[pds-1-4 → pds-5-2 / A6]` annotations honoured | Pass A has 0 items. My independent strip control: 82 items, 58/58 governed lines matched, 0 elsewhere |
| `[pds-3-review → pds-5-2]` BYPASSED list | Exactly `section-editor-kit.php:31` on my run |
| `[pds-4-review → pds-5-2]` WordPress currency | 7.1.3 latest, `Tested up to: 7.1`, same major.minor |

**Addressed to this review (emitted by pds-5-2 in `session-031.md:116-117`):**
- `[pds-5-2 → pds-5-review]` **AC 6 reading.** Dispositioned to the human-decision gate as sign-off point 2. The documentation step flips it once the maker has answered.
- `[pds-5-2 → pds-5-review]` **packaging-contract change under decision-1.** I reviewed `decision-1.md`, the three script diffs, the shipped `composer.json` and the `commands.json` notes. The contract is sound. `notes.plugin-check` and `notes.check-package` match; `notes.package-free` does not. Routed as **L2**; the review-fix that lands L2 flips this note.

**Re-carried, still owned by not-yet-run tasks (c):**
- **Phase 6:**
  - `[pds-3-2 → pds-6-1]` (`session-029.md:81`)
  - `[pds-4-2 → pds-6-1]` (`:78`)
  - `[pds-3-review → pds-6-1]` (`:89`)
  - `[pds-4-2 → pds-6-2]` (`:79`)
  - `[pds-2-2 → pds-6-2]` (`:84`)
  - `[pds-1-review → pds-6-2]` (`:87`)
  - `[pds-3-review → pds-6-2]` (`:90`)
  - `[pds-2-5 → pds-6-3]` (`:85`)
  - `[pds-2-2 → pds-6-4]` (`:83`)
  - `[ms-6-2, re-carried → plugin-directory-submission]` (`:86`; the inbound live copy is in marketing-site `session-028.md`, as recorded at `spec.md:171`)
  - `[pds-5-2 → pds-6-3]` (`session-031.md:113`, new this phase)
- **Full-spec review:**
  - two `[pds-4.5-2 → pds-review-full]` (`session-029.md:76-77`)
  - `[pds-4-review → pds-review-full]` (`:91`)
  - two `[pds-4.5-3 → pds-review-full]` (`:93-94`)
  - two `[pds-5-2 → pds-review-full]` (`session-031.md:114-115`, new this phase: the hard-coded labels, and the theme-write file-mod inconsistency)

### Appendix C — AVL Terminal-State Checkpoint

| Row | Status | Audit |
|---|---|---|
| A3 | `Pending`, Phase 6 (pds-6-3), Phase 2 evidence PHPUnit-only | Unchanged since Phase 2 (`spec.md` diff touches A5-A7 only). OK |
| A5 | `Pending`; `Validated When` "Phase 6 (pds-6-1), blocked until the docs and marketing domains are bought and live (D1); no evidence in Phase 5" | Explicit pds-6-1 deferral, no bare dash. OK |
| A6 | `Confirmed` | Terminal. The wording matches the evidence, including that the interpolated-table-name part was fixed in pds-1-4 with `%i` rather than annotated. I reproduced its control independently (82 items: 18 ERROR, 64 WARNING). OK |
| A7 | `Confirmed (code-side); closed-with-deferral (human review → Phase 6)` | Terminal split-evidence form. The `Outcome` does not say "stays Pending". Un-minified claim verified with `rg -uu` on the shipped bundle: `dist/assets/main-DkLBzE7M.js` has 20,524 lines and 729,083 bytes (the row's 728,993 is a character count). It has 552 named `function` declarations, of which 26 have 1-2 character names. 16 lines run over 500 characters, readable identifiers are present (`CheckboxField` `:15287`, `useSvgSprite` `:15480`), there is no `.map` file in the artifact, and `vite.config.ts:83` has `minify: false`. OK |

---

## Recommendation: APPROVE (review-fix: 4 items, ~small: 1 Makefile help-text line, 1 commands.json note sentence, 1 diagram edit with a mermaid parse, 1 tasks/index.yaml + session-031 flag reconcile; no PHP, no harness logic, no gate re-run needed)

The phase is coherent, and the gate is real.

- **No `plugin_repo` ERROR** in any gated partition on my independent run.
- **Planted ERRORs are counted in every partition** with codes no earlier actor used, including Pass K-repo, the only partition where `chmod` appears.
- **The harness tears down completely**, proven from outside after five runs. It prints no secret and grants only on the throwaway database.
- **No annotation reason is false.** All 12 I sampled are true, PostMeta judged against the live code.
- **Every gate is green and the Playwright counts are unchanged.** The BYPASSED list is exactly `section-editor-kit.php:31`.
- **A6 and A7 are terminal**, and every Phase-5 note was closed with evidence I re-derived.

None of the REQUEST_CHANGES-or-BLOCK conditions holds. The four Lows are documentation and bookkeeping drift; all of them are worth fixing, and none blocks Phase 6.

### Sign-off points for the human-decision gate

1. **`composer.json` in the artifact.** At pds-5-2's escalation the maker chose Option 2 (`decision-1.md`: "yeh happy with the recommendation of option 2"): a generated production-only manifest that keeps `section-editor-kit/sek-core: "*"` in `require`. The shipped file has `name`, `description`, `type`, `license`, `require` (php `>=8.2`, symfony/yaml `^7.3`, sek-core `*`, opis/json-schema `^2.4`) and the `SEK\` PSR-4 `autoload`. It has no repositories, dev keys or monorepo paths. My read: still right for a reviewer. It clears the only default-view item and shows the true dependency set. The one oddity a reviewer might query is the non-Packagist `section-editor-kit/sek-core`. It is inert because `vendor/` ships it, and `vendor/composer/installed.json` records it. Worth one sentence in the pds-6-2 runbook's reviewer notes. **Confirm, or ask for sek-core to be dropped from `require`.**
2. **The AC 6 reading.** The rows from `pcp-report.md` § 8 "AC 6 reading" that carry no annotation:
   - **P002-P038** (64 own-code `PrefixAllGlobals.*` WARNINGs, V-only).
   - **P039-P043** (5 sek-core `NonPrefixedNamespaceFound` WARNINGs, V-only, and absent from Pass K).
   - **P044-P062** (490 third-party items: 477 ERROR and 13 WARNING, unmodified upstream).
   - **P063** (a non-item: no file-type check fires on vendor files).

   File-type findings have no source line to annotate, and an annotation on the prefix rows would claim a problem the code does not have. The default wp.org view (Pass A) shows **none** of them. **Accept the reading that AC 6's "resolved" is satisfied by the default view plus the written reasons, or name the rows that must be resolved.**
3. **When the full-spec review runs (record only).** Today `pds-review-full` (phase 999) depends on every phase review, including `pds-6-review`, so it waits for the wp.org listing. The alternative in the plan's Phase 6 Gotchas is to run it after pds-6-2, with pds-6-1, pds-6-3 and pds-6-4 closing afterwards. My read: keep it last. work-next would run the phase-999 task last anyway. An early run would meet A3 (pds-6-3) and A5 (pds-6-1) still `Pending` and gate on them. The "after the runbook" option needs a restructured full-spec task (and its dependencies also lack `pds-2.5-review`), not a dependency edit. **Your answer is recorded for whoever authors `pds-review-full`.**
4. **Third-party vendor findings, by package (Pass V):**
   - `vendor/composer/`: 24 (13 ERROR, 11 WARNING)
   - opis/json-schema 2.6.0: 149 ERROR
   - opis/string 2.1.0: 91 ERROR
   - opis/uri 1.1.0: 2 ERROR
   - symfony/deprecation-contracts v3.7.1: 6 (5 ERROR, 1 WARNING)
   - symfony/polyfill-ctype v1.37.0: 4 ERROR
   - symfony/yaml v7.4.14: 210 ERROR
   - `vendor/autoload.php`: 4 (3 ERROR, 1 WARNING)

   They are exception-message escaping, diagnostic echoes and missing ABSPATH guards in class-only or autoloader files. My read: the report's account is enough for the human review, and replacing symfony/yaml or opis would be a large, unrelated change. **Keep the packages, or name one to replace (a 5.5 task).**
5. **A7's deferral wording.** `Confirmed (code-side); closed-with-deferral (human review → Phase 6)`, with the human-review dimension carried by `[pds-5-2 → pds-6-3]`. My read: correct and not overclaimed. **Confirm, or propose different wording.**
6. **WordPress currency at submission.** The latest is 7.1.3, a patch release with the same major.minor as `Tested up to: 7.1`. That is information only, so no re-bump is needed now. `pcp-report.md` § 9 already requires a re-check just before upload. **Proceed, or ask for a 5.5 patch bump to 7.1.3 for hygiene (optional; it does not affect the gate).**
7. **Readiness for Phase 6.** My read: the gate is green enough for pds-6-1's domain swap and pds-6-2's runbook to begin. A note for the maker: work-next has no blocked state. Pointing `next_task` at pds-6-2 only postpones pds-6-1 by one task, because once pds-6-2 passes, the priority order picks pds-6-1 even if the domains are still unbought. That is the spec's existing arrangement: pds-6-1's own title says it is blocked until the domains exist, and its prompts, authored when Phase 6 is created, handle that.
