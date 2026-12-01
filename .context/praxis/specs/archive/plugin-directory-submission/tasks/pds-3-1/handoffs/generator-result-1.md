# Generator Result — pds-3-1 (iteration 1)

## What was implemented

`npm run package:free` now runs `scripts/package-free.mjs`. One command turns the monorepo into `build/section-editor-kit/` (the SVN-ready tree) and `build/section-editor-kit.zip`, a byte-deterministic ZIP with one top-level folder, `section-editor-kit/`. The script mirrors the shape of `marketing-site/scripts/build-kit-zip.mjs` without importing from it. It runs these steps in order:

1. Takes a `git status --porcelain -- site/web/app/plugins/section-editor-kit packages` snapshot. If the snapshot is non-empty, it prints a loud warning.
2. Enumerates the plugin with `git ls-files`. Every tracked top-level entry is classified against the explicit `KEEP_TOP_LEVEL` and `STRIP_TOP_LEVEL` lists. An entry in neither list throws (`classifyTrackedPaths`, exported).
3. Runs `npm run build:free`.
4. Creates a staging dir with `mkdtempSync` and copies in the kept tracked files and the filtered `dist/`. It strips every `*.map`, `vite.svg` and `sprites/test-icons.svg`, and removes the trailing `//# sourceMappingURL=` line from every staged `.js`/`.css`. It throws if any `sourceMappingURL` text remains.
5. Stages `composer.json` and `composer.lock` and rewrites both. The path repo `url` and the lock's `sek-core` `dist.url` become `/var/www/packages/sek-core`, and `symlink` becomes `false` in both.
6. Resolves a container runner. It tries `docker compose run --rm --no-deps -T` first, with a preflight `ls -la /package` that must list `composer.json`. If the compose run fails, it falls back to the pre-approved `docker run` with an image resolved through `docker image ls`.
7. Runs `composer install --no-dev --optimize-autoloader --classmap-authoritative --no-interaction --no-progress --working-dir=/package` with `COMPOSER_MIRROR_PATH_REPOS=1`, then deletes the staged composer files.
8. Asserts three things about `vendor/` (detailed under Composer below): no symlinks, `sek-core/src` is a real dir, and `installed.json` holds no dev packages and every locked production package.
9. Reads the autoloader suffix and runs the non-loading classmap smoke check. Runs `php -l` over every staged `.php` outside `vendor/` in one container run, counting from stdout.
10. Copies the staged tree to `build/section-editor-kit/` (all metrics are computed before the `finally` cleanup), asserts what the final tree must and must not contain, then normalises metadata on the tree being zipped and zips it deterministically.
11. Re-takes the status snapshot and throws if it differs from the start.

The script also emits a summary with: tracked count, stripped count, dist kept and stripped, vendor package count, ZIP size and sha256.

Design decisions not dictated by the prompt:

- The classmap check is stricter than "the key exists and its path exists". It requires the classmap path to be **the declaring file**.
- The vendor check also asserts `installed.json` has `dev: false` and that every lock `packages` name was installed, so a partial install cannot pass.
- The final-tree check asserts `vendor/autoload.php` is present, because `section-editor-kit.php:20` requires it.

The ESLint ignore, the anchored `/build/` gitignore, the `package:free` npm script, and the `package-free` / `check-package` tokens plus `notes.package-free` in `commands.json` are wired in.

## Files changed

- `/data/projects/wp-component-editor/scripts/package-free.mjs` (new, 722 lines): the packager. The file-header contract is at lines 1-88. The four-pattern subprocess comment is at lines 111-124, next to `execFileAsync`/`MAX_BUFFER` (125-126). The exports are `KEEP_TOP_LEVEL` (150), `STRIP_TOP_LEVEL` (166), `classifyTrackedPaths` (221) and `packageFree` (573). The `pathToFileURL` main-module guard is at 716.
- `/data/projects/wp-component-editor/package.json`: added `"package:free": "node scripts/package-free.mjs"` after `build:premium`.
- `/data/projects/wp-component-editor/.gitignore`: appended a one-line comment naming `package:free`, plus `/build/` (anchored).
- `/data/projects/wp-component-editor/eslint.config.js`: added `'build'` to `globalIgnores`, with a comment.
- `/data/projects/wp-component-editor/.context/praxis/config/commands.json`: `validation` gains `"package-free": "npm run package:free"` and `"check-package": "npm run check:package"`. `notes` gains a `package-free` entry covering what it produces, the Docker need (`make up SITE=free` / `docker run` fallback), that it rebuilds `FREE/dist`, and the `rg -uu` caveat. The file was re-serialised with `json.dumps(indent=2, ensure_ascii=False)`; `git diff` shows only the added lines.

