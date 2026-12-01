# Generator result 1: psl-1-6

Paths are under `/data/projects/wp-component-editor/` unless absolute. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

## What was implemented

A free-only checkout (no `pro/`, no Pro plugin, no `docker/premium-site/`) now builds, type-checks, lints and tests, and a new source guard (`npm run check:free-source`) keeps Pro identifiers out of free's source. Root config keeps its Pro references (P3); each Pro-dependent step logs one skip line instead of failing or passing silently. The scratch proof below ran every required command in a copy of the final tree and all exited 0.

## Absence-tolerance table (research section 5 and the files the prompt names)

| Item | State before | Change | Skip line text |
|---|---|---|---|
| R5-1 build writes to Pro dist with premium profile | fixed by psl-1-5 (one profile; `build` = free into FREE/dist) | none; proven in scratch (dist deleted first, rebuilt, 0 sweep hits) | none needed |
| R5-2 `tsc -b` fails on Pro modules | fixed by psl-1-5 | none; scratch `tsc -b --force --noEmit` exit 0 | none |
| R5-3 Vitest picks up Pro-importing shared tests | fixed by psl-1-5 (neutral fixtures, `pro/**` excluded) | none | none |
| R5-4 `export-docs-links` needs `docs-site/` and Pro `includes/` | throws `scan root not found` for the Pro root | `OPTIONAL_SCAN_ROOTS_REL = [PRO/includes]`; `collectContract(root, onSkip)` skips it; the free root stays required; `run()` logs the note. Output byte-identical with Pro present (`npm run check:docs-links` exit 0). `docs-site/` stays a documented requirement (exit 2 without it, existing behaviour) | `[export-docs-links] site/web/app/plugins/section-editor-kit-pro/includes not found: skipping the Pro call-site scan (a free-only checkout has no Pro plugin)` |
| R5-5 `lint:config:field-types` lints Pro's folder | unconditional | shell guard in the script (`if [ -d PRO/configs/field-types ]`), entry point unchanged | `[lint:config:field-types] skipped Pro: site/web/app/plugins/section-editor-kit-pro/configs/field-types not found (free-only checkout)` |
| R5-6 packaging scripts share `SOURCE_STATUS_PATHS` with Pro | psl-1-5 split them (`PRO_SOURCE_STATUS_PATHS`) | none; the Pro packagers are Pro scripts and are not part of the free toolchain | none |
| R5 e2e blocker: `global-setup` demands both sites | hard-fails without the premium site | see Playwright section | `[globalSetup] Pro plugin not found: skipping the premium site check and the premium PHP-FPM recreate.` |
| `playwright.config.ts` premium projects and `PREMIUM_BASE_URL` | resolver called at module load, throws without the premium `.env` | premium baseURL resolved lazily; the two premium projects defined only when Pro is present; order preserved | `[playwright.config] Pro plugin not found: the setup-premium and spot-check-premium projects are not defined.` (runner process only, not workers) |
| `global-teardown.ts` | force-recreated the premium php-fpm unconditionally | recreates it only when Pro is present | none (setup logs once) |
| `Makefile` `test` | already tolerates: `if [ -d "../section-editor-kit-pro/tests" ]` else prints the skip | confirmed, no change. With Pro present, `make test` still runs the Pro suite (342 tests, no skip line; lesson `premium-suite-default-test`). `make test SITE=free` (Pro masked) printed the existing skip line | `[make test] Premium test directory not found — skipping premium suite.` (existing) |
| `Makefile` `make-pot` / `check-pot` | already skip Pro when `section-editor-kit-pro/composer.json` is absent | confirmed, no change | existing `... not mounted in this container ... skipping` |
| `ConfigTransformerTest::test_field_form_handles_match_the_field_type_forms` | Pro glob already `?: []` | read it: Pro's `global-section.yaml` handles are a subset of free's forms, so the assertion needs no Pro handle. No change. Proof: `make test SITE=free` (Pro mounted away) passed 872 tests, 8280 assertions, same as the full run's free half | none |
| `tests/fixtures/migrations/parity-cases.json` `_meta.php_consumer` | named a Pro test path | reworded (key kept): "tests/Migrations/RunnerTest.php in the Pro plugin (a reference, not an import: a checkout without the Pro plugin has no PHP consumer, and src/lib/migrations/runner.test.ts alone reads this file there)". Nothing reads the key (rg) | none |
| `scripts/package-pro.test.ts` | "names only existing paths" failed (`PRO` and `pro` absent): the one failure in the first scratch probe | existence check skips the two Pro-tree entries when the Pro plugin is absent and still checks every other entry; a new always-run case keeps the no-glob assertion | `[package-pro.test] Pro plugin not found: skipping the existence check for the Pro-tree entries (the plugin and pro/)` |
| `scripts/check-package-pro.test.ts` | builds synthetic scratch trees only | checked, passes Pro-absent, no change | none |
| `scripts/export-docs-links.test.ts` | "keeps the Pro tree free of fieldTypeAnchor calls" passed vacuously without Pro | `it.skipIf` with a logged reason; the two cases that read the real `docs-site/` also `skipIf` it is absent (lesson `nested-repo-extraction-inheritance-breaks`: logged skip, never silent). Six new cases pin the optional-root behaviour (one skip note, none with Pro present, byte-identical bytes, free root still required, `run()` logs once) | `[export-docs-links.test] Pro includes/ not found: skipping the Pro-tree fieldTypeAnchor case`; `[export-docs-links.test] docs-site/ not found: skipping ...` |

