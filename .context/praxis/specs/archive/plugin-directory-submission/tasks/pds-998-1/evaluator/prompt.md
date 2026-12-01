# Evaluator: pds-998-1 — Tailwind source pin, release-input snapshot, `.env` isolation

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` before your first Bash call.**

You are an evaluator. You run the full mechanical suite and the closure gates, and you independently prove three things:

- the shipped admin CSS lost nothing the product uses;
- the free ZIP's sha256 no longer moves when non-source files change;
- release builds no longer read local `.env*` files.

You never modify source code or project files. The only exceptions are the throwaway probe files and the one diagnostic swap of `src/index.css` described below, each restored and proven restored. Write a verdict: `pass`, `iterate`, or `fail`.

This adapts `.context/praxis/templates/evaluator/prompt.md`. Follow its:

- Search-Tool Discipline (`rg`; self-signalling zero-match sweeps with `; echo "SWEEP_DONE exit=$?"`; `rg -uu` plus a positive control for gitignored trees such as `build/` and `*/dist/`);
- Error Capture (log to a file and read `$?` off the command, never `| tail` or `PIPESTATUS`);
- Viewing Generator Changes;
- Docker Preflight;
- PHPUnit Dot-Progress vs Named-Test Verification;
- the Playwright-Dispatch Variant (Pre-Dispatch Environmental Checks, Sequential-Dispatch Artefact Preservation, Post-Run Cleanup Verification);
- the Bespoke runtime-integration check;
- § Subprocess-Injection Audit → "Packaging/build-script adaptation";
- Verdict Rules (no baseline-pass exception: lesson `test-failures-never-out-of-scope`), Process Reflection, "What You Do NOT Do" and Output Format.

There is no agent-browser phase: the moved browser spot-check belongs to `pds-998-review`. The `browser` validation here is the two Playwright spot-check projects.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Prose-only: `FREE/` = `site/web/app/plugins/section-editor-kit/`, `PRO/` = `site/web/app/plugins/section-editor-kit-pro/`.

**Scratch convention.** Create one scratch dir **outside the repo** with `mktemp -d`, print it, and use its literal path in every later call. It is written `<scratch>` below. Do not reuse the generator's scratch dir for your outputs. You may read its baseline files, at the path the handoff records, as a cross-check only.

**Never print, copy or edit the real root `.env`, and never quote its value.** It holds a real credential.

Read the generator handoff (the latest `handoffs/generator-result-*.md`) and `tasks/pds-998-1.md` first. The `validations` are `[type-check, lint, test, build:free, build:premium, php-test, package-free, check-package, plugin-check, browser]`.

## Phase 0: Independent "before" (diagnostic swap, restored)

Do this first, before any gate, so every later build runs on the generator's tree.

1. Record `git status --porcelain > <scratch>/status-before.txt` and `cp src/index.css <scratch>/index.css.generator`.
2. Write `git show HEAD:src/index.css > <scratch>/index.css.head`, and confirm it is the old shape: `rg -c -F '@source not "../site"' <scratch>/index.css.head` returns 1. If it does not, HEAD already contains a change; stop and report.
3. **Negative control setup.** Invent a probe Q0 at run time: an arbitrary-value utility with a random value you generate now, never one from a prompt, handoff or template. Confirm `rg -uu -F '<Q0>' .` finds nothing, then write it into a new scratch file at `.context/praxis/specs/plugin-directory-submission/tasks/pds-998-1/handoffs/q0-scratch.md`, a tracked, non-ignored path. Some `.context/` subtrees are gitignored, which the old scanner skipped, so use this path.
4. Copy `<scratch>/index.css.head` over `src/index.css`. Run `npm run build:free` and save `FREE/dist/assets/main-*.css` as `<scratch>/before-free.css`. Run `npm run build:premium` and save `PRO/dist/assets/main-*.css` as `<scratch>/before-premium.css`. Use `command ls` to resolve the globs.
5. **Negative control result.** `rg -uu -c -F` for Q0's selector in `<scratch>/before-free.css` must hit. This shows the old config really scanned `.context/`, so a later equal sha is meaningful. If it does not hit, change the probe shape and redo steps 3-5 once. If it still does not hit, stop and report: the determinism proof would not be trustworthy. Delete the Q0 scratch file and confirm with `rg -uu -F '<Q0>' .context; echo "SWEEP_DONE exit=$?"` → `exit=1`.
6. Restore: `cp <scratch>/index.css.generator src/index.css`. Then `cmp src/index.css <scratch>/index.css.generator && echo restored`, and `git status --porcelain` must equal `status-before.txt`. A failed restore is a stop-and-report, never a continue. Phase 1 steps 4-5 rebuild both dists from the restored file, so no old CSS survives into the gates.

Your "before" set will hold a few more `.context`-only selectors than the generator's did, because handoffs have been written since, and it holds Q0's selector. That does not matter: the check is that every removed selector is accounted for.

## Phase 1: Mechanical checks (collect-all, strictly sequential)

Bring both stacks up (`make up SITE=free && make up SITE=premium`). Then run `make isAccessible SITE=free` and `make isAccessible SITE=premium` separately; retry once on a 404 or 502 right after `up`. Run each command below on its own, one at a time. **Never run two of `package:free`, `check:package`, `make plugin-check` or a Playwright project concurrently.**

1. `npm run type-check`
2. `npm run lint`
3. `npm run test -- --run`. Record the file and test counts (137 files and 2,272 tests at pds-review-full, plus the generator's new tests). Then run the generator's new test file alone and confirm, by name, that its cases ran.
4. `npm run build:free`. Save `FREE/dist/assets/main-*.css` as `<scratch>/after-free.css`.
5. `npm run build:premium`. Save `PRO/dist/assets/main-*.css` as `<scratch>/after-premium.css`.
6. `make test`. Free and premium both run (free 853 tests, 1 skipped; premium 317, at pds-review-full, possibly more if the generator added PHP tests, which it should not have). Attribute every Deprecated/Notice/Warning line, and confirm the 10 `wp_is_block_theme` notices pds-review-full recorded by count and source rather than assuming them.
7. `npm run package:free`, then `sha256sum build/section-editor-kit.zip`. Record it as **E0** and compare it with the generator's S0. If they differ, read the generator's handoff and the tree before concluding anything: the tree should be identical.
8. `npm run check:package -- --allow-placeholder-urls`: exit 0, and the BYPASSED list is exactly `section-editor-kit.php:31`.
9. `make plugin-check`: exit 0. On non-zero, run `bash scripts/plugin-check.sh` to tell 1 from 2. Then the two teardown checks, verbatim:
   - `docker compose -f docker/free-site/docker-compose.yml exec -T php-cli sh -c 'test -e /tmp/pcp-wp; echo "pcp-wp=$?"; test -e /tmp/pcp-sek-core-check; echo "stub=$?"; test -e /tmp; echo "tmp=$?"'` → `pcp-wp=1`, `stub=1`, `tmp=0`;
   - `printf '%s\n' "SHOW DATABASES LIKE 'wordpress_pcp';" "SELECT user FROM mysql.user WHERE user='pcp_harness';" "SELECT COUNT(*) FROM mysql.user;" | docker compose -f docker/free-site/docker-compose.yml exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot'` → no `wordpress_pcp` row, no `pcp_harness` row, a non-zero count.
