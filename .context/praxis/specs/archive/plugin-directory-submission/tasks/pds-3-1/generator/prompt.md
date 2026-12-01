# Generator: pds-3-1 — `scripts/package-free.mjs` and `npm run package:free`

You are a generator authoring the free plugin's release packager. One command, `npm run package:free`, must turn the monorepo into a clean, runnable, SVN-ready plugin tree at `build/section-editor-kit/` and a byte-deterministic `build/section-editor-kit.zip`, and must leave every committed source tree exactly as it found it. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/generator/node-build-script.md` for the packaging disciplines, and `.context/praxis/templates/generator/general.md` for working discipline: predecessor handoff runtime reads, line-number drift, the runtime-read list (empty `context` array by design), Read-before-Edit, and the shell (zsh) hazards. This prompt adds the task specifics. Discipline 5 of the build-script template (framework build hooks) does not apply: `package:free` is a standalone CLI. Prose-only abbreviation: `FREE/` = `site/web/app/plugins/section-editor-kit/`. Runnable commands use full repo-relative paths.

Every codebase fact in this prompt (line numbers, file lists, current output) was true at authoring time and is a hypothesis at dispatch time. Verify each against the live tree before relying on it; where the tree disagrees, the tree wins and you record the difference in the handoff.

Two shell facts apply to every command below:

- **ripgrep skips `build/…/dist/` by default.** The root `.gitignore` has an unanchored `dist` rule, so `rg` over `build/section-editor-kit` silently ignores the bundle and a zero-match sweep "passes" without looking. Every `rg` over `build/` or an extracted artifact uses `rg -uu` (no ignore files, hidden files included). Pair each must-be-zero sweep with a positive control that must hit, for example `rg -uu -l -F 'linkUrlPlaceholder' build/section-editor-kit/dist`.
- **Scratch convention.** At the start, create one scratch dir outside the repo with `mktemp -d`, print its path, and use that **literal** path in every later Bash call (shell variables do not persist between calls). Written as `<scratch>` below.

## Why (read first)

Read `spec.md` (Requirements § Distribution, Acceptance Criteria bullet 4, § Planning Decisions D1) and `project-plan.md` § Phase 3 (pds-3-1 and the Gotchas). The packaged artifact is what Plugin Check (Phase 5) and the wp.org reviewers will see, so it must contain the plugin's runtime files and nothing else: no source maps (they embed premium source), no dev tooling, no dotfiles Plugin Check rejects, a `--no-dev` `vendor/`, and `sek-core` as real files (a symlink in the ZIP is a fatal error on activation). pds-3-2 builds `check:package` on top of this artifact, so its layout is a contract.

## Step 0 — Predecessor and runtime reads

Your dependencies are the Phase 1, 1.5, 2 and 2.5 reviews. Nothing in them changed the root `.gitignore`, `FREE/composer.json`, the `Makefile` or `docker/`; pds-2-1 extended `package.json`'s `lint:config` script, which you do not touch. Read these at runtime (lesson `handoff-runtime-read`):