Known noise: during the scratch Vitest run the CLI's own skip line prints four times, because four cases call `run()` against the real root in-process. The CLI proper (`node scripts/export-docs-links.mjs --check`) prints it once.

Not changed and recorded for Phase 4: the Makefile default `SITE ?= premium` means a bare `make up` / `make check-pot` needs `docker/premium-site/` (it fails loudly, not silently); a free-only user passes `SITE=free`. `npm run check:pot` is `make check-pot`, so it is a premium-site command.

## Playwright mechanism (verified against installed 1.59.1)

Question: can `globalSetup` see the `--project` selection? **No.** Evidence, read from `node_modules/playwright/lib`:
- `runner/tasks.js` (`createGlobalSetupTask`): `globalSetupResult = await setupHook(config2.config)` passes `config2.config`, the public config.
- `common/config.js` (`FullConfigInternal` constructor): the public `this.config` object lists `configFile, rootDir, forbidOnly, ..., projects: [], ..., workers, webServer`. No project filter field.
- The selection lives on the internal config as `cliProjectFilter` (`testActions.js:57`, `runner/testRunner.js`, `runner/loadUtils.js:56`, `runner/tasks.js:199` read it through `filterProjects(config.projects, config.cliProjectFilter)`), never on the object the hook receives.

So the setup keys on Pro's presence: `isProPluginPresent()` in `tests/e2e/shared/site-config.ts` (existence of `PRO/section-editor-kit-pro.php`; the main file, not the directory, because a deleted Pro tree can leave gitignored `vendor/` and `dist/` that keep the directory alive). With Pro present both sites are still required, as before. Every early branch sits before the mu-plugin copy, so a skip leaves no half-mounted state (lesson `playwright-globalsetup-failure-skips-globalteardown`); the existing try/catch rollback around the mount is untouched. Teardown mirrors the setup.

Consequence, run and recorded below: with Pro present and the premium stack down, `--project=spot-check-free` still fails in setup. The free-only stack run is therefore **unproven in Phase 1**.

## The checker: `scripts/check-free-source.mjs`