10. Playwright (the browser validation): `npx playwright test --project=spot-check-free --output=test-results/pds-998-1-eval/free`. **Only after it exits**, run `npx playwright test --project=spot-check-premium --output=test-results/pds-998-1-eval/premium` (25 passed and 2 skipped, and 33 passed, at pds-review-full). Run the Post-Run Cleanup Verification, then remove `test-results/pds-998-1-eval`.

## Phase 2: Bespoke checks

### 2a. Selector diff, independently

Extract class-selector sets from your `before-*` and `after-*` CSS with your **own** extractor (do not run the generator's script; write yours, and record it). For each build:

- Compare counts with the generator's table. Small differences in "before" are expected (see Phase 0, including Q0, which appears as one extra class-(a) removal); "after" should match exactly. Explain any difference.
- **Added (after minus before) must be empty.**
- For every removed selector, sweep its unescaped class name with `rg -F` across every path in the generator's `@source` list, plus `src/`, `FREE/includes/`, `PRO/includes/`, `PRO/admin/` (if it exists), both main plugin PHP files (`FREE/section-editor-kit.php`, `PRO/section-editor-kit-pro.php`), `FREE/starter/`, `FREE/demo-content/`, both plugins' `configs/`, `packages/sek-core/src/` and `public/`. Include a positive control that must hit. Every product hit must appear in the generator's classification table with a sound decision:
  - a real use inside a `.sek-editor`/`.sek-admin` wrapper must have been restored explicitly;
  - an incidental hit must have a stated reason.

  A product hit the generator did not classify is a blocking finding.
- Spot-check five class-(a) removals (prose-only) of your choosing: each must hit only under `.context/`, `.frameworks/`, `docs-site/`, `marketing-site/` or another non-product path (`rg -uu -l -F`).

### 2b. The pin is real (installed source plus behaviour)

- Read the installed `node_modules/tailwindcss/dist/lib.js` handling of `@tailwind utilities … source(…)` and `@source`, and confirm the generator's cited evidence matches it.
- Confirm `src/index.css` has `source(none)` on the nested `@tailwind utilities`, an explicit `@source` list naming only product trees, and no leftover `@source not` lines unless the handoff justifies them (lesson `refactors-replace`). Confirm the comment cites pds-review-full H1.

### 2c. Determinism against non-source edits (your own probes)

Invent your own probes at run time: arbitrary-value utilities with a random value you generate now. Do not use any probe from the generator's handoff, from any prompt or from any template. Confirm with `rg -uu -F '<probe>' .` plus `rg -uu -F '<probe>' docs-site marketing-site` that each is absent first.

1. **Control:** put probe Q1 in an untracked scratch file in `src/`, run `npm run build:free`, confirm the built CSS contains Q1's selector, then delete the file and confirm `git status --porcelain -- src` is empty.
2. **`.context` edit:** put Q1 in a new scratch file under `.context/` whose name collides with nothing that exists. Run `npm run package:free`, giving **E1**, then delete the file. Require **E1 == E0**.
3. **`marketing-site` edit** (the generator used `docs-site`; you use the other nested repo): put probe Q2 in an untracked scratch file inside `marketing-site/src/`. Run `npm run package:free`, giving **E2**, then delete it. Require **E2 == E0** and an empty `git -C marketing-site status --porcelain`.
4. Afterwards: `git status --porcelain` equals `status-before.txt`; both nested repos are clean; each probe's `rg -uu -F` sweep returns nothing (self-signalling).

### 2d. `.env` isolation

- Confirm `vite.config.ts` sets `envDir: false` only when `command === 'build'`, with a comment.
- **Clean baseline immediately before the probe:** run `npm run build:free` with no probe present, then `sha256sum FREE/dist/assets/* > <scratch>/clean-dist.sha`. Earlier gates (`package:free`, `check:package`, the control build) rebuild `FREE/dist`, so Phase 1's build is not the baseline. Record `stat -c %Y .env` (the mtime only; never read the contents).
- Write a throwaway root `.env.local` with `VITE_COALESCE_WINDOW_MS=` and a random integer (a different variable from the generator's probe). Run `npm run build:free`, then `sha256sum FREE/dist/assets/* | diff - <scratch>/clean-dist.sha` must print nothing. Delete `.env.local`, confirm it is gone (it is gitignored, so check the file, not `git status`), and confirm `stat -c %Y .env` is unchanged.
- Process environment: installed Vite 7.3.6's `loadEnv` copies `process.env` `VITE_*` keys whatever `envDir` is, so both guards are required. Prove each one fires and names the key, never the value:
  - `VITE_COALESCE_WINDOW_MS=<n> npm run package:free` exits non-zero with a `PackageFreeError` before any build;
  - `VITE_COALESCE_WINDOW_MS=<n> npm run check:package -- --allow-placeholder-urls` exits 2 without rebuilding. Prove "without rebuilding": `stat -c %Y FREE/dist/.vite/manifest.json` is unchanged across the run, and the log contains no `vite build` output.

  A missing guard is a blocking finding. Then confirm a normal `npm run package:free` still gives E0.
- `rg -n 'import\.meta\.env\.VITE_' src` matches the generator's account.

### 2e. Snapshot completeness and packaging audit

- Read `SOURCE_STATUS_PATHS` (now exported). It must include `vite-plugins` and every tracked input the generator's enumeration table marks as read by the build. For each `tsconfig*.json` decision, check the generator's evidence against the installed Vite source. A tracked build input missing from the list is a finding.
- Confirm the header comment (`:99-106` area), the list's doc comment, and `notes.package-free` in `.context/praxis/config/commands.json` all name the same set.
- Run the subprocess sweep over `scripts/package-free.mjs` (five `rg -F` patterns; hits only in the header-comment block), plus the four-phase packaging audit's isolation and gitignore items. The unzip-and-assert phase needs only a quick re-check that the artifact's file count equals the generator's and that no `.env*` file ships: `unzip -l build/section-editor-kit.zip | rg -F '.env'; echo "SWEEP_DONE exit=$?"` gives `SWEEP_DONE exit=1`.

### 2f. Scope and residue

The changed and untracked files are only:

- `src/index.css`;
- `scripts/package-free.mjs`;
- `scripts/check-package.mjs` (the env-guard import, its could-not-run result and the header comment only) and `scripts/check-package.test.ts`;
- `vite.config.ts`;
- the new or extended test file;
- `.context/praxis/config/commands.json` (the `notes.package-free` and `notes.check-package` entries only);
- this task's own `handoffs/` files.

There are no probe files anywhere, `.env.local` is absent, and `test-results/pds-998-1*` is removed. Delete your scratch dir when done and confirm the deletion.

## Phase 3: Qualitative review

Read the diff in full. Assess:

- **Allow-list purity**: the `@source` list names product trees only, and any `@source inline(…)` names a small, reasoned class set. No path was added "to be safe", because every addition must trace to a classified selector.
- **Comment quality**: the `src/index.css` comment tells a future editor the rule (a new class-bearing tree gets its own `@source`) and why. The packager comments are accurate.
- **The env guards**: one exported pure function in `package-free.mjs`, imported (not copied) by `check-package.mjs`. Each names keys, never values, and runs before any build. The checker maps the guard to an `error` result (exit 2) through `exitCodeFor`. Both are tested.
- **The tests**: cheap, no build, no `build/` or `dist/` access. They would fail if someone restored automatic detection, dropped `vite-plugins` from the list, or added an `@source` under `.context`.
- **Handoff truthfulness**: check three Acceptance Reasoning claims against the code and your Phase 2 outputs.

## Output

Write the result with `.context/praxis/templates/handoff/evaluator-result.md`. Include:

- the Phase 0 negative control (Q0 present in the old build) and restore proof;
- every Phase 1 exit code with its key output (test counts, E0, the BYPASSED line, the plugin-check figures and teardown lines, the Playwright counts);
- the selector-diff counts and your sweep of removed selectors;
- the determinism table (control, E0, E1, E2, residue sweeps);
- the `.env` results;
- the snapshot audit;
- qualitative findings with `file:line`;
- the verdict.

`pds-998-review` re-runs the closure gate set against this evidence, so record exact observations.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.

## Reviewer notes (Low)

Reviewer notes (Low, from `handoffs/task-creation-review-3.md`, approved by the maker for delivery as notes rather than another revision round):

- **P1.** If Phase 0's negative control still does not fire after one redo and you stop, first restore `src/index.css` (step 6, with `cmp`) and delete `handoffs/q0-scratch.md`, and confirm both, so no old stylesheet or probe file is left in the tree.
- **P2.** In 2d, "no `vite build` output in the log" is not evidence: the checker captures the build's stdout. The unchanged manifest mtime is the proof. If you want a second signal, use "the report shows the env-guard error and no `freshness` comparison result". `FREE/` and `PRO/` are prose shorthand, so expand them to the full plugin paths in literal commands.
