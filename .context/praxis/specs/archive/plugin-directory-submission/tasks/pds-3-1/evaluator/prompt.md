# Evaluator: pds-3-1 — `package:free` packaging audit

You are an evaluator. You run the mechanical gates, then audit the packaged artifact independently: unzip it, check what is in it and what is not, prove it is byte-deterministic, and prove the run left the committed trees untouched. You also review the script for subprocess and isolation discipline. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

This adapts `.context/praxis/templates/evaluator/prompt.md`. Follow its:

- Search-Tool Discipline (use `rg`; `grep` is aliased), including self-signalling zero-match sweeps (`; echo "SWEEP_DONE exit=$?"`);
- Error Capture (redirect to a log and read `$?` off the command, never through a pipe);
- Viewing Generator Changes (plain `git diff` / `git status` on the uncommitted tree);
- the § Subprocess-Injection Audit and its **Packaging/build-script adaptation (four-phase packaging audit)**, which is the backbone of Phases 2 and 3 below;
- Verdict Rules (no baseline-pass exception: lesson `test-failures-never-out-of-scope`), Process Reflection and "What You Do NOT Do".

There is no browser phase and no PHP test gate: the task edits no PHP and no UI. Activation in a stock WordPress install is Phase 5's harness (pds-5-1), not this task's; certify only what this prompt lists.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. `FREE/` is prose shorthand for `site/web/app/plugins/section-editor-kit/`.

Two shell facts apply throughout:

- **Scratch convention.** At the start, create one scratch dir **outside the repo** with `mktemp -d`, print its path, and use that **literal** path in every later Bash call; shell variables do not persist between calls. It is written `<scratch>` below; never paste `<scratch>` or an unset variable into a command.
- **ripgrep skips `dist/` under `build/`.** The root `.gitignore` has an unanchored `dist` rule, so plain `rg` over `build/section-editor-kit` silently ignores the bundle. Use `rg -uu` for every sweep over `build/`, and pair every must-be-zero sweep with a positive control that must hit (for example `rg -uu -l -F 'linkUrlPlaceholder' <path>/dist`). Sweeps over `<scratch>` are outside the repo and unaffected, but use `-uu` there too for uniformity.

Read the generator handoff (latest `handoffs/generator-result-*.md`) first. The `validations` are `[type-check, lint, package-free]`. The `package-free` token is new: the generator added it to `.context/praxis/config/commands.json` in this task. Confirm it is there and maps to `npm run package:free`; a missing token is a finding.

## Phase 0: Record the tree before you run anything

```bash
cd /data/projects/wp-component-editor/ && git status --porcelain > <scratch>/status-before.txt; git status --porcelain -- site/web/app/plugins/section-editor-kit packages > <scratch>/plugin-status-before.txt; echo "exit=$?"
```

Substitute the literal scratch path for `<scratch>`. Confirm the docker free stack is up (`make ps SITE=free`); if it is not, run `make up SITE=free` before Phase 1.

## Phase 1: Mechanical checks (collect-all)

Run each separately, logs to scratch:

1. `npm run package:free` (run 1). Exit 0. Record the summary it prints.
2. `sha256sum build/section-editor-kit.zip` → hash A.
3. `npm run package:free` (run 2). Exit 0.
4. `sha256sum build/section-editor-kit.zip` → hash B. **A must equal B** (the determinism check, borrowed from T1 of `.context/praxis/templates/evaluator/generative-artefact-pipeline-verification.md`). Different hashes are a mechanical failure.
5. `npm run type-check`.
6. `npm run lint`, run **after** steps 1–4 so `build/` exists. Green lint with `build/` present proves the new ignore works. Also run `node --input-type=module -e "import { ESLint } from 'eslint'; console.log(await new ESLint().isPathIgnored('build/section-editor-kit/dist/assets/main.js'))"` and expect `true`.

## Phase 2: Subprocess, isolation and generated-artefact sweep

