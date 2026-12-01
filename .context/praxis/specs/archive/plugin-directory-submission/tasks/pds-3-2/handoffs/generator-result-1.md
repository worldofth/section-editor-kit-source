# Generator Result — pds-3-2 (iteration 1)

## What was implemented

`npm run check:package` now runs `scripts/check-package.mjs`, the release gate over `build/section-editor-kit/`. The core is a pure `inspectPackage(dir, options)` that walks the tree with `lstat` (never following links) and returns one result per rule: `{ name, status: 'pass'|'fail'|'error', hits, allowlisted, message? }`. Beside it sit the pure `compareDist(artifactDist, buildDist)`, `exitCodeFor(results, { allowPlaceholderUrls })` and `formatReport`. The only impure parts are the CLI: reading `packages-dev` from `FREE/composer.lock`, and the single subprocess `npm run build:free`, via `execFileAsync` with an args array and a 32 MB `maxBuffer`. The header comment carries the four-pattern policy. The main-module guard uses `pathToFileURL`.

Design decisions beyond the prompt:

- A part that cannot run is an `error` result, not an exception. That includes an unparsable `installed.json` (from `inspectPackage`), a failed `build:free` (`freshness`), and an unreadable `composer.lock` (`dev-package-names`). `exitCodeFor` maps any `error` to 2, so the 2-over-1 precedence lives in the pure function. Every computed rule is still printed.
- On a failed `build:free`, the error message carries the last 8 lines of the build's stdout/stderr. I added this after my first run was exit 2 with an opaque "Command failed". The cause was a real type error in my own test file, which `tsc -b` inside `build` caught (`tsc` covers `scripts/*.test.ts`).
- Tier A uses one combined alternation regex per line with `(?<![A-Za-z0-9_$])…(?![A-Za-z0-9_$])`. Tier B is a plain case-sensitive substring, so it is stricter than identifier-bounded.
- The hidden-file rule uses Plugin Check's regex verbatim, applied to `/<relative path>` (`^((?!\/vendor\/|\/node_modules\/|\/vendor_prefixed\/|\/vendor-prefixed\/).)*\/\.[\w.\-_]+$`). It tests file entries only, so the `dist/.vite` directory passes and a stray `.DS_Store` file fails.
- The placeholder allowlist entry is excused only if the number of lines containing `shape` across files matching the glob equals `count`. A second copy anywhere, or the shape in another file type, fails.

## Files changed

- `/data/projects/wp-component-editor/scripts/check-package.mjs` (new): the gate. It exports `inspectPackage`, `compareDist`, `exitCodeFor`, `formatReport`, `RULE_NAMES`, `TIER_A_IDENTIFIERS`, `TIER_B_TOKENS`, `TIER_B_ALLOWLIST` and `PLACEHOLDER_ALLOWLIST`.
- `/data/projects/wp-component-editor/scripts/check-package.test.ts` (new): 94 Vitest cases over synthetic `mkdtemp` trees.
- `/data/projects/wp-component-editor/package.json`: added `"check:package": "node scripts/check-package.mjs"` after `package:free`.
- `/data/projects/wp-component-editor/.context/praxis/config/commands.json`: added `notes.check-package`. The `validation.check-package` token already existed from pds-3-1 (confirmed).

Nothing under `FREE/`, `src/` or `packages/` was edited. `scripts/package-free.mjs` was not touched. Nothing was committed.

## Rules and scopes