`scripts/check-package.mjs` was not created (that is pds-3-2). Nothing under `FREE/`, `packages/`, `docker/`, `vite.config.ts` or the `Makefile` was touched.

## Acceptance Reasoning

### Runtime reads (Step 0)

- **Coordination notes.** Running `rg -n 'COORDINATION-NOTE \(open\): \[pds-1-[12] → pds-3-1\]' …/progress/` found both notes still open. Their canonical tokens are at `session-001.md:102` and `session-002.md:82`, with re-carries at `session-015.md:119,121` and list mentions in `session-005.md` / `session-007.md`. Their inputs are honoured:
  - B004 `.phpunit.result.cache`, B005 `phpunit.xml.dist`, B044 `.gitignore` (all three `strip:pds-3-1` in `pcp-baseline.md` rows 130, 131, 170);
  - every `.map` and every `sourceMappingURL` comment stripped.
- **Plugin Check regex.** In `site/web/app/plugins/plugin-check/includes/Checker/Checks/Plugin_Repo/File_Type_Check.php`, `look_for_hidden_files` (line 219) uses `'/^((?!\/vendor\/|\/node_modules\/|\/vendor_prefixed\/|\/vendor-prefixed\/).)*\/\.[\w\.\-_]+$/'` (line 221). The class `[\w\.\-_]` excludes `/`, so only a final path component that starts with a dot matches. `dist/.vite/manifest.json` is not flagged. Paths under `vendor/` are exempt.
- **Live-tree differences from the prompt:**
  - The prompt/plan said 41 files carry mapping comments. The live free dist had **33** (all `.js`; `main-CoLAmhiE.css` carries none).
  - `vendor/composer/installed.json` uses Composer 2's `{packages, dev, dev-package-names}` shape.
  - The lock's `packages-dev` lists 29 names. They were read from the original lock at runtime, not hard-coded.
- **Predecessor handoffs.** Read the Phase 1, 1.5, 2 and 2.5 review handoffs. None touches `.gitignore`, `eslint.config.js`, `FREE/composer.*`, the `Makefile` or `docker/`. pds-2-review edited `commands.json` (the capture snippet), and my edit preserves that content.

### Enumeration, keep/strip lists, hard-exclude set

The enumeration is `git -C <repo> ls-files -- site/web/app/plugins/section-editor-kit` (`trackedPluginPaths`, line 254; via `git()` at line 246). It returns 148 tracked files.

Kept, by top-level entry (101 files):

| Entry | Files |
|---|---|
| `assets/` | 8 (incl. `assets/fonts/fonts.css`) |
| `configs/` | 38 |
| `demo-content/` | 15 |
| `includes/` | 27 |
| `languages/` | 1 |
| `readme.txt` | 1 |
| `schemas/` | 3 |
| `section-editor-kit.php` | 1 |
| `starter/` | 7 (incl. `starter/sek.yml`) |

Stripped tracked, by top-level entry (47 files):

| Entry | Files |
|---|---|
| `tests/` | 39 |
| `bin/` | 2 |
| `cli/` | 1 |
| `docs/` | 1 |
| `.gitignore` (B044) | 1 |
| `phpunit.xml.dist` (B005) | 1 |
| `composer.json` | 1 (staged for Composer, then deleted) |
| `composer.lock` | 1 (staged for Composer, then deleted) |