- **Subprocess sweep** as one `;`-chained Bash call over `scripts/package-free.mjs` (the five `rg -F` patterns from the template). Hits are allowed only inside the header-comment discipline block. Then read every subprocess call site and confirm `execFileAsync` + args array + explicit `maxBuffer`, with no string-built commands, including the `docker compose run` / `docker run` call and the `zip` call.
- **Isolation**: `git status --porcelain -- site/web/app/plugins/section-editor-kit packages` now must equal `plugin-status-before.txt`. `git status --porcelain` overall must equal `status-before.txt` (the two package runs added nothing). Confirm the script itself carries the before/after snapshot comparison and throws on a difference.
- **Generated, ignored, not tracked**: `git status --porcelain --ignored -- build` shows `!!`; `git ls-files build` prints nothing.
- **Scope**: `git diff --stat` plus untracked files touch only `scripts/package-free.mjs`, `package.json`, the root `.gitignore`, `eslint.config.js` and `.context/praxis/config/commands.json`. Nothing under `FREE/`, `packages/`, `docker/`, `vite.config.ts` or the `Makefile` changed, and `scripts/check-package.mjs` does not exist. This task's own `handoffs/` files under the task folder are also expected.

## Phase 3: Unzip-and-assert (independent of the generator's own checks)

Extract the ZIP into scratch (`unzip -q build/section-editor-kit.zip -d <scratch>/x`; the plugin root is then `<scratch>/x/section-editor-kit`) and assert:

1. **Shape**: exactly one top-level entry, `section-editor-kit/`; `section-editor-kit/section-editor-kit.php` and `section-editor-kit/readme.txt` at its root. The extracted tree is identical to `build/section-editor-kit/` (`diff -r` empty).
2. **Exact tracked-file set.** Build the expected set yourself: `git ls-files -- site/web/app/plugins/section-editor-kit`, with the prefix removed and the strip list removed (`tests/`, `bin/`, `cli/`, `docs/`, `phpunit.xml.dist`, `.gitignore`, `composer.json`, `composer.lock`). Compare it with the extracted files outside `dist/` and `vendor/` using `comm` on sorted `find -printf '%P\n'` lists, never colourised `ls`. Both "missing" and "extra" must be empty.
3. **Strip list absent**, in two scopes:
   - **At the plugin root only** (`find <scratch>/x/section-editor-kit -maxdepth 1 -name <name>`): `tests`, `bin`, `cli`, `docs`, `phpunit.xml.dist`, `.phpunit.result.cache`, `.gitignore`, `composer.json`, `composer.lock`. Do not search the whole tree for these: `vendor/bin/yaml-lint` (a Composer proxy file for the production `symfony/yaml`) and each vendor package's `composer.json` are expected.
   - **Anywhere outside `vendor/`** (`find <scratch>/x/section-editor-kit -path '*/vendor' -prune -o …`): `.git*`, `.claude`, `.context`, `.frameworks`, `CLAUDE.md`, `node_modules`, `.env`, `*.log`.

   Give each `find` a `SWEEP_DONE` marker. Then run `find <scratch>/x/section-editor-kit -path '*/vendor' -prune -o -type f -name '.*' -print` and list every hit; a hidden **file** outside `vendor/` is a finding (`dist/.vite/` is a directory and its `manifest.json` is not a dotfile). Read Plugin Check's `look_for_hidden_files` regex (`site/web/app/plugins/plugin-check/includes/Checker/Checks/Plugin_Repo/File_Type_Check.php`) and confirm your scope matches it (it tests file paths only and exempts vendor and node_modules).
