# Evaluator Result: psl-1-6

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: passed
  overall: passed
verdict: pass
iteration: 1
```

No `errors` and no `feedback` sections: every check exited as required and no qualitative issue rose to a finding (minor observations below).

## Phase 1: Mechanical checks (real tree, sequential, logs in the session scratchpad)

| Check | Command | Exit | Note |
|---|---|---|---|
| type-check | `npm run type-check` | 0 | |
| lint | `npm run lint` | 0 | |
| test | `npm run test -- --run` | 0 | 133 files, 2396 tests passed |
| test-pro | `npm run test:pro -- --run` | 0 | 17 files, 163 tests |
| check-free-source | `npm run check:free-source` | 0 | `clean: 277 files scanned, 0 hits` |
| check-docs-links | `npm run check:docs-links` | 0 | "is up to date" |
| lint-config-field-types | `npm run lint:config:field-types` | 0 | 38 + 1 files, Pro folder linted, no skip line |
| docker preflight | `make up SITE=free`, `make up SITE=premium` | 0, 0 | |
| accessibility | `make isAccessible SITE=free` / `SITE=premium` | both HTTP 200 | |
| php-test | `make test` | 0 | free: 872 tests, 8280 assertions, 1 pre-existing skip; Pro: `OK (342 tests, 1736 assertions)`; no premium skip line (the only "skipping" text is the Makefile recipe echo) |
| build | `npm run build:free`, `npm run build:premium` | 0, 0 | run before Playwright; `git status --porcelain` unchanged afterwards |

`commands.json` has the `check-free-source` token (`npm run check:free-source`) plus `notes.check-free-source` and `notes.free-only-checkout`: confirmed.

## Phase 2: Free-only scratch proof (re-run by me)

Scratch `/tmp/tmp.rSoiVH9gdk` (realpath equal, outside the repo). `rsync -a --exclude node_modules`, symlinked root `node_modules`, then deleted `pro/`, `site/web/app/plugins/section-editor-kit-pro/`, `docker/premium-site/` and the free `dist/` in the copy.

| Command in the copy | Exit | Skip line |
|---|---|---|
| `npx tsc -b --force` | 0 | |
| `npx vite build` | 0 | wrote 67 files to the copy's free `dist/assets` |
| `npx tsc -b --force --noEmit` | 0 | |
| `npm run lint` | 0 | |
| `npm run test -- --run` | 0 | 133 files; 2395 passed, 1 skipped; one `[package-pro.test] Pro plugin not found ...` line, one `[export-docs-links.test] Pro includes/ not found ...` line, `[export-docs-links] ... skipping the Pro call-site scan` printed by in-process `run()` cases |
| `npm run check:free-source` | 0 | `clean: 277 files scanned, 0 hits` |
| `npm run lint:config:field-types` | 0 | exactly one `[lint:config:field-types] skipped Pro ...` line |
| `npx playwright test --list --project=spot-check-free` | 0 | exactly one `[playwright.config] Pro plugin not found ...` line; 27 tests in 9 files; `setup-free` only, no premium project |
| `node scripts/export-docs-links.mjs --check` | 0 | one `... skipping the Pro call-site scan ...` line, then "is up to date" |

Dist sweep: token file built from the checker's exported `CHECKED_TIER_A` (Tier A minus the `orphaned` exclusion) plus `ADDED_TOKENS` plus the seven moved-module stems (87 tokens). `rg -uu -g '!*.map' -c -F -f tokens <copy>/…/section-editor-kit/dist`: no output, exit 1 (no hit). Positive control over the real Pro dist: hits in `manifest.json:33`, `UsageListPopup-*.js:16`, `sectionsListUsageButton-*.js:15`, `globalSectionsList-*.js:36`, `sectionUsageList-*.js:31` and more.

Real tree unchanged: `git status --porcelain` before and after identical (`diff` empty). Scratch removed, `test -e` confirmed gone. `export-docs-links --check` also exits 0 with Pro present (`check:docs-links` above).

## Phase 3: The checker

Mutants planted one at a time in a scratch tree (copy of `src/`, `vite-plugins/`, `build-profiles/`, tsconfigs, `vite.config.ts`; `--root`), each planted line quoted by the driver:

| Planted | Expected | Got | Output |
|---|---|---|---|
| `const x = MassMigrationPage` in `.tsx` (Tier A) | 1 | 1 | `src/zz.tsx:2: MassMigrationPage` |
| `import { GlobalSectionsTab } ...` (Pro module name) | 1 | 1 | `src/zz.tsx:2: GlobalSection` |
| `const upsellFlag = true` (added token) | 1 | 1 | `src/zz.tsx:1: upsell` |
| same tokens in a `//` comment | 0 | 0 | |
| in a `/* */` block | 0 | 0 | |
| in a docblock ` * ` line | 0 | 0 | |
| in a CSS `/* */` comment | 0 | 0 | |
| excluded `const orphaned = true` | 0 | 0 | |
| trailing `// note` after code that holds a token | 1 | 1 | still reported |
| `/* c */ const x = <token>` | 1 | 1 | |
| token after `"http://a" +` | 1 | 1 | string `//` not treated as a comment |
| missing scan root (`vite-plugins/` removed) | 2 | 2 | `could not run: scan root not found: vite-plugins` |

