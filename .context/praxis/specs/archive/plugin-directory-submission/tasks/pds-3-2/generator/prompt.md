# Generator: pds-3-2 — `scripts/check-package.mjs`, its Vitest test, and `npm run check:package`

You are a generator authoring the release gate that guards the free plugin artifact. `npm run check:package` inspects `build/section-editor-kit/` (produced by pds-3-1's `npm run package:free`) and fails if the artifact:

- leaks premium code or a Pro mention;
- ships a source map or dev cruft;
- contains a symlink or a dev Composer package;
- carries a placeholder URL;
- does not match a fresh free build.

This is the recurring "artifact is premium-clean" review trigger in the spec, so it must stay strict across future releases while producing no false positives today. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/generator/general.md` for working discipline: predecessor handoff runtime reads, the runtime-read list (empty `context` array by design), Read-before-Edit, and the shell (zsh) hazards. From `.context/praxis/templates/generator/node-build-script.md`, take discipline 2 (the four-pattern args-array subprocess rule, uniformly, with the header comment) for the one subprocess this check runs (`npm run build:free`), and the `pathToFileURL` main-module check. Prose-only abbreviation: `FREE/` = `site/web/app/plugins/section-editor-kit/`.

Every codebase fact in this prompt (lines, counts, current hits) was true at authoring time and is a hypothesis at dispatch time. Verify it against the live tree; where they differ, the tree wins and you record the difference.

Three shell facts apply throughout:

- **ripgrep skips `build/…/dist/` by default.** The root `.gitignore` has an unanchored `dist` rule, so any `rg` you run over `build/section-editor-kit` (the dry-run inventory, ad-hoc sweeps) silently ignores the bundle. Use `rg -uu` for every sweep over `build/`, and pair each with a positive control that must hit (for example `linkUrlPlaceholder`). Your checker walks the directory itself in Node, so it is unaffected, but your own command-line inventories are not.
- **Scratch convention.** Create one scratch dir **outside the repo** with `mktemp -d`, print it, and use the literal path in every later Bash call (shell variables do not persist). Written `<scratch>` below.
- **Every CLI run rebuilds `FREE/dist`** through the freshness rule (roughly a full `build:free`). Never run two checks in parallel: concurrent builds race on `FREE/dist` and produce false freshness failures.

## Why (read first)

Read:

- `spec.md`: Requirements § Distribution, Acceptance Criteria bullets 1 and 4, § Review Triggers ("the recurring `check:package` … gate"), and § Planning Decisions D1;
- `project-plan.md` § Phase 3 (pds-3-2) and § Maker Decisions D1.

The checker is the "check" half of a generator/check pair (lesson `schema-generation-invariant`): `package:free` is the only producer of the artifact, and this script only reads and judges it. The one exception is the freshness rule, which rebuilds the gitignored `FREE/dist` to compare against.

## Step 0 — Predecessor and runtime reads

- **pds-3-1's handoff** (latest `tasks/pds-3-1/handoffs/generator-result-*.md` and `evaluator-result-*.md`; lesson `handoff-runtime-read`). Take the artifact layout, the keep and strip lists, the `test-icons.svg` decision, and how mapping comments were stripped from it. The artifact layout is your contract; where this prompt and that handoff disagree about the layout, the handoff and the live artifact win.
- **The two coordination notes addressed to you**: `rg -n 'COORDINATION-NOTE \(open\): \[pds-1-2 → pds-3-2\]' .context/praxis/specs/plugin-directory-submission/progress/`. Both point at `tasks/pds-1-2/handoffs/generator-result-1.md`:
  - § "Pro-only identifiers (for pds-3-2 denylist)": the list as written, with the method and the caveat. The handoff says "All 60 names", but the list itself holds **64** distinct entries (a miscount, found at task-creation review). Load the list as written, all 64, and record the count you loaded;
  - § "Placeholder-host inventory (for pds-3-2 allowlist)": two hits, with their classes and origins.

  Read both sections in full.
- `.context/praxis/specs/plugin-directory-submission/reviews/phase-1-review.md` (or the latest phase-1 re-review). It records which global-section names must **not** be denylisted (they are code-only and stay in the free build) and that freshness must compare a fresh build's content, not a remembered filename.
- `scripts/check-tokens-freshness.js` lines 1–8 for the exit-code header, and `scripts/generate-tokens.mjs` (`export … computeArtifacts`) for exporting a pure function the test imports.
- `scripts/generate-design-contract.test.ts` (around lines 44–50, the determinism test) and `scripts/design-floor.test.ts` line 1 (`// @vitest-environment node`).
- `FREE/composer.lock` → `packages-dev` (the dev package names).
- Plugin Check's hidden-file regex in `site/web/app/plugins/plugin-check/includes/Checker/Checks/Plugin_Repo/File_Type_Check.php` (`look_for_hidden_files`).
- `.context/praxis/config/commands.json` (the `check-package` token pds-3-1 added) and `package.json`.

Then confirm the free Docker stack is up (`make ps SITE=free`; run `make up SITE=free` if it is not), because `package:free`'s Composer step needs it. Run `npm run package:free` so a real artifact exists before you write any rule.

## Step 1 — The rules

Export a pure `inspectPackage(dir, options)` that walks a directory (no subprocess, no network) and returns structured results: one entry per rule, each with a name, pass/fail, and the offending `path:line: text` hits. `options` carries what a synthetic tree cannot (e.g. `devPackageNames`, and optional allowlist overrides for tests; the defaults are the real allowlists), with the CLI filling it from the live repo. Rule names are stable identifiers printed in the output and used by the test.

1. **`main-file`**: `section-editor-kit.php` is at the artifact root with a parsable plugin header: `Plugin Name`, `Version`, `Requires at least`, `Requires PHP`, `License`, and `Text Domain: section-editor-kit`. `readme.txt` is at the root.
2. **`no-source-maps`**: there is no `*.map` file, and no file contains `sourceMappingURL`.
3. **`no-dev-cruft`**, in two scopes:
   - **at the artifact root only** (depth 1): no `tests/`, `bin/`, `cli/`, `docs/`, `phpunit.xml.dist`, `.phpunit.result.cache`, `.gitignore`, `composer.json` or `composer.lock`. These are root names, not names anywhere in the tree: `vendor/bin/yaml-lint` (a Composer proxy file for the production `symfony/yaml`) and every vendor package's own `composer.json` are legitimate;
   - **anywhere outside `vendor/`**: no `.git*`, `.claude/`, `.context/`, `.frameworks/`, `CLAUDE.md`, `node_modules/`, `.env` or `*.log`;
   - **no hidden file** outside the exempt dirs: no **file** path whose final component starts with `.`. This mirrors Plugin Check's `hidden_files` regex (`File_Type_Check.php`, `look_for_hidden_files`), which tests the file list only and exempts `/vendor/`, `/node_modules/`, `/vendor_prefixed/` and `/vendor-prefixed/`. Test files, not directories, so the `dist/.vite` directory does not fail while a stray `.DS_Store` file does. Re-read the regex and match its semantics exactly.
4. **`no-symlinks`**: there is no symlink anywhere. Use `lstat`; never follow links.
5. **`vendor-no-dev`**:
   - `vendor/composer/installed.json` exists. A **missing** file is a `vendor-no-dev` FAIL (exit 1); a file that exists but cannot be parsed as JSON means the check could not run (exit 2);
   - it lists none of `options.devPackageNames`;
   - its `dev-package-names` is empty and `dev` is `false`, if Composer wrote those keys (confirm the live shape first);
   - `vendor/section-editor-kit/sek-core/src` is a real directory, and **neither `vendor/section-editor-kit/sek-core` nor `…/sek-core/src` is a symlink**. `lstat` each path component separately: `lstat('…/sek-core/src')` follows a symlinked parent and would report a real directory.
6. **`premium-denylist`**: two tiers. This was settled as a maker decision at task creation, superseding the plan's token list.
   - **Tier A, bundle identifiers**: the pds-1-2 Pro-only names (64 as written; see Step 0), matched case-sensitively as whole identifiers (`(?<![A-Za-z0-9_$])NAME(?![A-Za-z0-9_$])`), over `dist/**/*.{js,css}` only. The list was computed as Pro bundle minus free bundle and contains generic words (`orphaned`, `edit_url`, `content_types`), so it is meaningful only inside the bundle.
   - **Tier B, everywhere**: `GreyedOutTab`, `Install Section Editor Kit Pro`, `section-editor-kit-pro`, `upsellStrings`, `installProCta`, `globalSectionConfig`, `MassMigrationPage`, `MassMigrationPreviewDialog`, `MassMigrationPendingChangeList`. These are matched case-sensitively over every text file in the artifact, including PHP, CSS, JSON, YAML, the `.pot` and `readme.txt`, but **excluding `vendor/` other than `vendor/section-editor-kit/sek-core/`** (third-party code cannot carry SEK identifiers, and sek-core is ours).
   - **Do not denylist** `GlobalSectionsTab` or `GlobalSectionField` (the plan listed them). At authoring time both appeared in the free bundle as source comments in the shared strings module, and the Phase 1 review ruled that the global-section strings family (`globalSectionsTabLabel`, `failedToLoadGlobalSections`, `searchGlobalSectionsPlaceholder`, `noGlobalSectionsYet`, the `GLOBAL_SECTION_WRAPPER_CONFIG` label) is code-only and stays in free. If a later review wants them gone, that is a source change, not a checker rule.
   - **Allowlist**: an explicit array of `{ path, token, line, count, reason }` entries. `line` is the **full trimmed line content**, compared for equality (not a substring), and `count` is how many identical lines that file is expected to carry. A hit is excused only when path, token and the full line all match **and** the file's number of such lines equals `count`. So the same token on any different line fails, and a later copy-paste of an excused line also fails (the count no longer matches). At authoring time the legitimate Tier B slug lines were five **different** lines, so five entries, each `count: 1` (`MetaBox.php:75` and `AdminPages.php:551` carry identical text but are separate entries because `path` differs):
     - `includes/MetaBox.php:75`: `$isPremiumActive = is_plugin_active('section-editor-kit-pro/section-editor-kit-pro.php');`
     - `includes/AdminPages.php:551`: `$isPremiumActive = is_plugin_active('section-editor-kit-pro/section-editor-kit-pro.php');`
     - `includes/AdminPages.php:831`: `return is_plugin_active('section-editor-kit-pro/section-editor-kit-pro.php');`
     - `includes/AdminPages.php:873`: the Pro field-types directory path (`return WP_PLUGIN_DIR . '/section-editor-kit-pro/configs/field-types/';`);
     - `assets/admin-chrome.css:11`: the paired-file comment.

     Read the live lines and use their exact trimmed text; line numbers are only locators and are not part of the match.

     Each gets a one-line true reason (an integration guard that only detects the Pro plugin; a dev comment, not user-facing). Allowlisted hits are printed in a separate "allowlisted" block with their reasons, so they stay visible.
   - **Dry-run inventory first.** Before finalising the allowlist, run both tiers against the real artifact and record **every** hit in a handoff table (path, line, token, disposition: `allowlist` with reason, or `leak`). A hit you would classify as a real leak is not allowlisted. Stop and report it in the handoff for the human, because fixing plugin source is outside this task's boundary.
7. **`placeholder-urls`** (maker decision at task creation): match URL-shaped occurrences only, `[a-z][a-z0-9+.-]*://` followed by the host `localhost`, `*.example.invalid` / `example.invalid`, or `example.com` / `*.example.com` (with an optional port). The scan covers every PHP file, `readme.txt` and every `dist/` text file, excluding vendor as in Tier B.
   - A bare email such as `you@example.com` (`includes/DemoShortcodes.php`, an input placeholder) is not URL-shaped and does not match. Prove that in a test.
   - Allowlist, with `{ path, shape, count, reason }` entries (paths may be globs, because chunk names are content-hashed): the two pds-1-2 inventory hits. These match on their exact text **shape** (a substring, per the `[pds-1-2 → pds-3-2]` note, because a bundled line carries surrounding library code that can change), each with `count: 1` across the matched files, so a second occurrence fails. The shapes are `linkUrlPlaceholder: "https://example.com"` (input placeholder) and `new URL(url, "http://example.com")` (the `@wordpress/api-fetch` parse base).
   - The only hit expected today is `SEK_DOCS_BASE_URL` (`http://localhost:4321/`) in `section-editor-kit.php`, which pds-6-1 replaces (D1).
8. **`freshness`** (impure, CLI only, not part of `inspectPackage`): run `npm run build:free` via `execFileAsync` (args array, `maxBuffer` 32 MB), then compare the artifact's `dist/` with `FREE/dist` through an exported pure `compareDist(artifactDist, buildDist)`. The comparison:
   - ignores `*.map`, `vite.svg`, anything pds-3-1's handoff says it strips from `dist/`, and the `sourceMappingURL` comment lines;
   - compares the remaining file **sets and contents**, never remembered filenames (hashed chunk names change with content);
   - fails on any missing, extra or differing file.

   A build failure exits 2, not 1.

## Step 2 — The CLI

`node scripts/check-package.mjs [artifactDir] [--allow-placeholder-urls]`. The default `artifactDir` is `build/section-editor-kit`. The positional dir lets reviewers check a mutated scratch copy without touching `build/`.

Output and exit codes (header comment modelled on `check-tokens-freshness.js` lines 1–8):

- **Output**: one `PASS`/`FAIL <rule>` line per rule, followed by the offending hits, then the allowlisted block.
- **Exit 0**: every rule passes.
- **Exit 1**: at least one rule fails. The last line names the failing rules.
- **Exit 2**: the check could not run (missing artifact dir, an `installed.json` that exists but does not parse, a failed `build:free`). Its message points at `npm run package:free` where relevant.
- **Precedence**: exit 2 wins over exit 1. If any part could not run, exit 2, but still print every rule result that was computed, so a build failure never hides a rule failure from the reader.
- **`--allow-placeholder-urls`**: the `placeholder-urls` rule still runs and prints its hits, but its status line reads `BYPASSED placeholder-urls` (never `FAIL`), it is excluded from the final failing-rules line, and it sits under a loud multi-line `WARNING: placeholder-URL rule bypassed (--allow-placeholder-urls) — not releasable until pds-6-1 swaps the domains` banner. It does not affect the exit code. Every other rule is unaffected. pds-5-2 uses this flag until pds-6-1.

Keep rule evaluation (`inspectPackage`, `compareDist`, and a pure `exitCodeFor(results, { allowPlaceholderUrls })`) separate from I/O, so all three are testable. A part that could not run is represented as a result state (for example a rule result with status `error`) that `exitCodeFor` maps to 2, so the 2-over-1 precedence lives in the pure function. Use the precedent's guarded main-module check: `process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href`.

## Step 3 — The Vitest test (`scripts/check-package.test.ts`)

Start the file with `// @vitest-environment node`. Build synthetic artifact trees in `mkdtempSync` dirs, removed in `afterEach`. Never point a test at `build/` or `FREE/` (lesson `fixture-isolation-for-round-trip-tests`).

**Do not let the test file carry the tokens it bans** (lesson `detector-must-not-contain-its-own-token`). Build every denylisted token at runtime with concatenation or `String.fromCharCode` (`'Greyed' + 'OutTab'`, `'section-editor-kit' + '-pro'`), and import the denylist arrays from the module rather than retyping them. Work in this order: write the file, run the self-sweep below, then run the test.

Cases: each mutation is applied to an otherwise-clean tree. Assert that the **named** rule fails and that every other rule passes, **except** these documented co-firing pairs, where both rules failing is correct and must be asserted together:

- a `sek-core` symlink fails `vendor-no-dev` **and** `no-symlinks`;
- in the CLI (not in `inspectPackage`, which has no freshness rule), any content change to a real `dist/` file also fails `freshness`.

Any other co-failure is a bug in rule scoping.

- a clean minimal tree passes every rule (a positive control with `dist/.vite/manifest.json` and a dotfile under `vendor/` present);
- a `.map` file; a `//# sourceMappingURL=` line in a `.js`; a `/*# sourceMappingURL= */` in a `.css`;
- each strip-list class at the root (`tests/`, `phpunit.xml.dist`, `composer.lock`, `.gitignore`), plus a hidden file outside `vendor/`; and the does-not-over-fire cases: `vendor/bin/yaml-lint`, `vendor/foo/bar/composer.json`, a hidden file under `vendor/`, and `dist/.vite/manifest.json` all pass;
- a symlink (create it with `symlinkSync`);
- a dev package name in `installed.json`; `installed.json` missing (rule FAIL); `sek-core/src` missing; `sek-core` as a symlink (the co-firing pair);
- a missing main file, and a main file missing a header field;
- a Tier A name in a `dist/*.js` file fails; the **same** name in a PHP file passes (scope proof). Use a **Tier-A-only** name such as `scopeHandle`: six names (`GreyedOutTab`, `upsellStrings`, `installProCta` and the three `MassMigration*`) are in both tiers, so Tier B would rightly fire on them in PHP;
- a Tier B token in a PHP file fails; an allowlisted guard line passes; the same token on a different line of the same allowlisted file fails; a second copy of an excused (`count: 1`) line in the same file fails; and, to unit-test the count arithmetic, a synthetic `count: 2` entry passed through `options` passes with exactly two copies and fails with three;
- a `localhost` URL in a PHP file fails `placeholder-urls` only; a bare `you@example.com` passes; each of the two allowlisted dist shapes passes;
- `exitCodeFor` returns 1 with only `placeholder-urls` failing, 0 for the same results with `allowPlaceholderUrls`, 1 when another rule also fails under the flag, and **2** when any result is in the could-not-run state, even if other rules failed (an unparsable `installed.json` through `inspectPackage` is the natural case);
- `compareDist` passes on identical dirs, passes when the only difference is a map file or a mapping comment, and fails on a changed byte, a missing file and an extra file;
- `inspectPackage` is deterministic: two calls on one tree return deep-equal results.

## Step 4 — Wiring

- `package.json`: `"check:package": "node scripts/check-package.mjs"` next to `package:free`.
- `.context/praxis/config/commands.json`: the `check-package` token exists from pds-3-1; confirm it. Add a `notes.check-package` entry covering the exit-code contract, that `check-package` is expected to exit 1 with only `placeholder-urls` failing until pds-6-1, the `--allow-placeholder-urls` flag (`npm run check:package -- --allow-placeholder-urls`) and who uses it, and that the check needs a prior `npm run package:free`.

## Boundaries

Create `scripts/check-package.mjs` and `scripts/check-package.test.ts`. Edit `package.json` (one script) and `.context/praxis/config/commands.json` (one note). Do not edit `scripts/package-free.mjs`. If you find a packaging defect, record it in the handoff for the human. Do not edit anything under `FREE/`, `src/` or `packages/`: a real leak is reported, not fixed here. Do not commit.

## Verification before you hand off

This deliberately overrides `general.md`'s "do not run tests or validation checks" boundary: a release gate cannot be handed off without running it against the real artifact, and the evaluator re-runs everything independently. Run each command separately, one at a time (never two `check:package` runs in parallel), and capture its exit code off the command (`cmd > <scratch>/x.log 2>&1; echo "exit=$?"`):

- Self-sweep of the test file, which must print nothing but the marker: `rg -n -F -e 'GreyedOutTab' -e 'Install Section Editor Kit Pro' -e 'section-editor-kit-pro' -e 'upsellStrings' -e 'installProCta' -e 'globalSectionConfig' -e 'MassMigration' scripts/check-package.test.ts; echo "SWEEP_DONE exit=$?"` → `SWEEP_DONE exit=1`.
- `npm run test -- scripts/check-package.test.ts` is green; record the test count.
- `npm run package:free` then `npm run check:package`: exit **1**, and the only `FAIL` line is `placeholder-urls`, naming `section-editor-kit.php` and `localhost:4321`. Quote the full output.
- `npm run check:package -- --allow-placeholder-urls`: exit 0 with the banner, and the placeholder status line reads `BYPASSED placeholder-urls`. Quote it.
- **Manual mutation**: `cp -r build/section-editor-kit <scratch>/m`, copy one `.map` into `<scratch>/m/dist/assets/`, then run `node scripts/check-package.mjs <scratch>/m --allow-placeholder-urls`. Expect exit 1 with `FAIL no-source-maps`. Remove the scratch copy afterwards.
- `node scripts/check-package.mjs <scratch>/does-not-exist` exits 2.
- The subprocess sweep over `scripts/check-package.mjs` (five `rg -F` patterns; hits only in the header comment).
- `git status --porcelain` shows only your files, `package.json`, `commands.json` and this task's own `handoffs/` files (the check rebuilds the gitignored `FREE/dist`, which must not appear).
- `npm run type-check`, `npm run lint` and the full `npm run test` are green (lesson `test-failures-never-out-of-scope`).

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Include:

- the rule list with each rule's scope;
- the dry-run inventory table (every Tier A, Tier B and placeholder hit against the real artifact, with its disposition);
- the final allowlists with reasons;
- the test list;
- every verification output above, verbatim.

In Acceptance Reasoning, map each rule to the test cases that prove it fires and the case that proves it does not over-fire. Record departures in Deviations with `pre_approved`/`budget_counted`. In "Lessons applied", enumerate `schema-generation-invariant`, `detector-must-not-contain-its-own-token`, `subprocess-injection-via-args-array`, `fixture-isolation-for-round-trip-tests` and `handoff-runtime-read` by id.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
