# Generator: pds-998-1 — pin the admin CSS to its real sources and close the release-input snapshot

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` before your first Bash call.** It lists the zsh `=====` separator trap, word-splitting of a command held in a variable, coloured `ls`, `rg` on the host versus `grep` in containers, `make` collapsing exit codes 1 and 2, and git `:!` pathspec ordering.

You are a generator fixing a release-reproducibility defect: finding H1 of the plugin-directory-submission full-spec review. Tailwind v4's automatic source detection makes the shipped free and premium admin CSS, and so the free ZIP's sha256, depend on `.context/` praxis prose and on the `docs-site/` and `marketing-site/` nested repos. Your job is to pin the build's real input set and make the packager's release-input snapshot cover it. You must also prove that nothing the product uses was lost and that the ZIP is now stable across non-source edits. A maker decision at task creation adds a second, related hole: Vite reads local `.env*` files on every release build, and no `git status` snapshot can see them.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`. Prose-only abbreviations: `FREE/` = `site/web/app/plugins/section-editor-kit/`, `PRO/` = `site/web/app/plugins/section-editor-kit-pro/`.

Follow `.context/praxis/templates/generator/general.md` for working discipline: the predecessor handoff runtime read, the runtime-read list (the `context` array is empty by design), Read before Edit, and the Boundaries and Output Format sections. Follow `.context/praxis/templates/generator/node-build-script.md` § "Enumerate the Build's Real Input Set" in full. That section was written from this exact defect. Its example probe string is the one that caused H1, so do not use it (see Step 4). Discipline 2 (the args-array subprocess rule) applies to any subprocess call you add to `scripts/package-free.mjs`.

Every codebase fact in this prompt (lines, counts, current contents) was true at authoring time (2026-10-13, HEAD after `66d1b357`) and is a hypothesis at dispatch time. Verify it against the live tree. Where they differ, the tree wins and you record the difference.

## Decided scope: do not re-open

- **Fix it in this spec.** The maker answered "1 sure lets fix in this spec" for H1 (`tasks/pds-review-full/handoffs/human-decision-result-1.md:7-21`). The hand-off to go-live gl-1-2 was not chosen.
- **Prefer an allow-list** (`source(none)` plus explicit `@source` entries) to an `@source not` deny-list. A deny-list is the fallback only if the allow-list demonstrably cannot work, and you must then state why.
- **`.env` isolation is in scope** (the maker chose option (a) at task creation, 2026-10-13). Release builds must not read local `.env*` files. Background: the root `.env` (gitignored) holds `VITE_GOOGLE_MAPS_KEY`, which nothing reads any more. Since skt-2-2 (`b930f1ff`) the Maps key comes from the plugin's stored option through `cmsData.googleMapsKey`. Task creation found the value in neither dist nor in `build/section-editor-kit`. But `src/contexts/HistoryContext.tsx:7-8` reads `VITE_HISTORY_LIMIT` and `VITE_COALESCE_WINDOW_MS` at build time, so a value in `.env` would change the shipped bundle invisibly. **Never print, copy or edit the real `.env`, and never quote its value.** It holds a real credential. Your probes use a throwaway `.env.local` instead (Step 4b).
- **The admin UI's look must not change.** If the selector diff shows that a used class was lost, restore it explicitly. Do not restyle anything.

## Why (read first)

Read:

- `tasks/pds-998-1.md`, the task context the review-fix wrote. It is the authoritative statement of the defect, the six required outcomes and the gates. This prompt operationalises it and adds the `.env` item.
- `reviews/full-spec-review.md` § Section 1 → H1 (about lines 75-99) and appendix G's "H1 confirmation".
- `.context/praxis/lessons/build-input-set-is-what-the-toolchain-reads.md`.
- The determinism promise in `scripts/package-free.mjs:85-96` ("The same inputs must produce the same ZIP bytes …"), and the snapshot comment at `:99-106`.

Why it matters downstream: go-live's sha256 identity checks rely on this contract. Those are gl-2-3's before/after `release:free` sha (`.context/praxis/specs/go-live/project-plan.md:261`), gl-5-2's reproducibility claim and gl-7's recorded-sha-versus-uploaded-asset check. go-live has not started, so nothing there changes now.

## Predecessor Output

