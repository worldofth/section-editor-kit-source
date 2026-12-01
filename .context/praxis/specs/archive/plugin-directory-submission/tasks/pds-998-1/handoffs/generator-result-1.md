# Generator result: pds-998-1 (iteration 1)

## What was implemented

Tailwind now reads only the product source. In `src/index.css` the existing nested directive became `@tailwind utilities source(none);`, so automatic detection is off. The five `@source not` lines were replaced by one top-level `@source "../src";` and a comment that says why the list is explicit and gives the rule for adding a path. The shipped admin CSS (free and premium, which compile the same stylesheet) went from 1,208 to 621 class selectors. 587 were removed and none were added. The removed-selector sweep found no product use of any removed class, so nothing was restored. The free ZIP sha256 is now `2d40bc2761b73107b842c6f0905e931f5a5095422d5351391ec666c01fe61552` (411 files, 474 entries). It stayed the same across a `.context` probe and a `docs-site` probe, and a positive control showed the probe shape is a real Tailwind candidate.

The release-input snapshot now covers every tracked input the build reads. `SOURCE_STATUS_PATHS` in `scripts/package-free.mjs` is exported and gained `vite-plugins`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json` and the packager itself (`scripts/package-free.mjs`). Its doc comment gives one reason per path, and the header's Isolation paragraph restates the list. Nothing else mirrors the list (`rg -n SOURCE_STATUS_PATHS scripts` hits only `package-free.mjs`).

`.env` isolation:

- `vite.config.ts` sets `envDir: command === 'build' ? false : undefined`, so builds read no `.env*` file. Dev and Vitest are unchanged.
- `VITE_*` process-environment variables still reach a build (proven below), so a new exported pure function `viteEnvKeys(env)` returns the sorted `VITE_`-prefixed keys and never the values.
- `packageFree()` throws a `PackageFreeError` that names the keys before its snapshot or build.
- `check-package.mjs` imports the same function. When keys are present it pushes an `env-guard` `error` result and skips the freshness rebuild, so the exit is 2 and every computed rule is still printed.

A new `scripts/package-free.test.ts` (11 tests) locks the path list, the `src/index.css` source declarations, the guard function, the guard-before-build ordering in both scripts, and the checker's could-not-run mapping. None of these tests runs a build.

### Tree-versus-prompt differences (the tree wins)

1. **HEAD is `09a758c2`**, not `66d1b357`. Two commits followed: `1fd20e9d` (task folders) and `09a758c2` "remove old .env", which deleted the tracked, empty `.env.example`. **No root `.env*` file exists at dispatch** (`command ls -a | rg '^\.env'` finds nothing, and `test -e .env.local` returns 1 before and after). So no real `.env` was present to protect or to leak, and Vitest has no root `.env` to inject. The guard tests still pass explicit env objects. The shell environment carries no `VITE_*` key (`env | rg -o '^VITE_[A-Za-z0-9_]*'` exits 1).
2. **The selector count is 1,208, not about 1,314, and it is no larger than at review time.** The before CSS file is `main-BmrHV__i.css` (180,787 bytes), the same hash name the review recorded. Two independent extractors agree on 1,208 as sets: my scratch `selectors.mjs` and a `postcss` + `postcss-selector-parser` cross-check (`xcheck.cjs`), whose `LC_ALL=C sort -u` set-diff exits 0. The review's 1,314 must have counted differently. The prompt's "expect more now" did not hold, because no new class candidate entered the scanned prose between the review and dispatch.
3. **The control's `git status --porcelain -- src`** shows ` M src/index.css` (this task's intended edit), not empty. The probe files themselves are gone.
4. **The baseline sha `1a669ee5…` was not re-measured.** The first `package:free` here already ran with the pinned CSS. File and entry counts match the baseline (411 / 474), and the sha moved only because the CSS changed, as the prompt expected.

## Files changed

- `/data/projects/wp-component-editor/src/index.css`:
  - the directive now reads `@tailwind utilities source(none);`, scope and import structure unchanged;
  - five `@source not` lines replaced by a comment plus `@source "../src";`.
- `/data/projects/wp-component-editor/scripts/package-free.mjs`:
  - the header Isolation paragraph is rewritten to name every snapshot path, the pinned Tailwind and `.env` reads, and the env guard;
  - `SOURCE_STATUS_PATHS` is exported and widened, and its doc comment gives the reason for each path;
  - new export `viteEnvKeys(env)`;
  - `packageFree()` refuses to run while `VITE_*` keys are set (`:747`, before the snapshot and the `build:free` call at `:767`).
- `/data/projects/wp-component-editor/scripts/check-package.mjs`:
  - the exit-code header now carries the env-guard clause;
  - `viteEnvKeys` is imported from `./package-free.mjs`;
  - before the freshness rebuild (`:878`), present keys produce an `env-guard` error result and skip the rebuild;
  - nothing else changed. The existing `npm run build:free` call moved into an `else` branch and was re-indented; no new subprocess call site was added.
- `/data/projects/wp-component-editor/vite.config.ts`: `envDir` key plus its comment (`:25-30`), and nothing else.
- `/data/projects/wp-component-editor/scripts/package-free.test.ts`: new, 11 tests (see Step 5).
- `/data/projects/wp-component-editor/.context/praxis/config/commands.json`:
  - `notes.package-free`: snapshot list updated to `SOURCE_STATUS_PATHS`, plus one sentence on `.env` isolation and the env guard;
  - `notes.check-package`: one exit-2 clause for the env guard;
  - nothing else changed, and the file still parses as JSON.

`git status --porcelain` at the end shows only the five ` M` files above, `?? scripts/package-free.test.ts`, and this task's `handoffs/` files.

Context staging: declined. The `context` array is empty by design; every file was read live.

## Scratch dir and selector extractor

The scratch dir is `/tmp/pds-998-1-SI8ITi`, kept for the evaluator. It holds:

- the baseline CSS: `before-free.css`, `before-premium.css`, `before-*.txt`;
- the after CSS and selector lists, and `removed-*.txt` / `added-*.txt`;
- the sweep data: `sweep-removed.tsv`, `class-a-free.txt`, `class-a-provenance.tsv`;
- `clean-dist.sha`, `probes.txt` and `env-probes.txt`;
- every gate log.

`selectors.mjs` is the extractor. It walks the CSS once, character by character, honouring escapes, quoted strings and comments. It collects each rule prelude (the text since the last `{`, `}` or `;` before a `{`), skips at-rule preludes, and pulls class tokens with the CSS-identifier regex below. It prints them sorted, de-duplicated, with escapes kept:

```js
const nmstart = String.raw`(?:[_a-zA-Z]|[^\x00-\x7F]|\\[0-9a-fA-F]{1,6}[ \t\n\r\f]?|\\[^\n\r\f0-9a-fA-F])`
const nmchar  = String.raw`(?:[_a-zA-Z0-9-]|[^\x00-\x7F]|\\[0-9a-fA-F]{1,6}[ \t\n\r\f]?|\\[^\n\r\f0-9a-fA-F])`
const classRe = new RegExp(String.raw`\.(-?${nmstart}${nmchar}*)`, 'g')
```

Every set comparison used `LC_ALL=C sort` plus `comm`. A first `comm` run without `LC_ALL=C` reported a sort-order error and was discarded.

## Tailwind evidence (installed 4.1.18; `tailwindcss`, `@tailwindcss/vite`, `@tailwindcss/node` and `@tailwindcss/oxide` are all 4.1.18)

- **`source(none)` on `@tailwind utilities`.** In `node_modules/tailwindcss/dist/lib.js` (`un()`), `@tailwind` with `utilities…` params is split on spaces, and for `source(` the code does `let I=z.slice(7,-1);if(I==="none"){S=I;continue}`. The directive has no nesting check: the only guard is `if(p!==null)`, against a second directive. By contrast, `@source` throws "`@source` cannot be nested." when `N.parent!==null`, so it has to be top-level. The compiler returns `root:S`.
- **How the root is consumed.** In `node_modules/@tailwindcss/vite/dist/index.mjs`: `let a=(this.compiler.root==="none"?[]:this.compiler.root===null?[{base:this.base,pattern:"**/*",negated:!1}]:[{...this.compiler.root,negated:!1}]).concat(this.compiler.sources)`. So `none` drops the automatic `**/*` source, which was rooted at `this.base` (the Vite root, the repo root), and only explicit `@source` entries remain.
- **Path resolution.** Each `@source` is pushed as `h.push({base:N.context.base,pattern:M,negated:P})`, with `base` set to the stylesheet's own directory. So `"../src"` in `src/index.css` resolves to `<repo>/src`.
- **`@source not` under `source(none)`.** Negated entries are still pushed into the same list and filter the positive sources, but with nothing left to filter except `src` they have nothing to remove. None was kept.
- **No other module-graph scan.** The Vite plugin transforms only CSS ids (`include:[/\.css(?:\?.*)?$/,…]`). It never feeds JS or TS modules to the scanner, and neither imported package stylesheet (`tw-animate-css/dist/tw-animate.css`, `shadcn/dist/tailwind.css`) contains `@source`, `@tailwind`, `@config` or `@plugin` (`rg -c` exit 1).
- **CSS files are not class sources**, confirmed empirically. A probe inside a comment in an untracked `src/__probe.css` was absent from the built CSS, while the same probe shape in `src/__probe.txt` was present. Tailwind's documented exclusion of CSS files holds for explicit `@source` directories too.
- **Empirical confirmation that the allow-list works.** The build is green and every selector still used in `src` survives; the Step 3 diff shows zero added selectors and no product hit among the removed ones. No deny-list fallback was needed.

### The final `src/index.css` source block (lines 6-23)

```css
.sek-editor, .sek-admin {
  @tailwind utilities source(none);
}
@import "tw-animate-css";
@import "shadcn/tailwind.css";

/* Tailwind's sources are an explicit allow-list, not automatic detection.
   Automatic detection scanned every non-ignored file under the repo root, so
   praxis prose in .context and the docs-site and marketing-site nested repos
   (re-included by the root .ignore) became build inputs: a .context-only
   commit changed the shipped admin CSS and the free release ZIP's sha256
   (plugin-directory-submission pds-review-full H1; lesson
   build-input-set-is-what-the-toolchain-reads). The utilities directive above
   therefore turns detection off, and each class-bearing product tree gets its
   own source line below. Rule for adding a path: a new class-bearing product
   tree gets its own source line; never widen the scan to a parent directory.
   Paths resolve relative to this stylesheet. */
@source "../src";
```

## Input-set enumeration (what `npm run build:free` reads)

`build:free` runs `SEK_BUILD_PROFILE=build-profiles/free.yaml npm run build`, which is `tsc -b && vite build`. The packager then adds the plugin tree, sek-core and the Composer install.

| Input | How I know the build reads it | Watched by the snapshot? |
|---|---|---|
| `site/web/app/plugins/section-editor-kit` | `git ls-files` copy, plus composer.json/lock for the vendor install (`package-free.mjs`) | yes (already) |
| `packages/` | sek-core is path-installed into vendor | yes (already) |
| `scripts/package-free.mjs` | it is the producer: keep/strip lists, map stripping and ZIP normalisation decide the bytes | **yes (added)** |
| `src/` | `rollupOptions.input` entries (`src/main.tsx`, `src/preview/preview.ts`, `src/integrations/yoast/index.ts`, plus premium islands), their module graph, and the only `@source` | yes (already) |
| `public/` | Vite publicDir, copied into dist (vite.svg and sprites/test-icons.svg are then stripped) | yes (already) |
| `build-profiles/` | `vite-plugins/feature-flags.ts:85` `readFileSync(profilePath)`, `:109` `process.env.SEK_BUILD_PROFILE` | yes (already) |
| `vite-plugins/` | `vite.config.ts:6` imports `./vite-plugins/feature-flags`; `feature-flags.d.ts` is in `tsconfig.app.json` include; `tsc -b` type-checks `vite-plugins/**/*.ts` (tsconfig.node.json) | **yes (added)** |
| `vite.config.ts` | the build config | yes (already) |
| `tsconfig.json`, `tsconfig.app.json` | Vite's esbuild transform (`node_modules/vite/dist/node/chunks/config.js`) calls `loadTsconfigJsonForFile` for every ts/tsx file and copies `meaningfulFields` (`target`, `jsx`, `useDefineForClassFields`, `verbatimModuleSyntax` and others) into the esbuild options. tsconfck's `resolveSolutionTSConfig` maps the root solution file, whose `files` is `[]`, to the referenced config that includes the file, which is `tsconfig.app.json` for `src/`. They change the emitted JS, and `tsc -b` reads both. | **yes (added)** |
| `tsconfig.node.json` | `tsc -b` reads it on every build; it type-checks `vite.config.ts`, `vite-plugins/**/*.ts` and `scripts/*.test.ts`. It cannot change bytes today (`noEmit: true`), but it is the setting that stops tsc from writing a `vite.config.js`, and Vite's `DEFAULT_CONFIG_FILES` (`logger.js:152`) loads `vite.config.js` before `vite.config.ts`. | **yes (added)** |
| `package.json` | the `build:free` and `build` scripts, plus the dependency ranges | yes (already) |
| `package-lock.json` | stands in for node_modules: `tailwindcss` 4.1.18 and `tailwindcss/theme.css`, `tw-animate-css` 1.4.0, `shadcn` 3.8.4 `tailwind.css`, Vite 7.3.6, plugin-react 5.1.2 | yes (already) |
| `.env`, `.env.local`, `.env.production`, `.env.production.local` | Vite `getEnvFilesForMode` / `loadEnv` (`config.js:9387-9420`) | no, they are gitignored. They are closed by `envDir: false` for builds (Step 2b). |
| `VITE_*` process env | `loadEnv`'s `for (const key in process.env)` loop runs whatever envDir is; proven below | no, the environment is invisible to git. Closed by the `viteEnvKeys` refusal. |
| `scripts/*.test.ts`, `scripts/impeccable.d.ts` | `tsc -b` type-checks them (tsconfig.node.json include) | no. A type error fails the build loudly but can never change the bytes, so it cannot produce an artifact that matches no commit. |
| Root config files Vite would discover if added (`vite.config.js`, `postcss.config.*`) | absent today (`command ls -a` and `rg` over `package.json`) | not watchable as paths that do not exist. A new untracked file there is outside the snapshot; recorded as a residual, not fixed. |
| Node and npm versions, Docker php-cli image | environment | no (environment); vendor is pinned by the lock |

The admin CSS's `@import`s (`./styles/tokens.generated.css`, `./css/preflight.css`, `./css/wp-overrides.css`) are in `src/`. `src/admin/mass-migration/mass-migration.css` is plain CSS with no Tailwind directive; its output `massMigrationAdmin-BJriPcAw.css` kept the same hash before and after. `src/` does not import sek-core.

`import.meta.env.VITE_` sweep (`rg -n 'import\.meta\.env\.VITE_' src`): the only hits are `src/contexts/HistoryContext.tsx:7` and `:8`, `VITE_HISTORY_LIMIT` with default 100 in production and `VITE_COALESCE_WINDOW_MS` with default 500.

## Step 3: selector diff and classification

| Build | Before (`main-BmrHV__i.css`, 180,787 B) | After (`main-CPn6DZXP.css`, 104,059 B) | Removed | Added | Re-added |
|---|---|---|---|---|---|
| free | 1,208 | 621 | 587 | **0** | 0 |
| premium | 1,208 | 621 | 587 (identical to free's list, `cmp` 0) | **0** | 0 |

The free and premium main CSS are byte-identical, both before and after. Premium's other stylesheet, `massMigrationAdmin-BJriPcAw.css`, kept the same name. The final shipped `build/section-editor-kit/dist/assets/main-CPn6DZXP.css` also extracts to 621 selectors, and neither `not-sr-only` nor `evt\:` appears in it (`rg -uu -c` exit 1 for both).

The sweep is `/tmp/pds-998-1-SI8ITi/sweep.mjs`. For every removed selector it CSS-unescapes the selector and runs, through `execFile`, the command below, then applies a token-boundary refinement to the hit files:

```
rg -F -l -- <class> src FREE/includes FREE/starter FREE/configs FREE/assets FREE/schemas FREE/demo-content FREE/section-editor-kit.php PRO/includes PRO/configs PRO/admin PRO/assets PRO/section-editor-kit-pro.php packages/sek-core/src public
```

The FREE and PRO paths are expanded to their full paths in the script. PRO/admin was included because it holds the vanilla admin JS.

The positive control `flex-col` (kept, used in `src`) hit 16 `src` files, with boundary hits in 14. The before-only `[evt:destroy]` hit nothing.

Result: **class (a) = 537, class (b) = 49, class (c) = 1** (587 in all).

**Class (b): hits only inside `src/`, and none is a class candidate Tailwind extracts.** Under the prompt's rule a class-(b) hit had to be investigated, and that was done:

- **39 are substrings of a longer token that is kept.** The longer token is the real candidate, and Tailwind's extractor yields only the whole token. Examples: `after:w-0` sits inside `group-data-[orientation=vertical]/tabs:after:w-0.5` (tabs.tsx), `bg-black` inside `bg-black/50` (dialog.tsx), `zoom-in-95` inside `data-[state=open]:zoom-in-95`, `p-10` inside `ddp-10`, `pl-4` inside `(lpl-4-1)`, `isolate` inside `vi.isolateModules()` (a test file), and `border-l` inside `border-left-color:` (admin-chrome.css).
- **10 have a token-boundary hit, but only in CSS or a CSS value.** Tailwind does not scan CSS files (the probe above proves it), so these never fed the class set:
  - `bg-surface-2`, `ease-sek`, `ease-sek-mid`, `ease-sek-expo`, `ease-out` and `selection:bg-primary` appear in `src/index.css` comments and `--ease-*` theme variables;
  - `outline-ring/50` appears in `src/index.css:171` `@apply border-border outline-ring/50;`. `@apply` compiles on its own and needs no class selector;
  - `list-item` appears in `src/css/preflight.css:125` as `display: list-item;`;
  - `border-destructive/40` appears in a `mass-migration.css` comment;
  - `drop-shadow` appears in ColorField.tsx:112 as the CSS function value `filter: 'drop-shadow(0 0 1px …)'`.

  The before CSS held these only because prose elsewhere mentioned them.

**Class (c): product path outside the source set.**

| Selector | Hits | Decision |
|---|---|---|
| `.running` | PHP comments: `PRO/includes/Bootstrap.php:38` "By running one", `PRO/includes/RestController.php:2053` "by running", `PRO/section-editor-kit-pro.php:60` "running and the operator sees why", `FREE/includes/DemoImporter.php:98` "re-running" | **Not restored.** These are English words in comments. `running` is tw-animate's `animation-play-state` utility, nothing in the admin markup uses it as a class, and `../site` was excluded from the old scan anyway. |

**Class (a): 537 removed selectors with no product hit**, listed in `/tmp/pds-998-1-SI8ITi/class-a-free.txt`. For each one, `class-a-provenance.tsv` records where in the repo it does appear: `rg --hidden -g '!.git' -F -l` over the whole tree, honouring `.gitignore` and `.ignore` the way the scanner did.

The tally by top-level path:

| Path | Selectors found there |
|---|---|
| `playground` | 398 |
| `marketing-site` | 249 |
| `.context` | 219 |
| `site` | 108 |
| `.frameworks` | 12 |
| `scripts` | 10 |
| `docs-site` | 8 |
| `package-lock.json` | 7 |
| `plans`, `cli` | 2 each |
| `wporg-assets`, `.claude` | 1 each |

Every one of the 537 is found somewhere. The `site` hits are themes, plugin `tests/` and the stripped plugin `cli/`, none of them shipped admin markup.

Ten representative class-(a) examples:

| Selector | Found only in |
|---|---|
| `.focus\:not-sr-only` | `.context` (the H1 cause) and themes |
| `.\[evt\:destroy\,true\(bubbles\)\]` | `.context` |
| `.\[--sek-card-surface\:\.\.\.\]` | `.context`, marketing-site, playground |
| `.group-has-\[\#site-nav\:focus-visible\]\:outline-2` | the nested repos |
| `.bg-gray-100` | `.context`, playground |
| `.text-\[length\:var\(--sek-font-size-2xl\)\]` | `.context`, marketing-site, playground, themes |
| `.cursor-zoom-in` | `.context`, marketing-site, playground |
| `.mt-7` | outside product |
| `.max-w-5xl` | outside product |
| `.animate-ping` | outside product |

Dynamic class composition was checked. `rg -n '[a-z]-\$\{' src` finds only `id` and `key` templates (`field-${…}`, `${listboxId}-option-…`), and no `src` code applies a class taken from config (`rg` for `field|config|section` followed by `.className|class|classes|cssClass` returns nothing). So no class can reach the admin at runtime without appearing literally in `src`.

**Restored: nothing.** No used class was lost. The counts were stable across every later build, which produced the same `main-CPn6DZXP.css`.

## Step 4: determinism against non-source edits

Each probe was generated at run time with `crypto.randomInt` and recorded in `probes.txt`: P1 `mt-[878436642px]`, P2 `mt-[878660360px]`, P3 `mt-[713979788px]` (the CSS-file control), and P4 `mt-[683927777px]` (a spare, never used). Before use, each probe string and each bare number gave `rg -uu -F -l -- '<p>' .` exit 1 and `rg -uu -F -l -- '<p>' docs-site marketing-site` exit 1 (`SWEEP_DONE … exit=1` printed for all eight).

| Run | Edit | Result |
|---|---|---|
| S0 | none (`npm run package:free`) | `2d40bc2761b73107b842c6f0905e931f5a5095422d5351391ec666c01fe61552`, 411 files, 474 entries |
| Control | P1 in an untracked `src/__probe.txt` (and P3 in `src/__probe.css`), `npm run build:free` only | P1 fires: `rg -uu -c -F 'mt-\[878436642px\]'` = 1 in `main-BZ6EKSbv.css` (`:is(.sek-editor, .sek-admin) .mt-\[878436642px\] { margin-top: 878437000px; }`). P3 (the CSS file) is absent (exit 1). Both files were deleted; `command ls src/__probe*` finds nothing; `git status --porcelain -- src` shows only ` M src/index.css`. |
| S1 | P1 in `.context/praxis/specs/plugin-directory-submission/tasks/pds-998-1/handoffs/probe-scratch.md` | `2d40bc27…1552`, **equal to S0**. The file was deleted (`test -e` returns 1). |
| S2 | P2 in an untracked `docs-site/src/probe-scratch.md` (`git -C docs-site status` showed `?? src/probe-scratch.md` while it existed) | `2d40bc27…1552`, **equal to S0**. The file was deleted; `git -C docs-site status --porcelain` is empty afterwards. |
| Gate 7 re-run | none | `2d40bc27…1552` again |

Residue checks at the end, before this handoff was written:

- `git status --porcelain` lists only the intended edits;
- `git -C docs-site status --porcelain` and `git -C marketing-site status --porcelain` are both empty;
- `rg -uu -F -l` for each of the four probe strings, their four bare numbers and the two env integers all print `SWEEP_DONE … exit=1`.

Writing this handoff necessarily puts the probe strings into `.context`, which is no longer a Tailwind source.

## Step 4b: `.env` isolation

The probe integers were `287976881` for the file probe and `984934230` for the process environment. Before use, each gave exit 1 in `FREE/dist` and exit 1 repo-wide.

- **File route.** A clean `npm run build:free` ran first, then `sha256sum FREE/dist/assets/* > clean-dist.sha` (67 lines).
  - `.env.local` did not exist beforehand (`test -e` returns 1).
  - With `.env.local` containing only `VITE_HISTORY_LIMIT=287976881`, `npm run build:free` exited 0.
  - `sha256sum …/assets/* | diff - clean-dist.sha` printed nothing (exit 0), and `rg -uu -c -F '287976881' FREE/dist` exited 1.
  - `.env.local` was deleted (`test -e` returns 1).
- **Process route, unguarded build.** `VITE_HISTORY_LIMIT=984934230 npm run build:free` exited 0, and the value reached the bundle: `dist/assets/main-DiyxbK3U.js:2333: const historyLimit = Number("984934230") || 100;`. This confirms the guard is needed.
- **package:free guard.** `VITE_HISTORY_LIMIT=984934230 npm run package:free` exits 1 with: `[package-free] FAILED: VITE_* variables are set in the environment (VITE_HISTORY_LIMIT). Vite copies them into the bundle and no git snapshot can see them, so a release build refuses to run. Unset them and re-run.` The value does not appear in the log (`rg -c` exit 1). Nothing was built: the `dist/.vite/manifest.json` mtime stayed 1791908104 and the ZIP mtime stayed 1791908067.
- **check:package guard.** `VITE_HISTORY_LIMIT=984934230 npm run check:package -- --allow-placeholder-urls` exits 2. The report has the seven inspect rules plus `PASS source-parity`, `ERROR env-guard` with the message naming `VITE_HISTORY_LIMIT`, **no freshness result**, and the last line `COULD NOT RUN: env-guard`. The value does not appear in the log. The manifest mtime was unchanged (1791908104 → 1791908104), so no rebuild ran.
- **Cleanup.** A plain `npm run build:free` followed. `sha256sum …/assets/* | diff - clean-dist.sha` exits 0, the probe is gone from dist, and the real `.env` was never touched (none exists).

## Step 5: tests

I chose a new file, `scripts/package-free.test.ts` (`// @vitest-environment node`), because these locks are about the packager's input contract and `src/index.css`, not about the checker's artifact rules. That keeps `check-package.test.ts` focused on the checker. `tsconfig.node.json` already includes `scripts/*.test.ts`, so `tsc -b` type-checks the new file.

The 11 tests cover:

- `SOURCE_STATUS_PATHS`:
  - it contains all 13 paths, including `vite-plugins` and every path this task added;
  - every listed path exists;
  - it is frozen.
- `src/index.css` (CSS comments stripped first):
  - it matches `@tailwind\s+utilities\s+source\(none\)\s*;`;
  - it has no bare `@tailwind utilities;`;
  - every `@import "tailwindcss"` carries `source(none)`;
  - it has no `@source not`;
  - every `@source "<path>"` resolves, relative to `src/`, to an existing in-repo path. `src` is among them, and none is under `.context`, `.frameworks`, `docs-site` or `marketing-site`.
- `viteEnvKeys`, with an explicit env object:
  - it returns only `VITE_` keys, sorted, and never a value. `vite_lower` and `NOT_VITE_X` are excluded, and the empty-valued `VITE_ALPHA` is included;
  - an environment without such keys gives `[]`.
- Guard ordering and reuse:
  - the source text of both scripts calls `viteEnvKeys(process.env)` before `execFileAsync('npm', ['run', 'build:free']`;
  - `check-package.mjs` imports `viteEnvKeys` from `./package-free.mjs` and has no `startsWith('VITE_')` copy of its own.
- The checker's could-not-run path, through pure functions:
  - `exitCodeFor` returns 2 for an `env-guard` error result, with and without the flag;
  - `formatReport` prints `ERROR env-guard` and the key, prints no freshness line, and ends with `COULD NOT RUN: env-guard`.

Mutation self-check: I temporarily turned the directive back into `@tailwind utilities;`, then restored it from a byte copy (`cmp` 0). The new file failed one test (1 failed, 10 passed), so the lock is not vacuous.

## Gates (strictly sequential; every exit code captured from a logfile)

Preflight: `make up SITE=free` returned 0 and `make up SITE=premium` returned 0. Then, separately, `make isAccessible SITE=free` returned 0 (`https://free.sek.dev.tom-hopkins.com returned HTTP 200`) and `make isAccessible SITE=premium` returned 0 (`https://sek.dev.tom-hopkins.com returned HTTP 200`).

Baseline at HEAD, before any edit: type-check 0, lint 0, Vitest 0 (137 files, 2,272 tests).

| # | Gate | Exit | Key output |
|---|---|---|---|
| 1 | `npm run type-check` | 0 | `tsc -b --noEmit` clean |
| 2 | `npm run lint` | 0 | `eslint .` clean |
| 3 | `npm run test -- --run` | 0 | **138 files, 2,283 tests**, all passed (137/2,272 plus this task's file and its 11 tests) |
| 4 | `npm run build:free` | 0 | `main-CPn6DZXP.css`, `main-C0jGlnPK.js` |
| 5 | `npm run build:premium` | 0 | `main-CPn6DZXP.css`, `main-CbLzSDba.js`, `massMigrationAdmin-BJriPcAw.css` |
| 6 | `make test` | 0 | Free: `Tests: 853, Assertions: 8258, Skipped: 1`. The skipped test is `SEK\Tests\AssetLoaderTest::test_enqueue_yoast_integration_enqueues_when_wpseo_current` (named by a separate `phpunit -v` run, reason "WPSEO_VERSION is 20.0 (<24.6) from a prior test"). Premium: `OK (317 tests, 1659 assertions)`. The log has **10** `PHP Notice: Function wp_is_block_theme was called incorrectly … in /var/www/html/web/wp/wp-includes/functions.php on line 6260`: 5 at the free suite's bootstrap (log lines 12-16) and 5 at the premium suite's bootstrap (44-48). All come from WordPress core's `_doing_it_wrong` during test-library bootstrap. There are no other Deprecated, Notice or Warning lines (`rg -c -i` = 10). |
| 7 | `npm run package:free` | 0 | sha256 `2d40bc2761b73107b842c6f0905e931f5a5095422d5351391ec666c01fe61552`, 411 files, 474 entries, php -l 31/31, 7 vendor packages, `release-input git status unchanged by packaging`, readme `Stable tag: 1.2.0`. The WARNING lists the dirty tracked inputs (this task's own uncommitted edits). |
| 8 | `npm run check:package -- --allow-placeholder-urls` | 0 | Every rule PASS, including `source-parity` and `freshness`. BYPASSED holds exactly `section-editor-kit.php:31: define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');`. Last line: `OK (placeholder-urls BYPASSED, not releasable)`. |
| 9 | `make plugin-check` | 0 | A/A_repo 0 items; V/V_repo 477 ERROR and 82 WARNING (third-party vendor, not gated); K/K_repo 3 ERROR (stub-only). `gate: plugin_repo_errors=0 sek_core_plugin_repo_errors=0 sek_core_stub_plugin_repo_errors=0 third_party_vendor_items=490 (V) / 490 (V_repo)`, `gate result: pass`, last line `[plugin-check] exit=0 PASS …`. Plugin Check 2.1.0, latest offer 7.1.3, not newer than Tested up to. |
| 9t | teardown, from outside | 0 | `pcp-wp=1`, `stub=1`, `tmp=0`. The MySQL check shows no `wordpress_pcp` row, no `pcp_harness` row, and `COUNT(*)` = 5. |
| 10a | `npx playwright test --project=spot-check-free --output=test-results/pds-998-1/free` | 0 | **25 passed, 2 skipped** |
| 10b | `npx playwright test --project=spot-check-premium --output=test-results/pds-998-1/premium`, run only after 10a exited | 0 | **33 passed** |
| 10c | `rm -rf test-results/pds-998-1` | n/a | the directory is gone (`test -e` returns 1) |
| 11 | `git status --porcelain` | n/a | ` M .context/praxis/config/commands.json`, ` M scripts/check-package.mjs`, ` M scripts/package-free.mjs`, ` M src/index.css`, ` M vite.config.ts`, `?? scripts/package-free.test.ts`, plus this task's `handoffs/`. `git -C docs-site status --porcelain` and `git -C marketing-site status --porcelain` are both empty. |

Peer-dependency preflight was not run separately. The baseline and gate type-check, lint and test runs were all green.

## Deviations

None. Adding `scripts/package-free.mjs` and `tsconfig.node.json` to the snapshot goes beyond the prompt's "likely tsconfig.json and tsconfig.app.json". Step 2.1 and 2.2 sanction it ("anything else you find"; "plus every other **tracked** input from item 1 that the list misses"), and the enumeration table gives the evidence. The `.env` isolation is a task-creation decision, not a deviation.

## Coordination notes

- `.context/praxis/diagrams/architecture/release-pipeline.md` (`SNAPSTART`, and the pds-3-review changelog entry) lists the old snapshot paths. The documentation step should update it to the 13 paths of `SOURCE_STATUS_PATHS`, in the order shown under Files changed, and may add the `.env`/env-guard refusal at the start of the chain. I did not edit the diagram.
- **Residual, recorded for the human, not fixed:** the snapshot cannot see a new untracked root config file that Vite would discover (`vite.config.js`, which precedes `.ts` in `DEFAULT_CONFIG_FILES`, or a `postcss.config.*`). None exists today. Watching the whole root is not possible without watching `.context`.
- The baseline release sha that go-live inherits is re-baselined by `pds-998-review`. This task's value at the tree state above is `2d40bc27…1552`; it will move with any later shipped-tree change.

## Acceptance Reasoning

These items follow `node-build-script.md`'s Acceptance Reasoning list.

- **Source enumeration and hard-exclude set: unchanged by this task.** It is still `git ls-files -- site/web/app/plugins/section-editor-kit` with `classifyTrackedPaths`, and gate 8's `source-parity` and the packager's `assertFinalTree` both pass.
- **Real input set and how it is pinned.** See the enumeration table above.
  - The CSS scanner is pinned with `source(none)` plus `@source "../src"`, with installed-source evidence quoted above.
  - The bundler's tracked inputs are in `SOURCE_STATUS_PATHS`.
  - Untracked inputs are closed by `envDir: false` (files) and the `viteEnvKeys` refusal (process environment).
- **Selector diff.** 1,208 → 621 for free and for premium, with 587 removed and 0 added. Every removed entry was accounted for against the product sources: 537 (a) prose or non-product only, 49 (b) not real candidates, 1 (c) comment words, 0 restored.
- **Out-of-input-set edits.** S0 = S1 = S2 = `2d40bc27…1552`, and the positive control proves the probe shape fires. Every throwaway file was removed, with no residue in either repository.
- **Subprocess discipline.** No call site was added. `viteEnvKeys` is pure, and the only `execFileAsync` change in `check-package.mjs` is re-indenting the existing `npm run build:free` call into an `else`. `rg -F` for `exec(`, `execSync(`, `execFileSync(` and `shell: true`/`shell:true` across both scripts and the new test hits only the header comments (`check-package.mjs:46,48`, `package-free.mjs:143,148`). Header comment locations are unchanged; `MAX_BUFFER` is still 32 MB at each call.
- **Throwaway-copy isolation and post-run self-check: unchanged.** The start/end snapshot comparison ran on every `package:free` here and printed `release-input git status unchanged by packaging`.
- **Artifact gitignore and idempotence.** `git status --porcelain --ignored -- build` gives `!! build/`. The same tree state produced the same sha four times (S0, S1, S2, gate 7) and 411/474 each time.
- **Build hook:** not applicable (no framework hook).
- **Entry point:** the `pathToFileURL` main-module guards are unchanged, and the new test imports both modules without running them.
- **Docker activation:** covered by gate 9 (Plugin Check activation and starter smoke on the artifact). The admin look is covered by gate 10. Both Playwright projects match the pds-review-full counts on the new CSS.

### Mapping to `tasks/pds-998-1.md`'s six required outcomes, plus the `.env` item

1. **Restrict Tailwind's sources (allow-list; replace, do not add).** `src/index.css` now declares `source(none)` and `@source "../src"`, and all five `@source not` lines are gone (the quoted block above). No deny-list was needed. The premium build shares the file, and its CSS is byte-identical to free's.
2. **Widen the snapshot.** `vite-plugins` was added, together with the three tsconfig files and the packager. The doc comment and the header restatement were updated. No mirror exists (`rg -n SOURCE_STATUS_PATHS scripts`).
3. **Nothing used was lost.** See the Step 3 counts and the classification. Nothing needed restoring.
4. **Determinism.** See the Step 4 table: S1 == S0 and S2 == S0, both repos are clean, and the probes are absent everywhere.
5. **Tests.** `scripts/package-free.test.ts`, 11 tests, no build. The mutation check proves it is non-vacuous.
6. **Docs.** The `src/index.css` comment cites pds-review-full H1 and the lesson. `commands.json` notes are updated. The `release-pipeline.md` update is routed to the documentation step (Coordination notes).
7. **`.env` isolation (task-creation decision).** `envDir: false` for builds. The file probe left the dist hashes identical to `clean-dist.sha`. The process-environment probe reached the bundle, so the guard is needed. `package:free` refuses (exit 1, names the key only, builds nothing), and `check:package` exits 2 with `env-guard` and no rebuild (manifest mtime unchanged).

## Lessons applied

- **`build-input-set-is-what-the-toolchain-reads`.** The whole task applies it. I enumerated what Tailwind (`lib.js`, the Vite plugin, the oxide ignore behaviour), Vite (`loadEnv`, the tsconfck transform, `DEFAULT_CONFIG_FILES`) and `tsc -b` actually read. Then I pinned the scanner and closed the snapshot over every tracked input, and closed the two untracked routes (`.env*` files and the `VITE_*` environment). The probe pair (S1 and S2 equal to S0) is the "out-of-input-set edit" proof the lesson asks for.
- **`refactors-replace`.** The five `@source not` lines were removed, not left beside the new mechanism. No `@source not` survives, because nothing under `src/` needed excluding. The test locks their absence.
- **`test-failures-never-out-of-scope`.** The baseline gates ran before any edit and were green. Every gate after the change is green, and the 10 notices in the `make test` log are attributed to WordPress core's bootstrap rather than passed over.
- **`playwright-concurrent-dispatch-shared-docker-race`.** Every heavy command ran on its own: `package:free`, `check:package`, `plugin-check`, then spot-check-free, and spot-check-premium only after free exited.
- **`agent-git-discipline`.** No `git add`, `commit`, `stash`, `rebase` or `merge` was run in either repository. Git was used read-only (`status`, `diff`, `log`, `show --stat`, `ls-files`).
- **`host-vs-container-path-discipline`.** The plugin-check teardown was verified inside the free containers through the compose services `php-cli` (`/tmp/pcp-wp`, `/tmp/pcp-sek-core-check`) and `mysql`, never with host paths. The skipped-test lookup also ran through `docker compose exec -T php-cli` with the container-canonical plugin path.
- **`verify-framework-specifics-against-installed-source`.** I quoted the installed sources rather than relying on docs or memory: Tailwind 4.1.18's `lib.js` for the `source(none)` parse and the "`@source` cannot be nested" rule, `@tailwindcss/vite`'s root-to-sources mapping, Vite 7.3.6's `getEnvFilesForMode`/`loadEnv`/`envDir` resolution (`config.js:9387-9420`, `:35608-35610`) and `index.d.ts` `envDir?: string | false`, and the esbuild tsconfig `meaningfulFields` and tsconfck solution resolution. I confirmed each one empirically: the green build and the selector diff, the CSS-file probe, and the `.env.local` and process-environment probes.
