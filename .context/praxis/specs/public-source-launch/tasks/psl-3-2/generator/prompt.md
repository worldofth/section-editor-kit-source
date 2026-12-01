# Generator: psl-3-2 — Go-live W-4: free vendor-tree rule and includes/ inclusion rule in check-package, per channel

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator adding two rules to the free plugin's release gate, `scripts/check-package.mjs`, so that two gaps the go-live spec left open close before the next free release. Follow `.context/praxis/templates/generator/node-build-script.md` § Paired Release-Gate Checker Shape (pure rule-per-result core, exit-code mapping, positional artifact dir, documented co-firing, both scope rules, the Unread-class probes bullet), § Acceptance Reasoning (the items that apply to a checker; say "not applicable" with a reason for the build-only items) and § What You Do NOT Do. You run the task's gates yourself, sequentially, and record them in a `## Gates` section (the release-gate exception in `.context/praxis/templates/generator/general.md` § Boundaries); the evaluator re-runs everything.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`. Shorthand: `FREE` = `site/web/app/plugins/section-editor-kit`.

## Why this task exists

Spec D16 folds go-live follow-up W-4 into the 1.0.1 release. `.context/praxis/specs/archive/go-live/follow-up.md` § W-4 (`:31-35`): "in `scripts/check-package.mjs`, add (a) a `vendor-tree` rule (free `vendor/` is judged only by `vendor-no-dev` and no-symlinks; gl-2-review M1 fixed the same posture in the Pro gate), and (b) an inclusion check that fails when a tracked-or-untracked PHP file under `includes/` is absent from the artifact (lesson `git-listed-packagers-ship-only-tracked-files`; gl-4-6's `SvgPathResolver.php` passed `release:free` and `plugin-check` while untracked)."

Both gaps are scope gaps, not rule bugs (lesson `enumerate-then-reconcile-for-completeness-contracts`, gate-scope facet): the checker judges a positional copy, so Composer's generated loader and the `vendor/` file set are components only a gate rule can cover (`node-build-script.md` scope rule (b)); and `source-parity` derives its expected set from `git ls-files`, so a file git does not track is invisible to it in both directions.

## Predecessor output: read live before you plan

Glob `.context/praxis/specs/public-source-launch/tasks/psl-3-1/handoffs/generator-result-*.md` and read the highest number, the newest `evaluator-result-*.md`, and psl-3-1's progress session (lesson `handoff-runtime-read`). psl-3-1 made the packager and the checker channel-aware. Plan on what it **actually built**, read from its handoff and the live files, not on this prompt. What the plan expected, to compare against:

- `channelRules(channel)` exported from `scripts/package-free.mjs`, with `excludedRelPrefixes` (`wporg`: `['includes/Updater/']`), `headerLine`, `requiredPaths` (empty for both channels until psl-3-4) and `forbidUpdaterPatterns`;
- `check-package.mjs` takes a required `--channel=<github|wporg>`, defaults its artifact dir to `build/<channel>/section-editor-kit`, and gained an `updater` rule; `inspectPackage(dir, { channel, … })`;
- `release:free` runs package and check for `github`, then for `wporg`.

Quote psl-3-1's Deviations section in your handoff's predecessor note and say how each one changes your work. Read the current state of every file below before changing it; locate by identifier.

## Read first (runtime-read list)

- `scripts/check-package.mjs` as psl-3-1 left it: the header (rule list, scan domains, co-firing notes), `RULE_NAMES`/`CLI_RULE_NAMES`, `inspectPackage`, `compareSource`, `main()`.
- `scripts/package-free.mjs`: `channelRules`, `KEEP_TOP_LEVEL`, `STRIP_TOP_LEVEL`, `classifyTrackedPaths`, `assertVendor` and `checkClassmap` (what the packager checks at install time, which never runs against a positional copy).
- **The reference rule:** `scripts/check-package-pro.mjs`, its header (`:20-60`: the component table and the vendor-tree content-check choice (i) and its accepted gap) and `ruleVendorTree` (`:467-628` at task creation), `COMPOSER_VENDOR_FILES` (`:339-352`), `COMPOSER_MAP_FILES`, and `.context/praxis/config/commands.json` → `notes.check-package-pro` (the vendor-tree paragraph). Read it to learn the checks; **do not import from it**. `check-package-pro.mjs` is a Pro script, which spec D12 excludes from the public source export, and the free checker must keep working in a checkout with Pro deleted (spec Requirements, Source split). Write the free rule in `check-package.mjs`. Leave `check-package-pro.mjs` untouched (maker-approved scope, 2026-11-26).
- `scripts/check-package.test.ts` (helpers `scratch()`, `put()`, `cleanTree()`, `inspect()`; `cleanTree()` today plants a minimal `vendor/` that a strict vendor-tree rule will reject, so the helper must grow a realistic vendor tree).
- The real free artifact after `npm run release:free`: `build/wporg/section-editor-kit/vendor/` and `build/github/section-editor-kit/vendor/`. At task creation (old layout, same content) `vendor/` held `autoload.php`, `bin/`, `composer/`, `opis/`, `section-editor-kit/`, `symfony/`; `vendor/composer/` held the same twelve files as Pro's `COMPOSER_VENDOR_FILES`; `installed.json` listed seven packages (`opis/json-schema`, `opis/string`, `opis/uri`, `section-editor-kit/sek-core`, `symfony/deprecation-contracts`, `symfony/polyfill-ctype`, `symfony/yaml`), two of them with an `autoload.files` entry. Three differences from Pro to design for: free ships `vendor/bin/` (`vendor/bin/yaml-lint`, Composer's proxy for `symfony/yaml`'s binary; `package-free.mjs`'s header explains it); free vendors the first-party `section-editor-kit/sek-core`, whose classes the authoritative classmap must cover as well as `includes/`; free has `files` autoloads. Re-read all of this at run time from the real artifact; never hard-code the package list (derive it from the plugin's `composer.lock` production packages, as Pro's rule derives `productionPackageNames`).
- `FREE/composer.json` (autoload `psr-4` `SEKEditor\\` → `includes/`) and `FREE/composer.lock`.
- `.context/praxis/lessons/git-listed-packagers-ship-only-tracked-files.md`.

## What to build

### (a) `vendor-tree` (a pure rule in `inspectPackage`, added to `RULE_NAMES`)

Judge everything under `vendor/` that no other free rule reads, in the gate itself:

- **File set.** `vendor/` holds exactly `autoload.php`, `composer/`, `bin/` (only if Composer would write it: decide from the lock, for example a production package with a `bin` entry, and state the derivation) and one directory per vendor namespace of the installed packages; each namespace directory holds exactly its package directories; `vendor/composer/` holds exactly Composer's output files (the same twelve names Pro's `COMPOSER_VENDOR_FILES` lists, kept as a free-owned constant), all regular files; `vendor/bin/` holds exactly the proxies for the lock's `bin` entries.
- **Package set.** `installed.json`'s package set equals the plugin `composer.lock`'s production packages (passed in as an option, read by the CLI, like `devPackageNames` today), and every install path exists.
- **What the loader loads** (Pro's content-check choice (i), a pure read): every `require`/`include` in `vendor/autoload.php` and `vendor/composer/*.php` loads a Composer file in `vendor/composer/` or is the `$file` fed from the maps; both `files` maps (`autoload_files.php` and `autoload_static.php`'s `$files`) equal the installed packages' `autoload.files` entries; every path the maps name exists under `includes/`, `vendor/composer/` or an installed package; the two classmaps are equal and cover every class declared under `includes/` **and** under `vendor/section-editor-kit/sek-core/src/`; the loader suffix is the same in `autoload.php`, `autoload_real.php` and `autoload_static.php`.
- **Per channel.** The `wporg` artifact lacks `includes/Updater/`; with `--classmap-authoritative`, its classmap must not name a class from a file that is not shipped (a map path that does not exist already fails the "every path exists" check; say so in the header).
- **The accepted gap**, stated in the header as Pro's is: PHP inside Composer's own files that loads nothing (an `eval()` planted in `autoload_real.php`) passes, because the rule reads what the loader loads and does not rebuild Composer's output in a container. Give it an unread-class probe with the expected outcome "none: accepted gap".

### (b) `inclusion` (a CLI rule beside `source-parity`, added to `CLI_RULE_NAMES`)

Every PHP file **on disk** in the plugin source that would ship if git tracked it must be in the artifact. Implement it as a pure, exported comparison (for example `compareInclusion(artifactDir, pluginDir, channel)`) that the CLI calls with the real plugin dir, so tests run it against scratch trees.

- **Domain, from the rule's purpose** (scope rule (a)): W-4 names `includes/`; the plan adds `starter/`. The purpose is "no PHP file that belongs to a shipped directory is silently left out", so derive the domain from the packager's own lists: every `*.php` file under each `KEEP_TOP_LEVEL` directory plus the root main file, walked on disk with every file counted whether git tracks it, ignores it or neither, minus `channelRules(channel).excludedRelPrefixes`, minus the hard-excluded paths (`isHardExcluded`). At task creation the on-disk PHP files outside `vendor/`, `tests/` and `dist/` were 28 under `includes/`, 3 under `starter/` and the main file. Record the domain's member count per top-level directory from the live tree. If you narrow the domain to `includes/` and `starter/`, justify each excluded `KEEP_TOP_LEVEL` directory in the header.
- **A file in the domain but absent from the artifact** fails, naming the file and whether git tracks it (`git ls-files --error-unmatch` is a subprocess: keep it in the CLI, or pass the tracked set in; the pure function must not shell out).
- **Co-firing**, documented in the header: an untracked `includes/Foo.php` absent from the artifact fails `inclusion` alone (it is not in the kept set, so `source-parity` passes); a tracked file deleted from the artifact fails `inclusion` and `source-parity`; a file added to the artifact only fails `source-parity`. The hidden-dev-file case (an ignored `includes/Scratch.php` the maker forgot) fails `inclusion`, which is the intended behaviour: the release runbook's Block A stops on a dirty plugin path for the same reason.

### Tests (`scripts/check-package.test.ts`)

Grow `cleanTree()` into a realistic minimal vendor tree that passes `vendor-tree` (or add a second helper, and keep the existing cases on whichever helper their rule needs). One mutant per asserted attribute (lesson `one-mutant-per-asserted-attribute`), each its own `it`, each asserting which rules fire:

- `vendor-tree`: an extra directory under `vendor/` (`vendor/acme/evil/`); an extra file at `vendor/` root; a missing package directory; an extra file in `vendor/composer/`; a missing Composer file; an `installed.json` package not in the lock and a lock package missing from `installed.json`; a `require` of a non-Composer file planted in `vendor/autoload.php`; a `files` map entry that is not a package's `autoload.files`; a classmap entry for a missing file; the two classmaps disagreeing; a class declared under `includes/` missing from the classmap; a class declared under `sek-core/src/` missing from the classmap; a mismatched loader suffix; the `eval()` in `autoload_real.php` (passes: the accepted gap);
- `inclusion`: an untracked `includes/Foo.php` absent from the artifact (fails `inclusion` only); a tracked file missing from the artifact (co-fires with `source-parity`, asserted through the CLI-level composition or two pure calls); a `starter/` PHP file missing; the `wporg` channel with a source `includes/Updater/GitHubUpdater.php` absent from the artifact (passes: excluded by `channelRules`); the `github` channel with the same file absent (fails); an `includes/` file that `isHardExcluded` matches (passes).
- Run `npm run type-check` right after editing the test file, before any build.

## Gates you run yourself (sequential)

1. `npm run type-check`, `npm run lint`, `npm run test -- --run` (whole suite).
2. `npm run release:free`: both channels `OK: every rule passed`, with `vendor-tree` and `inclusion` printed as `PASS` for each. Record both ZIP sha256s: they must equal psl-3-1's recorded `github` and `wporg` sha256s (a checker change ships no byte); a difference is a stop.
3. **A live inclusion control.** Create one untracked probe file `FREE/includes/ZzInclusionProbe<random>.php` (a random suffix you invent at run time, `<?php` plus a namespaced empty class), run `npm run check:package -- --channel=wporg` (the artifact is unchanged, so `inclusion` must fail naming the probe and say it is untracked; record the exit, 1, and the line), delete the probe, confirm `git status --porcelain -- site/web/app/plugins/section-editor-kit` is empty, and run `npm run check:package -- --channel=wporg` again (exit 0). Never run `package:free` while the probe exists. `check:package` rebuilds `FREE/dist` for its freshness rule; nothing else in the plugin is written.
4. **Dry-run inventory.** Run the new rules on both real artifacts with any allowlist emptied and record every hit before you finalise (there should be none); a hit you cannot explain is a stop.
5. `git status --porcelain`: only `scripts/check-package.mjs`, `scripts/check-package.test.ts`, `commands.json` and this task's `handoffs/`.

## Also update

- `scripts/check-package.mjs`'s header: the component table (in the shape of Pro's header: which rule covers each assembled component), the two new rules' scan domains and unread classes with reasons, the accepted gap, and the new co-firing pairs.
- `.context/praxis/config/commands.json` → `notes.check-package`: the rule count and the two rules (prose only; key names stay).

## Boundaries

- Files you may change: `scripts/check-package.mjs`, `scripts/check-package.test.ts`, `.context/praxis/config/commands.json` (`notes.check-package` prose), this task's `handoffs/`. If `channelRules` lacks a field you need, stop and record a `decision: needed` paragraph rather than editing `package-free.mjs`. Not `check-package-pro.mjs`, not the plugin, not `operations/`.
- Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`. The orchestrator owns all git operations. No sub-agents. Never run two of `package:free`, `check:package`, `release:free`, `release:pro` or `plugin-check.sh` at once.

## Lessons to apply

The task's `lessons` array is `[git-listed-packagers-ship-only-tracked-files, enumerate-then-reconcile-for-completeness-contracts, one-mutant-per-asserted-attribute]`. Read each detail file. In this task: the inclusion rule is the gate-side remedy the first lesson's validation names, and its live control is an untracked file; the gate-scope facet means every artifact class each new rule does not read is listed and probed; one mutant per check above, each with the mutated line quoted before the run.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`: psl-3-1's quoted Deviations and their effect; the files changed; both rules as built (domain, member counts per directory, derivations of the expected sets); the header's component table; the test list with totals and every mutant's failing rules; the live inclusion control's two runs verbatim; the dry-run inventory; the two ZIP sha256s against psl-3-1's; the `## Gates` section; Acceptance Reasoning; a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`); Lessons applied, each lesson id verbatim with the concrete step that applied it.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