Your only dependency is `pds-review-full` (passed). It recorded no deviations (`documentation-result-1.md`: `deviations_recorded: []`). Its review-fix (commit `66d1b357`) did not touch `scripts/package-free.mjs`, `scripts/check-package*`, `src/index.css` or `vite.config.ts`. In the shipped tree it changed one line of `FREE/readme.txt` (`:61`) and `FREE/includes/ConfigFormHandler.php` (a non-object JSON guard; its PHPUnit lock raised the free suite from 849 to 853). Those edits moved the free ZIP sha256 to `1a669ee5bf4477cde0525d1fb1fee01875fe0562828ee490747c603967750067` (411 files, 474 entries, Version 1.2.0). That is the starting baseline. Read the current state of every file below before changing it; do not assume these contents.

- **`src/index.css`**:
  - `:4` `@import 'tailwindcss/theme.css' layer(theme);`
  - `:6-8` `.sek-editor, .sek-admin { @tailwind utilities; }`, a **nested** `@tailwind utilities`, not a plain `@import "tailwindcss"`;
  - `:12-16` five `@source not` lines (`../site`, `../.claude`, `../docker`, `../system-design`, `../archive`).

  It is the only stylesheet with a Tailwind directive (`src/main.tsx:4` imports it), and both the free and the premium builds compile it.
- **Tailwind is 4.1.18** (`package-lock.json`: `tailwindcss`, `@tailwindcss/vite`, `@tailwindcss/node`, `@tailwindcss/oxide`). At task creation, `node_modules/tailwindcss/dist/lib.js` parsed `@tailwind utilities …` params for `source(none)` and quoted `source("…")` and raised no "cannot be nested" error for `@tailwind`. So `@tailwind utilities source(none);` inside the selector block looks supported. Confirm it against the installed source yourself, and then empirically (Step 3), before you rely on it (lesson `verify-framework-specifics-against-installed-source`). Check, from the installed source, how `@source "<path>"` paths resolve (relative to the stylesheet) and whether `@source not` still means anything once `source(none)` is set.
- **`.ignore`** re-includes `!/docs-site/` and `!/marketing-site/` for ripgrep. Leave it alone: it serves search tools, and once the scan is pinned Tailwind no longer depends on it.
- **`scripts/package-free.mjs`**:
  - `SOURCE_STATUS_PATHS` at `:188-197` is `PLUGIN_REL`, `'packages'`, `'src'`, `'public'`, `'build-profiles'`, `'vite.config.ts'`, `'package.json'`, `'package-lock.json'`. It is **not exported**.
  - It is used by `sourceStatusSnapshot()` (`:352-353`), by the start-of-run WARNING (`:695-698`) and by the end-of-run comparison, which **throws** if the snapshot changed during the run (`:792`).
  - Existing exports: `PackageFreeError`, `KEEP_TOP_LEVEL`, `STRIP_TOP_LEVEL`, `GENERATED_TOP_LEVEL`, `PRODUCTION_COMPOSER_KEYS`, `productionComposerJson`, `productionComposerJsonText`, `isStrippedDistPath`, `classifyTrackedPaths`, `packageFree`.
- **`scripts/check-package.mjs`** imports `classifyTrackedPaths`, `isStrippedDistPath`, `PRODUCTION_COMPOSER_KEYS` and `productionComposerJsonText` from the packager. Nothing in it or in `scripts/check-package.test.ts` mirrors `SOURCE_STATUS_PATHS`, which `rg -n SOURCE_STATUS_PATHS scripts` confirms. `check-package.test.ts:20` does `import * as packager from './package-free.mjs'`.
- **`vite.config.ts`**:
  - `:6` imports `./vite-plugins/feature-flags`, which reads `build-profiles/*.yaml` (`feature-flags.ts:85`, `:109-110`);
  - `defineConfig(({ command }) => …)` already branches on `command`;
  - there is no `envDir` key today.

  Vite is 7.3.6, whose `index.d.ts` types `envDir?: string | false`.
