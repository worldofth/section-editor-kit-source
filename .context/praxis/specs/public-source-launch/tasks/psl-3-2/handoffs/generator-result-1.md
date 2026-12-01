github_zip_sha256: 400a08b003abf8bb1eb10e17b41f95876dee600682a48f83da9755d7a3812aff
wporg_zip_sha256: 0b9781b81916118a498124010fd73b0c80cef738011bcf91721ae2695a285955
equal_to_psl_3_1: yes, both (a checker change ships no byte)
live_inclusion_control: run 1 exit 1 (inclusion fails alone, names the probe, says untracked); run 2 exit 0
gate_result: pass

# psl-3-2 generator result (iteration 1)

## Predecessor note (psl-3-1, read live)

I read `tasks/psl-3-1/handoffs/generator-result-1.md`, `evaluator-result-1.md` (verdict pass) and `progress/session-016.md`, then the live `scripts/check-package.mjs` and `scripts/package-free.mjs`. What psl-3-1 built matches the prompt's expectation: `channelRules(channel)`, `KEEP_TOP_LEVEL`, `isHardExcluded`, `declaredSymbols` and `filterKeptForChannel` are exported, and `inspectPackage(dir, { channel, … })` and `compareSource(…, rules)` take the channel. `channelRules` already had every field I needed (`excludedRelPrefixes`), so no `decision: needed` was required and `package-free.mjs` is untouched.

psl-3-1's Deviations section, quoted:

> D1: I changed one line outside the prompt's file list. In `scripts/prefix-rename/allowlist.yaml:71`, the `sek-core-tooling-names` rule's `example:` pointer went from `scripts/check-package.mjs:90` to `scripts/check-package.mjs:174`. [...] pre_approved: false. [...] budget_counted: true

Effect on this task: the same trap fired again. `allowlist.yaml` holds a line-number pointer into `scripts/check-package.mjs` (`SEK_CORE_SRC_DIR`), and `check-prefix-sweep.test.ts` reads the working-tree line. My header and new code moved `const SEK_CORE_SRC_DIR` from line 174 to line 295, so I repointed that one `example:` line, as psl-3-1 did (my D1 below). The pattern is unchanged (`\bSEK_CORE_\w+`), only the line number follows.

Other psl-3-1 facts used: `classifyTrackedPaths(tracked).kept` is what `compareSource` consumes; the CLI already runs `git ls-files`, so `inclusion` reuses that tracked list and adds no subprocess; the reference shas (github `400a08b0…`, wporg `0b9781b8…`) are the parity target.

## What was implemented

Two rules in `scripts/check-package.mjs`, closing go-live follow-up W-4 (spec D16).

**(a) `vendor-tree`**, a pure rule in `inspectPackage` (`RULE_NAMES` is now nine rules, placed after `vendor-no-dev`; function `ruleVendorTree`, exported). It judges everything under `vendor/` that no other rule reads:

