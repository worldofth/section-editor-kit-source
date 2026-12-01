decision: needed

# Generator Result: pds-5-2 (call 1, remediation pass)

This result stops the loop on one decision-class item: **P001 `missing_composer_json_file`**, a packaging-contract change (see `## For the human`). Every other inventory row is closed, the decided P064 fix is in and tested, and `pcp-report.md` is written. Per the pipeline, the orchestrator asks the maker, records the answer in `handoffs/decision-1.md`, and re-dispatches the generator; the evaluator is not dispatched in between, and this round is not a counted failure.

## For the human

### Q1. P001: should the packaged free plugin ship a `composer.json`?

**What Plugin Check reports.** One WARNING, in Pass A (the default wp.org view) and in every other pass: `missing_composer_json_file`, "The "/vendor" directory using composer exists, but "composer.json" file is missing." (`File_Type_Check::look_for_composer_files()`, severity 6). It fires on exactly one condition: `vendor/autoload.php` exists and the plugin root has no `composer.json`. It does not read the file's contents. It is a WARNING, so it does not block the `plugin_repo` gate, and the gate is green today.

**Why it happens.** `scripts/package-free.mjs:687` deletes the staged `composer.json` after `composer install` (and `:688` the lock). The staged copy is not the committed one: `stageComposerFiles()` (`:324-341`) rewrites the path repository to a container path (`CONTAINER_SEK_CORE`) so sek-core is mirrored as real files. `scripts/check-package.mjs` then fails any root `composer.json` (`ROOT_ONLY_CRUFT`, `:359`), and its `source-parity` rule (`compareSource()`, `:647`) requires every artifact file outside `dist/` and `vendor/` to be a byte-equal copy of a kept tracked file. So any answer except "accept" changes the packaging contract and its test (`scripts/check-package.test.ts`, the `no-dev-cruft` case at `:206`).

**Options and consequences.**

1. **Ship the committed `site/web/app/plugins/section-editor-kit/composer.json` as is.** Clears the WARNING. Smallest code change: copy the source file byte-for-byte after the install instead of deleting the staged one, drop `composer.json` from `ROOT_ONLY_CRUFT`, and let `source-parity` treat it as a kept tracked file. But the shipped file would carry monorepo internals that mean nothing outside this repository: a path repository `../../../../../packages/sek-core` with `"symlink": true` (lines 8-14), a `require-dev` block (phpunit, yoast polyfills), `autoload-dev` pointing at `tests/` (which does not ship), a `scripts.make-pot` entry and `minimum-stability: dev`. A reviewer running `composer install` from the artifact fails on the missing path. Not recommended.
2. **Ship a `composer.json` generated at package time, production only.** Clears the WARNING, shows reviewers the real dependency set, and leaks no monorepo or container path. Proposed exact change:
   - `scripts/package-free.mjs`: export a pure `productionComposerJson(source)` that keeps only `name`, `description`, `type`, `license`, `require` and `autoload` from the committed file, and drops `repositories`, `require-dev`, `autoload-dev`, `scripts`, `minimum-stability`, `prefer-stable` and any `config`. Replace `rmSync(join(stagePlugin, 'composer.json'))` (`:687`) with a write of `JSON.stringify(productionComposerJson(<committed composer.json>), null, 4) + '\n'` to the staged root. `composer.lock` stays deleted (the staged lock points at container paths). `STRIP_TOP_LEVEL` keeps `composer.json`, so the tracked-file copy still never copies the source file; the generated one is written after the install.
   - `scripts/check-package.mjs`: remove `composer.json` from `ROOT_ONLY_CRUFT` (keep `composer.lock`), and in `compareSource()` exclude the root `composer.json` from the byte-equal set and instead require that it exists and deep-equals `productionComposerJson(FREE/composer.json)` (imported from `package-free.mjs`, as `classifyTrackedPaths` already is at `:51`), so the packager and the checker cannot disagree.
   - `scripts/check-package.test.ts`: move the `composer.json` case out of the "fails on root cruft" table (keep `composer.lock`), and add cases that fail without the change: a generated manifest passes; a root `composer.json` carrying `repositories` or `require-dev`, or differing from the projection, fails; an artifact with `vendor/autoload.php` and no `composer.json` fails.
   - Gates after the change: `npm run type-check`, `npm run lint`, `npm run test -- --run scripts/check-package.test.ts`, then the package / check / plugin-check loop (expected: Pass A drops to 0 items) and `make test`.
   - One sub-choice inside this option: the `require` block names `section-editor-kit/sek-core: "*"`, which is not on Packagist (it ships as `vendor/section-editor-kit/sek-core/`). Keeping it makes the dependency list complete and true; a reviewer's `composer install` from the artifact would not resolve it, but `vendor/composer/installed.json` is the exact installed record either way. Dropping it gives a resolvable-looking file that omits a shipped dependency. I recommend keeping it.
