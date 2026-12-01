verdict: pass
github_zip_sha256: 400a08b003abf8bb1eb10e17b41f95876dee600682a48f83da9755d7a3812aff; equals_psl_3_1: yes
wporg_zip_sha256: 0b9781b81916118a498124010fd73b0c80cef738011bcf91721ae2695a285955; equals_psl_3_1: yes
inclusion_control: exit 1 with probe; exit 0 after removal

# Evaluator Result: psl-3-2 (iteration 1)

status:
  typecheck: passed
  lint: passed
  test: passed (second run; the first run exited 1 on two unrelated unhandled errors, see Check 1 and Finding F1)
  build: passed (`npm run release:free`; release-free validation)
  browser: not-applicable
  overall: passed

## Phase 1: Mechanical checks

| # | Command | Exit | Result |
|---|---|---|---|
| 0 | `make up SITE=free` | 0 | free containers already running |
| 1a | `npm run type-check` | 0 | clean |
| 1b | `npm run lint` | 0 | clean |
| 1c | `npm run test -- --run` (run 1) | 1 | 135 files, 2639 tests all passed, but `Errors 2 errors`: two Uncaught Exceptions, `ReferenceError: window is not defined` (from `src/contexts/ValidationContext.tsx:65` and `src/contexts/WordPressProvider.tsx:96` timers), "originated in src/editor/bootstrap.test.tsx" |
| 1c' | `npm run test -- --run src/editor/bootstrap.test.tsx` | 0 | clean |
| 1c'' | `npm run test -- --run` (run 2) | 0 | 135 files, 2639 tests passed, no errors; `check-package.test.ts` and `check-package-pro.test.ts` both ran |
| 2 | `npm run release:free` | 0 | github and wporg each `OK: every rule passed`; `PASS vendor-tree` and `PASS inclusion` printed for both |

Baseline triage (diagnostic only; `git stash` is barred): the run-1 failure is a timer firing after jsdom teardown in `src/editor/bootstrap.test.tsx`, a file and two source files this diff does not touch (`git diff --stat -- src` is empty). It did not reproduce in the file alone or in a full re-run. Classified as a pre-existing intermittent flake, `baseline: true`, not caused by the diff. Recorded as F1 so the maker can decide on it.

ZIP sha256 (from the `zip:` lines of `release:free`): github `400a08b0…2aff`, wporg `0b9781b8…5955`. Both equal psl-3-1's (`f1_github_zip_sha256`, `f1_wporg_zip_sha256`). No shipped byte moved.

## Phase 2: Gate audit

**2a. No Pro dependency.** `rg -n "check-package-pro" scripts/check-package.mjs scripts/check-package.test.ts` hits only two comments (`check-package.mjs:250` "Shared with the Pro checker… imports this file's", `:733` "options.sekCore… check-package-pro.mjs passes false"). No `import` of Pro. (The echo printed `exit=0` because the echo ran after rg found the comments; the substance is: comment-only hits.) `git diff --stat -- scripts/check-package-pro.mjs` is empty.

**2b. Mutation set**, run through a scratch harness (`mut.mjs` in the scratchpad) on `cp -a` copies of `build/<channel>/section-editor-kit`: `inspectPackage` with options built from the live lock (`devPackageNames`, `productionPackages`) for the pure rules, plus the exported `compareSource` and `compareInclusion` (the same functions the CLI calls, minus the multi-minute freshness rebuild). A CLI batch then confirmed rows 13 and 14. The mutated line was printed before each judgement (in the harness output).