- `STRIP_TOP_LEVEL` also names `.phpunit.result.cache` (B004). It is untracked, so `git ls-files` never lists it, but it is present on disk in the dev tree and absent from the artifact.
- The hard-exclude belt applies anywhere outside `vendor/`. It covers the dir names `.claude`, `.context`, `.frameworks` and `node_modules`, and the name patterns `^\.git`, `^CLAUDE\.md$`, `^\.env$`, `\.log$` and `^\.phpunit\.result\.cache$`. It hard-excluded 0 tracked files this run. Its absence on the final tree is asserted in-script (`assertFinalTree`) and by `find` (below).
- No live tracked top-level entry was unclassified, so there was nothing to stop and record.

Final artifact files by top-level entry (410 files):

| Entry | Files | Breakdown |
|---|---|---|
| `assets/` | 8 | |
| `configs/` | 38 | |
| `demo-content/` | 15 | |
| `dist/` | 37 | `dist/assets` 34, `feature-flags.json` 1, `icons/feature-icons.svg` 1, `.vite/manifest.json` 1 |
| `includes/` | 27 | |
| `languages/` | 1 | |
| `readme.txt` | 1 | |
| `schemas/` | 3 | |
| `section-editor-kit.php` | 1 | |
| `starter/` | 7 | |
| `vendor/` | 272 | `autoload.php` 1, `bin` 1, `composer` 12, `opis` 223, `section-editor-kit` 6, `symfony` 29 |

`dist/`: 72 built files, 37 kept and 35 stripped. The stripped set is 33 `*.map`, `vite.svg` and `sprites/test-icons.svg`. 33 `sourceMappingURL` comment lines were removed.

Byte proof that only the comment line goes: `diff` of source vs staged `main-D5rPvyjM.js` shows exactly one removed line, `< //# sourceMappingURL=main-D5rPvyjM.js.map`. `cmp` of the source minus its last line against the staged file gives `cmp exit=0`.

### Fail-closed proof

```
$ node --input-type=module -e "import { classifyTrackedPaths } from './scripts/package-free.mjs'; try { classifyTrackedPaths(['readme.txt','includes/A.php','tests/x.php','newdir/x.php']); console.log('DID NOT THROW') } catch (e) { console.log('THREW:', e.message) }"
THREW: [package-free] tracked top-level plugin entry in neither the keep nor the strip list: newdir. Add each to KEEP_TOP_LEVEL or STRIP_TOP_LEVEL in scripts/package-free.mjs deliberately; the package is not built until every tracked entry is classified.
```

The import did not trigger a packaging run, so the `process.argv[1] &&` guard works. A companion call, `classifyTrackedPaths(['readme.txt','includes/A.php','tests/x.php','includes/.gitkeep'])`, returned `{"kept":["readme.txt","includes/A.php"],"stripped":["tests/x.php"],"hardExcluded":["includes/.gitkeep"]}`. No files were created in the plugin.

### `test-icons.svg` decision

It is stripped. Evidence:

```
$ rg -uu -n -F 'test-icons' src site/web/app/plugins/section-editor-kit/includes site/web/app/plugins/section-editor-kit/section-editor-kit.php vite.config.ts; echo "SWEEP_DONE exit=$?"
SWEEP_DONE exit=1
```

`rg -uu -l -F 'test-icons' site/web/app/plugins/section-editor-kit/dist` also returned no hits; no built JS references it. Its only source is `public/sprites/test-icons.svg`, which Vite copies from `public/`. `src` references to `/sprites/…` appear only in two `*.test.tsx` files, for `colors.svg` and `icons.svg`, not `test-icons`.

### Subprocess discipline (four patterns)

- The policy comment is at lines 111-124, next to `const execFileAsync = promisify(execFile)` (125) and `const MAX_BUFFER = 32 * 1024 * 1024` (126). Every call site passes `maxBuffer: MAX_BUFFER`.
- The call sites, all `execFileAsync` with an args array and no shell:

  | Line | Call |
  |---|---|
  | 246 | `git` (`ls-files`, `status --porcelain`) |
  | 323 | `docker compose … run` |
  | 354 | `docker image ls` |
  | 369 | `docker run` |
  | 403 | `find <staging> -type l` |
  | 541 | `zip` |
  | 586 | `npm run build:free` |