3. **Accept the WARNING with a written reason.** No code change; P001 becomes an `accepted-warning` and joins `pcp-report.md`'s "AC 6 reading" list with no possible annotation (a file-type finding has no source line), so it needs your sign-off there too. Plugin Check's automated scan at upload would show this one WARNING, and a reviewer may ask for the file.

**Recommendation.** Option 2, keeping sek-core in `require`. It agrees with the task author's (unconfirmed) recommendation: it clears the only Pass A item, gives reviewers the dependency list Plugin Check is asking for, and the shipped file contains nothing that only makes sense inside this monorepo. Option 3 is acceptable for a WARNING if you would rather not touch the packaging contract before submission.

Please answer with 1, 2 (and keep or drop sek-core in `require`), or 3.

## Acceptance Reasoning

### Pass type

**Remediation pass, first generator call.** The handoffs directory held `evaluator-result-1.md` (assessment mode, `verdict: iterate`, no `## Routing` note), `process-reflection-evaluator.md`, `task-creation-result.md` and `index.yaml`; no `decision-<n>.md` and no earlier generator result. Rule 1 did not apply (no decision file); rule 2 did (an iterate evaluator result newer than any generator result), so I worked the assessment inventory.

### WordPress currency (Step 1)

Preflight `make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium` exit 0 (both HTTP 200). `build/pcp-report.json` `wordpress` block on both of my runs: `pinned 7.1.2`, `latest_offer 7.1.3`, `latest_major_minor 7.1`, `readme_tested_up_to 7.1`, `latest_major_minor_newer_than_tested_up_to: false`. Same major.minor, so no `outdated_tested_upto_header` ERROR and no decision; 7.1.3 against the 7.1.2 pin is information only.

### Sweep table

The full table, keyed on P-ID, is `pcp-report.md` § 4 (65 rows, one per inventory row). Summary:

| Rows | Final disposition | Change | Evidence |
|---|---|---|---|
| P001 | escalated (Q1 above) | none yet | A 1→1, A_repo 1→1, V 1→1, V_repo 1→1 |
| P002 | accepted-warning | none to the finding; the P064 edit moved its two `sek/theme_directory` lines in `includes/AdminPages.php` from 1066,1090 to 1108,1132 | V 2→2, V_repo 2→2 |
| P003-P043 | accepted-warning (all in "AC 6 reading") | none | per-row counts identical (V and V_repo); Pass A 0; Pass K 0 under `src/` |
| P044-P062 | third-party (package + version per row) | none (vendor not patched) | per-row counts identical; 490 total, not gated |
| P063 | third-party (no finding; answers `[pds-3-1 → pds-5-2]`) | none | no File_Type_Check code other than P001 in any pass |
| P064 | fixed | see "What was implemented" | PHPUnit (5 new tests, mutation-checked), `make test` / `make check-pot` exit 0 |
| P065 | observation | none | no i18n item in any pass |

Code reads behind the accepted-warning rows, re-done rather than taken from the inventory: every namespace row declares `namespace SEK;` or `SEK\Migrations` (26 files); the hook rows are `apply_filters('sek/theme_directory' …)`, `'sek/render_mode'`, `do_action_ref_array('sek/render_global_section' …)`, `'sek_text_value'`, `'sek_docs_url'`, `do_action('sek/register_extensions' …)`; the function rows are `sek`, `sek_extension_registry`, `sek_bootstrap` in the main file and four `sek_*` helpers inside `function_exists` guards; the variable rows are `$GLOBALS['sek_*']` slots and `$sek_starter_*` locals in templates that `load_template()` / `includeClassicTemplate()` include inside a function. The ID-set diff between the frozen run and my final run, keyed on file, type, code and message, is empty in all six passes.

### Loop iterations