| # | Mutation | Expected | Actual |
|---|---|---|---|
| 1 | `vendor/acme/evil/x.php` | vendor-tree | vendor-tree only: `vendor/acme: unexpected` |
| 2 | extra file `vendor/stray.txt` | vendor-tree | vendor-tree only: `vendor/stray.txt: unexpected` |
| 3 | `rm -r vendor/opis/uri` | vendor-tree | vendor-tree only: `vendor/opis/uri: install path of opis/uri is missing or not a real directory` (+11 more hits) |
| 4 | extra file `vendor/composer/extra.txt` | vendor-tree | vendor-tree only: `unexpected` |
| 5 | `rm vendor/composer/platform_check.php` | vendor-tree | vendor-tree only: `platform_check.php: missing` |
| 6 | `require __DIR__ . '/../includes/helpers.php';` in `vendor/autoload.php` (line 20) | vendor-tree | vendor-tree only: `vendor/autoload.php:20: loads __DIR__.'/../includes/helpers.php' (Composer's loader may load only…` |
| 7 | polyfill-ctype entry removed from `autoload_files.php` only | vendor-tree | vendor-tree only: `autoload_files.php: entry vendor/symfony/polyfill-ctype/bootstrap.php: missing` |
| 8 | classmap `ContentEncoding` repointed to `…/Nope.php` | vendor-tree | vendor-tree only: `autoload_classmap.php:11: names vendor/opis/json-schema/src/Nope.php, which is not in the artifact` (+1, the static map) |
| 9 | new `includes/ZzMut.php` declaring `SEKEditor\ZzMut`, unmapped | vendor-tree and source-parity | exactly those two: `SEKEditor\ZzMut (includes/ZzMut.php) is not mapped to its file`; `includes/ZzMut.php: extra in the artifact` |
| 10 | new `sek-core/src/ZzMut.php` declaring `SEKEditor\Core\ZzMut` | vendor-tree and source-parity | exactly those two (`…is not mapped…`; `extra in the artifact (not in packages/sek-core/src)`) |
| 11 | suffix replaced in `autoload_static.php` only (`class ComposerStaticInitffff…`) | vendor-tree | vendor-tree only: `the loader suffix differs or is missing (vendor/autoload.php: 0cbed791…; …)` |
| 12 | `eval('');` before `return $loader;` in `autoload_real.php` | none (accepted gap) | no rule failed; the header states the gap (`ACCEPTED GAP: PHP inside Composer's own files that loads nothing (an eval() planted in autoload_real.php) passes every rule`) |
| 13 | delete tracked `includes/AdminPages.php` from the artifact | inclusion and source-parity | inclusion, source-parity and vendor-tree (the classmap and static map name the missing file). The vendor-tree co-fire is documented in the header ("and vendor-tree when it declares a class"); expected, not over-firing |
| 14 | delete `starter/page-templates/sek-starter-template.php` | inclusion and source-parity | exactly those two |
| 15 | `--channel=github` against the wporg artifact | inclusion none (source has no `includes/Updater/`), plus main-file and source-parity | `main-file` (0 Update URI lines) and `source-parity` (main file differs) only; inclusion passed. The source has no `includes/Updater/` before psl-3-3 (`ls` confirmed), so the github domain is the same 32 files |
| 0 | clean github and wporg artifacts through the same harness | no failures | `[]` and `[]` |

CLI batch (real `node scripts/check-package.mjs --channel=github <scratch copy>`, both row-13 and row-14 deletions in one copy, distinct hits): exit 1; `FAILED rules: vendor-tree, source-parity, inclusion`; inclusion named both files as "tracked by git"; freshness passed. The gitignored `FREE/dist` rebuild left `git status` for the plugin tree empty.

**`vendor/bin/` derivation (own).** From `FREE/composer.lock` `packages` (production): only `symfony/yaml` has `bin` (`Resources/bin/yaml-lint`), so the expected `vendor/bin/` is `yaml-lint` alone. The dev packages' bins (`nikic/php-parser` `bin/php-parse`, `phpunit/phpunit` `phpunit`) are correctly excluded. The artifact holds `vendor/bin/yaml-lint` only. The rule (`ruleVendorTree`) derives `binNames` from `productionPackages[].bin` basenames, passed by the CLI from the lock, never from the artifact. Not copied from the artifact.

