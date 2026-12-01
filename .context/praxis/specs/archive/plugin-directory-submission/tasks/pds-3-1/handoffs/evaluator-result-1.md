# Evaluator Result: pds-3-1

status:
  typecheck: passed
  lint: passed
  test: not-applicable
  build: passed   # package-free
  browser: not-applicable
  overall: passed

verdict: pass
iteration: 1

## Phase 0/1 (mechanical)
- Docker free stack up (sek_free_php_cli etc. Up). commands.json has `package-free` -> `npm run package:free` (line 24) plus `check-package` and `notes.package-free`.
- package:free run 1 exit=0; sha256 A = ef78eb316f0fe02be3113a866b957fc1f8871aa149f9c921ece5286400fcf7b0
- package:free run 2 exit=0; sha256 B = ef78eb316f0fe02be3113a866b957fc1f8871aa149f9c921ece5286400fcf7b0 -> A == B (deterministic)
- Summary: tracked 148 (kept 101, stripped 47), dist 37 kept/35 stripped/33 map comments removed, 7 vendor pkgs, classmap 31 symbols (size 249), php -l 31/31, tree 410 files, 473 zip entries, 1952.5 KB.
- type-check exit=0; lint exit=0 (run after build/ existed); ESLint isPathIgnored('build/section-editor-kit/dist/assets/main.js') = true.