Own source mutant on a scratch copy of the module and test: block-comment rule disabled (`false && c === '/' && next === '*'`), `npx vitest run scripts/check-free-source.test.ts` exit 1 with 7 failures (single-line block, docblock, JSX comment, CSS comment, JSONC, comment-rule-load-bearing, free-source-passes). Killed. Scratch removed.

- **Exclusions:** `rg -n -w -F orphaned src` gave 22 hits across 14 files; every one is generic reconciliation prose or test data (`lostValues`, `InactiveFieldsPanel`, `ClipboardCard`, `sectionsDataLayer`); none names a Pro module. The only exclusion is `orphaned`. No hidden Pro residue.
- **Module-name coverage (own check):** every non-test `.ts/.tsx/.css` file stem under `pro/src` (22 stems) is covered by a Tier A word or an added-token substring, except `index main register strings types`, which are generic.
- **Scope:** `src/`, `vite-plugins/`, `build-profiles/`, `vite.config.ts` and the tsconfigs, never `pro/`; `TIER_A_IDENTIFIERS` is imported from `scripts/check-package.mjs` (line 52), not copied.
- **Self-containment:** `rg -n -F -f tokens scripts/check-free-source.mjs`: no hits (added tokens assembled from parts; a test scans the checker's own text).
- **Tests:** `scripts/check-free-source.test.ts` covers every rule (33 cases, all inside the green test run); the generator's 20-mutant table maps each rule to a failing test, and my own mutant reproduced one entry.

## Phase 4: Playwright and browser

Bundle freshness: rebuilt both dists first (exit 0 each).

| Dispatch | Command | Exit | Result |
|---|---|---|---|
| free | `npx playwright test --project=spot-check-free --output test-results/psl-1-6-eval-free` | 0 | 25 passed, 2 skipped (the designed premium-only cases) |
| premium | `npx playwright test --project=spot-check-premium --output test-results/psl-1-6-eval-premium` | 0 | 33 passed |

Dispatched sequentially, one process at a time. Post-run cleanup after each: `git status --short site/web/app/mu-plugins/` empty, `git diff --stat site/web/app/themes/` empty, `ls site/web/app/mu-plugins/` shows only `bedrock-disallow-indexing`, `sek-dev-hide-fs-activation-notice`, `bedrock-autoloader.php`: clean. `git status --porcelain` identical to the start (`test-results/` is gitignored).

Free-only stack (premium stack stopped) run: I did not repeat it (it would stop the shared premium stack). I confirmed it is recorded as unproven in Phase 1 with the reason, and the code backs the reason: `globalSetup` receives `config2.config` (`playwright/lib/runner/tasks.js:174`), the project filter is `cliProjectFilter` on the internal config (`tasks.js:199`), Playwright 1.59.1.

Global-setup rollback: read the diff and the whole file. New early branches are a log line and a premium `isAccessible` throw, all before `copyFileSync` of the mu-plugin; the mount, env vars, force-recreates and waits stay inside the existing try/catch that `unlinkSync`s the mu-plugin on any throw. No new path leaves a mount behind. Teardown gained only an `isProPluginPresent()` guard inside its existing try/catch.

Browser (A1): active theme was `starterkit`; switched to `sage` (`make isAccessible SITE=premium` 200), `agent-browser close` then `--ignore-https-errors` on the first `open`, logged in per `wp-login-flow`. Flow:

1. `wp.apiFetch` POST `/sek/v1/global-sections` created "PSL-1-6 eval global" (`unique_id` `pslev16-0001-aaaa-bbbb`).
2. Created draft page 782 and seeded `_sek_data` with a `__global_wrapper__` entry referencing it (wp-cli `eval-file`; the modal add flow was not driven by me, the generator's handoff covers it). The editor rendered the "Global Section" card (`eval-01-page-with-global.png`).
3. Deleted the global with the Delete button in `admin.php?page=sek-global-sections`; the row disappeared and `resolve` returned `exists: false`.
4. Reloaded the page editor; the card, once expanded, reads "This global section was deleted." (`eval-03-orphan-card-expanded.png`; `eval-02-after-delete-reload.png` is the reload view). The Pro-registered orphan effect ran in free's tree.
5. With `window.fetch` rejecting `global-sections` URLs, opened the modal's Global Sections tab: the toast "Couldn't load global sections" rendered in the single `[data-sonner-toaster]` (count 1), which is free's `<Toaster/>` (`eval-04-pro-tab-toast-in-free-toaster.png`). Before opening the modal the toaster count was 0, so the toaster mounts with the modal, not at page load.

D1 independently confirmed: `rg -i toast pro/src` shows only `GlobalSectionsTab.tsx`; the orphan hook raises no toast. Pro `dist/.vite/manifest.json`: 42 entries (39 lines matching), exactly one `vendor-react` entry (`_vendor-react-D9evxmuK.js`) and one `assets/vendor-react-*.js` file.

Restored: page 782 deleted, theme back to `starterkit` (`wp theme list` confirmed, `make isAccessible SITE=premium` 200), `git status --short site/web/app/themes site/web/app/mu-plugins` empty, browser closed.

```yaml
browser_checkpoints:
  - description: "Page editor with a global section reference"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-1-6/handoffs/screenshots/eval-01-page-with-global.png"
  - description: "After deleting the global and reloading the editor"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-1-6/handoffs/screenshots/eval-02-after-delete-reload.png"
  - description: "Orphan card expanded: 'This global section was deleted.'"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-1-6/handoffs/screenshots/eval-03-orphan-card-expanded.png"
  - description: "Pro tab toast rendered in free's single Toaster"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-1-6/handoffs/screenshots/eval-04-pro-tab-toast-in-free-toaster.png"
```

## Phase 5: Qualitative review

- **One skip line per absence path:** confirmed in the scratch proof (playwright config once, `lint:config:field-types` once, `export-docs-links` CLI once, `package-pro.test` once, `export-docs-links.test` per skipped case). Nothing passes silently. With Pro present: `check:docs-links` 0, Pro suite 163 + 342 tests, both Playwright projects exist and pass.
- **Playwright mechanism:** matches the installed 1.59.1 source (read `tasks.js` and `common/config.js`).
- **A1 evidence:** every cited item exists in the named handoff or my own run (single vendor-react chunk, Pro Vitest 163, PHPUnit 342, premium Playwright 33, free 25 + 2 skips, browser toast). No regression the suites missed, so `Confirmed` is supported. The two stated limits (no orphan toast exists; free-only-stack e2e unproven) are honest and accurate.
- **`export-docs-links --check`:** 0 with Pro absent and with Pro present.
- **Scope:** no product-code move; root config keeps its Pro references (P3); the diff is toolchain, tests, fixtures, `commands.json` and `package.json`.

Minor observations (not findings):
- The in-process Vitest run prints the `export-docs-links` skip line several times (four `run()` cases). The generator already recorded this; the CLI prints it once.
- The free-only-stack Playwright run has no owner after Phase 1 (the generator routes it by note to psl-4-2); not a defect of this task.
- The checker's Pro-module coverage relies on substring tokens (a planted `GlobalSectionsTab` is reported as `GlobalSection`); any future Pro module whose name lacks every token would pass, but today all non-generic `pro/src` stems are covered.

## Verdict

pass (iteration 1).