4. **Maps gone**: `unzip -Z1 build/section-editor-kit.zip | rg '\.map$'; echo "SWEEP_DONE exit=$?"` gives `exit=1`; `rg -uu -l -F 'sourceMappingURL' <scratch>/x; echo "SWEEP_DONE exit=$?"` gives `exit=1`, with the positive control `rg -uu -l -F 'linkUrlPlaceholder' <scratch>/x/section-editor-kit/dist` hitting. `dist/vite.svg` is absent. For `dist/sprites/test-icons.svg`, check the generator's decision against the evidence it recorded (at authoring time nothing but its own `public/sprites/` source referenced it).
5. **Runtime reads present**: `dist/.vite/manifest.json`, `dist/feature-flags.json`, every file the manifest names (parse it and check each `file`/`css` entry exists under `dist/`), `assets/fonts/fonts.css` and the three `.woff2`, `starter/sek.yml` and the starter tree, `demo-content/fixtures/*.json` and `demo-content/images/`, `languages/section-editor-kit.pot`, `schemas/*.json`, `configs/field-types/`.
6. **dist matches the build**: apart from the removed maps, `vite.svg`, any removed sprite and the removed mapping comments, every `dist/` file is byte-identical to `FREE/dist` (which run 2 just rebuilt). Strip the mapping-comment line from the `FREE/dist` copies in scratch before diffing, and report the diff command.
7. **vendor**: `find <scratch>/x -type l` is empty. `vendor/section-editor-kit/sek-core/src` is a real directory whose files match `packages/sek-core/src` (`diff -r` empty). `vendor/composer/installed.json` names no package from the `packages-dev` list of `FREE/composer.lock` (read that list yourself). `vendor/composer/autoload_classmap.php` exists, and `vendor/autoload.php` exists.
8. **Classmap coverage**: independently of the generator's check, list the classes declared in `includes/*.php` and `vendor/section-editor-kit/sek-core/src/` and confirm each is a key in `autoload_classmap.php` whose path exists in the extracted tree. Do not load the classes (every `includes/` file has an `ABSPATH` guard). Spot-check `php -l` on two or three extracted `includes/` files. The host scratch dir is not mounted in the container, so pipe each file in on stdin: `docker exec -i <free php_cli container from make ps SITE=free> php -l < <scratch>/x/section-editor-kit/includes/<File>.php`.
9. **Determinism recipe**: `zipinfo` on three entries shows the fixed timestamp and normalised permissions; entries are byte-sorted. Compare the `ComposerAutoloaderInit<suffix>` in `vendor/composer/autoload_real.php` with the generator's recorded suffix from both of its runs.
10. **Fail closed**: confirm the script throws on a tracked top-level entry that is in neither list. Repeat the generator's one-liner against the exported list-check function with your own fabricated path; never create files in the plugin.

Clean up the scratch extraction afterwards.

## Phase 4: Qualitative review

Read `scripts/package-free.mjs` in full, and the four edited files' diffs. Assess:

- **Lint pass**: the script's in-container `php -l` pass counts `No syntax errors detected in` lines against the enumerated file count and throws on any `Errors parsing`/`Parse error` line; it does not trust `find`'s exit code (which is 0 even when a `-exec … ;` lint fails).
- **Container step**: the staged `composer.json` **and** `composer.lock` are rewritten to `/var/www/packages/sek-core` with symlinking off, `COMPOSER_MIRROR_PATH_REPOS=1` is set, there is no `composer update`, the staging mount is preflighted with a clear error, and the fallback (if used) is recorded. The staged `composer.*` files are deleted after install.
- **Strip and keep logic**: both lists are explicit data near the top of the file, each with a reason comment (B004/B005/B044, map residue), and an entry in neither list throws. Root-only names are matched at the plugin root, not anywhere in the tree. There is no blanket dot-directory exclusion that would drop `dist/.vite/`. The mapping-comment strip removes only that comment.
- **Determinism**: metadata is normalised on `build/section-editor-kit/` after the copy, not on staging before it.
- **Entry point**: the main-module check is `process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href` (from `node:url`), guard included (the fail-closed proof imports the module from `node -e`, where `process.argv[1]` is undefined), not a hand-built `file://` string, and `npm run package:free` reaches it.
- **Failure behaviour**: each assertion throws with a message naming what failed. The process exits non-zero on failure. The staging dir is removed in `finally`, and counts are computed before cleanup.
- **Header contract**: it describes the artifact, the strip rules, the lock-file decision, the determinism recipe, the subprocess discipline and the Docker requirement truthfully against the code.
- **Wiring**: `/build/` is anchored in `.gitignore`; the ESLint ignore and the `package.json` script are present; both `commands.json` tokens and the `notes.package-free` entry are present and accurate.
- **Handoff truthfulness**: spot-check three claims from the generator's Acceptance Reasoning against the code and your own outputs. A claim that does not hold is a finding.

## Output

Write the result with `.context/praxis/templates/handoff/evaluator-result.md`. Include the Phase 1 exit codes and both hashes, every Phase 2 and Phase 3 check with its command and verbatim output (the `comm` results, the sweep markers, the manifest-entry count, the classmap counts), the qualitative findings with `file:line`, and the verdict. pds-3-2's checker and the Phase 3 review both build on your Phase 3 results, so record exact observations, not summaries.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.