- **The build commands.** `build:free` = `SEK_BUILD_PROFILE=build-profiles/free.yaml npm run build`, and `build` = `tsc -b && vite build`. So `tsc -b` reads all three root `tsconfig*.json` files (`tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`) on every build: a tsconfig change can fail the build even where it cannot change the bytes. Whether Vite's esbuild transform also reads them (and so can change the output bytes) is for you to establish from the installed Vite source, not from memory. Record both facts in the enumeration table.
- **`check:package`'s freshness rule rebuilds** with `execFileAsync('npm', ['run', 'build:free'], …)` (`scripts/check-package.mjs:875`), inheriting the caller's environment.
- **Vite and the process environment (established at task creation).** Installed Vite 7.3.6's `loadEnv` (`node_modules/vite/dist/node/chunks/config.js`, `function loadEnv`, about lines 9396-9420) copies every `process.env` key with the `VITE_` prefix into the client env **whatever `envDir` is**. With `envDir: false`, `getEnvFilesForMode` returns no files, but the `for (const key in process.env)` loop still runs. So `envDir: false` closes the `.env*` file route only. The environment route needs the guard in Step 2b, which is **mandatory**.
- **`.context/praxis/diagrams/architecture/release-pipeline.md`**: the `SNAPSTART` node (about `:38`) and the pds-3-review changelog entry list the snapshot paths. The documentation step updates the diagram from your handoff, so you do not edit it.

## Step 0 — Preflight and baseline (before any edit)

1. Create one scratch dir **outside the repo** with `mktemp -d`, print it, and use its literal path in every later call (shell variables do not persist). It is written `<scratch>` below. Keep it for the evaluator: record its absolute path in the handoff and do not delete the baseline files in it.
2. Bring both stacks up: `make up SITE=free && make up SITE=premium`. Then run `make isAccessible SITE=free` and `make isAccessible SITE=premium` **separately, after** the `up` (the closure re-proof hit a startup race when it ran `isAccessible` one second after `up`; retry once if the first answer is a 404 or 502).
3. Run the baseline gates once at HEAD, one at a time, capturing each exit code off the command (`cmd > <scratch>/x.log 2>&1; echo "exit=$?"`, then Read the log; never `| tail`): `npm run type-check`, `npm run lint`, `npm run test -- --run`. If any is red before you touch anything, it is now part of this task (lesson `test-failures-never-out-of-scope`): fix it or stop and report.
4. Capture the **before** CSS:
   - `npm run build:free`, then copy `FREE/dist/assets/main-*.css` to `<scratch>/before-free.css`;
   - `npm run build:premium`, then copy `PRO/dist/assets/main-*.css` to `<scratch>/before-premium.css`;
   - record both file names (the hashes) and byte sizes.

   `FREE/dist` and `PRO/dist` are gitignored, so use `command ls` (not `ls`) when you resolve the glob into a path.
5. Write a selector extractor once, as a scratch script (`<scratch>/selectors.mjs`). It reads a CSS file and prints the sorted, de-duplicated set of class selectors, one per line, with CSS escapes kept so `before` and `after` compare like for like. Record the script in the handoff. Use the same script for every side of every comparison. Save `<scratch>/before-free.txt` and `<scratch>/before-premium.txt`. At pds-review-full the shipped free CSS held about 1,314 class selectors, but expect more now, because the scan has kept reading `.context/` as it grew.

## Step 1 — Pin Tailwind's sources (allow-list)

Edit `src/index.css`:

- Turn automatic detection off on the existing nested directive: `@tailwind utilities source(none);`. Keep the `.sek-editor, .sek-admin` scope and the import structure exactly as they are.
- Add one explicit `@source "<path>";` line per genuinely class-bearing product tree, at the **top level** of the stylesheet, where the five `@source not` lines are now. Installed `lib.js` throws "`@source` cannot be nested", so the lines cannot go inside the `.sek-editor, .sek-admin` block. The expected minimum is `src/` itself. Add any other path only when Step 3's evidence shows the shipped CSS needs it. `@source inline("…")` is acceptable for a small, named set of classes that a non-scanned product file uses.
- **Replace** the five `@source not` lines rather than leaving them beside the new mechanism (lesson `refactors-replace`). Keep an `@source not` only if the installed source shows it still has an effect under `source(none)` and you need it, for example to drop test files inside `src/`. That is not required; if you do it, justify it in the handoff.
- **Add** a comment above the `@source` block. There is none today: lines 9-11 are two `@import`s and a blank line, even though `tasks/pds-998-1.md` says "update". The comment says why the set is explicit: automatic detection read `.context/` prose and the `.ignore`-re-included nested repos, so a `.context`-only commit changed the shipped CSS and the ZIP sha (plugin-directory-submission pds-review-full H1; lesson `build-input-set-is-what-the-toolchain-reads`). Name the rule for adding a path: a new class-bearing product tree gets its own `@source` line, never a widened scan.

