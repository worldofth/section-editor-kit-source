# Generator: psl-1-6 — Make the free toolchain work with Pro absent, prove it in a scratch copy, add a source-level Pro guard

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator working on test infrastructure, the Makefile, scripts and a small Node checker. This adapts `.context/praxis/templates/generator/general.md` (no React); for the Playwright global-setup and project-topology edits, also follow `.context/praxis/templates/generator/playwright-lifecycle.md` (setup/teardown rollback) and the topology rules in `.context/praxis/templates/generator/playwright-spec.md`. Its "self-run gates" exception applies: the scratch-copy proof and the new gate are the deliverable, so you run them and record them; the evaluator re-runs them.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

## Why this task exists

Spec requirement (Source split): "`npm run build`, `npm run type-check`, `npm run lint` and `npm test` pass in a scratch copy with `pro/` and the Pro plugin deleted, and the default build is the free build into the free plugin's `dist/`." Phase 4 exports the free source publicly, so a free-only checkout must build and test. Plan decision P3: root config files keep their Pro references (Pro scripts in `package.json`, the Pro suite in the Makefile, the premium Playwright projects) and **tolerate absence with one logged skip line each; never a silent pass**. This task also adds `check:free-source`, a source-level guard that keeps Pro identifiers out of free `src/`, and assembles the evidence that flips assumption A1.

## Predecessor output: read live before you plan

Glob each predecessor's `handoffs/generator-result-*.md` under `.context/praxis/specs/public-source-launch/tasks/<id>/` and read the highest number, plus its progress session (lesson `handoff-runtime-read`):