- The two coordination notes addressed to you: `rg -n 'COORDINATION-NOTE \(open\): \[pds-1-[12] → pds-3-1\]' .context/praxis/specs/plugin-directory-submission/progress/`. They are your strip-list inputs: rows B004 (`.phpunit.result.cache`), B005 (`phpunit.xml.dist`) and B044 (`.gitignore`) from `pcp-baseline.md`, and "strip every `.map` and every `sourceMappingURL` comment" (the free maps' `sourcesContent` still carries premium tokens).
- `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` rows B004, B005, B044, for the Plugin Check codes behind those strips.
- `marketing-site/scripts/build-kit-zip.mjs` (nested repo; read it by this explicit path). It is the precedent: the file-header contract, `execFileAsync` with args arrays and a 32 MB `maxBuffer`, `git ls-files` enumeration, the hard-exclude set, `mkdtempSync` staging with `finally` cleanup, `normaliseStagingMetadata` + `listEntriesSorted` + `zip -X -q` with `TZ=UTC` for byte determinism, the post-run `git status --porcelain` self-check, and the `pathToFileURL` main-module check. Mirror its shape; do not import from it.
- `FREE/composer.json` (the path repository, `"symlink": true`) and `FREE/composer.lock` (the `section-editor-kit/sek-core` entry: `dist.type: path`, relative `dist.url`, `transport-options: {symlink: true, relative: true}`).
- `docker/free-site/docker-compose.yml` → service `php-cli`: it mounts `../../packages` at `/var/www/packages`, runs as user `1000:1000`, and uses the external `composer_cache` volume.
- `vite.config.ts` (`resolveOutDir()`: `build:free` writes `FREE/dist`; `sourcemap: true`).
- `FREE/includes/AssetLoader.php` (reads `dist/.vite/manifest.json`), `FREE/includes/MetaBox.php` and `FREE/includes/AdminPages.php` (read `dist/feature-flags.json`), and `FREE/includes/DemoImporter.php` / `DemoDescriptor.php` (read `demo-content/` and `starter/`).
- `eslint.config.js` (`globalIgnores`), the root `.gitignore`, and `package.json` `scripts`.
- `.context/praxis/config/commands.json`.

## Step 1 — The keep list and the strip list

Enumerate the plugin with `git -C <repo> ls-files -- site/web/app/plugins/section-editor-kit`. That is the tracked baseline; `dist/` and `vendor/` are gitignored and are added by later steps.

**Strip** these tracked paths. They are **plugin-root** names (depth 1 under `section-editor-kit/`), not names anywhere in the tree: `vendor/` legitimately contains `bin/` (`vendor/bin/yaml-lint`, a Composer proxy file for the production `symfony/yaml` dependency) and a `composer.json` per package.

- `tests/`, `bin/`, `cli/`, `docs/`
- `phpunit.xml.dist` (B005), `.gitignore` (B044), `composer.json`, `composer.lock` (staged for the Composer step, then deleted)
- anywhere outside `vendor/`: `.claude/`, `.context/`, `.frameworks/`, `CLAUDE.md`, `.git*`, `node_modules/`, `.env`, `*.log` (a hard-exclude belt even though `git ls-files` should never list them)

`.phpunit.result.cache` (B004) is untracked, so `git ls-files` omits it; keep it in the hard-exclude set anyway and assert its absence.

**Keep** these tracked top-level entries: `section-editor-kit.php`, `readme.txt`, `includes/`, `assets/` (with `assets/fonts/`, read at runtime by both plugins), `configs/`, `schemas/`, `languages/`, `demo-content/` (fixtures and images), and `starter/` (the installer copies it into themes at runtime).

**Fail closed.** Encode both lists as explicit data in the script, and make the script throw, naming the path, when a tracked top-level entry appears in neither list. This is a recurring release gate; a new dev directory added to the plugin later must stop the package, not ship silently. If the live tracked list already contains such an entry today, stop and record it in the handoff rather than guessing which list it belongs to.

**`dist/`** is copied from `FREE/dist` after `npm run build:free`:

- Strip every `*.map` file and `dist/vite.svg`.
- Strip `dist/sprites/test-icons.svg` only after confirming nothing reads it at runtime. At authoring time nothing referenced `test-icons` except its own source, `public/sprites/test-icons.svg` (Vite copies `public/` into `dist/`). Confirm with `rg -uu -n -F 'test-icons' src site/web/app/plugins/section-editor-kit/includes site/web/app/plugins/section-editor-kit/section-editor-kit.php vite.config.ts; echo "SWEEP_DONE exit=$?"`. If anything reads it at runtime, keep it and say why.
- **Keep** `dist/.vite/manifest.json` (read by `AssetLoader`) and `dist/feature-flags.json`. Do **not** apply a blanket dot-directory exclusion. Plugin Check's `hidden_files` regex only matches a path whose final component starts with a dot (`site/web/app/plugins/plugin-check/includes/Checker/Checks/Plugin_Repo/File_Type_Check.php`, `look_for_hidden_files`), so `dist/.vite/manifest.json` is not flagged. Confirm that regex yourself.
- Strip the trailing source-map comments from every staged `.js` and `.css`: `//# sourceMappingURL=…` and `/*# sourceMappingURL=… */`. Remove only that comment line; leave every other byte alone. Afterwards `rg -uu -l -F 'sourceMappingURL' build/section-editor-kit; echo "SWEEP_DONE exit=$?"` must print only `SWEEP_DONE exit=1` (plain `rg` would skip `dist/`; see the shell facts above).

Record the final keep and strip lists in the handoff with a count per top-level directory.

## Step 2 — Build and stage

1. Run `npm run build:free` (args array: `execFileAsync('npm', ['run', 'build:free'], …)`). It writes `FREE/dist`, which is gitignored. Building in place is correct here: `dist/` is the build output, not a committed source. At authoring time two consecutive `build:free` runs produced byte-identical `dist/` trees, which is what makes Step 5's determinism achievable.
2. `mkdtempSync` a staging dir. Copy the kept tracked files into `<staging>/section-editor-kit/`, then the filtered `dist/`.
3. Clean up the staging dir in a `finally`. Compute any count you report from staging **before** that `finally` (the build-script template's ordering trap).

## Step 3 — `vendor/` from a `--no-dev` Composer install in the container

The host has no project Composer; the free `php-cli` container does. Two facts shape this step:

- **The lock file, not `composer.json`, decides how `sek-core` is installed.** `composer install` installs from `composer.lock`, whose `sek-core` entry carries a relative `dist.url` and `transport-options.symlink: true`. Rewriting only `composer.json` (as the plan said) leaves the symlink. This was settled as a maker decision at task creation. In the **staged copies** only:
  - rewrite `composer.json`'s path repository `url` to `/var/www/packages/sek-core` and its `options.symlink` to `false`;
  - rewrite `composer.lock`'s `section-editor-kit/sek-core` entry: `dist.url` → `/var/www/packages/sek-core`, `transport-options.symlink` → `false` (parse and re-serialise the JSON with `JSON.parse`/`JSON.stringify`; the staged lock is deleted after install, so formatting does not matter);
  - also pass `COMPOSER_MIRROR_PATH_REPOS=1` in the container environment as a second guard.

  Never run `composer update`: the locked versions are the contract. A "lock file is not up to date" warning (the `repositories` key is part of the content hash) is expected and harmless; record it if it appears.
- **The staging dir must be visible inside the container** (lesson `host-vs-container-path-discipline`). Bind-mount it explicitly and verify before trusting the install.

The command shape (every element an array item; no shell):

```
docker compose -f <repo>/docker/free-site/docker-compose.yml run --rm --no-deps -T \
  -e COMPOSER_MIRROR_PATH_REPOS=1 \
  -v <staging>/section-editor-kit:/package \
  php-cli composer install --no-dev --optimize-autoloader --classmap-authoritative \
  --no-interaction --no-progress --working-dir=/package
```

`-T` disables TTY allocation, because `execFile` has no terminal (the `Makefile`'s `docker compose exec -T` calls are the house precedent). Before the install, run the same `run --rm --no-deps -T -v …:/package php-cli ls -la /package` once and confirm `composer.json` is listed (in the script itself, as a preflight that throws a clear error naming the mount if it fails). `docker compose run --no-deps` does not need the free stack to be running. If the compose `run` itself fails (for example a missing external network or the external `composer_cache` volume), the pre-sanctioned fallback is `docker run --rm` with the built free php-cli image, `--user 1000:1000`, the same two mounts (`<staging>/section-editor-kit:/package`, `<repo>/packages:/var/www/packages`), and the same Composer invocation: `-e COMPOSER_MIRROR_PATH_REPOS=1` and `composer install --no-dev --optimize-autoloader --classmap-authoritative --no-interaction --no-progress --working-dir=/package`, preceded by the same `ls /package` preflight. At authoring time that image was `sek-free-php-cli:latest`; resolve it at runtime with `docker image ls --filter reference='sek-free-php-cli' --format '{{.Repository}}:{{.Tag}}'` (which works even after `make down`; `docker compose images` lists nothing once the containers are gone) rather than hard-coding it. That fallback is `pre_approved: true`; record which path ran.

After the install, delete the staged `composer.json` and `composer.lock`, and assert:

- `find <staging> -type l` is empty (`vendor/bin/yaml-lint` is a Composer proxy **file**, not a symlink, and is expected);
- `vendor/section-editor-kit/sek-core/src` is a real directory;
- `vendor/composer/installed.json` lists none of the lock's `packages-dev` names (`phpunit/phpunit`, `sebastian/*`, `yoast/phpunit-polyfills`, `doctrine/instantiator`, …); read the dev list from the original lock rather than hard-coding it.

The script throws on any failed assertion.

## Step 4 — Autoload classmap smoke check

`--classmap-authoritative` means a class missing from the classmap is a fatal at runtime. Add a check that does **not** load any class file (every `includes/` file opens with an `ABSPATH` guard that exits when WordPress is absent, so `class_exists()` outside WordPress is not a valid test):

- Read `vendor/composer/autoload_classmap.php` (run `php -r` in the container to print the map as JSON, or parse it in Node).
- Enumerate the classes declared under `includes/` and `vendor/section-editor-kit/sek-core/src/` (a regex over `class|interface|trait|enum Name` plus the file's `namespace` is enough; record the method).
- Assert every one is a classmap key whose path exists inside the staged tree.

Also run `php -l` over every staged `.php` file outside `vendor/` in the container and require all to pass. `php -l` lints one file per invocation, so do it in **one** container run rather than one container start per file. Pass `find` and its arguments as array elements to whichever container path (compose `run` or the `docker run` fallback) succeeded for the install, and record which one ran: `['find', '/package', '-path', '/package/vendor', '-prune', '-o', '-name', '*.php', '-exec', 'php', '-l', '{}', ';']`. No `sh -c`: the args-array rule forbids a shell. **`find`'s exit code does not reflect `php -l` failures**: with the `;` form it exits 0 even when a lint fails (and the `+` form does not help, because `php -l` lints only the first file it is given). So parse stdout: the number of `No syntax errors detected in` lines must equal the number of `.php` files you enumerated outside `vendor/`, and any `Errors parsing` or `Parse error` line throws. Report both counts.

## Step 5 — Write the artifact deterministically

- Remove any previous `build/section-editor-kit/` and `build/section-editor-kit.zip` first.
- Copy the staged tree to `build/section-editor-kit/`.
- Normalise metadata on **the tree you zip** (`build/section-editor-kit/`), **after** the copy: a copy does not preserve the staging timestamps, so normalising staging and then copying leaves the ZIP non-deterministic.
- Zip it with the precedent's determinism recipe: fixed entry timestamp, normalised permissions (`0o755` dirs and executables, `0o644` files), a byte-sorted explicit entry list (no `zip -r`), `zip -X -q`, `TZ=UTC`, `cwd` set to `build/` so every entry starts with `section-editor-kit/`. Include the `section-editor-kit/` root directory entry in the sorted list **and** in the metadata normalisation (or omit it from both); a listed root whose mtime is the copy time drifts the hash.
- No zip npm dependency; shell out to the system `zip`.
- **vendor determinism.** `dist/` is deterministic, but confirm `vendor/` is too: Composer names the autoloader class `ComposerAutoloaderInit<suffix>` in `vendor/composer/autoload_real.php` (and `autoload_static.php`). Compare the suffix across your two verification runs. If it changes, pin `config.autoloader-suffix` in the staged `composer.json` (a fixed string such as `SekFree`) and record it. That is the most likely cause if the two ZIP hashes differ.

## Step 6 — Clean-tree self-check, ignores and wiring

- Take a `git status --porcelain -- site/web/app/plugins/section-editor-kit packages` snapshot at the start and again at the end. If they differ, throw with both snapshots. If the start snapshot is non-empty, print a loud warning that the package was built from uncommitted plugin source.
- Root `.gitignore`: add `/build/` (anchored) with a one-line comment naming `package:free`. Confirm `git status --porcelain --ignored -- build` shows `!!`.
- `eslint.config.js`: add `'build'` to `globalIgnores` with a comment. This was a maker decision at task creation: at authoring time `ESLint.isPathIgnored('build/section-editor-kit/dist/assets/main.js')` returned `false`, so `npm run lint` would lint the packaged bundle. Re-run that check after your edit and record `true`.
- `package.json`: add `"package:free": "node scripts/package-free.mjs"` next to the other build scripts.
- `.context/praxis/config/commands.json` → `validation`: add `"package-free": "npm run package:free"` and `"check-package": "npm run check:package"` (pds-3-2 creates the `check:package` script; do not create it). Add a `notes.package-free` entry: what it produces, that it needs Docker (`make up SITE=free` or the `docker run` fallback), and that it rebuilds `FREE/dist`.
- The script's file header carries the contract (what it produces, the keep/strip rules and why, the lock-file decision, the determinism recipe, the four-pattern subprocess comment co-located with the first call site), modelled on the precedent's header. The main-module check keeps the precedent's guard exactly: `process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href`. The fail-closed proof below imports this module from `node -e`, where `process.argv[1]` is undefined, and an unguarded check would throw before the list check runs. End the run with a summary: tracked count, stripped count, dist files kept and stripped, vendor package count, ZIP size and sha256.

## Boundaries

Create `scripts/package-free.mjs`. Edit `package.json` (one script), the root `.gitignore`, `eslint.config.js` (one ignore entry) and `.context/praxis/config/commands.json`. Do not edit anything under `FREE/` (the plugin source, its `composer.*` or `.gitignore`), `packages/`, `docker/`, `vite.config.ts` or the `Makefile`, and do not create `scripts/check-package.mjs` (pds-3-2). Do not commit, and do not commit the `build/` output.

## Verification before you hand off

This deliberately overrides `general.md`'s "do not run tests or validation checks" boundary: for a packaging script the generator's own runs are the only way to see the artifact, and the evaluator re-runs everything independently. Run each command separately and capture its exit code off the command itself (`cmd > <scratch>/x.log 2>&1; echo "exit=$?"`), not through a pipe. Confirm the free stack is up first (`make ps SITE=free`; `make up SITE=free` if not).

- `npm run package:free` twice. Both exit 0, and `sha256sum build/section-editor-kit.zip` is identical across the two runs. Record both hashes and the autoloader suffix from each run.
- `unzip -Z1 build/section-editor-kit.zip | rg '\.map$'; echo "SWEEP_DONE exit=$?"` prints only `SWEEP_DONE exit=1`. Run the same for `sourceMappingURL` with `rg -uu -F -l 'sourceMappingURL' build/section-editor-kit; echo "SWEEP_DONE exit=$?"`, plus the positive control `rg -uu -l -F 'linkUrlPlaceholder' build/section-editor-kit/dist`, which must hit.
- `find build/section-editor-kit -type l` prints nothing.
- `unzip -l build/section-editor-kit.zip | head` shows `section-editor-kit/section-editor-kit.php` at the top level of the folder.
- Every strip-list name is absent **at the plugin root** (`find build/section-editor-kit -maxdepth 1 …`), the anywhere-outside-vendor names are absent outside `vendor/`, and every keep-list path is present (including `dist/.vite/manifest.json`, `dist/feature-flags.json`, `assets/fonts/fonts.css`, `starter/sek.yml`, `vendor/section-editor-kit/sek-core/src`).
- Fail-closed proof: export the list-check function and call it once from a `node --input-type=module -e` one-liner with a fabricated path list containing an unknown top-level entry (for example `newdir/x.php`). It must throw, naming `newdir`. Do not create files in the plugin to prove this.
- `git status --porcelain` shows only your own edits (the four edited files and the new script), plus this task's own `handoffs/` files.
- The subprocess sweep returns hits only in the header comment: `rg -n -F -e 'exec(' -e 'execSync(' -e 'execFileSync(' -e 'shell: true' -e 'shell:true' scripts/package-free.mjs; echo "SWEEP_DONE exit=$?"`.
- `npm run type-check` and `npm run lint` are green, run **after** `package:free` so `build/` exists while lint runs (lesson `test-failures-never-out-of-scope`).

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Its Acceptance Reasoning follows the build-script template's list (enumeration and hard-exclude set, subprocess call sites with line numbers, isolation and the before/after status check, gitignore `!!`, determinism hashes, the `pathToFileURL` entry point) plus:

- the keep and strip lists with counts, the fail-closed proof, and the `test-icons.svg` decision with its evidence;
- the autoloader suffix from both runs, and whether `config.autoloader-suffix` had to be pinned;
- the Composer path that ran (compose or fallback), the mount preflight output, the lock rewrite, and the three vendor assertions;
- the classmap smoke-check and `php -l` counts;
- the ESLint `isPathIgnored` before and after;
- every verification output above, verbatim.

Record departures in Deviations with `pre_approved`/`budget_counted` per item (the `docker run` fallback is pre-approved). In "Lessons applied", enumerate `subprocess-injection-via-args-array`, `fixture-isolation-for-round-trip-tests` (build-tooling facet), `host-vs-container-path-discipline` and `handoff-runtime-read` by id.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