If `source(none)` on the nested directive does not work (the build errors, or utilities used in `src/` disappear), find the supported form in the installed Tailwind source. If none exists, fall back to a complete `@source not` deny-list for every non-product root path: `.context`, `.frameworks`, `docs-site`, `marketing-site`, `playground`, `plans`, `skill-analysis`, `tests`, `scripts`, `cli`, `artifacts` and any other non-product directory `command ls -a` shows. Record why the allow-list failed, with the evidence, as a deviation.

## Step 2 — Close the release-input snapshot

1. **Enumerate what `npm run build:free` actually reads**, from evidence rather than assumption, and list each input with how you know it:
   - the module graph's roots (`vite.config.ts` → `vite-plugins/feature-flags.ts` → `build-profiles/`; the `rollupOptions.input` entries under `src/`);
   - CSS imports from `node_modules` (`tw-animate-css`, `shadcn/tailwind.css`, `tailwindcss/theme.css`; the lockfile stands proxy for them);
   - `public/`;
   - the `tsconfig*.json` files, if the installed Vite source shows its transform reads them;
   - `.env*` files (Step 2b);
   - anything else you find.
2. Add `'vite-plugins'` to `SOURCE_STATUS_PATHS`, plus every other **tracked** input from item 1 that the list misses (likely `tsconfig.json` and `tsconfig.app.json`, if the evidence supports them). Gitignored inputs cannot be watched by `git status`; `.env*` is handled in 2b instead.
3. **Export** `SOURCE_STATUS_PATHS`, so a test can lock it (`check-package.mjs` already imports from the packager, so the export pattern exists).
4. Update the doc comment above the list (`:183-187`) and the header comment's restatement (`:99-106`) so both name every path and say why each one is a build input.
5. Confirm with `rg -n SOURCE_STATUS_PATHS scripts` that nothing else mirrors the list (nothing did at task creation). If something does, do not edit it: stop and record it in the handoff for the human, because it lies outside your boundary.

### Step 2b — Release builds ignore local `.env*` files

