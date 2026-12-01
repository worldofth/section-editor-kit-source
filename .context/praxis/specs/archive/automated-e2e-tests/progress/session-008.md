# Session 008: e2e-3-3 — globalSetup/globalTeardown lifecycle wiring

**Task:** e2e-3-3: globalSetup/globalTeardown TS scripts copy-mounting mu-plugin + lifecycle integration into playwright.config.ts

**Complexity:** 3 hours

**Status:** Passed (2 iterations)

## Summary

Task e2e-3-3 implements the final fixture-isolation layer for Phase 3: two TypeScript lifecycle scripts that hook into Playwright's globalSetup and globalTeardown configuration keys, completing the setup-mount-env-set-teardown-cleanup chain required for the test-only mu-plugin to execute reliably. The task integrates across three technical surfaces: TypeScript module imports and path resolution in an ESM context, Playwright configuration key placement and path strings, and cross-file coordination with e2e-3-1's mu-plugin to establish a complete env-var bridge for fixture discovery at the mounted location. The generator ran two iterations, responding to an evaluator finding that identified a path-resolution incompatibility and cleanup-robustness gaps. All mechanical checks pass, the lifecycle smoke validates the full mount-and-unmount cycle with clean post-teardown state, and the structural checks confirm end-to-end wiring consistency.

## What Was Created

Three new or modified files compose the lifecycle integration:

1. **`tests/e2e/shared/global-setup.ts`** — A Playwright globalSetup module that runs once before the entire test suite. It validates Docker site accessibility via `make isAccessible` for both free and premium environments, copy-mounts the mu-plugin from `tests/e2e/mu-plugin/wce-e2e-fixtures.php` to the WordPress `mu-plugins/` target location, and sets both `WCE_E2E_FIXTURES=1` and `WCE_E2E_FIXTURES_PATH` environment variables on the Playwright runner process. The setup wraps the copy and env-var assignment in a try/catch block with rollback-unlink to ensure the mu-plugin is removed if any step after copying throws an error (structurally defensive even though current env-var assignments cannot fail).

2. **`tests/e2e/shared/global-teardown.ts`** — A Playwright globalTeardown module that runs after the entire test suite, using a try/catch/finally pattern to unconditionally remove the mounted mu-plugin via `unlinkSync`, swallow ENOENT errors (the file may already be absent or never mounted), and guarantee env-var cleanup in the finally block even when the unlink fails. This idiomatic pattern ensures the tests-never-commit invariant is preserved regardless of crash or error conditions during the suite.

3. **`playwright.config.ts`** — Modified to add two top-level keys: `globalSetup: './tests/e2e/shared/global-setup.ts'` and `globalTeardown: './tests/e2e/shared/global-teardown.ts'`, placed above the `projects:` array. The paths are ES-module-style strings without `require.resolve()`, consistent with the project's existing configuration topology.

Additionally, the generator applied two carry-forward fixes from the evaluator's iteration 1 Critical and Medium findings:

4. **`tests/e2e/mu-plugin/wce-e2e-fixtures.php`** — Modified (iteration 2) to replace the single-line `dirname(__FILE__)` path resolution with a two-line env-var-primary / dirname-fallback pattern. The new code reads `getenv('WCE_E2E_FIXTURES_PATH')` and uses it if present and non-empty; otherwise falls back to the original `dirname(__FILE__) . '/../fixtures'`. This bridges the path-resolution gap created when the mu-plugin is copy-mounted: at the source location, `dirname(__FILE__)` resolves correctly, but at the mounted location it would resolve to the wrong directory without the env-var override.

5. **`vite.config.ts`** — Modified (iteration 2) to add `'tests/e2e/**'` to the Vitest test.exclude array for belt-and-suspenders protection. Previously safe because the include pattern did not match `.ts` files without `test` or `spec` in the name, but the explicit exclude prevents future accidental discovery if a `*.test.ts` file is added under `tests/e2e/`.

## Verification Outcomes

The evaluator ran twice, with iteration 1 returning `verdict: iterate` (one Critical and two lesser findings) and iteration 2 returning `verdict: pass` (all findings resolved).

### Mechanical Checks (Phase 1)

All five command suites passed in both iterations:

