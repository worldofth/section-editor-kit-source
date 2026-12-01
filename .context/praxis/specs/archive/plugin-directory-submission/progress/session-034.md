## Session 34 - 2026-10-13T18:00:00Z

### Task: pds-998-1 - Fix: restrict Tailwind's sources so the shipped admin CSS depends only on release inputs (and widen package:free's release-input snapshot)
**Status**: passed
**Complexity**: 4hr

This is the only implementation task of Phase 998, created by the pds-review-full review-fix from finding H1. It ran as a standard session: the generator's Deviations section reads "None", and the allow-list preference, the `.env` isolation (maker option (a), 2026-10-13) and the opus model choice were task-creation decisions, not deviations.

### What was done

Tailwind now reads only the product source. In `src/index.css` the nested directive became `@tailwind utilities source(none);`, which turns automatic detection off, and the five `@source not` lines were replaced by one top-level `@source "../src";` plus a comment that cites H1, gives the lesson `build-input-set-is-what-the-toolchain-reads` and states the rule for adding a path. Automatic detection had scanned every non-ignored file under the repo root, so praxis prose in `.context/` and the nested `docs-site` and `marketing-site` repos (re-included by the root `.ignore`) were build inputs, and a `.context`-only commit changed the shipped admin CSS and the free ZIP sha256. The shipped admin CSS (free and premium compile the same stylesheet) went from 1,208 to 621 class selectors: 587 removed, 0 added.

The release-input snapshot was widened. `SOURCE_STATUS_PATHS` in `scripts/package-free.mjs` is now exported, frozen and holds 13 paths: the plugin tree, `packages`, `scripts/package-free.mjs`, `src`, `public`, `build-profiles`, `vite-plugins`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `package.json` and `package-lock.json`. `vite-plugins`, the three tsconfig files and the packager itself were added, each with a recorded reason in the doc comment, checked against the installed Vite 7.3.6 source.

