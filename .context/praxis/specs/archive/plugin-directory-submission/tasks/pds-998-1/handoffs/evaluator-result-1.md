# Evaluator Result: pds-998-1 (iteration 1)

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed          # build:free 0, build:premium 0
  php-test: passed       # make test 0
  package-free: passed   # E0 = 2d40bc27…1552
  check-package: passed  # exit 0, BYPASSED exactly section-editor-kit.php:31
  plugin-check: passed   # exit 0, teardown verified from outside
  browser: passed        # spot-check-free 25 passed / 2 skipped; spot-check-premium 33 passed
  overall: passed
verdict: pass
iteration: 1
```

Scratch dir (outside the repo, deleted at the end; see § Scope and residue): `/tmp/claude-1000/-data-projects-wp-component-editor/927b7bf8-d5f2-491c-876e-d9f033c5605a/scratchpad/pds-998-1-eval-7sZS`. The generator's `/tmp/pds-998-1-SI8ITi` was read only as a cross-check.

HEAD at evaluation: `09a758c2`. No root `.env` exists (`test -e .env` → 1, before and after every step). The shell carries no `VITE_*` key (`env | rg -o '^VITE_…'` → exit 1). The real `.env` could therefore not be read, copied or edited, and was not.

## Phase 0: independent "before" (diagnostic swap, restored)

| Step | Observation |
|---|---|
| status-before | ` M` commands.json, handoffs/index.yaml, check-package.mjs, package-free.mjs, src/index.css, vite.config.ts; `??` generator-result-1.md, process-reflection-generator.md, scripts/package-free.test.ts |
| HEAD shape | `rg -c -F '@source not "../site"' index.css.head` → `1` (old shape confirmed) |
| Q0 (generated now with `/dev/urandom`) | `pb-[1568298490px]`. Before use, `rg -uu -F -l` over `.` → exit 1, and the bare number over `. docs-site marketing-site` → exit 1 |
| Q0 file | `handoffs/q0-scratch.md`, tracked-tree path, `git check-ignore` → exit 1 (not ignored) |
| Old-config builds | `build:free` exit 0 → `main-LTtm90rr.css` (181,386 B); `build:premium` exit 0 → `main-LTtm90rr.css`, byte-identical to free |
| **Negative control** | `rg -uu -c -F 'pb-\[1568298490px\]'` = **1** in both before-free and before-premium (`:is(.sek-editor, .sek-admin) .pb-\[1568298490px\] {`). So the old config did scan `.context/`, and a later equal sha is meaningful. It fired on the first attempt, so no redo was needed. |
| Q0 removal | file deleted; `rg -uu -F 'pb-[1568298490px]' .context` → `SWEEP_DONE exit=1` |
| **Restore** | `cp index.css.generator src/index.css`; `cmp` → `restored`; `git status --porcelain` diff against status-before → identical (`status_equal`) |

Phase 1 steps 4-5 then rebuilt both dists from the restored file.

## Phase 1: mechanical checks (strictly sequential; each exit code read off its logfile command)

Preflight: `make up SITE=free` 0, `make up SITE=premium` 0. `make isAccessible SITE=free` 0 (`OK: https://free.sek.dev.tom-hopkins.com returned HTTP 200`) and `make isAccessible SITE=premium` 0 (`OK: https://sek.dev.tom-hopkins.com returned HTTP 200`), run separately. Neither needed a retry.

| # | Command | Exit | Key output |
|---|---|---|---|
| 1 | `npm run type-check` | 0 | `tsc -b --noEmit`, clean |
| 2 | `npm run lint` | 0 | `eslint .`, clean |
| 3 | `npm run test -- --run` | 0 | **Test Files 138 passed (138); Tests 2283 passed (2283)**. That is 137/2,272 plus the new file and its 11 tests. |
| 3b | `npx vitest run scripts/package-free.test.ts --reporter=verbose` | 0 | 1 file, 11 passed. Named: SOURCE_STATUS_PATHS › watches every tracked input…, › names only paths that exist…, › is frozen; src/index.css › turns automatic source detection off…, › has no whole-framework import…, › replaces the old deny-list…, › lists src and only existing in-repo product paths…; viteEnvKeys › returns only VITE_-prefixed keys…, › returns an empty list…, › runs before the build in both scripts…, › maps the checker's env-guard could-not-run result to exit 2… |
| 4 | `npm run build:free` | 0 | `main-CPn6DZXP.css` (104,059 B), `main-C0jGlnPK.js`. Byte-identical (`cmp`) to the generator's `after-free.css`. |
| 5 | `npm run build:premium` | 0 | `main-CPn6DZXP.css` (byte-identical to free), `main-CbLzSDba.js`, `massMigrationAdmin-BJriPcAw.css` |
| 6 | `make test` | 0 | Free: `Tests: 853, Assertions: 8258, Skipped: 1.` Premium: `OK (317 tests, 1659 assertions)`. `rg -c -i 'deprecated\|notice\|warning'` = **10**. All 10 are `PHP Notice: Function wp_is_block_theme was called incorrectly … in /var/www/html/web/wp/wp-includes/functions.php on line 6260`. Log lines 12-16 come right after the free suite's `Installing...` and lines 44-48 right after the premium suite's `Installing...`, so they are WordPress core `_doing_it_wrong` notices from the test-library install bootstrap (5 + 5). There are no other Deprecated, Notice or Warning lines. |
| 7 | `npm run package:free` | 0 | **E0 = `2d40bc2761b73107b842c6f0905e931f5a5095422d5351391ec666c01fe61552`**, the same as the generator's S0. `tree: 411 files, 474 zip entries`, `php -l: 31/31 files clean`, 7 vendor packages, `release-input git status unchanged by packaging` |
| 8 | `npm run check:package -- --allow-placeholder-urls` | 0 | PASS main-file, no-source-maps, no-dev-cruft, no-symlinks, vendor-no-dev, premium-denylist, source-parity, freshness. `BYPASSED placeholder-urls` with exactly one hit: `section-editor-kit.php:31: define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');`. Last line: `OK (placeholder-urls BYPASSED, not releasable)` |
| 9 | `make plugin-check` | 0 | WordPress pinned 7.1.2, latest offer 7.1.3, Plugin Check pin 2.1.0. A/A_repo ERROR 0 WARNING 0; V/V_repo ERROR 477 WARNING 82 (559); K/K_repo ERROR 3. `gate: plugin_repo_errors=0 sek_core_plugin_repo_errors=0 sek_core_stub_plugin_repo_errors=0 third_party_vendor_items=490 (V) / 490 (V_repo)`, `gate result: pass`, last line `[plugin-check] exit=0 PASS: zero plugin_repo errors on the artifact, clean activation and smoke, teardown complete` |
| 9t | teardown (verbatim commands) | 0 | `pcp-wp=1`, `stub=1`, `tmp=0`. MySQL: no `wordpress_pcp` row, no `pcp_harness` row, `COUNT(*)` = `5` |
| 10a | `npx playwright test --project=spot-check-free --output=test-results/pds-998-1-eval/free` | 0 | **25 passed, 2 skipped** (27.4 s; wall-clock 28,016 ms against the 120,000 ms spot-check budget) |
| 10b | `npx playwright test --project=spot-check-premium --output=test-results/pds-998-1-eval/premium`, started only after 10a exited | 0 | **33 passed** (43.7 s; wall-clock 44,352 ms against 120,000 ms) |

Playwright pre-dispatch checks:
- The project names `spot-check-free` and `spot-check-premium` exist in `playwright.config.ts`.
- The REST root returned `200 application/json` on both sites (`curl -sk`, the permalink fallback).
- `site/web/app/mu-plugins/` held only `bedrock-autoloader.php` and `bedrock-disallow-indexing`.
- Bundle freshness: the free and premium `main-CPn6DZXP.css` were newer than `src/index.css`.

Post-run cleanup: `git status --porcelain -- site/web/app/mu-plugins` was empty, `git diff --stat -- site/web/app/themes` was empty, and the mu-plugins listing was unchanged. `rm -rf test-results/pds-998-1-eval` ran, and `test -e` returned 1.

## Phase 2a: selector diff (own extractor)

Extractor (`extract-cssTree.cjs`, written by me and independent of the generator's character walker and its postcss cross-check): a `css-tree` AST walk that collects every `ClassSelector` node in any rule prelude at any depth.

```js
const csstree = require('/data/projects/wp-component-editor/node_modules/css-tree');
const ast = csstree.parse(css, { parseValue: false, parseCustomProperty: false, onParseError: … });
csstree.walk(ast, { visit: 'ClassSelector', enter(node) { out.add(node.name + '\t' + csstree.generate(node)); } });
```

css-tree reports 7 parse errors in every file, before and after alike. I located all 7 by offset: they sit only in the two `@supports (…) or (…)` at-rule preludes (offsets 100-194 and 7061-7062), not in any selector, so no class is lost. As a cross-check, run on the generator's own CSS files it gives 1,208 (before) and 621 (after), the same as the generator's counts. The two "after" sets are equal, and the "after" CSS files are byte-identical (`cmp`).

| Build | Before (`main-LTtm90rr.css`) | After (`main-CPn6DZXP.css`) | Removed | **Added** | Generator |
|---|---|---|---|---|---|
| free | 1,214 | 621 | 593 | **0** | 1,208 / 621 / 587 / 0 |
| premium | 1,214 | 621 | 593 (identical list to free) | **0** | 1,208 / 621 / 587 / 0 |

The "before" difference is +6, all from `.context`:
- `pb-\[1568298490px\]`: my Q0;
- `mt-\[683927777px\]`, `mt-\[713979788px\]`, `mt-\[878436642px\]`, `mt-\[878660360px\]`: the generator's probes, now in `generator-result-1.md` (each number's `rg -uu -l` hits only that file);
- `not-sr-only`: the generator's handoff writes `` `not-sr-only` `` as a bare token. Outside `.context`, it occurs only under `site/` themes and vendor and node_modules, which the old scan excluded.

So all 6 are class (a), and "after" matches exactly.

**Removed-selector sweep** (`sweep-eval.cjs`): for each of the 593 selectors, unescape it, run `rg -uu -F -l -- <class>` over `src`, `FREE/includes`, `PRO/includes`, `PRO/admin`, `FREE/section-editor-kit.php`, `PRO/section-editor-kit-pro.php`, `FREE/starter`, `FREE/demo-content`, `FREE/configs`, `PRO/configs`, `packages/sek-core/src`, `public`, `FREE/assets`, `FREE/schemas` and `PRO/assets` (the generator's `@source` list is `src` only). Then a token-boundary regex runs on each hit file. The script exits 2 on a missing path or an rg error, and it exited 0.
- Positive control `flex-col`: 16 files. Q0 gives 0 hits, as expected.
- Product hits: **50 selectors, exactly the generator's 49 (b) + 1 (c) set** (`comm` both directions empty). The other 543 have no product hit: 537 (a) plus my 6 extras.
- Boundary hits: 14.
  - 10 are the generator's CSS/comment/value cases: `bg-surface-2`, `ease-*` ×4 and `selection:bg-primary` in `src/index.css` comments or theme variables, `outline-ring/50` in `@apply`, `list-item` in `preflight.css`, and `drop-shadow` as a CSS function value in `ColorField.tsx`.
  - `running` is class (c), in PHP comments.
  - My regex also flagged `border-2`, `border-primary/40`, `border-destructive/40` and `border-selection` in `ComponentCard.tsx:154` and `sonner.tsx:21-28`. I investigated: each occurs only with Tailwind v4's important suffix (`border-2!`, `border-primary/40!`, `border-destructive/40!`, `border-selection!`). Those real candidates **survive**: `border-2\!`, `border-primary\/40\!`, `border-destructive\/40\!` and `border-selection\!` are each present in the after set. Only the bare prose forms went. The generator's (b) "substring of a longer kept token" decision is sound.
- I listed the enclosing token for the other 36 substring-only hits. All are longer kept candidates (`max-h-48`, `data-[state=open]:zoom-in-95`, `focus-visible:ring-[3px]`, `min-w-0`, `text-selection-foreground!` and others), CSS custom properties (`--animate-accordion-*`), or non-class words (`vi.isolateModules`, `ddp-10`, `(lpl-4-1)`, `resizes`, `border-left-color:`).

**Every product hit is in the generator's classification table with a sound decision. No used class was lost, and nothing needed restoring.**

Spot-check of five class-(a) removals, chosen by `shuf` (`rg -uu -l -F`, excluding node_modules, vendor and build):

| Selector | Found in |
|---|---|
| `md:grid-cols-3` | `.context` (8), `marketing-site` (src 2, dist 2), `playground` (25), `site/` themes and acorn cache only (16) |
| `focus-visible:outline-[var(--sek-color-secondary)]` | `playground` only |
| `dark:text-orange-400` | `.context/praxis` (4), repo-root `dist/` cruft (1) |
| `hover:bg-[var(--sek-color-green-30)]` | `playground` only |
| `tracking-[0.16em]` | `playground` only |

None of the five is in a product path.

## Phase 2b: the pin is real

Installed `tailwindcss` and `@tailwindcss/vite` are both 4.1.18.
- `node_modules/tailwindcss/dist/lib.js`: `@tailwind` with `utilities…` params is split on spaces, with `if(z.startsWith("source(")){let I=z.slice(7,-1);if(I==="none"){S=I;continue}…`. Its only guards are `p!==null` (a second directive) and `reference`, with no nesting check, and it returns `root:S`.
- `@source` throws ``"`@source` cannot be nested."`` when `N.parent!==null`, parses `not ` and `inline(` prefixes, and pushes `{base, pattern, negated}`.
- `node_modules/@tailwindcss/vite/dist/index.mjs`: `(this.compiler.root==="none"?[]:this.compiler.root===null?[{base:this.base,pattern:"**/*",negated:!1}]:[…]).concat(this.compiler.sources)`.
- The generator's cited evidence matches the installed source verbatim.

`src/index.css`:
- `:7` is `@tailwind utilities source(none);`, nested in `.sek-editor, .sek-admin`;
- `:23` is the only `@source`, `"../src"`, at top level;
- there is no `@source not` line;
- the comment at `:12-22` cites "plugin-directory-submission pds-review-full H1" and the lesson, and gives the add-a-path rule.

`rg` over `src/**/*.css` for `@tailwind`, `@import "tailwindcss"`, `@source`, `@config` and `@plugin` finds only `index.css:4` (`tailwindcss/theme.css`), `:7` and `:23`.

## Phase 2c: determinism against non-source edits (own probes, generated now)

Probes: Q1 `ml-[3228999051px]`, Q2 `pt-[3802799377px]`. Before use, each probe string and each bare number gave `SWEEP_DONE exit=1` over `.` and over `docs-site marketing-site` (8 sweeps).

| Run | Edit | Result |
|---|---|---|
| Control | Q1 in untracked `src/__eval-probe.html`, then `npm run build:free` (exit 0) | **Fires**: `main-CMxfFVY8.css::is(.sek-editor, .sek-admin) .ml-\[3228999051px\] {`. File deleted (`test -e` → 1). `git status --porcelain -- src` → ` M src/index.css` only, the intended edit, equal to status-before. |
| **E0** | none (gate 7) | `2d40bc2761b73107b842c6f0905e931f5a5095422d5351391ec666c01fe61552` |
| **E1** | Q1 in new `.context/…/pds-998-1/handoffs/eval-probe-q1-scratch.md` (did not pre-exist; not ignored) | `2d40bc27…1552`, **E1 == E0** (411 files, 474 entries). File deleted (`test -e` → 1). |
| **E2** | Q2 in untracked `marketing-site/src/eval-probe-q2-scratch.md` (`git -C marketing-site status` showed `?? src/eval-probe-q2-scratch.md`) | `2d40bc27…1552`, **E2 == E0**. File deleted; `git -C marketing-site status --porcelain` → empty |
| E3 | none (after the env probes, 2d) | `2d40bc27…1552` again |

Residue: `git status --porcelain` equals status-before. `git -C docs-site status --porcelain` and `git -C marketing-site status --porcelain` are both empty. `rg -uu -F -l` for 3228999051, 3802799377 and 1568298490 over `.` all give `SWEEP_DONE exit=1`.

## Phase 2d: `.env` isolation

- `vite.config.ts:25-30`: a 5-line comment, then `envDir: command === 'build' ? false : undefined,`. It applies to builds only, with a comment.
- Clean baseline: `npm run build:free` (exit 0), with no probe present, then `sha256sum FREE/dist/assets/* > clean-dist.sha` (67 lines). The root `.env` does not exist, so its mtime could not be recorded; `test -e .env` returned 1 before and after.
- File probe: `.env.local` did not pre-exist. I wrote `VITE_COALESCE_WINDOW_MS=859914504` (fresh random; absent repo-wide first).
  - Positive control: Vite's own `loadEnv('production', cwd)` with the default envDir returns the key `VITE_COALESCE_WINDOW_MS` (keys only printed). So the file is a real read candidate when envDir is not `false`.
  - `npm run build:free` exited 0, and `sha256sum FREE/dist/assets/* | diff - clean-dist.sha` printed nothing (exit 0).
  - `rg -uu -c -F 859914504 FREE/dist` → exit 1.
  - `.env.local` was deleted (`test -e` → 1).
- Process environment (probe `984223076`, absent repo-wide first):
  - **Necessity control**: `VITE_COALESCE_WINDOW_MS=<n> npm run build:free` exits 0, and the value reaches `main-CyBtambe.js` (1 hit). The guard is required.
  - **package:free guard**: `VITE_COALESCE_WINDOW_MS=<n> npm run package:free` → **exit 1**, with output `[package-free] FAILED: VITE_* variables are set in the environment (VITE_COALESCE_WINDOW_MS). Vite copies them into the bundle and no git snapshot can see them, so a release build refuses to run. Unset them and re-run.` The value is absent from the log (`rg -c` exit 1). Nothing was built: the manifest mtime stayed 1791909256 → 1791909256 and the ZIP mtime 1791909215 → 1791909215.
  - **check:package guard**: `VITE_COALESCE_WINDOW_MS=<n> npm run check:package -- --allow-placeholder-urls` → **exit 2**. The manifest mtime was **unchanged** (1791909256 → 1791909256), which is the proof that no rebuild ran (reviewer note P2). The report shows the seven inspect rules, `PASS source-parity`, `ERROR env-guard` (`could not run the freshness rebuild: VITE_* variables are set in the environment (VITE_COALESCE_WINDOW_MS); …`), **no freshness result**, and `COULD NOT RUN: env-guard`, followed by the checker's existing stderr hint line. The value is absent from the log.
  - Then a normal `npm run package:free` → **E3 = E0** (`2d40bc27…1552`), the free dist assets equal `clean-dist.sha` again (diff exit 0), and the probe value is absent from `FREE/dist` and `build/section-editor-kit` (exit 1).
- `rg -n 'import\.meta\.env\.VITE_' src`: only `src/contexts/HistoryContext.tsx:7` (`VITE_HISTORY_LIMIT`, default `DEV ? 20 : 100`) and `:8` (`VITE_COALESCE_WINDOW_MS`, default 500). This matches the generator's account. The other `import.meta.env` uses are `DEV` only (`main.tsx:178`, `HiddenInput.tsx:182`). `vite.config.ts` and `vite-plugins/` read only `process.env.SEK_BUILD_PROFILE`, and there is no `envPrefix` override.

## Phase 2e: snapshot completeness and packaging audit

`SOURCE_STATUS_PATHS` (exported, frozen) holds 13 paths: the plugin, `packages`, `scripts/package-free.mjs`, `src`, `public`, `build-profiles`, **`vite-plugins`**, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `package.json`, `package-lock.json`.

The tsconfig decisions, checked against installed Vite 7.3.6 (`node_modules/vite/dist/node/chunks/config.js`):
- `:6071` `meaningfulFields` (`jsx`, `target`, `useDefineForClassFields`, `verbatimModuleSyntax` and others) is copied from `loadTsconfigJsonForFile(filename)` (`:6086`, `:6301`) for ts and tsx loaders.
- `:5343` `resolveSolutionTSConfig` maps a solution file to the referenced config that includes the file. The root `tsconfig.json` has `"files": []` and references app and node, and `tsconfig.app.json` includes `src` and sets `target ES2022`, `useDefineForClassFields`, `verbatimModuleSyntax` and `jsx react-jsx`.
- `logger.js:152` `DEFAULT_CONFIG_FILES` lists `vite.config.js` first.
- `tsconfig.node.json` has `noEmit: true` and includes `vite.config.ts`, `vite-plugins/**/*.ts` and `scripts/*.test.ts`.

The generator's evidence holds.

Every tracked input the enumeration table marks as read is in the list. The header comment (`package-free.mjs:97-114`), the list's doc comment (`:191-220`) and `notes.package-free` in `commands.json` name the same 13-path set. `notes.check-package` gained only the env-guard clause.

Four-phase packaging audit:
1. Gates are green (above).
2. The five `rg -F` patterns over `scripts/package-free.mjs` hit only `:143` and `:148`, and over `scripts/check-package.mjs` only `:46` and `:48`. Both are the header discipline comments. `scripts/package-free.test.ts` has no hits (`SWEEP_DONE exit=1`). The single `execFileAsync('npm', ['run', 'build:free'], …)` in the checker was only moved into the `else` branch; it keeps its args array and `maxBuffer`. The isolation self-check printed `release-input git status unchanged by packaging` on every `package:free` run (gate 7, E1, E2, E3). `git status --porcelain --ignored -- build` → `!! build/`.
3. Unzip: `unzip -l` → `474 files` (entries), 411 non-directory entries, and `find build/section-editor-kit -type f` = 411, all equal to the generator's. `unzip -l … | rg -F '.env'` → `SWEEP_DONE exit=1`. The shipped CSS is `main-CPn6DZXP.css`.
4. Activation is covered by gate 9 (activation and starter smoke on the artifact) and the admin look by gate 10.

## Phase 2f: scope and residue

The final `git status --porcelain` equals status-before. The changed tracked files are:
- `src/index.css`, `scripts/package-free.mjs` and `vite.config.ts`;
- `scripts/check-package.mjs`: the header clause, the `viteEnvKeys` import and the env-guard/else block only;
- `.context/praxis/config/commands.json`: `notes.package-free` and `notes.check-package` only;
- this task's `handoffs/index.yaml`.

The untracked files are `scripts/package-free.test.ts` plus this task's handoff files. `scripts/check-package.test.ts` is unchanged, which the prompt allows.

No probe files remain: `q0-scratch.md`, `eval-probe-q1-scratch.md`, `src/__eval-probe.html` and `marketing-site/src/eval-probe-q2-scratch.md` were each deleted and confirmed with `test -e` → 1. `.env.local` is absent and `test-results/pds-998-1*` is absent. The scratch dir was deleted after this handoff was written; the confirmation is in the final report.

## Phase 3: qualitative review

- **Allow-list purity.** One `@source "../src"` (`src/index.css:23`) and no `@source inline(…)`. No path was added "to be safe": the 50 product hits needed nothing restored.
- **Comment quality.** `src/index.css:12-22` states why the list is explicit (H1, `.context` and nested-repo prose became build inputs), the rule (a new class-bearing product tree gets its own source line, never a parent directory), and that paths are stylesheet-relative. The `vite.config.ts:25-29`, `package-free.mjs:97-114` and `:191-220` and `check-package.mjs:9-12` comments are accurate against the code and my runs.
- **Env guards.** There is one exported pure `viteEnvKeys(env)` (`package-free.mjs:245-249`). The checker imports it rather than copying it (`check-package.mjs:63`, and the test confirms there is no `startsWith('VITE_')` copy). It names keys only (proven in both logs) and runs before any build:
  - in `packageFree()` at `:747`, before the start snapshot;
  - in the checker at `:878`, before the only `build:free` call.

  The checker maps the guard through `errorResult` and `exitCodeFor` to 2. Both guards are tested.
- **Tests.** They are cheap and run no build or `dist/` access (they read `src/index.css` and the script sources only). They would fail if automatic detection were restored (`source(none)` regex, plus the no-bare-directive and `@import "tailwindcss"` checks), if `vite-plugins` were dropped from the list, or if an `@source` pointed under `.context`, `.frameworks`, `docs-site` or `marketing-site`. The generator's mutation self-check (1 failed, 10 passed) is consistent with this.
- **Handoff truthfulness** (three Acceptance Reasoning claims, checked against my outputs):
  1. "S0 = S1 = S2 = `2d40bc27…1552`": my E0, E1, E2 and E3 all equal that sha. **TRUE.**
  2. "1,208 → 621, 587 removed, 0 added, for free and premium": my extractor gives exactly 1,208 and 621 on the generator's CSS, my "after" CSS is byte-identical, and added = 0. **TRUE.**
  3. "`check:package` exits 2 with `env-guard`, no freshness result, manifest mtime unchanged": reproduced with a different key and value. **TRUE.**

### Non-blocking observations (no code change required; recorded for pds-998-review)

- **O1 (handoff wording, Low).** The generator's handoff describes class (b) as "hits only inside `src/`". Two (b) entries also hit product paths outside `src/` as substrings: `border-l` in `FREE/` and `PRO/assets/admin-chrome.css` (`border-left-color:`), and `resize` in `PRO/includes/RestController.php` ("resizes"). Its own `sweep-removed.tsv` records those paths, and the (b) decision is still sound (no standalone token). Only the prose summary is imprecise.
- **O2 (residual, Low; extends the generator's recorded residual).** Tailwind's oxide scanner honours `.gitignore` inside the `@source` tree, and git status hides gitignored files. So a future gitignored file under `src/` (scanned or not depending on the tracked root `.gitignore`, or imported by the module graph) would be a build input the snapshot cannot see. None exists today: `git status --porcelain --ignored -- src public vite-plugins build-profiles` shows only ` M src/index.css`. This belongs with the residuals note for the documentation step and does not block.

## Verdict

**pass.**
- All ten validations are green, with independent counts matching pds-review-full plus the new 11 tests.
- The negative control proves the old config scanned `.context`.
- The selector diff shows 0 added, and every product hit was classified soundly.
- E0 = E1 (`.context`) = E2 (`marketing-site`) = E3.
- `.env*` files are kept out of builds.
- Both `VITE_*` process-environment guards fire, name only the key and build nothing.
- The snapshot covers every tracked build input.

```yaml
verdict: pass
iteration: 1
```