- **type-check**: `npm run type-check` — EXIT 0, no errors. ESM path resolution (`fileURLToPath(import.meta.url)` + `path.dirname`) correctly typed.
- **lint**: `npm run lint` — EXIT 0, no errors. Both new TS files pass ESLint, including the no-unused-vars rule (the `FullConfig` parameter was removed from the globalSetup signature).
- **test**: `npm run test --` — EXIT 0, 110 files, 1761 tests all passed. Vitest does not discover the new setup/teardown files; they do not match the include pattern and are explicitly excluded.
- **build**: `npm run build` — EXIT 0, premium dist built successfully (37 chunks in iteration 2).
- All checks were re-run in iteration 2 with the same outcomes, confirming no regression from the carry-forward fixes.

### Structural Verification (Phase 2)

Eight structural checks were performed in the evaluator:

- **S1 (globalSetup/globalTeardown keys):** PASS — Both keys present at top level (lines 8–9 in playwright.config.ts), above the projects array, with correct paths.
- **S2 (Mu-plugin source path):** PASS — Exact path `tests/e2e/mu-plugin/wce-e2e-fixtures.php` appears in global-setup.ts.
- **S3 (Mount target path):** PASS — Exact path `site/web/app/mu-plugins/wce-e2e-fixtures.php` appears in both setup and teardown, no mismatch.
- **S4 (Env var setting and clearing):** PASS — Both `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` are set in setup, deleted in teardown's finally block.
- **S5 (Docker preflight):** PASS — Both sites polled via `make isAccessible SITE=free` and `make isAccessible SITE=premium` with non-zero-exit hard-failure logic.
- **S6 (Cleanup-on-error robustness in teardown):** PASS — ENOENT is swallowed, other errors rethrow, finally block always deletes env vars (unchanged from iteration 1).
- **S7 (Path-parity with e2e-3-1):** CRITICAL in iteration 1, PASS in iteration 2. The mu-plugin now reads `getenv('WCE_E2E_FIXTURES_PATH')` as primary with dirname fallback, completing the env-var bridge that global-setup.ts wires.
- **S8 (Tests-never-commit invariant):** PASS — Only test-infrastructure files modified; no changes to `site/`, `Makefile`, `package.json`, or `tsconfig.json`. Post-teardown `git status mu-plugins/` and `ls` confirm the mounted file is absent and the working tree is clean.

### Lifecycle Smoke (Phase 3)

The evaluator ran a full Playwright lifecycle smoke with the environment variable set: `WCE_E2E_FIXTURES=1 npx playwright test --project=setup-free --reporter=list`.

Pre-condition: `ls site/web/app/mu-plugins/` showed only the bedrock plugins (no `wce-e2e-fixtures.php`).

Test run: The setup-free project (which performs REST-based login) ran 1 test and passed in 663ms (iteration 2).

Post-condition checks all passed:
- `ls site/web/app/mu-plugins/` confirmed the file was absent after teardown.
- `git status site/web/app/mu-plugins/` returned "nothing to commit, working tree clean".
- `git diff site/web/app/themes/` returned empty (shipping theme untouched).

The lifecycle smoke validates the full setup-mount-teardown chain end-to-end, demonstrating that the `globalTeardown` runs correctly after the test completes, the mu-plugin is removed reliably, and the env vars are cleared.

### Qualitative Review (Phase 4)

The evaluator assessed five qualitative dimensions:

- **Q1 (Idempotency):** PASS — `copyFileSync` without short-circuit ensures source edits are always picked up on re-run.
- **Q2 (Cleanup-on-error robustness):** Medium in iteration 1, PASS in iteration 2. Iteration 2 added the try/catch+rollback pattern around copyFileSync.
- **Q3 (Path-parity coordination):** Resolved in iteration 2 via the S7 fix. The env-var bridge is now complete at the code level.
- **Q4 (Vitest exclude completeness):** Low in iteration 1, PASS in iteration 2. The explicit `'tests/e2e/**'` exclude was added.
- **Q5 (TypeScript module-resolution):** PASS — ESM path resolution is correct and type-checks cleanly.

## Iteration History

**Iteration 1:** Generator produced the three lifecycle files (global-setup.ts, global-teardown.ts, playwright.config.ts updates) and the ESM path-resolution fix. All mechanical checks passed. The evaluator identified one Critical finding (S7: path-parity incompatibility — the mu-plugin uses `dirname(__FILE__)` only and does not read the env-var that setup provides) and two lesser findings (Q2: cleanup-on-error robustness gap; Q4: Vitest exclude could be more explicit). Verdict: iterate.