- In `vite.config.ts`, set `envDir: false` for builds only (`command === 'build'`), so dev and Vitest keep their behaviour. Add a comment citing this task and the reason: a gitignored `.env` is a build input no snapshot can see, and a `VITE_*` value there would ship in a public ZIP.
- **The environment guard is mandatory.** `VITE_*` variables in the process environment still reach a build under `envDir: false` (see Predecessor Output → "Vite and the process environment"; confirm it empirically in Step 4b). Do the following:
  - Add a small exported pure function to `scripts/package-free.mjs`, for example `viteEnvKeys(env)`, returning the `VITE_`-prefixed keys.
  - `packageFree()` throws a `PackageFreeError` naming the keys (never the values) **before** it builds, because the start snapshot cannot see the environment. This is a refusal, not a warning: the maker chose to keep `VITE_*` values out of a public ZIP.
  - `scripts/check-package.mjs` imports the same function (the reuse-the-generator's-lists pattern; never a second copy). It reports could-not-run (exit 2, naming the keys) before its freshness rebuild, because a polluted rebuild would otherwise "match" a polluted artifact. Follow the checker's existing shape: a could-not-run state is an `error` result that `exitCodeFor` maps to 2, and every computed rule is still printed. Update its exit-code header comment and `notes.check-package` in `commands.json` with one clause each.
- Confirm `src/` relies on no `.env` value: `rg -n 'import\.meta\.env\.VITE_' src`. At task creation the only reads were `HistoryContext.tsx:7-8`, both with defaults (100 and 500 in a production build, since `import.meta.env.DEV` is false).

## Step 3 — Prove nothing the product uses was lost

Rebuild (`npm run build:free`, `npm run build:premium`), extract `after-free.txt` and `after-premium.txt` with the same script, and diff the before and after sets for each build. Record the counts: before, after, removed, added, re-added.

- **Added must be empty.** Any selector present after but not before is a finding to explain before you continue.
- **For every removed selector**, unescape it to its class name and sweep for it, with `rg -F` (fixed string) and a recorded command, in every product path that could legitimately use it:
  - `src/`;
  - `FREE/includes/` and `PRO/includes/` (PHP);
  - `FREE/starter/` (templates, YAML, the fixture);
  - both plugins' `configs/`;
  - `packages/sek-core/src/`;
  - `public/`;
  - any other product tree that ships markup in the admin.

  Include a positive control: a class you know is used in `src/` must hit. Classify each removed selector:
  - **(a) prose-only**: no product hit. The removal is correct.
  - **(b) hit in a path already in your `@source` list**: this should be impossible (the scan would have kept it), so investigate before continuing.
  - **(c) hit in a product path outside the source set** (PHP, YAML, a template): `../site` was already excluded, so the class survived only because prose happened to mention it. Decide each one deliberately. If the hit is real markup inside a `.sek-editor`/`.sek-admin` wrapper that relies on the utility, restore it explicitly (an `@source` for that path, or `@source inline(…)`). If it is incidental (a word in a comment, an unrelated string), record why it is not restored.

  Never restore a class by widening the scan back.
- Record a classification table in the handoff: one row per removed selector that the sweep hits in any product path (classes (b) and (c)) with the decision, plus the class-(a) count. A class-(a) list longer than about 30 rows goes into a scratch file whose path you record, with 10 representative examples in the handoff.
- If you restored anything, rebuild and re-diff until the counts are stable, and report the final counts.

## Step 4 — Prove determinism against non-source edits

**Do not reuse any probe string from a prompt, a handoff, a lesson or a template, including the example in `node-build-script.md`.** Writing a string there already put it in the old scanned set. Invent each probe at run time: an arbitrary-value utility whose value is a random number you generate now. Confirm with `rg -uu -F '<probe>' .` (plus an explicit `rg -uu -F '<probe>' docs-site marketing-site`) that it appears nowhere first. Use a different probe for each edit below.

1. `npm run package:free`, then `sha256sum build/section-editor-kit.zip`, giving **S0**. It will differ from `1a669ee5…`, because the CSS changed. That is expected.
2. **Positive control (proves the probe is a real Tailwind candidate):** put probe P1 in a scratch file **inside `src/`** (for example `src/__probe.txt`, untracked). Run `npm run build:free` only, and confirm with `rg -uu -c -F` that the built `FREE/dist/assets/main-*.css` now contains P1's selector. Delete the scratch file and confirm `git status --porcelain -- src` is empty. A control that does not fire means the probe shape is wrong; change the shape and redo the control.
3. **`.context` edit:** put P1 in a new scratch file under `.context/` (for example `.context/praxis/specs/plugin-directory-submission/tasks/pds-998-1/handoffs/probe-scratch.md`). Run `npm run package:free`, giving **S1**, then delete the file. Require **S1 == S0**.
4. **`docs-site` edit:** put probe P2 in an untracked scratch file inside `docs-site/` (for example `docs-site/src/probe-scratch.md`). Run `npm run package:free`, giving **S2**, then delete the file. Require **S2 == S0**, and confirm `git -C docs-site status --porcelain` is empty afterwards.
5. After all three, confirm neither repository keeps any trace: `git status --porcelain` shows only your intended edits, `git -C docs-site status --porcelain` is empty, and `rg -uu -F` for each probe returns nothing (each sweep self-signalling: `; echo "SWEEP_DONE exit=$?"`).

### Step 4b — Prove `.env` isolation

- **Record the clean baseline immediately before the probe.** Run `npm run build:free` with no probe present, then `sha256sum FREE/dist/assets/* > <scratch>/clean-dist.sha`. Other gates rebuild `FREE/dist`, so take this baseline right before the probe, not from an earlier build.
- Write a throwaway root `.env.local` containing only `VITE_HISTORY_LIMIT=` plus a random integer that does not appear in the bundle. Run `npm run build:free`, then `sha256sum FREE/dist/assets/* | diff - <scratch>/clean-dist.sha` must print nothing, and `rg -uu -c -F '<that integer>' FREE/dist` finds nothing new. Delete `.env.local` and confirm it is gone. It is gitignored (`*.local`), so `git status` cannot see it; check the file itself.
- Process environment: run `VITE_HISTORY_LIMIT=<random integer> npm run build:free` and record that the value reaches the bundle (task creation expects it does). Then prove the guards:
  - `VITE_HISTORY_LIMIT=<n> npm run package:free` exits non-zero with the `PackageFreeError` naming the key, never the value, and builds nothing;
  - `VITE_HISTORY_LIMIT=<n> npm run check:package -- --allow-placeholder-urls` exits 2, naming the key, without rebuilding. Prove it: `stat -c %Y FREE/dist/.vite/manifest.json` is unchanged across the run, and the log has no `vite build` output.

  Finish with a plain `npm run build:free`, so `FREE/dist` is clean again.
- Never touch the real `.env`.

## Step 5 — Tests (cheap locks, no build)

Add a Vitest file, for example a new `scripts/package-free.test.ts` starting with `// @vitest-environment node`, or a `describe` block in `scripts/check-package.test.ts` (choose one and say why). Lock what can be locked cheaply:

- `SOURCE_STATUS_PATHS` includes `vite-plugins` and every path you added;
- `src/index.css`, read as text, declares `@tailwind utilities source(none)`, has no bare `@tailwind utilities;`, has no `@import "tailwindcss"` without `source(none)`, has no `@source not` line (unless Step 1 justified one), and every `@source "<path>"` resolves to an existing path inside the repo that is not under `.context`, `.frameworks`, `docs-site` or `marketing-site`;
- the `viteEnvKeys` guard: it returns only `VITE_`-prefixed keys and never values. The checker's could-not-run path is exercised through its pure functions (for example, an `exitCodeFor` result of 2 when the env-guard result is `error`), without a build.

Do not write a test that runs a build, and never point a test at `build/` or a real `dist/`. Guard tests pass an explicit env object, never `process.env`. Vitest injects the root `.env`'s `VITE_*` keys into `process.env` (it runs as `serve`, where `envDir: false` does not apply), so a test that reads the real environment would see the stale `VITE_GOOGLE_MAPS_KEY` and fail or, worse, depend on a local file.

## Gates (strictly sequential)

This deliberately overrides `general.md`'s "do not run tests or validation checks" boundary. A release-input fix cannot be handed off unproven, and the evaluator re-runs everything independently.

**Run one command at a time.** Never run two of `package:free`, `check:package`, `make plugin-check` or a Playwright project concurrently: they rewrite the same artifact or recreate the same containers (lesson `playwright-concurrent-dispatch-shared-docker-race`). Capture every exit code off the command through a logfile, never through `| tail` or `PIPESTATUS`.

1. `npm run type-check`
2. `npm run lint`
3. `npm run test -- --run` (record the file and test counts; 137 files and 2,272 tests at pds-review-full, plus yours)
4. `npm run build:free`
5. `npm run build:premium`
6. `make test` (at pds-review-full: free 853 tests, 8,258 assertions, 1 skipped, `AssetLoaderTest::test_enqueue_yoast_integration_enqueues_when_wpseo_current`; premium 317 tests, 1,659 assertions). Attribute every Deprecated/Notice/Warning line in the log. pds-review-full recorded 10 `wp_is_block_theme` notices; confirm their count and attribution rather than assuming them.
7. `npm run package:free` (and the Step 4 runs)
8. `npm run check:package -- --allow-placeholder-urls`: exit 0, and the BYPASSED list is exactly `section-editor-kit.php:31`.
9. `make plugin-check`: exit 0. The harness runs inside the free containers, so the teardown is checked from inside them through the compose service names, never with host paths (lesson `host-vs-container-path-discipline`). `make` reports any failure as 2, so on a non-zero exit run `bash scripts/plugin-check.sh` to tell 1 (gate red) from 2 (harness could not run). Then confirm teardown from outside with both commands, verbatim:
   - `docker compose -f docker/free-site/docker-compose.yml exec -T php-cli sh -c 'test -e /tmp/pcp-wp; echo "pcp-wp=$?"; test -e /tmp/pcp-sek-core-check; echo "stub=$?"; test -e /tmp; echo "tmp=$?"'` → `pcp-wp=1`, `stub=1`, `tmp=0`;
   - `printf '%s\n' "SHOW DATABASES LIKE 'wordpress_pcp';" "SELECT user FROM mysql.user WHERE user='pcp_harness';" "SELECT COUNT(*) FROM mysql.user;" | docker compose -f docker/free-site/docker-compose.yml exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot'` → no `wordpress_pcp` row, no `pcp_harness` row, a non-zero count.
10. `npx playwright test --project=spot-check-free --output=test-results/pds-998-1/free`. **Only after it exits**, run `npx playwright test --project=spot-check-premium --output=test-results/pds-998-1/premium` (25 passed and 2 skipped, and 33 passed, at pds-review-full). Remove `test-results/pds-998-1` afterwards. The shipped admin CSS changes, so these are required.
11. `git status --porcelain`: only your intended edits plus this task's `handoffs/`. `git -C docs-site status --porcelain` and `git -C marketing-site status --porcelain` are both empty.

## Boundaries

You may edit:

- `src/index.css`;
- `scripts/package-free.mjs`;
- `scripts/check-package.mjs` (the env-guard import, its could-not-run result and the header comment only) and its test;
- `vite.config.ts` (the `envDir` key and its comment only);
- your new or extended test file;
- `.context/praxis/config/commands.json` → `notes.package-free`. It restates the snapshot list ("the plugin, packages/, src/, public/, build-profiles/, vite.config.ts, package.json, package-lock.json"), so update that list to match the new `SOURCE_STATUS_PATHS`, and add one sentence on the `.env` isolation and the env guard. Also `notes.check-package`: one clause for the env-guard exit 2. Change nothing else in that file.

Do not edit the real `.env`, `.ignore`, anything under `FREE/`, `PRO/` or `packages/`, any other part of `scripts/check-package.mjs`, the diagram, or any spec or progress file. If you find a product defect, such as a class-(c) selector whose markup is broken for another reason, record it in the handoff for the human instead of fixing it.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`. The orchestrator owns all git operations (lesson `agent-git-discipline`). Leave your changes uncommitted.

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Include:

- the scratch dir's absolute path, and the selector-extractor script;
- the Tailwind evidence: the installed-source lines showing `source(none)` and `@source` path resolution;
- the final `src/index.css` source block, quoted;
- the input-set enumeration table (input, how you know the build reads it, watched by the snapshot yes/no and why);
- the before/after selector counts for free and premium, and the classification table from Step 3;
- the determinism table: S0, the control result, S1, S2, each probe's absence sweep, and the residue checks;
- the `.env` isolation results (the file probe against `clean-dist.sha`, the process-environment probe, and both guard proofs);
- every gate's exit code with its key output (counts, BYPASSED line, plugin-check figures and teardown lines, Playwright counts).

In Acceptance Reasoning, follow `node-build-script.md`'s list (the real input set, how it is pinned, the selector diff, the out-of-input-set edit) and map each of `tasks/pds-998-1.md`'s six required outcomes, plus the `.env` item, to its evidence. Record departures in Deviations with `pre_approved`/`budget_counted`. The `.env` item is a task-creation decision, not a deviation. In "Lessons applied", enumerate by id: `build-input-set-is-what-the-toolchain-reads`, `refactors-replace`, `test-failures-never-out-of-scope`, `playwright-concurrent-dispatch-shared-docker-race`, `agent-git-discipline`, `host-vs-container-path-discipline` (the plugin-check teardown runs inside the containers), and `verify-framework-specifics-against-installed-source`.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

## Reviewer notes (Low)

Reviewer notes (Low, from `handoffs/task-creation-review-3.md`, approved by the maker for delivery as notes rather than another revision round):

- **P2.** In Step 4b, the "log has no `vite build` output" clause is not evidence: `check-package.mjs` captures the build's stdout and prints only a failure tail. The unchanged `stat -c %Y` of the free plugin's `dist/.vite/manifest.json` is the proof. If you want a second signal, use "the report shows the env-guard error and no `freshness` comparison result". `FREE/` is prose shorthand, so expand it to `site/web/app/plugins/section-editor-kit/` in literal commands.