**2c. Inclusion domain.** `KEEP_TOP_LEVEL` = `section-editor-kit.php readme.txt LICENSE includes assets configs schemas languages demo-content starter`. My `rg --files -uu -g '*.php'` counts (tracked, ignored and untracked alike, no hidden or `node_modules` paths): includes 28, starter 3, assets 0, configs 0, schemas 0, languages 0, demo-content 0, plus the main file `section-editor-kit.php` = 32. None of the includes/starter files is under tests/, bin/, cli/ or docs/. `inclusionDomain(...)` returns 32 for both github and wporg (wporg's `includes/Updater/` exclusion removes nothing today). Matches the generator's 28 + 3 + 1. No narrowing: every `KEEP_TOP_LEVEL` directory is in the domain.

**2d. Live inclusion control.** Suffix `116436x`, confirmed absent (`rg -uu -F -l 116436x .` exit 1, no output). Created untracked `site/web/app/plugins/section-editor-kit/includes/ZzEvalProbe116436x.php`.

Run 1, `npm run check:package -- --channel=wporg`, exit 1:

```
PASS main-file
PASS no-source-maps
PASS no-dev-cruft
PASS no-symlinks
PASS vendor-no-dev
PASS vendor-tree
PASS premium-denylist
PASS placeholder-urls
PASS updater
PASS source-parity
FAIL inclusion
  includes/ZzEvalProbe116436x.php: PHP file in the plugin source (NOT tracked by git (untracked or ignored)) that the wporg build would ship, absent from the artifact
PASS freshness
FAILED rules: inclusion
```

Probe deleted; `git status --porcelain -- site/web/app/plugins/section-editor-kit` printed nothing. Run 2, same command, exit 0, last line `OK: every rule passed`. `package:free` was not run while the probe existed.

**2e. Subprocess sweep.** `rg -n -F -e 'exec(' -e 'execSync(' -e 'execFileSync(' -e 'shell: true' -e 'shell:true' scripts/check-package.mjs` hits only the header comment (`:239`, `:241`). The two call sites are `execFileAsync('git', [... 'ls-files' ...])` (`:1714`) and `execFileAsync('npm', ['run','build:free'])` (`:1740`), both in `main()` with args arrays and `maxBuffer`; neither is new, and neither is inside a pure rule.

## Phase 3: Qualitative review

- Header component table (`check-package.mjs:36-65`): assigns regenerated `dist/` (freshness), copied files (source-parity, plus inclusion for untracked), generated `composer.json` (source-parity), sek-core `src` (source-parity and vendor-tree), the `vendor/` file set, Composer's loader and `vendor/bin/` (vendor-tree), third-party package content ("none, by design", with the rules that partly judge it), and absence rules. Every entry names a rule that runs in this gate. The unread classes of both rules and the accepted `eval()` gap are stated with reasons, and each has a probe test.
- Expected sets: package set, `bin` names and `autoload.files` come from the lock via `productionPackages`; the namespace set from `installed.json` install paths; the classmap coverage from `declaredSymbols` over `includes/` and the sek-core src; the inclusion domain from `KEEP_TOP_LEVEL`, `channelRules` and `isHardExcluded`. No package name is hard-coded in the script (`rg` over non-comment lines: none). `COMPOSER_VENDOR_FILES` is a free-owned constant of Composer's twelve output names (a fixed Composer contract, not a copy of today's listing of packages), pinned by a test.
- Purity and errors: `ruleVendorTree` and `compareInclusion` use filesystem reads only. Absent `productionPackages`, an unknown channel and a missing plugin dir return `error` results (tests assert them); `exitCodeFor` maps any `error` to 2 ahead of 1.
- `commands.json` `notes.check-package`: now says nine inspectPackage rules (named) plus three CLI rules (source-parity, inclusion, freshness), matching `RULE_NAMES` and `CLI_RULE_NAMES`; JSON valid (it loaded).
- Existing tests: the removed lines are the old minimal `cleanTree()` vendor fixtures (`vendor/foo/bar`, `vendor/opis/string/.editorconfig`, bare installed.json) now replaced by a realistic lock-conformant tree; the three `vendor-no-dev` cases (dev, `dev-package-names`) now edit `installed.json` in place and still expect `vendor-no-dev` alone; the dev-package, missing installed.json and sek-core cases now also expect `vendor-tree` (a documented co-fire); the updater class plants declare a class so they expect `vendor-tree` as well, and the Updater cases map their class via `addMappedClass`; `CLI_RULE_NAMES` now expects `['source-parity','inclusion','freshness']`. Each edit is forced by the realistic tree or the new rule; none weakens an assertion.
- `scripts/prefix-rename/allowlist.yaml:71` pointer `174` to `295`: correct, `const SEK_CORE_SRC_DIR` is at line 295. Outside the prompt's file list but required to keep `check-prefix-sweep.test.ts` green; generator declared it as D1. Same recurring trap as psl-3-1; accepted.

## Findings

- F1 (Medium, baseline, not the diff): the first full `npm run test -- --run` exited 1 with 2 unhandled `window is not defined` errors from `src/editor/bootstrap.test.tsx` (timers in `ValidationContext` and `WordPressProvider` outliving jsdom teardown). It did not recur in the file alone or in a second full run (exit 0). The generator's own run reported a clean exit 0. An intermittent teardown race in an untouched test file; the maker may want a task for it, since `test-failures-never-out-of-scope` applies to a red suite on any run.
- No High or Medium finding against the psl-3-2 diff.

## Verdict

pass (iteration 1). Type-check, lint and test pass (test on re-run, with F1 recorded as an unrelated flake), `release:free` passes with both new rules `PASS` in both channels, both ZIP shas equal psl-3-1's, all 15 mutants and the live inclusion control behave as expected with the co-firing documented, the domain matches the generator's, and no Pro dependency or new subprocess call site exists.