## Phase 2
- Subprocess sweep (five rg -F patterns): hits only at lines 112 and 117, both inside the header policy comment; `SWEEP_DONE exit=0`. Call sites (lines 246, 323, 354, 369, 403, 541, 586) are all `execFileAsync` + args array + `maxBuffer: MAX_BUFFER`; no shell, no Sync. docker compose run / docker run / zip call sites verified as array argv.
- Isolation: `git status --porcelain -- plugin packages` diff vs before: empty (pl=0). Overall `git status --porcelain` diff vs before: empty (all=0). Script takes start/end snapshots (startStatus/endStatus, ~line 575/669) and throws on difference.
- `git status --porcelain --ignored -- build` -> `!! build/`; `git ls-files build` -> empty.
- Scope: git diff --stat touches only commands.json, .gitignore, eslint.config.js, package.json (+ this task's handoffs/index.yaml); untracked: scripts/package-free.mjs + task handoffs. `scripts/check-package.mjs` does not exist. Nothing under FREE/, packages/, docker/, vite.config.ts, Makefile changed.

## Phase 3 (unzip-and-assert; extracted to scratch, since removed)
1. Shape: single top-level `section-editor-kit`; section-editor-kit.php and readme.txt present at root. `diff -r` extracted vs build/section-editor-kit: exit 0 (empty).
2. Tracked-set: expected 101, actual 101 (outside dist/ vendor/). `comm -23` (missing): empty. `comm -13` (extra): empty.
3. Strip list: root-only find for tests, bin, cli, docs, phpunit.xml.dist, .phpunit.result.cache, .gitignore, composer.json, composer.lock: no output (`SWEEP_DONE root`). Outside vendor/ for .git*, .claude, .context, .frameworks, CLAUDE.md, node_modules, .env, *.log: no output (`SWEEP_DONE hard`). Hidden files outside vendor/ (`-type f -name '.*'`): no output (`SWEEP_DONE hidden`). Plugin Check look_for_hidden_files regex (File_Type_Check.php:221) `/^((?!\/vendor\/|\/node_modules\/|...).)*\/\.[\w\.\-_]+$/` tests only final component; scope matches. (It also allows `.gitignore`/`.distignore`, so B044 stripping is belt-and-braces.)
4. Maps: `unzip -Z1 ... | rg '\.map$'` -> `SWEEP_DONE exit=1`; `rg -uu -l -F sourceMappingURL <extract>` -> `SWEEP_DONE exit=1`; positive control `linkUrlPlaceholder` hits dist/assets/LinkField-DsWsaXt0.js and dist/assets/main-D5rPvyjM.js. dist root: `assets icons feature-flags.json` (+ hidden .vite); no vite.svg; dist/sprites absent. test-icons evidence: `rg -uu -n -F test-icons src FREE/includes FREE/section-editor-kit.php vite.config.ts FREE/dist` -> `SWEEP_DONE exit=1` (no references) -> strip decision supported.
5. Runtime reads: manifest has 33 entries / 34 referenced file+css entries, 0 missing under dist/. feature-flags.json, fonts.css + 3 woff2 (plus 3 OFL txt), starter/sek.yml (+page-templates, post-types, sections), demo-content/fixtures (starter-demo.json, starterkit-showcase.json) and images/, languages/section-editor-kit.pot, schemas (3 json), configs/field-types all present.
6. dist match: copy of FREE/dist in scratch with *.map, vite.svg, test-icons.svg removed and mapping-comment lines stripped (`sed -i '/^\/\/# sourceMappingURL=/d;/^\/\*# sourceMappingURL=.*\*\/$/d'`), `diff -r <copy> <extract>/dist` -> only "Only in d: sprites" (my copy's now-empty directory, an artefact of my cleanup); no file differences; 37 files.
7. vendor: `find -type l` empty; sek-core/src is a real dir; `diff -r vendor/section-editor-kit/sek-core/src packages/sek-core/src` exit 0. installed.json = opis/json-schema, opis/string, opis/uri, section-editor-kit/sek-core, symfony/deprecation-contracts, symfony/polyfill-ctype, symfony/yaml; lock packages-dev has 29 names; overlap: []. autoload_classmap.php and autoload.php exist.
8. Classmap: independently enumerated declarations in includes/ + sek-core/src: 31 resolved, 0 bad (key exists and path exists); classmap has 249 entries. `php -l` via docker exec -i sek_free_php_cli (stdin) on includes/Migrations/* and section-editor-kit.php: "No syntax errors detected" x2. (Note: `docker ps | rg php_cli` matches both sek_premium_php_cli and sek_free_php_cli; use the free one.)
9. Determinism: zipinfo shows `drwxr-xr-x`/`-rw-r--r--` (3.0 unx), timestamp 26-Jan-01 00:00; vendor/bin/yaml-lint is `-rwxr-xr-x`. Autoloader suffix in autoload_real.php: ComposerAutoloaderInit0cbed791426a40d362b8e2c8cb7e0f16, same as the generator's both runs. Entry order: byte-sorted by path *without* trailing slash (e.g. `Variables/` before `Variables.php` before `Variables/Ref...`), consistent with listZipEntriesSorted (sort on `rel`); `sort -c` on raw names flags this, which is not a defect, only a note for pds-3-2 if it assumes slash-inclusive ordering.
10. Fail closed: `classifyTrackedPaths(['readme.txt','includes/A.php','tests/x.php','evalnew/x.php'])` -> `THREW: [package-free] tracked top-level plugin entry in neither the keep nor the strip list: evalnew. Add each ...`. No files created in plugin; import did not trigger a run (argv guard works).

## Phase 4 (qualitative)
- Lint pass (scripts/package-free.mjs lintPhp ~481-505): counts `No syntax errors detected in` vs enumerated count, throws on `Errors parsing|Parse error`. OK.
- Container step (stageComposerFiles ~285-306, resolveContainerRunner ~316+): composer.json and composer.lock both rewritten to /var/www/packages/sek-core with symlink false; preflight ls -la /package with clear mount error; fallback to docker run implemented; no composer update; COMPOSER_MIRROR_PATH_REPOS=1 per the generator's report.
- Strip/keep: KEEP_TOP_LEVEL (150) and STRIP_TOP_LEVEL (166) are explicit data with reason comments; unknown entry throws; root-only names are matched on the top-level component; dot-dir exclusion is name-pattern based (`^\.git` etc.), `.vite` is kept; comment regex removes only the comment line.
- Determinism: normalised on build/ tree after copy (writeZip). Entry point uses `process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href` (line 716); `npm run package:free` reached it. Failure: errors thrown with named messages, `process.exitCode = 1`; staging removed in `finally` (line 661) with counts computed before.
- Wiring: `/build/` anchored in .gitignore; eslint `'build'` global ignore; package.json script; both commands.json tokens and notes.package-free present and accurate.
- Handoff truthfulness spot-checks (all held): (1) 410 files / 473 entries / identical hashes: reproduced; (2) 31/31 classmap and php -l, classmap size 249: reproduced independently; (3) fail-closed throw and unchanged git status: reproduced.

## Findings
None blocking. Observation only: the zip entry order is byte-sorted on slash-less paths (see item 9).