- The container commands at 331 (`ls`), 448 (`php -r`), 483 (`find … -exec php -l {} ;` as array elements) and 622 (`composer install`) go through `runner.run`, which wraps the line 323 or 369 call.

```
$ rg -n -F -e 'exec(' -e 'execSync(' -e 'execFileSync(' -e 'shell: true' -e 'shell:true' scripts/package-free.mjs; echo "SWEEP_DONE exit=$?"
112://   1. execFile only — never exec, never execSync, never spawn({shell:true}).
117://   3. No shell — `shell: true` never appears in this file; even the
SWEEP_DONE exit=0
```

Both hits are inside the policy comment.

### Isolation and the status self-check

- The staging dir is `mkdtempSync(join(os.tmpdir(), 'sek-package-free-'))` (line 594) and is removed in the `finally` (line 661).
- Copied into staging: the kept tracked files, the filtered `FREE/dist`, and the rewritten `composer.*`. Nothing is symlinked.
- Read back: the whole staged tree, copied with `cpSync` to `build/section-editor-kit/` inside the `try`. Every reported metric is computed before the `finally`.
- The start/end snapshots run `git status --porcelain -- site/web/app/plugins/section-editor-kit packages` (lines 250, 575, 669). The start was empty on both runs, so no warning was printed. The end equalled the start, and the summary prints `plugin/packages git status unchanged by packaging`.
- After the runs, `ls /tmp | rg sek-package-free` gave exit 1 (no leftover staging), and `docker ps -a | rg run` gave exit 1 (no leftover `run` containers).

### Composer step

- **Container path that ran:** `docker compose run` on both runs. The fallback was not needed. It was rehearsed once manually in scratch, not by the script, with the exact fallback argv: `docker run --rm --user 1000:1000 [-e COMPOSER_MIRROR_PATH_REPOS=1] -v <scratch>/pkg:/package -v <repo>/packages:/var/www/packages sek-free-php-cli:latest …`. The rehearsal results:
  - `ls` listed `composer.json`;
  - `composer install` exited 0;
  - no symlinks;
  - the same suffix `0cbed791426a40d362b8e2c8cb7e0f16`;
  - `diff -r` of its `vendor/` against the script's `vendor/` printed `VENDOR_IDENTICAL`.

  The scratch dir was then removed.
- **Mount preflight output, verbatim (run 1):**

```
[package-free] container path: docker compose run; preflight ls -la /package:
total 108
drwxr-xr-x 10 www-data www-data   280 Oct  5 15:20 .
drwxr-xr-x  1 root     root        32 Oct  5 15:20 ..
drwxr-xr-x  3 www-data www-data    80 Oct  5 15:20 assets
-rw-r--r--  1 www-data www-data  1189 Oct  5 15:20 composer.json
-rw-r--r--  1 www-data www-data 82647 Oct  5 15:20 composer.lock
drwxr-xr-x  3 www-data www-data    60 Oct  5 15:20 configs
drwxr-xr-x  4 www-data www-data    80 Oct  5 15:20 demo-content
drwxr-xr-x  5 www-data www-data   120 Oct  5 15:20 dist
drwxr-xr-x  3 www-data www-data   580 Oct  5 15:20 includes
drwxr-xr-x  2 www-data www-data    60 Oct  5 15:20 languages
-rw-r--r--  1 www-data www-data  1961 Oct  5 15:20 readme.txt
drwxr-xr-x  2 www-data www-data   100 Oct  5 15:20 schemas
-rw-r--r--  1 www-data www-data 13555 Oct  5 15:20 section-editor-kit.php
drwxr-xr-x  5 www-data www-data   120 Oct  5 15:20 starter
```