| Rule | Scope |
|---|---|
| `main-file` | Root `section-editor-kit.php` is a regular file with a header carrying `Plugin Name`, `Version`, `Requires at least`, `Requires PHP`, `License` and `Text Domain: section-editor-kit`. Root `readme.txt` exists. |
| `no-source-maps` | Any `*.map` file, or any text file anywhere (vendor included) containing `sourceMappingURL`. |
| `no-dev-cruft` | (a) Root only: `tests`, `bin`, `cli`, `docs`, `phpunit.xml.dist`, `.phpunit.result.cache`, `.gitignore`, `composer.json`, `composer.lock`. (b) Outside `vendor/`, any path component `.git*`, `.claude`, `.context`, `.frameworks`, `CLAUDE.md`, `node_modules`, `.env`/`.env.*`, `*.log`. (c) Hidden **files** per Plugin Check's regex. |
| `no-symlinks` | `lstat` of every entry. |
| `vendor-no-dev` | `vendor/composer/installed.json` is present (missing is FAIL, unparsable is ERROR/exit 2), lists none of `devPackageNames`, and has `dev:false` and an empty `dev-package-names`. `sek-core` and `sek-core/src` are each `lstat`-ed separately and must be real directories. |
| `premium-denylist` | Tier A: the 64 names, whole-identifier and case-sensitive, over `dist/**/*.{js,css}`. Tier B: 9 tokens as substrings over every text file except third-party `vendor/` (`vendor/section-editor-kit/sek-core/` is scanned). Allowlist of 5 exact-line entries. |
| `placeholder-urls` | URL-shaped `scheme://` + `localhost` / `*.example.invalid` / `*.example.com` (optional port). Scans every `.php`, `readme.txt` and every text file under `dist/`, minus third-party vendor. Allowlist of 2 shapes. |
| `freshness` (CLI only) | Runs `npm run build:free`, then `compareDist` of the artifact `dist/` against `FREE/dist`. It ignores `*.map`, `vite.svg`, `sprites/test-icons.svg` (the only pds-3-1-stripped non-map files) and `sourceMappingURL` comment lines. It compares file sets and contents. |

Tier A list: loaded as written, **64 distinct names** (the handoff text says "60"; the list itself holds 64). All 64 were confirmed to fire against the premium bundle (ad-hoc check: 64 distinct names hit in `section-editor-kit-pro/dist/assets/*.js`) and to have 0 hits in the free bundle.

## Dry-run inventory (real artifact, allowlists emptied)

All checked against the live artifact `build/section-editor-kit/`, with the checker plus an independent `rg -uu` cross-check (positive control: `linkUrlPlaceholder` hits in `dist/assets/LinkField-DsWsaXt0.js:137` and `main-D5rPvyjM.js:7316`).

| Path:line | Rule / token | Disposition |
|---|---|---|
| (none) | Tier A, all 64 names over `dist/**/*.{js,css}` | clean, 0 hits |
| `assets/admin-chrome.css:11` | Tier B `section-editor-kit-pro` | allowlist: developer comment naming the paired Pro stylesheet, not user-facing |
| `includes/MetaBox.php:75` | Tier B `section-editor-kit-pro` | allowlist: integration guard, only detects whether Pro is active |
| `includes/AdminPages.php:551` | Tier B `section-editor-kit-pro` | allowlist: same guard, separate entry because `path` differs |
| `includes/AdminPages.php:831` | Tier B `section-editor-kit-pro` | allowlist: guard (`return is_plugin_active(...)`) |
| `includes/AdminPages.php:873` | Tier B `section-editor-kit-pro` | allowlist: path to Pro's optional field-types dir, read only when Pro is installed |
| (none) | Tier B other 8 tokens | clean, 0 hits |
| `dist/assets/main-D5rPvyjM.js:7316` | placeholder `https://example.com` | allowlist (shape `linkUrlPlaceholder: "https://example.com"`): input placeholder text |
| `dist/assets/main-D5rPvyjM.js:19685` | placeholder `http://example.com` | allowlist (shape `new URL(url, "http://example.com")`): `@wordpress/api-fetch` parse base |
| `section-editor-kit.php:31` | placeholder `http://localhost:4321/` | **leak, expected**: `SEK_DOCS_BASE_URL`, pds-6-1 replaces it (D1). Not allowlisted; the gate fails on it by design. |