- **psl-1-5**: the `pro/src/` layout, the moved module names (your checker's Pro-module token list comes from its move table), the new `test:pro` / `type-check:pro` scripts and `test-pro` / `type-check-pro` tokens, the collapsed profile (a bare `npm run build` is the free build into the free dist), its bundle sweeps, its `A1 evidence (psl-1-5 share)` session heading.
- **psl-1-4**: the registries and its browser round trips. **psl-1-1**: the `## Browser baseline (A1 before-state)` section.

Read the current state of every file below before changing it. Line numbers are advisory; locate by identifier.

## Read first (runtime-read list)

- `tests/e2e/shared/global-setup.ts`: it runs `make isAccessible SITE=free` and `make isAccessible SITE=premium` unconditionally and throws if either fails, then copy-mounts the mu-plugin and recreates containers. `tests/e2e/shared/global-teardown.ts`.
- `playwright.config.ts`: `PREMIUM_BASE_URL = getPlaywrightBaseURL('premium')` at module top, the `setup-premium` and `spot-check-premium` projects. `tests/e2e/shared/site-config.ts`: the resolver throws when neither the env var nor the docker-site `.env` gives `WP_HOME`.
- `Makefile` `test` target: it **already** runs the Pro suite only `if [ -d "../section-editor-kit-pro/tests" ]` and otherwise prints "Premium test directory not found — skipping premium suite."; `make-pot` and `check-pot` already skip Pro when `section-editor-kit-pro/composer.json` is absent. Confirm each and record it; change nothing that already tolerates absence (lesson `premium-suite-default-test`: with Pro present, the Pro suite must still run by default).
- `scripts/export-docs-links.mjs`: `SCAN_ROOTS_REL = [`${FREE_REL}/includes`, `${PRO_REL}/includes`]`, and `listPhpFiles` throws `scan root not found` when a root is missing.
- `package.json` `lint:config:field-types`: it lints `FREE/configs/field-types` and then `PRO/configs/field-types` unconditionally.
- `FREE/tests/ConfigTransformerTest.php` `test_field_form_handles_match_the_field_type_forms`: its Pro glob already falls back to `?: []`. Check whether any assertion in it depends on a Pro form handle; guard only what would fail.
- `tests/fixtures/migrations/parity-cases.json` `_meta.php_consumer` (names a Pro test path).
- `scripts/check-package.mjs`: `TIER_A_IDENTIFIERS` (already exported), the exit-code convention (0 pass, 1 rule failure, 2 could not run), and `scripts/check-package.test.ts` (its scratch-tree helpers).
- `.context/praxis/research/pro-free-source-split.md` §5 (the free-only blockers list): work through every item and record each one's state.

## What to build

### 1. Absence tolerance (P3: one logged skip line each)

- **Playwright.** Define the premium projects only when the Pro plugin directory exists, and resolve `PREMIUM_BASE_URL` lazily so a Pro-absent checkout never calls the throwing resolver at config load. Global setup requires only the sites the run needs. Playwright's globalSetup receives the full config; whether it can see the `--project` selection is a fact to verify against the installed Playwright (1.59.1; read `node_modules/playwright` / `node_modules/@playwright/test` source, lesson `verify-framework-specifics-against-installed-source`), not to assume. If it can, key on the selected projects; if not, key on Pro's presence and keep today's both-sites requirement when Pro is present. Record which and why. Any new early return in setup leaves no half-mounted state (lesson `playwright-globalsetup-failure-skips-globalteardown`: teardown never runs when setup throws).
- **`export-docs-links.mjs`.** A missing Pro `includes/` is a logged skip, not a throw; a missing free `includes/` still throws (exit 2). With Pro present, the output stays byte-identical: `npm run check:docs-links` exits 0.
- **`lint:config:field-types`.** Lint Pro's directory only when it exists, with one logged skip line otherwise (a small Node wrapper or a shell guard in the script; keep `npm run lint:config:field-types` the entry point).
- **`ConfigTransformerTest`.** Guard only an assertion that needs a Pro handle (`markTestSkipped` with a reason, or a data-set skip), and only if it exists.
- **`parity-cases.json`.** The `_meta.php_consumer` Pro path is a reference, not an import: keep it as a comment-like reference (D4 allows naming Pro history) or reword it to name both runners generically. Record which.
- **Pro script tests.** `scripts/package-pro.test.ts` asserts that every `PRO_SOURCE_STATUS_PATHS` entry exists, including the Pro plugin and (after psl-1-5) `pro/`, so `npm run test -- --run` fails in a free-only copy. Make the Pro-tree cases skip with one logged reason when the Pro plugin is absent (P3), and check `scripts/check-package-pro.test.ts` and `scripts/export-docs-links.test.ts` the same way (research §5 lists the Pro script tests as Pro-only).
- Anything else from research §5 that still breaks a free-only checkout after psl-1-5.

### 2. `scripts/check-free-source.mjs`, its test, and `npm run check:free-source`

- **Scope:** `src/` plus the root files the free build reads: `vite.config.ts`, `vite-plugins/`, `build-profiles/`, `tsconfig*.json` (enumerate from what the free build actually reads; lesson `build-input-set-is-what-the-toolchain-reads`). Never `pro/`.
- **Tokens:** `TIER_A_IDENTIFIERS` imported from `scripts/check-package.mjs` (unchanged), plus the global-sections and Pro module names from psl-1-5's move table (for example `__global_wrapper__`, `globalSection`, `GlobalSection`, `global-section`, `@pro/`, and each moved module stem).
- **Exclusions (maker decision at task creation, 2026-11-24):** some Tier A identifiers are ordinary words in free code; at task creation `orphaned` alone matched 18 free files, most of them migrations code. Keep an explicit exclusion list in the checker, one entry per token with a reason and the hit evidence you measured. Derive it by running the token list over the post-psl-1-5 `src/` and reading every hit: exclude a token only when its free hits are generic free code; a hit that is real Pro residue is fixed in `src/`, not excluded. Everything not excluded fails closed.
- **Comment rule:** a line whose matched token sits only inside a comment is allowed by an explicit, tested rule (D4: comments may name Pro history). Decide the comment syntaxes it understands (`//`, `/* */`, `*` docblock lines, CSS comments) and test each.
- **Self-containment** (lesson `detector-must-not-contain-its-own-token`): the checker lives outside its scan scope, but build its added tokens so the checker's own text cannot match them if the scope is ever widened (assemble from parts, or keep them in one data file that is never scanned), and say which.
- **Exit codes:** 0 clean; 1 a hit (print `file:line: token`, then a last line naming the count); 2 could not run (a missing scan root, an unreadable file).
- **Tests** (Vitest, beside `check-package.test.ts`, reusing its scratch-tree helpers where they fit): a clean tree exits 0; a planted Tier A token exits 1; a planted Pro module name exits 1; a token inside each comment form exits 0; an excluded token exits 0; a missing scan root exits 2. One mutant per asserted attribute: each rule's test fails if that rule is removed (record the mutants).
- **Wiring:** add the `check:free-source` script to `package.json` and a `check-free-source` validation token (`npm run check:free-source`) to `.context/praxis/config/commands.json`, with a `notes.check-free-source` entry stating scope, token sources, exclusions and exit codes.

### 3. The free-only scratch proof (run it, record it)

1. `scratch=$(mktemp -d)`; print it; assert `realpath "$scratch"` does not start with the repo path. Use the literal path in every later call (shell state does not persist between Bash calls).
2. Copy the repo into it without `node_modules` (for example `rsync -a --exclude node_modules /data/projects/wp-component-editor/ "$scratch/repo/"`), then `ln -s /data/projects/wp-component-editor/node_modules "$scratch/repo/node_modules"`. Record the exact commands.
3. In the scratch copy, delete `pro/`, `site/web/app/plugins/section-editor-kit-pro/` and `docker/premium-site/` (spec D12 excludes the premium Docker sites; without it, the Playwright config's premium resolver has nothing to read, which is what the `--list` run below must survive). Record that the copy still holds gitignored inputs a Phase 4 export will not: list them with `git -C "$scratch/repo" status --ignored --porcelain | rg '^!!'` and record the count (today this includes `docker/free-site/.env`, `test-results/`, the plugins' `vendor/`, `playground/src/generated/`, and the nested `docs-site/` and `marketing-site/` repos with their ignored `.astro/` and `dist/`). The export carries `docs-site/`'s and `marketing-site/`'s tracked files (spec D12); a fresh monorepo clone has neither. This proof is narrower than a fresh clone.
   The symlinked `node_modules` shares `node_modules/.tmp/*.tsbuildinfo` with the real tree, so `tsc -b` in one tree can skip work because of the other's build info. In the scratch copy run the type-check as `npx tsc -b --force --noEmit`, and the build as the current `build` script with `--force` added to its `tsc -b` (today `npx tsc -b --force && npx vite build`; re-read `package.json`, which psl-1-5 may have changed). After the proof, re-run the real-tree type-check as `npx tsc -b --force --noEmit`, so it does not rest on build info the scratch run wrote.
4. In the scratch copy, run and record the exit code of each: the build and the type-check (the forced forms above), `npm run lint`, `npm run test -- --run`, `npm run check:free-source`, `npm run lint:config:field-types`, `npx playwright test --list --project=spot-check-free` (proves the config loads Pro-absent and lists no premium project), and `node scripts/export-docs-links.mjs --check`, which must exit 0: Pro's `includes/` has no `fieldTypeAnchor` call (pinned by the `scripts/export-docs-links.test.ts` case that keeps the Pro tree free of `fieldTypeAnchor` calls), and the contract's `sources` lists only call-site files, so the Pro-absent render is byte-identical. A non-zero exit is a defect in your skip path, fixed in this task. Every command must exit 0, and each Pro-dependent step logs exactly one skip line.
5. Confirm the scratch build wrote `site/web/app/plugins/section-editor-kit/dist` inside the scratch copy, and sweep it: `rg -uu -g '!*.map' -c -F -f <token file> "$scratch/repo/site/web/app/plugins/section-editor-kit/dist"` (a token file you write from `TIER_A_IDENTIFIERS` minus the exclusions, plus the Pro module names) returns nothing. A dist hit that traces to a retained source comment (the free build is unminified, so comments inside live object literals ship) is fixed by rewording that comment in `src/`; the checker's comment rule does not extend to the dist.
6. Confirm the real tree was untouched (`git status --porcelain` identical before and after), then remove the scratch directory and confirm it is gone.

### 4. The A1 evidence

Assemble a `## A1 evidence` section for the documentation step, which flips the row (lesson `flip-avl-row-at-validating-phase-not-closure`). A1 reads: "Option A keeps one React/context instance; Pro's suites catch split regressions". Cite psl-1-1's before-state, psl-1-5's share (one `vendor-react` chunk; Pro's suites green; browser across editor, islands, preview), and this task's own checks: the single `vendor-react` chunk in `PRO/dist/.vite/manifest.json` re-read now; a sonner toast raised from a Pro-registered effect reaching free's `<Toaster/>` in the browser (the orphan-reconciliation toast: create a global section, use it on a page, delete it, reload; theme gate as below); Pro's Vitest and PHPUnit suites and the premium Playwright project green. Propose `Confirmed` or `Refined` with the reason; if a regression got through that Pro's suites did not catch (anything a browser check found that no suite did), the honest status is `Refined` with what the suites missed.

## Gates you run yourself (sequential)

1. `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run test:pro -- --run`, `npm run check:free-source`, `npm run lint:config:field-types`, `npm run check:docs-links`.
2. `make up SITE=free && make up SITE=premium`, `make isAccessible SITE=free`, `make isAccessible SITE=premium`, then `make test` (the premium suite still runs: no skip line).
3. `npm run build:free && npm run build:premium` (Playwright runs against the built bundles, lesson `bundle-rebuild-precondition-for-typescript-regressions`).
4. Playwright, **sequentially, never in parallel** (lesson `playwright-concurrent-dispatch-shared-docker-race`): `npx playwright test --project=spot-check-free --output test-results/psl-1-6-free`, then `npx playwright test --project=spot-check-premium --output test-results/psl-1-6-premium`. The spot-check projects pull in their setup projects through the config's `dependencies`; record the exact command lines.
   Then the spec's "free's e2e suite on a free-only stack" item: stop the premium stack (`make down SITE=premium`), run `npx playwright test --project=spot-check-free --output test-results/psl-1-6-free-only`, record the result, and bring the premium stack back (`make up SITE=premium`, `make isAccessible SITE=premium`). If global setup keys on Pro's presence rather than the selected projects (so it still demands the premium site here because the Pro plugin is present), record the free-only-stack run as unproven in Phase 1 and say so in `## A1 evidence`. No later task runs it as planned: psl-4-2's reproducibility gate is a clone, `npm ci`, the free build and a `dist/` byte-compare (`validations: [type-check, lint, test, export-source]`), with no Playwright run, so the documentation step routes it by note.
5. The browser toast check from §4 on the premium site: `agent-browser close`, then `--ignore-https-errors` on the first `open`; log in per `commands.json` → `browser-testing.wp-login-flow`; only `sage` ships `config/post-types/global.yaml`, so read the active theme (`docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli wp theme list --status=active --fields=name`), switch if needed and restore after; screenshots with absolute paths into `handoffs/screenshots/`.

## Boundaries

- Do not move or delete product code (psl-1-5 finished the split). A Pro residue the checker finds in `src/` is fixed in place and listed in the handoff; anything larger is a `decision: needed`.
- Root config keeps its Pro references (P3); the export's derived-file transforms are Phase 4's.
- Never stage or commit; never run two Playwright processes or two packaging commands at once; no sub-agents.

## Lessons to apply

The task's `lessons` array is `[playwright-globalsetup-failure-skips-globalteardown, playwright-concurrent-dispatch-shared-docker-race, premium-suite-default-test, nested-repo-extraction-inheritance-breaks, detector-must-not-contain-its-own-token, flip-avl-row-at-validating-phase-not-closure, test-failures-never-out-of-scope, verify-framework-specifics-against-installed-source, one-mutant-per-asserted-attribute]`. Read each detail file. `nested-repo-extraction-inheritance-breaks` (root-suite-coupling facet) applies to `export-docs-links` and root `npm test`, which read the nested `docs-site/` checkout: a free-only checkout without `docs-site/` must give a logged skip or a documented requirement, never a silent pass.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`: the absence-tolerance table (one row per research §5 item and per file above: state before, change, skip line text); the Playwright mechanism you verified and where you read it; the checker's design (scope, token sources, the exclusion table with reasons and evidence, comment rule, self-containment) and its tests and mutants; the scratch proof with every command and exit code; the `## Gates` section; the `## A1 evidence` section with your proposed status; a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`); Lessons applied with each lesson id verbatim and the concrete step that applied it.

Write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Reviewer notes (Low)

From `handoffs/task-creation-review-4.md` (R4-L1), open at approval: in §3 step 3, the example list of ignored inputs describes the real tree, not the scratch copy. In the copy, only the free plugin's `vendor/` remains (Pro's goes with the Pro plugin), `git status --ignored` prints `docs-site/` and `marketing-site/` as one entry each (their `.astro/` and `dist/` are not listed separately), and the count is about 42 rather than 45 because `docker/premium-site/.env` and Pro's `dist/` and `vendor/` are deleted. Record what the command prints; it is authoritative, and a difference from the example is not a mismatch.