- **Lock rewrite** (`stageComposerFiles`, line 285), applied to the staged copies only:
  - `composer.json`: the single path repo gets `url: /var/www/packages/sek-core` and `options.symlink: false`.
  - `composer.lock`: the `section-editor-kit/sek-core` entry gets `dist.url: /var/www/packages/sek-core` and `transport-options.symlink: false`. `relative: true` is kept; it is irrelevant with an absolute URL and no symlink.
  - Both files are serialised with `JSON.parse`/`JSON.stringify`.
  - `COMPOSER_MIRROR_PATH_REPOS=1` is passed via `-e`.
  - No `composer update` is run.
- **Expected Composer warning.** It appeared on both runs, and the script detects and reports it. Verbatim from the rehearsal log: `Warning: The lock file is not up to date with the latest changes in composer.json. You may be getting outdated dependencies. It is recommended that you run \`composer update\` or \`composer update <package name>\`.` Composer also prints `Composer could not detect the root package (section-editor-kit/section-editor-kit) version, defaulting to '1.0.0'`, which is harmless and deterministic because `/package` is not a git repo.
- **The three vendor assertions** (`assertVendor`, line 402) all passed on both runs:
  1. `find <staging> -type l` printed nothing. `vendor/bin/yaml-lint` is `a php script, ASCII text executable`, a proxy file.
  2. `vendor/section-editor-kit/sek-core/src` is a real directory (checked with `lstat`; not a symlink).
  3. `installed.json` contains `{"dev": false, "dev-package-names": []}` and none of the lock's 29 `packages-dev` names. It contains all 7 locked production packages: opis/json-schema, opis/string, opis/uri, section-editor-kit/sek-core, symfony/deprecation-contracts, symfony/polyfill-ctype, symfony/yaml.

### Autoloader suffix and determinism

- Run 1 suffix: `ComposerAutoloaderInit0cbed791426a40d362b8e2c8cb7e0f16`.
- Run 2 suffix: `ComposerAutoloaderInit0cbed791426a40d362b8e2c8cb7e0f16`.
- This equals `composer.lock`'s `content-hash` (`0cbed791426a40d362b8e2c8cb7e0f16`). Composer derives the suffix from the lock, so `config.autoloader-suffix` was **not** pinned.
- The script also asserts `autoload_static.php` carries `ComposerStaticInit<same suffix>`.

Determinism recipe (`writeZip`, line 533):

- normalise after the copy, on `build/section-editor-kit/`, with the root directory entry listed **and** normalised;
- fixed `2026-01-01T00:00:00Z` times;
- `0o755` for dirs and executables, `0o644` for other files;
- a byte-sorted explicit entry list (473 entries, no `-r`);
- `zip -X -q`, `TZ=UTC`, `cwd: build/`.

ZIP hashes:

- run 1: `ef78eb316f0fe02be3113a866b957fc1f8871aa149f9c921ece5286400fcf7b0`
- run 2: `ef78eb316f0fe02be3113a866b957fc1f8871aa149f9c921ece5286400fcf7b0` (**identical**)

`unzip -tq` gives `No errors detected in compressed data of build/section-editor-kit.zip.`

### Classmap smoke check and `php -l`

- **Method** (`checkClassmap`, line 447). Inside the container, `php -r "echo json_encode(require '/package/vendor/composer/autoload_classmap.php', JSON_UNESCAPED_SLASHES);"` prints the map. Requiring the classmap file returns an array and loads no class.
- Declared symbols are enumerated in Node over every `.php` under staged `includes/` and `vendor/section-editor-kit/sek-core/src/`. The first `^\s*namespace\s+([\w\\]+)\s*;` gives the namespace, and every `^\s*(?:(?:final|abstract|readonly)\s+)*(?:class|interface|trait|enum)\s+(\w+)` gives a name. FQCN = namespace\Name.
- Each FQCN must be a classmap key. Its posix-normalised container path, taken relative to `/package`, must equal the declaring file and must exist in staging.
- **Result: 31 declared symbols resolved, classmap size 249, 0 failures.** The 31 are 26 classes under `includes/`, plus 3 interfaces, 1 trait and 1 final class in sek-core.
- **`php -l`** (`lintPhp`, line 481) ran once on the compose path with argv `['find','/package','-path','/package/vendor','-prune','-o','-name','*.php','-exec','php','-l','{}',';']`.
- Enumerated `.php` files outside `vendor/`: 31 (`includes/` 27, `section-editor-kit.php` 1, `starter/` 3). `No syntax errors detected in` lines: 31. There were no `Errors parsing` or `Parse error` lines. Result: **31/31**.