- **Scope:** `src/` (tests included), `vite.config.ts`, `vite-plugins/`, `build-profiles/`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, plus any further root `tsconfig*.json`. Enumerated from what the free build reads (vite.config.ts imports `vite-plugins/shared-config.ts`, which loads `feature-flags.ts`, which reads `build-profiles/free.yaml`; the tsconfig chain). Never `pro/`. 277 files scanned today. Missing root: exit 2.
- **Token sources:** `TIER_A_IDENTIFIERS` imported from `scripts/check-package.mjs` (unchanged, whole-identifier match like the packager), plus `ADDED_TOKENS` (substring, case-sensitive): the saved-wrapper handle, `globalSection`/`GlobalSection`/`global-section`, `GLOBAL_SECTION`, `@pro/`, the Pro plugin folder name, `massMigration`/`MassMigration`/`mass-migration`, `sectionUsage`/`SectionUsage`/`section-usage-list`, `sectionsList`/`SectionsList`/`sections-list`, `upsell`, `isPremiumActive`, `GreyedOut`. The moved module stems from psl-1-5's table (`GlobalSectionsTab`, `GlobalSectionField`, `globalSectionConfig`, `globalSectionsApi`, `globalSectionsExtension`, `useGlobalSectionOrphanReconciliation`, `UsageListPopup`) are covered by these substrings or by Tier A. A match inside a Tier A match is one hit.
- **Exclusion table** (derived by running every token over the post-psl-1-5 tree with `/tmp/.../measure.mjs`: 91 tokens, whole-identifier for Tier A and substring for the rest, then reading every hit):

  | Token | Excluded | Free hits measured | Reason |
  |---|---|---|---|
  | `orphaned` | yes | 22 whole-identifier hits in 14 free files (`src/App.tsx`, `components/ClipboardCard.tsx` + test, `components/HiddenInput.test.tsx`, `components/InactiveFieldsPanel.tsx` + test, `contexts/EditorStateContext.tsx`, `editor/bootstrap.tsx`, `lib/sectionsDataLayer.ts` + test, `lib/migrations/{migrateSections,runner,runner.test}.ts`, `types/index.ts`) | Free's reconciliation and `lostValues` recovery use the ordinary word for a field or section whose handle has no config. All 22 read generic; none names a Pro module. |
  | every other Tier A word | no | 0 | `orphaned` was the only Tier A token with any hit. Nothing else is excluded, so everything else fails closed. |

  Real Pro residue found in `src/`: none. (The two free comments naming `section-editor-kit-pro/includes/Migrations/Runner.php`, in `src/hooks/useMigrationFailureDrain.ts` and `src/lib/migrations/failures.ts`, are comments, allowed by D4.)
- **Comment rule:** `stripComments(text, syntax)` blanks comments before matching, newlines kept. Syntaxes: `//` and block comments (docblock `*` lines are inside a block) for ts/tsx/mts/cts/js/jsx/mjs/cjs/json (JSONC tsconfig), block comments only for CSS, `#` outside quotes at a line start or after whitespace for YAML. A marker inside a quoted string or template literal is not a comment, and a backslash skips the next character (so an escaped slash pair in a regex literal is not a `//`). Any other extension is matched whole. Known limit: a token written as an apostrophe-opened string in JSX text can mis-track a string; that errs toward a false hit (fail closed), never a hidden one. The rule covers source only; a comment that reaches dist is a packaging-gate matter and was swept separately.
- **Self-containment:** the checker lives under `scripts/`, outside scope. Its added tokens are assembled from parts (`t('__glob', 'al_wrapper__')` and so on), and the Tier A words come from the import, so its own text carries none. A test scans the checker's own text whole (syntax `none`, comments included) and expects zero hits; it caught two prose mentions in my first draft, which I reworded.
- **Exit codes:** 0 clean (`clean: 277 files scanned, 0 hits`); 1 any hit, printing `file:line: token` then `[check-free-source] FAILED: N hit(s) in M files scanned`; 2 could not run (missing scan root, unreadable file, bad argument). `--root <dir>` scans another tree (the scratch proof and the CLI tests).
- **Wiring:** `package.json` script `check:free-source`; `commands.json` token `check-free-source` and `notes.check-free-source`; also `notes.free-only-checkout`.

### Tests (`scripts/check-free-source.test.ts`, 33 cases, all pass)

Clean tree 0; planted Tier A 1 with `file:line: token` and the count line; every added token exits 1 on its own; a planted moved-module name 1; missing directory 2; missing file 2; unreadable file 2; the CLI maps 0/1/2 (spawned with an args array, no shell); whole-identifier vs substring; YAML, JSON, unknown-extension and extra-tsconfig files scanned; comment forms (`//`, trailing `//` with code before it still reported, single-line block, docblock `*` line, JSX comment, code after a closed block, line numbers after a multi-line block, CSS block comment, `//` in CSS is text, YAML `#` and a quoted `#`, JSONC); markers inside strings and templates; the escaped-slash regex case; exclusion lists each token once with reason and evidence, an excluded token passes, every other Tier A word still hits; self-containment; the real free tree passes; the comment rule is load-bearing on a real file (`src/lib/migrations/failures.ts` contains the Pro folder name only in a comment: zero hits, and the same text scanned whole does hit).