**Iteration 2:** Generator applied three targeted fixes responding to the evaluator findings: (1) Modified `wce-e2e-fixtures.php` to add `getenv('WCE_E2E_FIXTURES_PATH')` as primary with dirname fallback, resolving the path-parity incompatibility (S7 Critical); (2) Wrapped copyFileSync + env-var assignments in a try/catch with rollback-unlink in global-setup.ts, addressing the cleanup-on-error gap (Q2 Medium); (3) Added `'tests/e2e/**'` to the Vitest exclude array in vite.config.ts (Q4 Low). All mechanical checks re-ran and passed. All eight structural checks passed. The lifecycle smoke passed with clean post-conditions. Verdict: pass.

## Lessons Applied

**`fixture-isolation-for-round-trip-tests` (prescribed, weight 4):** This entire task exists to satisfy this lesson's invariant — the mu-plugin is copy-mounted at setup and unconditionally removed at teardown, preserving the tests-never-commit discipline. The iteration-2 fixes make the invariant structurally complete: the env-var bridge is now consumed at both ends (set by global-setup.ts, read by the mu-plugin), the setup robustness is defensive against partial-copy failures, and the teardown guarantee is expressed via the try/catch/finally pattern. Post-teardown `git status` evidence confirms the invariant holds.

**`cross-source-schema-parity` (applied, not prescribed):** Both the spec and the project plan were consulted to confirm the exact filename (`wce-e2e-fixtures.php`, not underscore variants) and the mount paths (source: `tests/e2e/mu-plugin/`, target: `site/web/app/mu-plugins/`). All path strings match across setup, teardown, and the mu-plugin.

## Carry-Forward Considerations for Phase 3 Review

1. **Path-parity smoke check:** The iteration-2 fix to the mu-plugin ensures `WCE_E2E_FIXTURES_DIR` resolves correctly at the code level, but the value is only verified at PHP runtime when the Docker container forwards the env var to PHP-FPM. The lifecycle smoke does not exercise the `wpce/theme_directory` filter or the Blade view path additions (setup-free only performs REST login). A follow-up smoke at e2e-3-review should request a test that exercises the theme-directory filter (e.g., via `lint-config.js` or an `agent-browser` snapshot) to confirm the mounted fixtures are reachable.

2. **PHP-FPM pool configuration prerequisite:** `process.env` mutations in globalSetup set the variable on the Playwright runner process. They do not reach the Docker container's PHP-FPM process unless the pool configuration (`docker/{free,premium}-site/php/yz-custom-pool.conf`) forwards the variable via `env[WCE_E2E_FIXTURES] = $WCE_E2E_FIXTURES` and `env[WCE_E2E_FIXTURES_PATH] = $WCE_E2E_FIXTURES_PATH` directives. This is documented in global-setup.ts (lines 22–33) and in generator-result-1.md (Coordination notes, Critical container-side propagation gap). Docker-file modification is out of scope for e2e-3-3 (the task prompt forbids it), but this prerequisite must be completed before Phase 6/7 fixture-exercising tests can function end-to-end. It is a one-time manual setup task to be tracked for e2e-3-review.

3. **Path-resolution coordination outcome:** The mu-plugin was authored by e2e-3-1 to use `dirname(__FILE__)` only, expecting the source-location execution context. This task discovered the incompatibility when evaluated against the copy-mount strategy and resolved it by introducing the env-var fallback in iteration 2. The resolution is coordinated and complete at the code level; no further work is needed here.

## Deviations Recorded

**Modification of e2e-3-1 artefact (`wce-e2e-fixtures.php`) during e2e-3-3 iteration 2:** The file `tests/e2e/mu-plugin/wce-e2e-fixtures.php` was authored as part of task e2e-3-1 but was modified by the e2e-3-3 generator in iteration 2 as a direct response to the evaluator's S7 Critical finding. The evaluator's scope note explicitly endorsed the modification: "Modifying `tests/e2e/mu-plugin/wce-e2e-fixtures.php` is an e2e test file (not production code), so option 1 is in-scope for this task." This is a runtime-discovered deviation (not pre-approved during task planning) but was scoped and approved during the evaluation phase. Recorded with `pre_approved: false` (discovered during execution), `budget_counted: true` (consumes task runtime), and a note explaining the carry-forward origin and evaluator approval.