- File set: `vendor/` holds exactly `autoload.php`, `composer/`, `bin/` (only when the lock needs it) and one directory per vendor namespace of the installed packages. Each namespace directory holds exactly its installed packages. `vendor/composer/` holds exactly Composer's twelve output files (`COMPOSER_VENDOR_FILES`, a free-owned constant, all regular files). `vendor/bin/` holds exactly the proxies the lock implies.
- Package set: `installed.json`'s package set equals the lock's production packages and every install path exists. I also compare each installed package's `autoload.files` with the lock's, so a tampered `installed.json` cannot legitimise a planted files-map entry.
- What the loader loads (Pro's choice (i), a pure read): every `require`/`include` in `vendor/autoload.php`, `vendor/composer/*.php` and the bin proxies loads only a Composer file or `$file`. Both files maps (`autoload_files.php`, `autoload_static.php $files`) equal the installed packages' `autoload.files` (plus the root `composer.json`'s). Every path the maps name exists under `includes/`, `vendor/composer/` or an installed package. The two classmaps are equal and cover every class declared under `includes/` and under `vendor/section-editor-kit/sek-core/src/`. The loader suffix agrees across the three files.
- Authority: the plugin's `composer.lock`. The CLI reads `lock.packages` and passes `options.productionPackages` (`[{ name, bin, autoloadFiles }]`) beside `devPackageNames`. If the option is absent (or the lock is unreadable) the rule reports `error` (exit 2), never a silent pass.
- `vendor/bin/` derivation: `bin/` exists exactly when a production package in the lock has a `bin` entry; Composer then writes one proxy per entry, named for the entry's basename. In the real lock only `symfony/yaml` has one (`Resources/bin/yaml-lint`), giving `vendor/bin/yaml-lint`. Each proxy's `include` statements must load only `<package install dir>/<bin entry>` (both forms the real proxy uses).
- Nothing imported from `check-package-pro.mjs`: the mask, include scanner, map parser and set-diff helpers are free-owned copies. Pro is untouched.
- Per channel: the wporg artifact lacks `includes/Updater/`; a classmap entry naming an Updater class there points at a path that is not in the artifact, which the "every path the maps name exists" check already fails (probed in the test, and said so in the header).
- The accepted gap, stated in the header as Pro's is: PHP inside Composer's own files that loads nothing (an `eval()` in `autoload_real.php`) passes. It has a probe with the expected outcome "none: accepted gap".

**(b) `inclusion`**, a CLI rule beside `source-parity` (`CLI_RULE_NAMES = ['source-parity', 'inclusion', 'freshness']`), as two exported pure functions:

- `inclusionDomain(pluginDir, rules)`: every `*.php` file under each `KEEP_TOP_LEVEL` directory plus the root main file, walked ON DISK (counted whether git tracks, ignores or neither), minus `rules.excludedRelPrefixes` and minus `isHardExcluded` paths.
- `compareInclusion(artifactDir, pluginDir, channel, { tracked })`: each domain file must exist in the artifact (present in any form; a symlink is `no-symlinks`' and `source-parity`'s to name). A miss names the file and whether git tracks it (`tracked by git` / `NOT tracked by git (untracked or ignored)` / `tracking unknown` when no set is passed). An unknown channel or missing plugin dir is an `error` result. The function reads the filesystem only; the CLI passes the tracked list from its existing `git ls-files`.
- CLI wiring: the git-failure path now emits an `error` for both `source-parity` and `inclusion`.

**Domain member counts (live tree, `node smoke.mjs`):** 32 files = `includes/` 28, `starter/` 3, the main file 1; `assets/`, `configs/`, `schemas/`, `languages/`, `demo-content/` 0. Same as at task creation. I did not narrow the domain: every `KEEP_TOP_LEVEL` directory is in it, and a planted PHP file in each of the five empty ones is caught (test).

**Header** (`scripts/check-package.mjs` lines 36 to 235): the component table, both rules' scan domains, the unread classes with reasons, the accepted gap, and the new co-firing pairs. The component table:

| Assembled component | Rule that covers it in this gate |
|---|---|
| regenerated `dist/` | freshness |
| copied PHP, assets, configs, schemas, languages, demo content, starter, readme, main file | source-parity (tracked kept set) |
| the same PHP files when git does not track them | inclusion (on-disk domain) |
| generated root `composer.json` | source-parity |
| vendored first-party sek-core `src` | source-parity (byte parity) and vendor-tree (its classes are in the classmap) |
| `vendor/` file set (autoload.php, composer/, bin/, one directory per installed package) | vendor-tree |
| Composer's loader (`vendor/autoload.php`, `vendor/composer/*`) | vendor-tree (file set, what the loader loads, map paths, classmaps, suffix) and vendor-no-dev (installed.json) |
| `vendor/bin/` proxies | vendor-tree (file set, what each loads) |
| third-party package contents | none, by design (Composer `--no-dev` install from the lock); vendor-no-dev, no-symlinks, and in wporg the updater scan judge parts of it |
| absence of Pro, source maps, dev files, placeholder URLs | premium-denylist, no-source-maps, no-dev-cruft, placeholder-urls |

Unread classes of `vendor-tree`, each probed: an installed package directory's contents (PHP or non-PHP planted inside `vendor/symfony/yaml/`), the non-loading PHP of bin proxies beyond their includes, Composer's own copied files beyond what they load, plus the accepted `eval()` gap. Unread classes of `inclusion`, each probed: non-PHP files; `.inc`; strip-listed `tests/ bin/ cli/ docs/` PHP; PHP outside every `KEEP_TOP_LEVEL` directory; `vendor/` and `dist/` (generated, judged elsewhere); a symlink stand-in (counted present).

Co-firing pairs documented in the header: a dev or non-lock package fails `vendor-no-dev` and `vendor-tree`; a missing or symlinked `sek-core/src` fails `vendor-no-dev` and `vendor-tree` (plus `no-symlinks` for a link); an untracked `includes/Foo.php` absent from the artifact fails `inclusion` alone; a tracked file deleted from the artifact fails `inclusion` and `source-parity` (and `vendor-tree` if it declares a class); a file added only to the artifact fails `source-parity` alone; an unmapped class under `sek-core/src` fails `vendor-tree` and `source-parity`.

## Files changed

- `/data/projects/wp-component-editor/scripts/check-package.mjs`: the two rules, imports (`declaredSymbols`, `isHardExcluded`, `KEEP_TOP_LEVEL` from `package-free.mjs`), `RULE_NAMES`/`CLI_RULE_NAMES`, `inspectPackage` wiring and docs, CLI wiring (lock packages, `inclusion`), header.
- `/data/projects/wp-component-editor/scripts/check-package.test.ts`: realistic vendor tree in `cleanTree()` (`plantVendor`, `composerFiles`, `PROD_PACKAGES`), helpers `mutate`, `editInstalled`, `addMappedClass`, 68 new tests, 13 existing tests re-pointed to the new co-fires (listed under Tests).
- `/data/projects/wp-component-editor/.context/praxis/config/commands.json`: `notes.check-package` prose (nine plus three rules, the two new rules described; key names unchanged; JSON re-validated).
- `/data/projects/wp-component-editor/scripts/prefix-rename/allowlist.yaml`: one `example:` pointer, `scripts/check-package.mjs:174` to `:295` (D1).
- `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-3-2/handoffs/generator-result-1.md` and `process-reflection-generator.md`.

Not touched: `package-free.mjs`, `check-package-pro.mjs`, the plugin, `operations/`. No new file under a shipped tree, so no `git add -N`.

## Tests

`scripts/check-package.test.ts`: 261 tests (193 before, 68 new: 40 `vendor-tree`, 28 `inclusion`). Full suite: 135 files, 2639 tests (2571 before), all passing. Every mutant below is its own `it`; each asserts exactly which rules fire (`expectOnlyFailing`) and, for `vendor-tree`, the exact hit text. The mutated line is the `mutate(root, file, from, to)` call's `to` argument in the test (and `mutate` throws when `from` is absent, so no mutant is a silent no-op).

**vendor-tree** (all fail `vendor-tree` alone unless noted):
- extra directory `vendor/acme/evil/Evil.php`: `vendor/acme: unexpected`
- extra file `vendor/evil.php`: `vendor/evil.php: unexpected`
- extra package dir `vendor/opis/evil/`: `vendor/opis/evil: unexpected`
- missing package dir `vendor/opis/string/`: `…install path of opis/string is missing…` and `vendor/opis/string: missing`
- extra file `vendor/composer/evil.php`: `vendor/composer/evil.php: unexpected`
- missing `vendor/composer/platform_check.php`: `vendor/composer/platform_check.php: missing`
- `vendor/composer/LICENSE` a directory: `vendor/composer/LICENSE: not a regular file`
- missing `vendor/autoload.php`: `vendor/autoload.php: missing or not a regular file` (plus the set diff)
- missing `vendor/bin/yaml-lint`: `vendor/bin/yaml-lint: missing`
- extra `vendor/bin/evil`: `vendor/bin/evil: unexpected`
- proxy final line `return include __DIR__ . '/..'.'/opis/string/.editorconfig';`: `vendor/bin/yaml-lint:N: loads … (a bin proxy may load only vendor/symfony/yaml/Resources/bin/yaml-lint)`
- lock with no `bin` entries but `vendor/bin/` present: `vendor/bin: unexpected`
- installed.json `acme/extra` not in the lock: `…installed.json: package acme/extra: unexpected`
- lock package `opis/string` dropped from installed.json: `package opis/string: missing`, `vendor/opis/string: unexpected`
- install path `../../includes`: `has install-path "../../includes", not vendor/<vendor>/<package>`
- installed `autoload.files` `["function.php","evil.php"]` against the lock's `["function.php"]`: first hit names both
- `require_once __DIR__ . '/evil.php';` in `vendor/autoload.php`: `vendor/autoload.php:N: loads __DIR__.'/evil.php' (Composer's loader may load only its own vendor/composer/ files…`
- `include __DIR__ . '/../../includes/Thing.php';` in `autoload_real.php`: `autoload_real.php:N: loads __DIR__.'/../../includes/Thing.php'`
- extra `'abc' => $vendorDir . '/opis/string/.editorconfig',` in `autoload_files.php`: `autoload_files.php: entry vendor/opis/string/.editorconfig: unexpected`
- the same entry in `autoload_static.php $files`: `autoload_static.php $files: entry …: unexpected`
- `deprecation-contracts` entry removed from `autoload_files.php`: `entry vendor/symfony/deprecation-contracts/function.php: missing`
- root `composer.json` `autoload.files: ['includes/boot.php']`: `entry includes/boot.php: missing` in both maps
- classmap row `'Ghost' => $baseDir . '/includes/Ghost.php',` in both classmaps: two `names includes/Ghost.php, which is not in the artifact`
- classmap row `'Stray' => $baseDir . '/readme.txt',` in both: two `…outside includes/, vendor/composer/ and the installed packages`
- static `Thing` re-pointed to `includes/Other.php`: `autoload_static.php $classMap: Thing does not match autoload_classmap.php`
- `'Thing2'` row in `autoload_classmap.php` only: `$classMap: Thing2 does not match autoload_classmap.php`
- `includes/Extra.php` declaring `SEKEditor\Extra`, unmapped: `SEKEditor\Extra (includes/Extra.php) is not mapped to its file (the classmap is authoritative)`
- `sek-core/src/More.php` declaring `SEKEditor\Core\More`, unmapped: `SEKEditor\Core\More (vendor/section-editor-kit/sek-core/src/More.php) is not mapped…`
- both classmaps map `Thing` to `includes/Other.php`: `Thing (includes/Thing.php) is not mapped to its file…`
- `autoload.php` names `ComposerAutoloaderInitffffffffffffffffffffffffffffffff::getLoader()`: `vendor/composer: the loader suffix differs or is missing (vendor/autoload.php: ffff…;`
- `array($baseDir . getenv('EVIL'))` in `autoload_psr4.php`: `autoload_psr4.php:N: a path expression vendor-tree does not recognise`
- wporg classmap rows for `includes/Updater/GitHubUpdater.php` (file not shipped): two `…which is not in the artifact`
- github, the same class mapped and the file shipped: passes
- accepted gap, `eval('$x = 1;');` before `return $loader;` in `autoload_real.php`: passes every rule
- unread class, `vendor/symfony/yaml/Evil.php` (PHP) planted in a package dir: passes
- unread class, `vendor/opis/json-schema/payload.bin` planted in a package dir: passes
- unread class, a symlink `vendor/opis/string/link.txt`: fails `no-symlinks` only
- plus: the clean tree passes for both channels; the twelve-file constant matches the generator; absent `productionPackages` gives `error` and exit 2.

**inclusion** (each asserts exact hit text and the co-firing against `compareSource` where relevant):
- untracked `includes/Foo.php` absent from the artifact: `inclusion` alone (source-parity passes)
- tracked `includes/AdminPages.php` deleted from the artifact: `inclusion` and `source-parity` both fail, hits as quoted in the header
- missing nested `includes/Sub/Deep.php`; missing `starter/templates/page.php`; missing main file
- untracked `<dir>/Probe.php` for each of `assets`, `configs`, `schemas`, `languages`, `demo-content`
- ignored dev file `includes/Scratch.php`: fails `inclusion` (the Block A "dirty plugin path" case)
- no tracked set: wording `tracking unknown`
- wporg with a source `includes/Updater/GitHubUpdater.php` absent from the artifact: passes (excluded by `channelRules`); github with the same absent: fails; github carrying it: passes
- hard-excluded `includes/node_modules/dep/index.php` and `includes/.gitscratch.php`: pass
- file added to the artifact only: `source-parity` alone
- unread classes, each passing: `tests/Unit/ThingTest.php`, `bin/install.php`, `cli/run.php`, `docs/example.php` (strip-listed), untracked `starter/new.yml` and `includes/legacy.inc` (non-PHP), untracked `extras/Foo.php` (outside every kept dir)
- a symlinked artifact file counts present (source-parity names it)
- domain test: PHP in every kept directory is a member; `vendor/`, `dist/` and non-PHP are not
- unknown channel and missing plugin dir: `error`, exit 2.

**Existing cases re-pointed** (documented co-firing, not weakened): the three `vendor-no-dev` cases that rewrote `installed.json` now edit it in place (`editInstalled`), so `dev` and `dev-package-names` still fail `vendor-no-dev` alone; the dev-package, missing-`installed.json`, missing `sek-core/src` and the two symlinked-`sek-core` cases now expect `vendor-tree` as a second failing rule. The two pattern-3 updater plants declare a class, so they expect `vendor-tree` too (`declaresClass`); the `includes/Updater/` and github cases map their class through `addMappedClass`, so only the rule under test fires. The `vendor/foo/bar` fixture became the real `vendor/opis/json-schema`, and the `acme/lib` third-party plant became `vendor/opis/string/src/`. The channel-less case passes `productionPackages` so only the two channel rules error. `CLI_RULE_NAMES` is asserted as `['source-parity', 'inclusion', 'freshness']`.

**Code-level mutants of the checker** (each applied with `perl \Q…\E`, the mutated line quoted with `rg -n -F` before the run, restored from a `cp -p` backup and confirmed with `cmp`):
- M1 `scripts/check-package.mjs:921 const CLASSMAP_COVERED_DIRS = Object.freeze(['includes'])` (sek-core dropped from the coverage dirs): 1 test failed (the sek-core class case)
- M2 `:1013 new Set(['autoload.php', 'composer', ...[], ...namespaces.keys()]),` (bin never expected): 152 failed
- M3 `:990 if (false && JSON.stringify([...files].sort()) !== …` (lock autoload.files compare off): 1 failed
- M4 `:1525 .filter((rel) => !rules.excludedRelPrefixes.some((prefix) => rel.startsWith(prefix)) && true)` (hard-exclude off): 2 failed
- M5 `:1525 .filter((rel) => true && !isHardExcluded(rel))` (excluded prefixes off): 1 failed
- M6 `:1552 if (true) continue` (every file counted present): 13 failed
- M7 `:1513 for (const top of ['includes']) {` (domain narrowed to includes/): 8 failed
- M8 `:1091 if (false && new Set(suffixes.values()).size !== 1 || …` (suffix equality off): 1 failed

## The live inclusion control (Gate 3), verbatim

Probe `site/web/app/plugins/section-editor-kit/includes/ZzInclusionProbe2072030586.php` (`<?php`, namespace `SEKEditor`, an empty class), untracked, artifact unchanged.

Run 1, `npm run check:package -- --channel=wporg`, exit 1:

```
FAIL inclusion
  includes/ZzInclusionProbe2072030586.php: PHP file in the plugin source (NOT tracked by git (untracked or ignored)) that the wporg build would ship, absent from the artifact
FAILED rules: inclusion
```

Only `inclusion` failed (`source-parity` and `vendor-tree` passed). I deleted the probe; `git status --porcelain -- site/web/app/plugins/section-editor-kit` printed nothing (exit 0). Run 2, same command, exit 0:

```
PASS inclusion
OK: every rule passed
```

`package:free` never ran while the probe existed.

## Dry-run inventory (Gate 4)

The new rules have no allowlist. I ran every rule on both real artifacts with `tierBAllowlist` and `placeholderAllowlist` emptied (`dry.mjs`):

- `vendor-tree`: pass, 0 hits, both channels (7 production packages; `bin` entries: `symfony/yaml` `Resources/bin/yaml-lint`).
- `inclusion`: pass, 0 hits, both channels (domain 32 files).
- `updater`, `main-file`, `no-source-maps`, `no-dev-cruft`, `no-symlinks`, `vendor-no-dev`: pass, 0 hits.
- `premium-denylist` 1 hit and `placeholder-urls` 2 hits appear only because I emptied their pre-existing allowlists (`TIER_B_ALLOWLIST` 1 entry, `PLACEHOLDER_ALLOWLIST` 2 entries, all already reviewed and in the committed checker). Neither belongs to the new rules, and the same artifacts pass with the real allowlists (`release:free` below).

No unexplained hit, so no stop.

## ZIP sha256s against psl-3-1

`npm run release:free` (all four steps), exit 0, both channels `OK: every rule passed`, `vendor-tree` and `inclusion` `PASS` in each:

| Channel | This task | psl-3-1 |
|---|---|---|
| github | `400a08b003abf8bb1eb10e17b41f95876dee600682a48f83da9755d7a3812aff` | `400a08b003abf8bb1eb10e17b41f95876dee600682a48f83da9755d7a3812aff` |
| wporg | `0b9781b81916118a498124010fd73b0c80cef738011bcf91721ae2695a285955` | `0b9781b81916118a498124010fd73b0c80cef738011bcf91721ae2695a285955` |

`sha256sum` of both ZIPs agrees with the `zip:` lines printed by the packager. Equal: a checker change ships no byte.

## Gates

All run sequentially from `/data/projects/wp-component-editor/`, one at a time; no two of `package:free`, `check:package`, `release:free`, `release:pro` or `plugin-check.sh` ran together. The free stack was already up.

| # | Command | Exit | Result |
|---|---|---|---|
| — | `npm run type-check` (right after the first test-file edit, before any build; and again after each test block) | 0 | clean (one TS6133 unused-import report between two edits, fixed by the next edit) |
| 1 | `npm run type-check` | 0 | clean |
| 1 | `npm run lint` | 0 | clean |
| 1 | `npm run test -- --run` | 0 | 135 files, 2639 tests passed (`check-package.test.ts` 261) |
| 2 | `npm run release:free` | 0 | github and wporg `OK: every rule passed`; `vendor-tree` and `inclusion` `PASS` for both; shas equal psl-3-1's |
| 3 | `npm run check:package -- --channel=wporg` with the untracked probe | 1 | `FAIL inclusion`, probe named, untracked (verbatim above) |
| 3 | `git status --porcelain -- site/web/app/plugins/section-editor-kit` after deleting the probe | 0 | empty |
| 3 | `npm run check:package -- --channel=wporg` | 0 | `OK: every rule passed` |
| 4 | dry-run inventory over both real artifacts | 0 | zero hits for the new rules |
| — | code-level mutants M1 to M8, each restored and `cmp`-confirmed | — | each failed at least one test |
| 5 | `git status --porcelain` | 0 | only `.context/praxis/config/commands.json`, `scripts/check-package.mjs`, `scripts/check-package.test.ts`, `scripts/prefix-rename/allowlist.yaml`, plus this task's `handoffs/` |
| — | `rg -n -F` for `exec(`, `execSync(`, `execFileSync(`, `shell: true`, `shell:true` over `scripts/check-package.mjs` | — | hits only in the header comment (`:239`, `:241`) |

## Acceptance Reasoning

Items from `node-build-script.md` § Acceptance Reasoning that apply to a checker, and "not applicable" with a reason for the build-only ones.

- **Source enumeration.** `inclusion` enumerates the plugin source with a filesystem walk of each `KEEP_TOP_LEVEL` directory (`walk()` is lstat-based) on purpose: it exists because `git ls-files` hides untracked files. The hard-exclude set is `isHardExcluded` imported from the packager. The tracked set that words the hit comes from the existing `git ls-files -z -- site/web/app/plugins/section-editor-kit` call (`execFileAsync`, `maxBuffer` 32 MB). Absence of the hard-excluded names from the artifact is already asserted by `no-dev-cruft`.
- **Build input set.** Not applicable: this task changes the release checker only; it changes no bundler or Tailwind input. The two ZIP shas equalling psl-3-1's are the proof that no shipped byte moved.
- **Subprocess discipline.** No subprocess call site was added. The checker still has exactly two, both in `main()`: `git ls-files` (`:1158` area) and `npm run build:free`, each `execFileAsync` with an args array, no shell, `maxBuffer: MAX_BUFFER` (32 MB). The four-pattern header comment is unchanged in place and now says psl-3-2 added none. The five-pattern `rg -F` sweep hits only that comment.
- **Throwaway-copy isolation.** Not applicable: the checker is read-only apart from the existing freshness rebuild of the gitignored `FREE/dist`. The live control proved the plugin tree stays clean: `git status --porcelain -- site/web/app/plugins/section-editor-kit` was empty after the probe was deleted.
- **Artefact gitignore and idempotence.** `build/` is unchanged and ignored; this task's one `release:free` run reproduced psl-3-1's two recorded shas, which were themselves idempotent across two runs.
- **Build hook, standalone entry, Docker activation.** Not applicable: no framework hook, the entry-point guard (`pathToFileURL`) is untouched and `npm run check:package` fires it (the live control ran it), and no artifact activation is in this task's scope.
- **Paired checker shape.**
  - Pure rule-per-result core: `ruleVendorTree` and `compareInclusion` return `{name, status, hits, allowlisted}`; an absent lock list, an unknown channel and a missing plugin dir are `error` results, not exceptions; `exitCodeFor` already maps 2 over 1.
  - Positional artifact dir kept; the tests mutate scratch trees, never `build/`.
  - The generator's own lists are reused (`KEEP_TOP_LEVEL`, `isHardExcluded`, `channelRules`, `declaredSymbols`); no second copy of the keep, strip or exclusion lists.
  - Co-firing is documented in the header and asserted in tests.
  - Both scope rules: (a) each rule's scan domain and unread classes are listed with reasons and a planted probe each (above); (b) the component table assigns the `vendor/` file set, Composer's loader, `vendor/bin/` and the sek-core classes to `vendor-tree`, and the on-disk PHP files to `inclusion`, both in this gate, not to a packager assertion.
  - Unread-class probes: every unread class and the accepted `eval()` gap has a test with its expected outcome.
  - Dry-run inventory recorded above.
- **Derivations of the expected sets.** Package set and `bin` names from `composer.lock` `packages` (name, `bin`, `autoload.files`), read by the CLI; the `vendor/` namespace set from `installed.json` install paths; Composer's twelve file names from the live artifact (`vendor/composer/` listing) and Pro's equal list, kept as a free constant with a test pinning it to the fixture generator; the classmap coverage dirs from `declaredSymbols` over `includes/` and `SEK_CORE_ARTIFACT_SRC`.

## Deviations

- D1: I changed one line outside the prompt's file list: `scripts/prefix-rename/allowlist.yaml`, the `sek-core-tooling-names` rule's `example:` pointer, `scripts/check-package.mjs:174` to `:295`. The new header and rules moved `const SEK_CORE_SRC_DIR = …` from line 174 to 295, and `check-prefix-sweep.test.ts` reads the working-tree line, so leaving it would have turned the full suite red (lesson `test-failures-never-out-of-scope`). The pattern, reason and value are unchanged. This is the same follow-up psl-3-1 recorded as its D1. A line-content anchor in the allowlist would stop this recurring; I did not redesign it here.
  - pre_approved: false (the Boundaries list names only `check-package.mjs`, `check-package.test.ts`, `commands.json` and `handoffs/`)
  - budget_counted: true

## Lessons applied

- `git-listed-packagers-ship-only-tracked-files`: `inclusion` is the gate-side remedy the lesson's validation names. Its domain is walked on disk so a file git does not track is no longer invisible, and the live control (Gate 3) is exactly the lesson's failure: an untracked `includes/` PHP file absent from the artifact, which `release:free` and `source-parity` did not see, now fails `inclusion` alone with exit 1.
- `enumerate-then-reconcile-for-completeness-contracts` (gate-scope facet): before finalising each rule I listed the artifact classes it does not read and put them in the header with reasons (for `vendor-tree`: package contents, bin proxy non-loading PHP, Composer's copied files; for `inclusion`: non-PHP, `.inc`, strip-listed dirs, PHP outside the kept dirs, `vendor/` and `dist/`, symlinks). Each has a planted probe with its expected outcome. The domain counts came from the live tree (32 files), and the "which rule covers each assembled component" table names only rules that run in this gate.
- `one-mutant-per-asserted-attribute`: 40 `vendor-tree` and 28 `inclusion` tests, each mutant its own `it` with exact failing rules and hit text; the mutated line is the `mutate(...)` argument in the test, and `mutate` throws on a no-op. Eight code-level mutants each quoted with `rg -n -F` before the run and each restored with `cmp`. Inside one `it`, no second `expect` depends on a first that a combined mutant would trip first (the two-file mutants, such as the Ghost classmap row, assert both hits).