### Mutants (20, scratch copy of the module and test, each killed)

| # | Mutant | Killed by |
|---|---|---|
| M1 | Tier A matching removed | planted Tier A case, every-other-Tier-A case, CLI case |
| M2 | added tokens removed | 14 cases |
| M3 | Tier A whole-identifier changed to substring | whole-identifier case, every-other-Tier-A case |
| M4 | `//` comment rule removed | line comment, trailing comment, JSONC cases |
| M5 | block comment rule removed | 5 cases (CSS, JSONC, single-line, docblock, JSX) |
| M6 | YAML `#` rule removed | YAML comment case |
| M7 | CSS comments not stripped | CSS block comment case |
| M8 | string tracking removed | markers-inside-strings case |
| M9 | exclusion removed | excluded-token, every-other-Tier-A, self-containment |
| M10 | missing directory not an error | missing directory, CLI |
| M11 | missing file not an error | missing file |
| M12 | unreadable file skipped | unreadable file |
| M13 | backslash escape removed | escaped-slash regex case |
| M14 | hit exit code 1 to 0 | 6 cases |
| M15 | overlap dedupe removed | every-other-Tier-A case |
| M16 | YAML quote tracking removed | quoted `#` case |
| M17 | extra tsconfig variants not scanned | extra-tsconfig case |
| M18 | unknown extension comment-stripped | unknown-extension case |
| M19 | count line dropped | planted Tier A case |
| M20 | bad CLI argument not an error | CLI case |

Also one mutant on `export-docs-links.mjs`: the optional-root skip removed (the Pro root always required) failed 3 cases; restored from a `cp -p` backup and the file's diff re-read.

## Scratch proof (all exit 0; one skip line per Pro-dependent step)

Commands (scratch = `/tmp/tmp.vWLHH9dSl3`, printed and asserted outside the repo path: `realpath` equal, `OUTSIDE_OK`):

```
rsync -a --exclude node_modules /data/projects/wp-component-editor/ /tmp/tmp.vWLHH9dSl3/repo/
ln -s /data/projects/wp-component-editor/node_modules /tmp/tmp.vWLHH9dSl3/repo/node_modules
rm -rf <scratch>/repo/pro <scratch>/repo/site/web/app/plugins/section-editor-kit-pro <scratch>/repo/docker/premium-site
rm -rf <scratch>/repo/site/web/app/plugins/section-editor-kit/dist     # so the build's write is proven
```

