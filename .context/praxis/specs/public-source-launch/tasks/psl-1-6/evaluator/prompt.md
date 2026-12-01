# Evaluator: psl-1-6 — Make the free toolchain work with Pro absent, prove it in a scratch copy, add a source-level Pro guard

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are an evaluator. You run the mechanical checks, re-run the free-only scratch proof yourself, test the new checker with your own mutants, dispatch Playwright sequentially, and review the work, in one integrated assessment. You never modify source or project files (a scratch copy outside the repo is yours to create and delete). Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md`; its error capture, Docker preflight, patch round-trip triage (diagnostic only, never `git stash -u`), Playwright-Dispatch Variant (sequential dispatch, separate `--output` dirs, post-run cleanup) and verdict rules apply as written.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-1-6/`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

Read first: the newest `handoffs/generator-result-<n>.md` (absence table, Playwright mechanism, checker design and exclusions, scratch proof, gates, A1 evidence), the task's `validations` in `.context/praxis/specs/public-source-launch/tasks/index.yaml` (`[type-check, lint, test, test-pro, php-test, check-free-source, check-docs-links, lint-config-field-types, browser]`) and `.context/praxis/config/commands.json` (this task adds `check-free-source`; confirm it exists with a note).

## Phase 1: Mechanical checks (collect-all, sequential)

Each redirected to a log with `echo "exit=$?"` read off the command, using the `commands.json` command for each token: `type-check`, `lint`, `test` (`-- --run`), `test-pro` (non-interactive), `check-free-source`, `check-docs-links`, `lint-config-field-types`. Then the Docker preflight (`make up SITE=free`, `make up SITE=premium`, `make isAccessible SITE=free`, `make isAccessible SITE=premium`) and `php-test` → `make test`: the premium suite ran (no skip line; lesson `premium-suite-default-test`).

## Phase 2: The free-only scratch proof (re-run it yourself)

Follow the generator's recorded commands, not its results:

1. `mktemp -d`, print the path, assert its `realpath` is outside the repo; use the literal path afterwards.
2. Copy without `node_modules`, symlink the root `node_modules`, delete `pro/`, `site/web/app/plugins/section-editor-kit-pro/` and `docker/premium-site/` in the copy. Use the forced type-check and build forms the generator recorded (`npx tsc -b --force …`), because the symlinked `node_modules` shares build info with the real tree.
3. In the copy: the forced build and type-check, `npm run lint`, `npm run test -- --run`, `npm run check:free-source`, `npm run lint:config:field-types`, `npx playwright test --list --project=spot-check-free`, `node scripts/export-docs-links.mjs --check`. Record each exit code. Every command must exit 0, `export-docs-links --check` included (Pro has no `fieldTypeAnchor` call, so its absence changes nothing in the rendered JSON; a non-zero exit is a High finding). For each Pro-dependent step, confirm exactly one logged skip line, not silence (P3).
4. The scratch build wrote the free dist **inside the copy**; sweep it with `rg -uu -g '!*.map' -c -F -f <token file>` built from `TIER_A_IDENTIFIERS` minus the checker's exclusions plus the Pro module names: no hit. Positive control: the same token file over the real `site/web/app/plugins/section-editor-kit-pro/dist` hits.
5. The real tree is unchanged (`git status --porcelain` before and after identical); remove the scratch dir and confirm it is gone.

A failure here is a High finding: it is the spec's acceptance criterion.

## Phase 3: The checker

- **Behaviour.** In a second scratch copy (or the generator's test helpers' scratch trees), plant, one at a time: a Tier A identifier in a free `.tsx` line of code (exit 1, `file:line: token` printed); a Pro module name (exit 1); the same tokens inside a `//` comment, a `/* */` block, a docblock `*` line and a CSS comment (exit 0 for each); an excluded token (exit 0); a missing scan root (exit 2). Use the Edit tool on the scratch copy or `perl \Q…\E`, never a `sed` pattern with unescaped brackets, and quote the planted line before each run (lesson `one-mutant-per-asserted-attribute`: a mutant that passes is first a suspect no-op).
- **Exclusions.** For each excluded token, re-run `rg -n -w -F <token> src` and read the hits: they must be generic free code, as the generator's evidence says. An exclusion that hides real Pro residue is a High finding.
- **Scope.** The scan covers `src/` and the free build's root inputs, never `pro/`; the token list is imported from `scripts/check-package.mjs`, not copied.
- **Self-containment** (lesson `detector-must-not-contain-its-own-token`): `rg -n -F -f <token file> scripts/check-free-source.mjs` shows the checker's own source does not carry its added tokens literally, or the generator states where they live and why that file is never scanned.
- The tests exist for every rule, and the generator's mutant record shows each test failing without its rule.

## Phase 4: Playwright and the browser (only if Phases 1 to 3 are green)

Bundle freshness first: `npm run build:free && npm run build:premium` if either dist predates a modified source. Then dispatch **sequentially** (lesson `playwright-concurrent-dispatch-shared-docker-race`; never two Playwright processes, including across agents): `npx playwright test --project=spot-check-free --output test-results/psl-1-6-eval-free`, then `npx playwright test --project=spot-check-premium --output test-results/psl-1-6-eval-premium`, adjusting only as the generator's recorded command lines require. Run the template's post-run cleanup verification after each dispatch (`evaluator/prompt.md` § Post-Run Cleanup Verification: all three checks, `git status site/web/app/mu-plugins/`, `git diff site/web/app/themes/` and `ls site/web/app/mu-plugins/`). Then read the generator's free-only-stack run (premium stack stopped) and confirm its result, or confirm it is recorded as unproven in Phase 1 with the reason (global setup keys on Pro's presence).

Global-setup rollback: read the setup diff. Every new early return or thrown error leaves no mounted file or env var behind: Playwright runs no teardown when setup throws, so setup must roll back its own mounts in a try/catch with unlink (lesson `playwright-globalsetup-failure-skips-globalteardown`).

Browser (A1's toast check): on the premium site, with the theme gate (only `sage` ships `global.yaml`; read the active theme with `docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli wp theme list --status=active --fields=name`, switch if needed, restore at the end and run `make isAccessible SITE=premium`), `agent-browser close` then `--ignore-https-errors` on the first `open`, login per `browser-testing.wp-login-flow`: create a global section, add it to a page, save, delete it in `admin.php?page=sek-global-sections`, reload the page editor; the orphan toast appears (a toast raised by a Pro-registered effect reaching free's `<Toaster/>`). Screenshot with `--full` and an absolute path into `<absolute task folder>/handoffs/screenshots/eval-*.png`. Re-read `PRO/dist/.vite/manifest.json`: one `vendor-react` chunk.

## Phase 5: Qualitative review

- Every absence path logs exactly one skip line; none passes silently; with Pro present, behaviour is unchanged (`check:docs-links` exit 0, the Pro suite runs, both Playwright projects exist).
- The Playwright mechanism matches what the installed Playwright actually exposes (open the source file the generator cites).
- The A1 evidence section supports the proposed status: every cited item exists in the named handoff or in your own run; a regression the suites missed means `Refined`, not `Confirmed`.
- `export-docs-links --check` exits 0 with Pro absent and with Pro present.
- Scope: no product-code move; P3's root references kept.

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`: one entry per check (command, exit, verbatim output on failure), the scratch proof with each exit code, the checker mutants, the Playwright results with output dirs, the browser result, the qualitative findings and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