No real premium leak was found, so nothing needs a human call on plugin source. Live-tree differences from the prompt: line numbers matched the prompt; the `main-*.js` chunk is `main-D5rPvyjM.js` (the hash differs from pds-1-2's `main-9AKGdIvh.js`, as the Phase 1 review noted); and the second placeholder hit's full line is `query = new URL(url, "http://example.com").search.substring(1);`, matched by shape as prescribed.

## Final allowlists

Tier B (path, token, full trimmed line, count, reason), each `count: 1`:

1. `includes/MetaBox.php`, `section-editor-kit-pro`, `$isPremiumActive = is_plugin_active('section-editor-kit-pro/section-editor-kit-pro.php');`: integration guard that only detects the Pro plugin; no Pro code ships.
2. `includes/AdminPages.php`, same token, same line text: same reason.
3. `includes/AdminPages.php`, same token, `return is_plugin_active('section-editor-kit-pro/section-editor-kit-pro.php');`: same reason.
4. `includes/AdminPages.php`, same token, `return WP_PLUGIN_DIR . '/section-editor-kit-pro/configs/field-types/';`: path to Pro's optional field-types directory, read only when Pro is installed.
5. `assets/admin-chrome.css`, same token, `* Paired file: section-editor-kit-pro/assets/admin-chrome.css. Kept`: developer comment, not user-facing.

Placeholder (path glob, shape, count, reason):

1. `dist/assets/*.js`, `linkUrlPlaceholder: "https://example.com"`, 1: LinkField URL input placeholder, not a followable link.
2. `dist/assets/*.js`, `new URL(url, "http://example.com")`, 1: `@wordpress/api-fetch` `getQueryString()` parse base; library code, never requested.

`GlobalSectionsTab` and `GlobalSectionField` are deliberately not denylisted (Phase 1 review: the global-section strings family is code-only and stays in free). A test pins that.

## Test list (`scripts/check-package.test.ts`, 94 tests, all green)

- `clean tree`: passes every rule (with `dist/.vite/manifest.json` and a vendor dotfile present); `inspectPackage` is deterministic (deep-equal across two calls).
- `main-file`: missing main file; each of 6 missing header fields; wrong Text Domain; missing `readme.txt`.
- `no-source-maps`: a `.map` file; a `//# sourceMappingURL=` line in `.js`; a `/*# sourceMappingURL= */` in `.css`.
- `no-dev-cruft`: 9 root classes (`tests/`, `bin/`, `cli/`, `docs/`, `phpunit.xml.dist`, `.phpunit.result.cache`, `.gitignore`, `composer.json`, `composer.lock`); 9 outside-vendor classes; a hidden file outside `vendor/`. Does-not-over-fire cases: `vendor/bin/yaml-lint`, `vendor/foo/bar/composer.json`, a vendor dotfile, `dist/.vite/manifest.json`, and a nested non-root `tests/` and `composer.json`.
- `no-symlinks`: a symlink.
- `vendor-no-dev`: a dev package; `dev:true`; non-empty `dev-package-names`; `installed.json` missing (FAIL, exit 1); `sek-core/src` missing; `sek-core` symlink (co-fires with `no-symlinks`); `sek-core/src` symlink (co-fires with `no-symlinks`); unparsable `installed.json` (ERROR) with another rule failing, giving exit 2.
- `premium-denylist`: 64 loaded and distinct; Tier A in `.js` and in `.css`; no match inside longer identifiers; case-sensitive; scope proof (Tier-A-only name `scopeHandle` in PHP passes); every one of the 9 Tier B tokens fails in PHP; Tier B in `readme.txt`, a `.pot` and a YAML file; third-party vendor not scanned while `sek-core` is; `GlobalSectionsTab`/`GlobalSectionField` not denylisted. Allowlist: five entries, each `count: 1`; all present passes and is listed; same token on a different line fails; a second copy of an excused line fails; synthetic `count: 2` passes with two copies and fails with three; a full-line mismatch (trailing text) fails.
- `placeholder-urls`: `localhost` in PHP fails only this rule; 5 URL shapes fail; `readme.txt` and a dist file fail; a bare `you@example.com` passes; look-alike hosts pass; vendor not scanned. Allowlist: each of the two shapes passes and is listed; a second occurrence in another chunk fails; the shape outside the allowlisted path fails.
- `exitCodeFor`: 0 clean; 1 with only `placeholder-urls` failing and 0 under the flag; 1 under the flag when another rule also fails; 2 with an error state, even with failures or the flag.
- `formatReport`: FAIL lines and the last line naming failing rules; `BYPASSED` plus the banner and no `FAIL`; the allowlisted block with reasons.
- `compareDist`: identical passes; map/`vite.svg`/`test-icons.svg`/mapping-comment-only differences pass; a changed byte, a missing file and an extra file fail; a renamed same-content chunk fails as missing plus extra; a real dist content change fails freshness while `inspectPackage` still passes (the CLI-only co-fire).

## Acceptance Reasoning

| Rule | Proves it fires | Proves it does not over-fire |
|---|---|---|
| `main-file` | missing main; 6 missing fields; wrong domain; missing readme | clean tree; real artifact PASS |
| `no-source-maps` | `.map`, `.js` line, `.css` comment; real-artifact mutation with a copied `.map` gives `FAIL no-source-maps`, exit 1 | clean tree; real artifact (33 comments already stripped) PASS |
| `no-dev-cruft` | 9 root classes, 9 anywhere classes, hidden file | `vendor/bin/yaml-lint`, vendor `composer.json`, vendor dotfile (the real artifact has `vendor/opis/string/.editorconfig`), `dist/.vite`, nested `tests/`/`composer.json` |
| `no-symlinks` | symlink; both `sek-core` symlink cases | clean tree (no links) |
| `vendor-no-dev` | dev package, flags, missing JSON (FAIL), missing `src`, symlinked `sek-core` and `src`; unparsable JSON gives ERROR | clean tree; real artifact (7 packages, `dev:false`) PASS |
| `premium-denylist` | Tier A in `.js` and `.css`; all 9 Tier B tokens; Tier B in readme/pot/yml; `sek-core` scanned | Tier A name in PHP passes (scope proof); longer identifiers and case differences pass; third-party vendor skipped; `GlobalSections*` not denylisted; allowlisted lines pass; real artifact PASS with 5 excused lines |
| `placeholder-urls` | 5 URL shapes; `localhost` in PHP; readme; dist; real artifact fails on `section-editor-kit.php:31` | bare email; look-alike hosts; vendor skipped; two allowlisted shapes pass |
| `freshness` | changed byte, missing file, extra file | identical dirs; map / `vite.svg` / `test-icons.svg` / mapping-comment diffs; real artifact vs fresh build PASS |

Exit-code contract: covered by the `exitCodeFor` and `formatReport` tests, and by CLI runs 1 to 5 below.

## Verification (verbatim, one command at a time)

Self-sweep of the test file:

```
$ rg -n -F -e 'GreyedOutTab' -e 'Install Section Editor Kit Pro' -e 'section-editor-kit-pro' -e 'upsellStrings' -e 'installProCta' -e 'globalSectionConfig' -e 'MassMigration' scripts/check-package.test.ts; echo "SWEEP_DONE exit=$?"
SWEEP_DONE exit=1
```

`npm run test -- scripts/check-package.test.ts` (exit 0):

```
 ✓ scripts/check-package.test.ts (94 tests) 66ms
 Test Files  1 passed (1)
      Tests  94 passed (94)
```

`npm run package:free` (exit 0), then `npm run check:package` (**exit=1**; cut to 170 columns):

```
> section-editor-kit@0.0.0 check:package
> node scripts/check-package.mjs

PASS main-file
PASS no-source-maps
PASS no-dev-cruft
PASS no-symlinks
PASS vendor-no-dev
PASS premium-denylist
FAIL placeholder-urls
  section-editor-kit.php:31: define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');
PASS freshness

Allowlisted (excused, with reasons):
  [premium-denylist] assets/admin-chrome.css:11: [section-editor-kit-pro] * Paired file: section-editor-kit-pro/assets/admin-chrome.css. Kept -- Developer comment naming the paired stylesheet in the Pro plugin; not user-facing.
  [premium-denylist] includes/AdminPages.php:551: [section-editor-kit-pro] $isPremiumActive = is_plugin_active('section-editor-kit-pro/section-editor-kit-pro.php'); -- Integration guard that only detects whether the Pro plugin is active; no Pro code ships.
  [premium-denylist] includes/AdminPages.php:831: [section-editor-kit-pro] return is_plugin_active('section-editor-kit-pro/section-editor-kit-pro.php'); -- Integration guard that only detects whether the Pro plugin is active; no Pro code ships.
  [premium-denylist] includes/AdminPages.php:873: [section-editor-kit-pro] return WP_PLUGIN_DIR . '/section-editor-kit-pro/configs/field-types/'; -- Path to the Pro plugin's optional field-types directory, read only when Pro is installed; no Pro code ships.
  [premium-denylist] includes/MetaBox.php:75: [section-editor-kit-pro] $isPremiumActive = is_plugin_active('section-editor-kit-pro/section-editor-kit-pro.php'); -- Integration guard that only detects whether the Pro plugin is active; no Pro code ships.
  [placeholder-urls] dist/assets/main-D5rPvyjM.js:7316: linkUrlPlaceholder: "https://example.com", -- LinkField URL input placeholder text (src/strings/fields.ts); not a followable link.
  [placeholder-urls] dist/assets/main-D5rPvyjM.js:19685: query = new URL(url, "http://example.com").search.substring(1); -- @wordpress/api-fetch getQueryString() parse base for relative URLs; library code, never requested.

FAILED rules: placeholder-urls
```

`npm run check:package -- --allow-placeholder-urls` (**exit=0**; allowlisted block identical to above and omitted here):

```
PASS main-file
PASS no-source-maps
PASS no-dev-cruft
PASS no-symlinks
PASS vendor-no-dev
PASS premium-denylist
BYPASSED placeholder-urls
  section-editor-kit.php:31: define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');
  ================================================================
  WARNING: placeholder-URL rule bypassed (--allow-placeholder-urls) — not releasable until pds-6-1 swaps the domains
  The hits above are real. This artifact must not be submitted.
  ================================================================
PASS freshness
...
OK (placeholder-urls BYPASSED, not releasable)
```

Manual mutation (scratch copy of the artifact, plus a copied `ImageField-DJFkDZfq.js.map`; scratch copy removed afterwards), `node scripts/check-package.mjs <scratch>/m --allow-placeholder-urls`, **exit=1**:

```
PASS main-file
FAIL no-source-maps
  dist/assets/ImageField-DJFkDZfq.js.map: source map file
PASS no-dev-cruft
PASS no-symlinks
PASS vendor-no-dev
PASS premium-denylist
BYPASSED placeholder-urls
  ...banner...
PASS freshness
FAILED rules: no-source-maps
```

Missing artifact dir, `node scripts/check-package.mjs <scratch>/does-not-exist`, **exit=2**:

```
check-package: artifact directory not found: <scratch>/does-not-exist
Run "npm run package:free" first to produce build/section-editor-kit/.
```

Subprocess sweep:

```
$ rg -n -F -e 'exec(' -e 'execSync(' -e 'execFileSync(' -e 'shell: true' -e 'shell:true' scripts/check-package.mjs
16://   1. execFile only — never exec, never execSync, never spawn({shell:true}).
18://   3. No shell — "shell: true" never appears in this file.
```

Both hits are in the header comment (lines 16 and 18).

`git status --porcelain`:

```
 M .context/praxis/config/commands.json
 M package.json
?? scripts/check-package.mjs
?? scripts/check-package.test.ts
```

(this task's own `handoffs/` files are written after that snapshot). `FREE/dist` does not appear.

Gates: `npm run type-check` exit 0; `npm run lint` exit 0; full `npm run test -- --run` exit 0 (136 files, 2217 tests passed).

## Deviations

None.

In-scope fixes (not deviations): my first test-file draft had an unused `@ts-expect-error` and an unused constant. `tsc -b` (part of `build:free`) rejected them, which made the first CLI run exit 2. Both were removed, and the CLI now surfaces the build's output tail so such a failure is diagnosable.

## Coordination notes

- **Closes (for the documentation step to flip):** both `COORDINATION-NOTE (open): [pds-1-2 → pds-3-2]` notes. The denylist note is consumed (64 names loaded, count recorded above). The placeholder note is consumed (2 shape allowlist entries). The open copies are at `session-002.md:84,86`, `session-015.md:122,123`, plus the list mentions in `session-005.md:92,93` and `session-007.md:81,82`.
- **For pds-5-2 / pds-6-1:** until pds-6-1 swaps `SEK_DOCS_BASE_URL`, `check:package` exits 1 with only `placeholder-urls` failing; pds-5-2 should use `npm run check:package -- --allow-placeholder-urls`. After pds-6-1, `check:package` must exit 0 without the flag.
- **Packaging defects found:** none. One observation for pds-5-2: `vendor/opis/string/.editorconfig` ships (a hidden file under `vendor/`). Plugin Check's regex exempts it, and the checker's positive control covers it.
- **Allowlist maintenance:** the Tier B entries match full trimmed lines. A legitimate edit of one of those five source lines requires updating `TIER_B_ALLOWLIST`, which is the intended friction.
- Every CLI run rebuilds `FREE/dist` (about a full `build:free`); never run two in parallel.

## Lessons applied

- `schema-generation-invariant`: `package:free` stays the only producer; the checker only reads and judges. Its one write is rebuilding the gitignored `FREE/dist` through `build:free`, and it never edits the artifact.
- `detector-must-not-contain-its-own-token`: the test file builds the tokens at runtime (`'scope' + 'Handle'`, `'Greyed' + 'OutTab'`) and imports `TIER_A_IDENTIFIERS`, `TIER_B_TOKENS`, `TIER_B_ALLOWLIST` and `PLACEHOLDER_ALLOWLIST` from the module. The self-sweep returned `SWEEP_DONE exit=1` (no hits). I wrote the file, swept, then ran the test, as ordered.
- `subprocess-injection-via-args-array`: the single subprocess (`npm run build:free`) goes through `execFileAsync` with an args array, no shell, no Sync, and a 32 MB `maxBuffer`. The policy is pinned in the header comment, and the five-pattern sweep hits only that comment.
- `fixture-isolation-for-round-trip-tests`: every test builds a synthetic tree in `mkdtempSync` and removes it in `afterEach`; no test touches `build/` or `FREE/`. The manual mutation ran on a scratch copy that was then removed, and `build/` was never mutated.
- `handoff-runtime-read`: read pds-3-1's generator and evaluator handoffs (artifact layout, `test-icons.svg` stripped, mapping comments removed with their newline, `vendor/bin/yaml-lint` legitimate, `installed.json` shape). Read the pds-1-2 handoff sections in full (the count is 64, not 60). Read the Phase 1 review (do not denylist `GlobalSections*`; compare content, not filenames). Verified the live `installed.json` keys (`packages`, `dev`, `dev-package-names`), the `File_Type_Check.php` regex and `composer.lock` `packages-dev` before writing the rules.