### ESLint `isPathIgnored`

- Before the edit: `isPathIgnored(build/section-editor-kit/dist/assets/main.js) = false`.
- After the edit: `isPathIgnored(build/section-editor-kit/dist/assets/main.js) = true`.

### Gitignore

```
$ git status --porcelain --ignored -- build
!! build/
```

The file-count contract is idempotent: both runs gave 410 files, 473 ZIP entries, 101 kept tracked files and 37 kept dist files.

### Entry point

`const isMainModule = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href` (line 716), unchanged from the precedent. `npm run package:free` fired it (both runs below). A `node -e` import did not.

### Verification outputs (verbatim)

Free stack: `make ps SITE=free` showed `sek_free_php_cli`, `sek_free_php_fpm`, `sek_free_mysql` and `sek_free_nginx` all `Up`.

`npm run package:free` run 1: `exit=0` (11.4 s wall). The summary block, verbatim:

```
[package-free] composer install --no-dev (in container) …
[package-free] emitted build/section-editor-kit/ and build/section-editor-kit.zip
  tracked:          148 (kept 101, stripped 47, hard-excluded 0)
  kept by entry:    {"assets":8,"configs":38,"demo-content":15,"includes":27,"languages":1,"readme.txt":1,"schemas":3,"section-editor-kit.php":1,"starter":7}
  stripped by entry:{".gitignore":1,"bin":2,"cli":1,"composer.json":1,"composer.lock":1,"docs":1,"phpunit.xml.dist":1,"tests":39}
  dist:             37 kept, 35 stripped, 33 sourceMappingURL comments removed
  vendor:           7 packages (opis/json-schema, opis/string, opis/uri, section-editor-kit/sek-core, symfony/deprecation-contracts, symfony/polyfill-ctype, symfony/yaml) via docker compose run; "lock file is not up to date" warning seen (expected)
  autoloader:       ComposerAutoloaderInit0cbed791426a40d362b8e2c8cb7e0f16
  classmap check:   31 declared symbols resolved (classmap size 249)
  php -l:           31/31 files clean
  tree:             410 files, 473 zip entries
  zip:              1952.5 KB, sha256 ef78eb316f0fe02be3113a866b957fc1f8871aa149f9c921ece5286400fcf7b0
  plugin/packages git status unchanged by packaging
```

`npm run package:free` run 2: `exit=0`. It gave the same summary, with `autoloader: ComposerAutoloaderInit0cbed791426a40d362b8e2c8cb7e0f16` and `zip: 1952.5 KB, sha256 ef78eb316f0fe02be3113a866b957fc1f8871aa149f9c921ece5286400fcf7b0`.

```
$ sha256sum build/section-editor-kit.zip   # after run 1
ef78eb316f0fe02be3113a866b957fc1f8871aa149f9c921ece5286400fcf7b0  build/section-editor-kit.zip
$ sha256sum build/section-editor-kit.zip   # after run 2
ef78eb316f0fe02be3113a866b957fc1f8871aa149f9c921ece5286400fcf7b0  build/section-editor-kit.zip

$ unzip -Z1 build/section-editor-kit.zip | rg '\.map$'; echo "SWEEP_DONE exit=$?"
SWEEP_DONE exit=1

$ rg -uu -F -l 'sourceMappingURL' build/section-editor-kit; echo "SWEEP_DONE exit=$?"
SWEEP_DONE exit=1

$ rg -uu -l -F 'linkUrlPlaceholder' build/section-editor-kit/dist
build/section-editor-kit/dist/assets/LinkField-DsWsaXt0.js
build/section-editor-kit/dist/assets/main-D5rPvyjM.js

$ find build/section-editor-kit -type l
(no output; find exit=0)

$ unzip -l build/section-editor-kit.zip | head
Archive:  build/section-editor-kit.zip
  Length      Date    Time    Name
---------  ---------- -----   ----
        0  2026-01-01 00:00   section-editor-kit/
        0  2026-01-01 00:00   section-editor-kit/assets/
     2920  2026-01-01 00:00   section-editor-kit/assets/admin-chrome.css
        0  2026-01-01 00:00   section-editor-kit/assets/fonts/
     4491  2026-01-01 00:00   section-editor-kit/assets/fonts/OFL-bitter.txt
     4383  2026-01-01 00:00   section-editor-kit/assets/fonts/OFL-manrope.txt
     4513  2026-01-01 00:00   section-editor-kit/assets/fonts/OFL-roboto-mono.txt
```