`git -C <scratch>/repo status --ignored --porcelain | rg '^!!'` printed **37** entries (the prompt's example said about 42; per the reviewer note R4-L1 the command is authoritative). They are `.claude/parallel-worktrees/`, `.claude/settings.local.json`, `.context/jobs/subjects/`, `.env`, `build/`, `dist/`, `docker/free-site/.env`, `docs-site/`, `marketing-site/` (one entry each), `node_modules`, `plans/jobs/untracked/`, `playground/{.astro,dist,public/icons,src/generated}`, `playwright/`, `site/.env`, `site/vendor/`, `site/web/app/{cache,debug.log,uploads/...}`, the ignored mu-plugin and third-party plugin directories, `FREE/{.phpunit.result.cache,dist,vendor}`, the two themes' `public/build` and `vendor`, `site/web/wp/`, `test-results/`. This copy holds gitignored inputs a Phase 4 export will not (free `vendor/`, `docker/free-site/.env`, `docs-site/` and `marketing-site/`, generated playground files, `dist/`); a fresh clone has none, so this proof is narrower than a fresh clone. The symlinked `node_modules` shares `node_modules/.tmp/*.tsbuildinfo` with the real tree, hence the forced forms.

| Command (in the scratch repo) | Exit | Skip line / note |
|---|---|---|
| `npx tsc -b --force && npx vite build` (the `build` script with `--force`) | 0 | writes `site/web/app/plugins/section-editor-kit/dist` (deleted first): `main-DlaXrt3o.js`, `vendor-react-Bx4iE92f.js` |
| `npx tsc -b --force --noEmit` | 0 | |
| `npm run lint` | 0 | |
| `npm run test -- --run` | 0 | 133 files, 2395 passed, 1 skipped; skip lines from `package-pro.test` and `export-docs-links.test` (see the table) |
| `npm run check:free-source` | 0 | `clean: 277 files scanned, 0 hits` |
| `npm run lint:config:field-types` | 0 | 38 files checked; one `[lint:config:field-types] skipped Pro ...` line |
| `npx playwright test --list --project=spot-check-free` | 0 | one `[playwright.config] Pro plugin not found ...` line; 27 tests in 9 files; no premium project. `--list` with no filter lists only `setup-free` (1) and `spot-check-free` (26) |
| `node scripts/export-docs-links.mjs --check` | 0 | one `... skipping the Pro call-site scan ...` line; copy "is up to date" (byte-identical) |

Dist sweep: token file from `CHECKED_TIER_A` plus `ADDED_TOKENS` plus the move-table stems (91 tokens, scratchpad `tokens.txt`). `rg -uu -g '!*.map' -c -F -f <tokens> <scratch>/repo/site/web/app/plugins/section-editor-kit/dist` printed nothing, exit 1. Positive control, same token file over the real Pro dist: hits in 5+ files (`sectionsListUsageButton-DrqNf2E8.js:15`, `manifest.json:33`, `massMigrationAdmin-BJriPcAw.css:11`, `GlobalSectionsTab-CVpDruMO.js:11`, `sectionUsageList-BbKACGTR.js:31`), exit 0. No retained source comment reaches the free dist.

After the proof: `git status --porcelain` before and after were identical (`diff` empty; 13 lines both times), the scratch directory was removed and `test -e` confirmed it gone, and the real tree's `npx tsc -b --force --noEmit` exited 0.

## Gates (real tree, sequential, final source)

1. `npm run type-check` 0; `npm run lint` 0; `npm run test -- --run` 0 (133 files, 2396 tests); `npm run test:pro -- --run` 0 (17 files, 163 tests); `npm run check:free-source` 0; `npm run lint:config:field-types` 0 (38 + 1 files, Pro folder linted, no skip line); `npm run check:docs-links` 0.
2. `make up SITE=free` 0, `make up SITE=premium` 0, `make isAccessible SITE=free` and `SITE=premium` both HTTP 200, `make test` 0: free `OK, but incomplete, skipped, or risky tests! Tests: 872, Assertions: 8280, Skipped: 1` (the pre-existing skip), Pro `OK (342 tests, 1736 assertions)`, no premium skip line. Extra: `make test SITE=free` 0 with 872 tests and the existing skip line (free suite alone, Pro masked).
3. `npm run build:free` 0 (`main-DlaXrt3o.js`), `npm run build:premium` 0 (`main-8zTo6zdq.js`).
4. Playwright, sequential, one process at a time (lesson `playwright-concurrent-dispatch-shared-docker-race`):
   - `npx playwright test --project=spot-check-free --output test-results/psl-1-6-free`: exit 0, 25 passed, 2 skipped (the two designed `premium-only (skip)` cases, kitchen-sink Chains 3.1 and 5.1).
   - `npx playwright test --project=spot-check-premium --output test-results/psl-1-6-premium`: exit 0, 33 passed.
   - Free-only stack: `make down SITE=premium` 0, then `npx playwright test --project=spot-check-free --output test-results/psl-1-6-free-only`: **exit 1**. `[globalSetup] Premium Docker site is not accessible ... HTTP 404`. This is the designed Pro-present behaviour (setup keys on Pro's presence, not on the selected projects), thrown before the mu-plugin mount (no residue in `site/web/app/mu-plugins/`). **Unproven in Phase 1.** `make up SITE=premium` 0 and `make isAccessible SITE=premium` HTTP 200 afterwards (the first probe right after `up` returned a transient failure and passed on retry). psl-4-2's gate is a clone, `npm ci`, the free build and a `dist/` byte-compare with no Playwright run, so the documentation step routes the free-only-stack e2e item by note.
5. Browser check: see `## A1 evidence`.

## A1 evidence

A1: "Option A keeps one React/context instance; Pro's suites catch split regressions". Proposed status: **Confirmed**.

- **Before-state (psl-1-1, `generator-result-1.md` `## Browser baseline (A1 before-state)`):** on the then single-source tree, add-by-button and insertion-point global-section flows were exercised against `_sek_data` readbacks; the insertion-point flow failed before the InsertionPoint fix and passed after (an editor bug, not a split regression).
- **psl-1-5's share (`generator-result-1.md`, `## Browser results` and gate 7):** one `vendor-react` chunk; Pro's Vitest and PHPUnit suites green; editor, global tab, insert/save/readback/reload, live preview, four admin islands and the free site all PASS in the browser.
- **This task's re-checks:**
  - `PRO/dist/.vite/manifest.json` re-read now: 42 entries, exactly one vendor-react entry (`_vendor-react-D9evxmuK.js` -> `assets/vendor-react-D9evxmuK.js`); `pro/src/main.tsx` and all four `pro/src/admin/*` island entries import it; the two free-tree entries (`src/preview/preview.ts`, `src/integrations/yoast/index.ts`) import none. One `assets/vendor-react-*.js` file in the Pro dist.
  - Suites: Pro Vitest 163 passed; PHPUnit Pro 342 tests, 1736 assertions; premium Playwright 33 passed; free Playwright 25 passed, 2 designed skips.
  - Browser, premium site (theme switched `starterkit` to `sage` and restored; `make isAccessible SITE=premium` 200 afterwards; `git status --porcelain -- site/web/app/themes` empty), logged in per `browser-testing.wp-login-flow` with `--ignore-https-errors`. Flow: created global section "PSL-1-6 toast global" (`unique_id` `psl16toast-0001-aaaa-bbbb`, via `wp.apiFetch` POST `/sek/v1/global-sections` from the admin page); created draft page 759; added it through the modal's Global Sections tab and saved (`_sek_data`: `__global_wrapper__` with `reference.unique_id` set; `a1-01-global-used-on-page.png`); deleted the global (DELETE, then `resolve` returned `exists: false`); reloaded the editor. The Pro-registered orphan effect ran and its state change rendered through free's tree: the card reads "This global section was deleted." (`a1-03-orphan-card-expanded.png`; `a1-02-orphan-toast-after-reload.png` is the reload view).
  - Toast: see D1. With `window.fetch` forced to reject for `global-sections` URLs, opening the modal's Global Sections tab (Pro's `GlobalSectionsTab`, which calls `toast.error`) rendered the toast "Couldn't load global sections" in the page's single `[data-sonner-toaster]` (count 1), which is free's `<Toaster/>` (`a1-04-pro-tab-toast-in-free-toaster.png`). A split sonner or React instance would have left the toast unrendered.
- **Why Confirmed, not Refined:** no browser check found a regression that Pro's suites missed. Two limits, recorded rather than hidden: (1) the prompt's "orphan-reconciliation toast" does not exist (the orphan hook marks the field `orphaned: true` and raises no toast), so the toast proof uses a different Pro-origin toast and the orphan effect is proven through its rendered state; no Pro-registered effect raises a toast today, and psl-1-4's `src/editor/editorEffects.test.tsx` covers that path with a probe effect in Vitest; (2) the free-only-stack Playwright run is unproven in Phase 1 (above). The documentation step flips the A1 row at this validating phase (lesson `flip-avl-row-at-validating-phase-not-closure`).

Dev data left on the premium site: page 759 "PSL-1-6 generator" (draft, its global section now deleted, so it shows the orphaned card), plus the earlier psl pages and "PSL diagnostic global".

## Files changed

- `scripts/check-free-source.mjs` (new), `scripts/check-free-source.test.ts` (new): the guard and its 33 tests.
- `package.json`: `check:free-source` script; `lint:config:field-types` shell guard.
- `.context/praxis/config/commands.json`: `check-free-source` token, `notes.check-free-source`, `notes.free-only-checkout`.
- `playwright.config.ts`: lazy premium baseURL, premium projects only with Pro, one skip line.
- `tests/e2e/shared/site-config.ts`: `isProPluginPresent()`. `tests/e2e/shared/global-setup.ts`, `tests/e2e/shared/global-teardown.ts`: premium steps only with Pro, one skip line.
- `scripts/export-docs-links.mjs`: optional Pro scan root, `onSkip`, JSDoc types (needed so `tsc -b` accepts the test's callback).
- `scripts/export-docs-links.test.ts`, `scripts/package-pro.test.ts`: logged skips and new cases.
- `tests/fixtures/migrations/parity-cases.json`: `_meta.php_consumer` reworded.
- `.context/praxis/specs/public-source-launch/tasks/psl-1-6/handoffs/screenshots/a1-0{1..4}-*.png`.

## Deviations

- D1: The prompt's A1 check names "the orphan-reconciliation toast" as a sonner toast raised from a Pro-registered effect. The live code raises none: `useGlobalSectionOrphanReconciliation` calls `updateField(..., { orphaned: true })`, and the card then reads "This global section was deleted." I ran the prompt's flow (create, use, delete, reload) to prove the Pro effect runs and renders in free's tree, and proved the "Pro toast reaches free's Toaster" half with Pro's own `toast.error` in `GlobalSectionsTab` under a forced fetch failure.
  - pre_approved: false
  - budget_counted: true

In-scope fixes: `export-docs-links.mjs` JSDoc for `collectContract` (the inferred `onSkip` type broke the test's type-check, found in the first scratch probe); reworded two prose mentions in the checker that its own self-containment test caught.

Implementation notes (not deviations): the Pro-presence signal is the plugin's main file, not the directory; the checker adds the Pro folder name as a token beyond the prompt's examples; the free-only-stack Playwright run is a recorded "unproven in Phase 1", which the prompt anticipated.

## Coordination notes

- psl-4 (export): the export must not carry `docker/premium-site/` (D12) and the Makefile default `SITE ?= premium` then needs `SITE=free` on every target; `npm run check:pot` is premium-only. The nested `docs-site/` is required by `check:docs-links` (exit 2 without it), and its Vitest cases skip with a logged reason.
- psl-4-2: the free-only-stack Playwright run has no owner after Phase 1; route by note.
- psl-1-5 D1 (carried): `type: global-section` YAML no longer validates against free's schema and docs-site's copied field-reference schema still lists it; unchanged here.
- The commands.json `notes.free-only-checkout` records the skip lines and remaining requirements for later readers.

## Lessons applied

- `playwright-globalsetup-failure-skips-globalteardown`: every new early branch in `global-setup.ts` (the skip log, the premium site check) sits before the mu-plugin copy, and the existing try/catch rollback is unchanged; the free-only-stack run threw in setup and left no mu-plugin (`ls site/web/app/mu-plugins/` clean). Teardown only gained a Pro guard around one recreate, inside its existing try/catch.
- `playwright-concurrent-dispatch-shared-docker-race`: the free, premium and free-only runs ran one after another, each to completion, with no second Playwright or packaging process.
- `premium-suite-default-test`: `make test` was run with Pro present and printed no skip line (Pro: 342 tests); the Makefile was left unchanged because it already tolerates absence; `make test SITE=free` shows the skip path separately.
- `nested-repo-extraction-inheritance-breaks`: `export-docs-links` and root `npm test` read the nested `docs-site/`: `check:docs-links` stays loud (exit 2) without it, and the two test cases that read it skip with a logged reason; recorded as a documented requirement in `notes.free-only-checkout`.
- `detector-must-not-contain-its-own-token`: added tokens are assembled from parts, and a test scans the checker's own text whole; it caught two real prose hits in my draft.
- `flip-avl-row-at-validating-phase-not-closure`: `## A1 evidence` is written for the documentation step to flip the row now, with a proposed status and its limits.
- `test-failures-never-out-of-scope`: the first scratch probe showed one red test (`package-pro.test.ts`) and a `tsc -b` error in my new test; both were fixed in this task, and every gate above is green.
- `verify-framework-specifics-against-installed-source`: whether `globalSetup` sees `--project` was settled by reading `node_modules/playwright/lib/runner/tasks.js` and `common/config.js` (1.59.1), not assumed.
- `one-mutant-per-asserted-attribute`: 20 mutants for the checker, one per rule or exit code, each failing its own test, plus one on the docs-links skip; the first mutant run showed which tests guard which rule.