Release builds now ignore local `.env*` files: `vite.config.ts` sets `envDir: command === 'build' ? false : undefined`. A `VITE_*` variable in the process environment still reaches the bundle (proven by an unguarded build), so a new pure exported function `viteEnvKeys(env)` returns the sorted key names, never values. `packageFree()` refuses to run (exit 1, before the snapshot and the build) and `check-package.mjs` reports an `env-guard` error result, skips the freshness rebuild and exits 2. A new `scripts/package-free.test.ts` adds 11 cheap Vitest locks (the path list, the `src/index.css` source declarations, the guard function, guard-before-build ordering in both scripts, and the checker's could-not-run mapping), with no build. The generator's mutation self-check turned the directive back to the bare form and the lock failed, so it is not vacuous. The `notes.package-free` and `notes.check-package` entries in `.context/praxis/config/commands.json` were updated to match.

`git status` and `git diff --stat` at documentation time show the five modified source files (`src/index.css`, `vite.config.ts`, `scripts/package-free.mjs`, `scripts/check-package.mjs`, `.context/praxis/config/commands.json`), the new `scripts/package-free.test.ts`, and this task's handoffs. Nothing in `docs-site` or `marketing-site` changed (both repos clean).

### Decisions Made

An explicit allow-list (`source(none)` plus `@source "../src"`) was chosen over a deny-list because a deny-list needs a new line for every future directory, which is the failure that produced H1. The installed-source evidence (Tailwind 4.1.18 `lib.js` and `@tailwindcss/vite`) shows `source(none)` drops the automatic `**/*` source, while `@source` must be top-level and resolves relative to the stylesheet. No deny-list fallback was needed, so there is no deviation.

The env guard reuses one exported function instead of a copy in the checker, and the guard names keys only. This matters because Vite copies `VITE_*` values into the bundle and no git snapshot can see the environment, so a locally exported variable could otherwise produce a ZIP that matches no commit.

### Validations

- Type-check: PASS
- Lint: PASS
- Tests: PASS (138 files, 2,283 tests; the baseline was 137 files and 2,272 tests plus the new file's 11)
- Build: PASS (`build:free` and `build:premium`, both emit `main-CPn6DZXP.css`, byte-identical)
- PHP tests (`make test`): PASS (free 853 tests, premium 317 tests; the only notices are 10 WordPress core `_doing_it_wrong` lines at test-library bootstrap)
- `package:free`: PASS, sha256 `2d40bc2761b73107b842c6f0905e931f5a5095422d5351391ec666c01fe61552`, 411 files, 474 entries
- `check:package -- --allow-placeholder-urls`: PASS (exit 0, every rule green, one BYPASSED placeholder hit at `section-editor-kit.php:31`)
- `make plugin-check`: PASS (zero `plugin_repo` errors, teardown verified from outside)
- Browser: PASS (`spot-check-free` 25 passed and 2 skipped, `spot-check-premium` 33 passed)

The evaluator verdict is pass on iteration 1, and its independent numbers match the generator's. Its determinism table, with probes generated at run time:

| Run | Edit | Free ZIP sha256 |
|---|---|---|
| E0 | none | `2d40bc27…1552` |
| E1 | probe class in a new file under `.context/` | `2d40bc27…1552`, equal to E0 |
| E2 | probe class in an untracked file in the `marketing-site` nested repo | `2d40bc27…1552`, equal to E0 |
| E3 | none, after the `.env` and environment probes | `2d40bc27…1552`, equal to E0 |

The evaluator's negative control, run against the old configuration, showed its probe class compiled into the shipped CSS from a `.context/` file, so the equal shas are meaningful. Its own extractor (a css-tree AST walk) gives 1,208 to 621 on the generator's CSS and 1,214 to 621 on its own before-build, where the extra 6 selectors come from probe strings and one bare token written into `.context` handoffs (all class (a)); removed minus added is 593 minus 0. The generator's classification of the 587 removed selectors holds: 537 appear only in non-product paths, 49 are substrings of longer kept tokens or occur only in CSS files and values that Tailwind never scans, and 1 (`.running`) matches English words in PHP comments. Nothing was restored, and the evaluator found no used class lost.

### Issues encountered and fixed

- The prompt expected about 1,314 selectors and a larger set than at review time; the tree held 1,208, unchanged since review. Two independent extractors agreed on 1,208, so the review's count was taken as counted differently, and the tree won.
- The root `.env` named in the prompt did not exist at dispatch: commit `09a758c2` deleted the tracked, empty `.env.example`, and no `.env*` file was present. The `.env` isolation was still proven with throwaway `.env.local` and process-environment probes, which were removed afterwards.
- A first `comm` run without `LC_ALL=C` printed a bogus 530-row added list and was discarded; every set comparison after used `LC_ALL=C`.

### Learnings

- Pattern discovered: `source(none)` on the nested `@tailwind utilities` directive plus one top-level `@source` is the way to pin Tailwind v4's input set, and Tailwind skips CSS files even inside an explicit `@source` directory. A removed-selector sweep needs token boundaries, because a plain substring hit is mostly a longer kept token, and a class written with the `!` important suffix compiles to a `\!` selector.
- Gotcha found: Vite reads `VITE_*` from the process environment whatever `envDir` is, so `envDir: false` closes the file route only; the guard closes the environment route.
- Integration point: `package:free`'s start and end snapshot is only as strong as `SOURCE_STATUS_PATHS`, so a new real build input has to be added to that list. The `release-pipeline.md` diagram mirrors the list in two places.
- Assumption Validation Log: no AVL row validated by this task. The log in `spec.md` (heading at line 52) has rows A1 to A7, all terminal or closed-with-deferral after pds-review-full, so no row was changed.

### Coordination Notes

The H1 token written by the pds-review-full review-fix in `session-033.md` (the line addressed to this task) is now flipped in place to the closed state, with the body kept verbatim and a one-clause resolution suffix. The evidence is the pinned sources, the widened snapshot, the env guards, a selector diff with nothing used lost, and an equal sha across the `.context` and nested-repo probes.

Two residuals the generator and evaluator recorded for the human are carried to the only owner that can still act inside this spec, as one token:

COORDINATION-NOTE (closed: phase-998-review): [pds-998-1 → pds-998-review] Residual build inputs the release-input snapshot cannot see (surface: scripts/package-free.mjs SOURCE_STATUS_PATHS): (1) a new untracked root config file Vite or PostCSS would discover (vite.config.js, which loads before vite.config.ts, or a postcss.config.*) is outside git status of the listed paths; none exists today; (2) a gitignored file under src/ (Tailwind honours .gitignore inside the @source tree, and git status hides it) would be an invisible build input; none exists today (git status --ignored over src, public, vite-plugins, build-profiles shows only the intended index.css edit); decide whether to accept both as documented residuals, and re-baseline the free ZIP sha256 that go-live inherits from 1a669ee5 to 2d40bc2761b73107b842c6f0905e931f5a5095422d5351391ec666c01fe61552, which moves with any later shipped-tree change (deferred: watching the whole root is not possible without watching .context, and re-baselining is pds-998-review's closure re-proof). Also for that review: the generator's handoff calls the 49 class-(b) hits "only inside src/", but border-l and resize also appear as substrings in product paths outside src (admin-chrome.css, RestController.php); the decision is sound, only the prose is imprecise. — resolved: pds-998-review M1 and L1 fixed in review-fix (root .gitignore and .ignore added to SOURCE_STATUS_PATHS; DISCOVERABLE_CONFIG_PATHSPECS vite.config.*, postcss.config.*, .postcssrc* added to the snapshot); the module-graph half of item (2) accepted by the maker as a documented residual; re-baseline done (2d40bc2761b73107b842c6f0905e931f5a5095422d5351391ec666c01fe61552, unchanged through the option-(a) re-run); the class-(b) prose note acknowledged, handoffs frozen

Other open notes were not touched. The self-grep over `progress/` and `spec.md` after this session is recorded in the documentation-result handoff.

### Lessons Applied

`build-input-set-is-what-the-toolchain-reads` - The whole task: it enumerated what Tailwind, Vite and `tsc -b` read, pinned the scanner, closed the snapshot over every tracked input, closed the two untracked routes (`.env*` files and `VITE_*` variables), and proved it with out-of-input-set probes.
`refactors-replace` - The five `@source not` lines were removed rather than left beside the allow-list, and a test locks their absence.
`test-failures-never-out-of-scope` - Baseline gates ran green before any edit, every gate after the change is green, and the 10 PHP notices were attributed to WordPress core bootstrap rather than passed over.
`playwright-concurrent-dispatch-shared-docker-race` - Every heavy command ran alone: `package:free`, `check:package`, `plugin-check`, then free Playwright and premium Playwright only after free exited.
`agent-git-discipline` - Neither the generator nor the evaluator ran a state-changing git command in either repository.
`host-vs-container-path-discipline` - The Plugin Check teardown was verified in the compose services with container paths, never host paths.
`verify-framework-specifics-against-installed-source` - `source(none)`, the `@source` nesting rule, the Vite plugin's root mapping, `loadEnv`/`envDir` and the tsconfig resolution were read from the installed Tailwind 4.1.18 and Vite 7.3.6 sources and confirmed empirically.

### Next action

Run `pds-998-review` (phase 998 review, requires human review): the closure re-proof gate set re-run and the browser spot-check moved from pds-review-full, plus disposition of the carried note above. `pds-final` then waits on it.

---