| Iteration | `npm run package:free` | `npm run check:package -- --allow-placeholder-urls` | `make plugin-check` |
|---|---|---|---|
| 1 (after the P064 change) | 0 | 0 | 0 |
| A6 control (not a loop iteration): `ARTIFACT=<scratch>/a6-stripped bash scripts/plugin-check.sh` on a scratch copy of the artifact with the 58 annotation comments removed | n/a | n/a | 1 (expected: `18 plugin_repo ERROR(s) on the artifact (Pass A-repo)`) |
| 2 (final; restores `build/pcp-report.json` to the real artifact) | 0 | 0 | 0 |

Final per-pass counts (iteration 2), identical to the frozen run: A 0 ERROR / 1 WARNING; A_repo 0 / 1; V 477 / 83; V_repo 477 / 83; K 3 / 0; K_repo 3 / 0. Gate: `plugin_repo_errors` 0, `sek_core_plugin_repo_errors` 0, `sek_core_stub_plugin_repo_errors` 0, `third_party_vendor_items` 490 / 490, `result: pass`. Activation clean, 22 smoke PASS + DONE, teardown complete. Artifact 410 files, 1.2.0, ZIP sha256 `27b27772c3a88752632b2952b4cab90ee00d902a248b80b21b36e3a7979d50f9` (identical across iterations 1 and 2).

### BYPASSED hit list (both iterations, verbatim from the check:package log)

```
BYPASSED placeholder-urls
  section-editor-kit.php:31: define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');
```

### `make test` and `make check-pot`