The entries are byte-sorted, so `section-editor-kit.php` sorts after `assets/` and is not within the first ten lines. A targeted check confirms it sits directly under the folder, and that the folder is the only top-level entry:

```
$ unzip -l build/section-editor-kit.zip | rg ' section-editor-kit/section-editor-kit\.php$| section-editor-kit/readme\.txt$'
     1961  2026-01-01 00:00   section-editor-kit/readme.txt
    13555  2026-01-01 00:00   section-editor-kit/section-editor-kit.php
$ unzip -Z1 build/section-editor-kit.zip | awk -F/ '{print $1}' | sort -u
section-editor-kit
```

Strip and keep checks on the tree:

```
--- root listing (ls -A build/section-editor-kit)
assets configs demo-content dist includes languages schemas starter vendor readme.txt section-editor-kit.php
--- strip names at root: find build/section-editor-kit -maxdepth 1 \( -name tests -o -name bin -o -name cli -o -name docs -o -name phpunit.xml.dist -o -name .gitignore -o -name composer.json -o -name composer.lock -o -name .phpunit.result.cache \)
(no output; find exit=0)
--- hard excludes outside vendor: find build/section-editor-kit -path build/section-editor-kit/vendor -prune -o \( -name .claude -o -name .context -o -name .frameworks -o -name CLAUDE.md -o -name '.git*' -o -name node_modules -o -name .env -o -name '*.log' -o -name .phpunit.result.cache \) -print
(no output; find exit=0)
--- keep list present
present section-editor-kit.php
present readme.txt
present includes
present assets
present assets/fonts
present assets/fonts/fonts.css
present configs
present schemas
present languages
present demo-content
present starter
present starter/sek.yml
present dist/.vite/manifest.json
present dist/feature-flags.json
present vendor/section-editor-kit/sek-core/src
present vendor/autoload.php
--- dist stripped absent
ls build/section-editor-kit/dist/sprites → "No such file or directory" (test-icons.svg was its only file); dist root: assets icons feature-flags.json (.vite hidden); no vite.svg
```

```
$ git status --porcelain     # before writing these handoffs
 M .context/praxis/config/commands.json
 M .gitignore
 M eslint.config.js
 M package.json
?? scripts/package-free.mjs
```

That is only the four edited files and the new script, plus this task's `handoffs/` files once they are written.

```
$ npm run type-check > <scratch>/tc.log 2>&1; echo "type-check exit=$?"
type-check exit=0
$ npm run lint > <scratch>/lint.log 2>&1; echo "lint exit=$?"     # run after package:free, with build/ present
lint exit=0
```

## Deviations

None.

The `docker run` fallback (pre-approved) was implemented but did not need to run, because `docker compose run` succeeded on both runs. It was rehearsed manually in scratch, as recorded above.

The additions that go beyond the prompt are not departures: the `dev: false`, all-production-packages-installed and `vendor/autoload.php` assertions, and the classmap-path-equals-declaring-file check. Each adds a stricter check inside the stated scope.

## Coordination notes

- **Closes (for the documentation step to flip):**
  - `COORDINATION-NOTE (open): [pds-1-1 → pds-3-1]` (B004/B005/B044 strip rows). B005 and B044 are stripped as tracked plugin-root entries. B004 is untracked and absent from the artifact; the in-script hard-exclude belt and `STRIP_TOP_LEVEL` both name it.
  - `COORDINATION-NOTE (open): [pds-1-2 → pds-3-1]` (maps). All 33 `.map` files are stripped and all 33 `sourceMappingURL` comment lines removed. The `rg -uu` sweep returns 0 hits, with a positive control.
  - The open copies are at `session-001.md:102`, `session-002.md:82`, `session-015.md:119,121`, plus the list mentions in `session-005.md:89,91` and `session-007.md:78,80`.
- **Interface for pds-3-2** (`check:package`). The artifact layout is:
  - `build/section-editor-kit/`, plus `build/section-editor-kit.zip` with the single top-level folder `section-editor-kit/`;
  - `dist/` keeps `.vite/manifest.json`, `feature-flags.json` and `icons/feature-icons.svg`;
  - `vendor/bin/yaml-lint` is present (a Composer proxy file) and legitimate;
  - `packageFree()` is exported and returns the summary object (`sha256`, counts, `distStripped`, `vendorPackages`) should pds-3-2 want it.

  pds-3-2's freshness rule diffs the artifact `dist/` against `FREE/dist` with maps and mapping comments normalised away. The comment strip removes the whole comment line including its own newline, and nothing else, as proven by `cmp`.
- **For pds-5-2.** `vendor/` ships upstream package files (opis 223 files, symfony 29) that may include markdown or LICENSE files. Plugin Check exempts `vendor/` from `hidden_files`, but other file-type checks were not run here; that is pds-5-2's scope, as the task-creation record notes.

## Lessons applied

- **`subprocess-injection-via-args-array`.** All seven `execFileAsync` call sites (git, docker compose run, docker image ls, docker run, find, zip, npm) use explicit args arrays, no shell, no Sync variants, and `maxBuffer: MAX_BUFFER` (32 MB). That includes the in-container `find … -exec php -l {} ;`, which is passed as array elements rather than `sh -c`, and the `-v <staging>:/package` mount spec, which is a single array element. The four-pattern policy comment sits at lines 111-124, next to the `execFileAsync` definition. The `rg -F` sweep's only hits are lines 112 and 117 of that comment.
- **`fixture-isolation-for-round-trip-tests`** (build-tooling facet). The destructive step, `composer install`, never runs in the committed plugin tree. It runs in a `mkdtempSync` staging copy populated with exactly the kept tracked files plus filtered dist, and the copy is removed in `finally`. The committed `composer.json`/`composer.lock` are only read; the rewrites touch the staged copies. The before/after `git status --porcelain -- <plugin> packages` snapshot compare throws on any change, and it held on both runs. Building `FREE/dist` in place via `build:free` is the sanctioned exception, since `dist/` is gitignored build output.
- **`host-vs-container-path-discipline`.** The host staging path is never passed to the container as a path value. It is bind-mounted at the container-canonical `/package`, and every in-container argument uses `/package/…`. sek-core is addressed as `/var/www/packages/sek-core`, the php-cli service's mount of `../../packages` (and the fallback's explicit `-v <repo>/packages:/var/www/packages`). The script throws a mount-naming error unless the preflight `ls -la /package` lists `composer.json`. Classmap container paths are mapped back to staged paths by `posix.relative('/package', …)`.
- **`handoff-runtime-read`.** At runtime I read the two coordination notes (canonical plus re-carried copies), pcp-baseline rows B004/B005/B044, the precedent `build-kit-zip.mjs`, the live `FREE/composer.json`/`composer.lock`, the compose php-cli service, `vite.config.ts` `resolveOutDir`, the PHP readers, `eslint.config.js`, `.gitignore`, `package.json` and `commands.json`. I located each site by identifier and also grepped the Phase 1/1.5/2/2.5 review handoffs for edits to the files I touch. The live tree corrected two prompt facts: there are 33 mapping comments, not 41, and the CSS carries none.