- `make make-pot` exit 0 (the only msgid change is the one added string; the other `.pot` changes are `#:` location shifts from the Strings.php edit; the pro `.pot` is unchanged).
- `make test` exit 0: free suite `Tests: 849, Assertions: 8242, Skipped: 1` (844 before, plus 5 new); premium suite `OK (317 tests, 1659 assertions)`.
- `make check-pot` exit 0: both `.pot` files up to date.
- Mutation check of the new tests: with `isCreateConfigFileModAllowed()` forced to return `true`, a filtered run (`--filter "file_mods|file_mod|blockers_suppress"`) fails 3 of the 5 new tests (the disallowed-branch tests for the handler, the empty state and the starter screen); restored, 7/7 pass. The file was restored from a scratch backup (`git diff --stat` unchanged afterwards).
- Playwright spot-checks were not run by me (the verification evaluator's `browser` validation).

## What was implemented

**P064, the decided file-mods guard on the manual setup form.** `AdminPages` gains `public const CREATE_CONFIG_FILE_MOD_CONTEXT = 'sek_create_config'`, its own context beside `StarterInstaller::FILE_MOD_CONTEXT`, and a private `isCreateConfigFileModAllowed()` that calls `wp_is_file_mod_allowed()` with it. Three places use it:

- `handleCreateConfig()` refuses after the nonce and capability checks and before reading inputs, with `wp_safe_redirect(admin.php?page=sek-config&notice=error&message=…)` and `terminate()`, so a direct POST writes nothing (no `.sek.yml`, no directories).
- `renderCreateConfigForm()` renders a `notice notice-warning inline sek-create-config-blocked` notice with the new message plus the existing "Learn more" `.sek.yml` docs link, and returns without rendering the form. Putting the guard in the shared form covers both callers: `renderEmptyState()` and the starter confirmation screen's `renderStarterManualSetup()`, which a site with file changes off always reaches through its `file-mods-disallowed` blocker.
- Both callers skip their own intro paragraph when file changes are off ("Fill in the directories below to create one" and "create the config file below"), because it would be untrue next to the notice; the notice carries the docs link those paragraphs held. The style follows the starter screen's blocker notice (`notice notice-warning inline`).

New `Strings` key `createConfigFileModsDisallowed` in the `createConfigNotices()` group (keys are global; `rg` shows no other use): "File changes are turned off on this site (DISALLOW_FILE_MODS), so SEK cannot create the .sek.yml config file here. Add it to the theme by hand instead." The wording mirrors `starterBlockerFileModsDisallowed`. The `.pot` was regenerated with `make make-pot`.

PHPUnit (`tests/AdminPagesTest.php`, existing `TestableAdminPages` with its `terminate()` override and the `wp_redirect` filter pattern): handler blocked branch (redirect carries the urlencoded message, `terminate()` called, the filter saw the `sek_create_config` context, nothing written); handler allowed branch (a filter allowing only the `sek_create_config` context lets the write succeed, which proves the context passed); empty state blocked (notice and docs link, no form, nonce field, submit or description); empty state allowed (form and description, no notice); starter screen blocked (file-mods blocker listed, notice shown, no create-config form, no manual-setup intro). The existing starter-blockers test gained two assertions that the allowed path still shows the intro and no notice.

**`pcp-report.md`**, nine sections in `pcp-baseline.md`'s style. § 3 is a byte-identical copy of `evaluator-result-1.md` lines 72-171 (checked with `diff`). § 6 lists all 58 shipped annotations with the A6 control evidence; § 7 the theme-write sweep; § 8 the AC 6 reading and observations; § 9 the checklist.

**A6 positive control.** On the real artifact no annotated line yields an item, but that alone does not show the annotation is what suppresses it. I ran the harness once (unchanged, via its documented `ARTIFACT=` input, the pds-5-1 planted-control precedent) on a scratch copy of the artifact with the 58 annotation comments removed and line numbers kept. Its Pass A reported 82 items beyond P001 (18 ERROR, 64 WARNING); for every annotation, each sniff it names matched an item with exactly that code on the governed line, and no item fell anywhere else. Then I re-ran the real loop so `build/pcp-report.json` is the real artifact's.

**A7 evidence.** `vite.config.ts:83` sets `minify: false`. The shipped `dist/assets/main-DkLBzE7M.js` is 728,993 bytes over 20,525 lines (35.5 characters per line on average), with readable identifiers (`CheckboxField`, `SwitchField`, `useSvgSprite`, `to12Hour`, ...). 31 of its 558 named `function` declarations have one- or two-character names; all sit in third-party code its publishers ship pre-minified (the sonner toast library around lines 2522-2632, cmdk's command-score around 8101-8402) or are genuine short names (`is`, `cn`). Its 16 lines over 500 characters are the Vite preload map, import lists, sonner's embedded CSS string and Tailwind class strings. Every other shipped chunk averages 25-57 characters per line. `check:package`'s `no-source-maps` rule passes.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/AdminPages.php`: `CREATE_CONFIG_FILE_MOD_CONTEXT`; `isCreateConfigFileModAllowed()`; the blocked notice in `renderCreateConfigForm()`; the Step 2b refusal in `handleCreateConfig()`; intro guards in `renderEmptyState()` and `renderStarterManualSetup()`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/Strings.php`: new key `createConfigFileModsDisallowed`; group banner notes its render use.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot`: regenerated by `make make-pot` (one new msgid, location shifts).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/AdminPagesTest.php`: five new tests and two assertions on the existing starter-blockers test.
- `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/pcp-report.md`: new deliverable.

No new shipped file, so no `git add -N` was needed. No packaging script, harness, vendor, `build/`, `pcp-baseline.md`, `spec.md` or progress file was edited. Nothing committed.

## Deviations

None. Two design choices inside the prompt's latitude ("Read both sites before choosing the exact shape"): the guard sits in `renderCreateConfigForm()` itself (covering both callers) and both callers also hide their "create it below" intro when blocked, so no screen says "create the config file below" above a notice saying it cannot be created.

Corrections to the inputs, recorded for the verification evaluator:

- The assessment evaluator counted 46 `phpcs:ignore` lines; the shipped plugin PHP carries **58**. Its sweep did not include `starter/` (12 `OutputNotEscaped` annotations in the three starter templates). All 58 are honoured (`pcp-report.md` § 6).
- The P065 labels span `includes/AdminPages.php:474-542` (the post-type editor config as well as the section editor's), not only 503-532.
- After the P064 edit, P002's lines are 1108 and 1132.

## Coordination notes

None of the edited files belongs to a sibling task. The cross-task items are in `## Coordination-note evidence`.

## AVL evidence

Proposed row text for `spec.md`'s Assumption Validation Log. The documentation step applies it only after a verification `pass`; it is evidence, not an edit.

- **A6** (PCP REST/nonce + interpolated-table-name warnings are resolvable via justified `phpcs:ignore`):
  - Current Status: `Confirmed`
  - Validated When: `Phase 5 (pds-5-2), 2026-10-07, on the packaged artifact`
  - Validation Method: `make plugin-check` on `build/section-editor-kit` (Plugin Check 2.1.0, WordPress 7.1.2, production, WP_DEBUG off): Pass A reports no item on any of the 58 annotated lines; a control run on a scratch copy with the 58 annotation comments removed (line numbers kept) reports, for each annotation, an item of exactly each named sniff on the governed line (82 items: 18 ERROR, 64 WARNING) and nothing elsewhere. `pcp-report.md` § 6.
  - Outcome: `Line-scoped phpcs:ignore annotations are honoured on the distributed artifact, including on ERROR-type findings (OutputNotEscaped 14, ExceptionNotEscaped 2, rename_rename 1, NonEnqueuedScript 1). The REST/nonce part of the assumption is proven by annotation: 15 NonceVerification ignores (14 Recommended, 1 Missing) are honoured. The interpolated-table-name part was superseded in pds-1-4 (D2): the {$table} findings were fixed in code with the %i identifier placeholder, so no table-name annotation exists and none was needed; the 10 remaining DirectDatabaseQuery ignores on the plugin-owned clipboard table are honoured.`
- **A7** (Un-minified source-in-plugin satisfies guideline #4 with no external repo required):
  - Current Status: `Confirmed (code-side); closed-with-deferral (human review → Phase 6)`
  - Validated When: `Phase 5 (pds-5-2), 2026-10-07 (code-side); the wp.org human review dimension is closed-with-deferral to pds-6-3`
  - Validation Method: `Shipped artifact inspection: vite.config.ts:83 minify: false; dist/assets/main-DkLBzE7M.js 728,993 bytes / 20,525 lines (35.5 chars per line), readable identifiers; the 31 of 558 named functions with 1-2 character names are third-party code shipped pre-minified by its publishers (sonner, cmdk) or genuine names (is, cn); every other chunk averages 25-57 chars per line; check:package no-source-maps passes.`
  - Outcome: `The artifact ships human-readable, un-minified JavaScript, so guideline #4 is met on the code side with no external source repository. Whether the wp.org reviewer accepts it is the human-review dimension, routed to pds-6-3 by COORDINATION-NOTE [pds-5-2 → pds-6-3]; not overclaimed here.`
- **A5** (Marketing + docs sites are live before submission, so `SEK_DOCS_BASE_URL` resolves):
  - Current Status: `Pending (deferred to pds-6-1: the domains are not bought, D1)`
  - Validated When: `Phase 6 (pds-6-1), blocked until the docs and marketing domains are bought and live`
  - Validation Method: `Pre-submission checklist (pcp-report.md § 9)`
  - Outcome: `Not validated in Phase 5. pds-5-2 confirmed the artifact's only placeholder URL is SEK_DOCS_BASE_URL (section-editor-kit.php:31, the single BYPASSED placeholder-urls hit); the Plugin URI and readme links move with the same swap. pds-6-1 owns it.`

## Coordination-note evidence

Existing notes addressed to pds-5-2 (latest copies in `progress/session-029.md`, lines 80, 82, 88, 92), each closable on this evidence once the verification evaluator passes:

- `[pds-4-review → pds-5-2]` WordPress currency: **close.** Latest offer 7.1.3, `Tested up to: 7.1`, same major.minor (`build/pcp-report.json` `wordpress`, `latest_major_minor_newer_than_tested_up_to: false`); no `outdated_tested_upto_header`. The pre-submission checklist (`pcp-report.md` § 9) repeats the check before upload.
- `[pds-3-review → pds-5-2]` BYPASSED hit list: **close.** Exactly `section-editor-kit.php:31` on both runs (verbatim above).
- `[pds-3-1 → pds-5-2]` vendor file types: **close.** P063: no File_Type_Check code fires on the shipped vendor markdown (10), LICENSE (7), NOTICE (2), `.editorconfig` (1) or `yaml-lint` files; the only file-type code in any pass is `missing_composer_json_file` (P001).
- `[pds-1-4 → pds-5-2 / A6]` annotations honoured on the artifact: **close.** 58 of 58 honoured, each proven by the stripped-copy control (`pcp-report.md` § 6).

New notes proposed:

- `COORDINATION-NOTE (open): [pds-5-2 → pds-6-3] A7 human-review dimension — the artifact ships un-minified dist/ JavaScript (main bundle 20,525 lines, 35.5 chars per line, minify: false) and no source maps; whether the wp.org reviewer accepts that as guideline #4's human-readable code is confirmed only at the human review (deferred: the review happens at submission, pds-6-3).`
- `COORDINATION-NOTE (open): [pds-5-2 → pds-review-full] hard-coded English labels — the config editor's field labels and descriptions in includes/AdminPages.php:474-542 (renderEditorPage(), post-type and section editor configs) are bare literals, not __()/Strings; Plugin Check does not flag them and wp.org does not require it (deferred: an i18n completeness decision, not a submission blocker).`
- `COORDINATION-NOTE (open): [pds-5-2 → pds-review-full] file-mod permission is inconsistent across theme writes — the starter install (StarterInstaller::blockers(), context sek_starter_install) and, since pds-5-2, the manual setup form (AdminPages, context sek_create_config) refuse when wp_is_file_mod_allowed() is false, but ConfigFileManager's writeFile/deleteFile/duplicateFile/renameFile (the config editor) and StarterInstaller::uninstall() still write or delete theme files (deferred: outside pds-5-2's decided scope; a product decision whether DISALLOW_FILE_MODS should also lock the config editor and the removal).`

## Resume Instructions

- **Phase to resume at:** a decision-resume pass (pass-selection rule 1). Read `handoffs/decision-1.md`. Option 1 or 2: apply the packaging change described under Q1, run `npm run type-check`, `npm run lint`, `npm run test -- --run scripts/check-package.test.ts`, then the package / check:package / plugin-check loop, `make test`, and update `pcp-report.md` § 4 (P001 → `packaging`), § 5, § 8 and § 9. Option 3: mark P001 `accepted-warning`, add it to § 8 "AC 6 reading", and re-run the loop once for the record. Either way, write `generator-result-2.md` with `decision: none` / `next_step: evaluator`.
- **Files to re-read:** (a) this handoff; (b) `handoffs/index.yaml` (I did not edit it; the orchestrator registers this result and the decision file); (c) `pcp-report.md` (§ 4 P001 row, § 8, § 9); `scripts/package-free.mjs` (`stageComposerFiles()`, the `rmSync` at `:687`, `STRIP_TOP_LEVEL`), `scripts/check-package.mjs` (`ROOT_ONLY_CRUFT`, `compareSource()`), `scripts/check-package.test.ts` (`no-dev-cruft`); (d) lessons `out-of-scope-validation`, `test-failures-never-out-of-scope`.
- **State at pause:** source changes for P064 are in the working tree (uncommitted); `build/` holds the real artifact and its report (iteration 2); both dev stacks are up, as found.
- **Open decisions:** Q1 only.

## Lessons applied

- `out-of-scope-validation` (prescribed): P001 cannot be closed inside this task without changing the packaging contract, so it is not passed with a caveat or quietly marked "accepted"; it goes to the maker through `decision: needed`, and the gate checklist in `pcp-report.md` § 9 shows "Warnings resolved or justified" as **Open**. The same rule kept the theme-write inconsistency out of the code (not in the decided scope) and routed it as a note rather than calling it fine.
- `flip-avl-row-at-validating-phase-not-closure` (prescribed): A6's and A7's evidence lands in this phase, so the `## AVL evidence` block proposes terminal states now: A6 `Confirmed` with the scope split spelled out (annotations prove the REST/nonce part; the table-name part was fixed in code), A7 in the split-evidence form `Confirmed (code-side); closed-with-deferral (human review → Phase 6)` with its deferred dimension routed to a new `[pds-5-2 → pds-6-3]` note, and A5 left non-terminal with the explicit deferral to pds-6-1 rather than a bare `Pending`.
- `prefer-escaping-fix-over-annotation`: P064 is a code fix; no new annotation was added, and none of the accepted prefixing WARNINGs was annotated, because the ignore reason would not be true of the code.
- `phpcs-ignore-on-the-reported-line`: used to read the A6 control: standalone ignores govern the next line, trailing ones their own line, and the control matched each annotation on exactly that line.
- `sweep-table-in-handoff`: `pcp-report.md` § 4 carries one row per P-ID with before/after counts; the handoff summarises it.
- `schema-generation-invariant`: the `.pot` was regenerated with `make make-pot` and verified with `make check-pot`, never hand-edited.
- `test-failures-never-out-of-scope`: `make test` and `make check-pot` ran after the PHP and string changes, both green; the new tests were mutation-checked.
