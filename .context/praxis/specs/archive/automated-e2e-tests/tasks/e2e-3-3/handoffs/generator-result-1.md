# Generator Result — e2e-3-3 (iteration 1): globalSetup / globalTeardown lifecycle wiring

## What was implemented

Three changes compose the lifecycle wiring for Phase 3's fixture isolation:

**`tests/e2e/shared/global-setup.ts`** — A Playwright globalSetup module (default-export async function). It performs four responsibilities in order: (1) verifies both Docker sites are accessible via `make isAccessible SITE=free` and `make isAccessible SITE=premium` using `execSync` with captured stdout/stderr; non-zero exit throws a hard-failure error with actionable instructions; (2) checks the mu-plugin source path exists and throws with a clear "missing source" message if not, then `copyFileSync`s it to the mount target (idempotent — always copies, never skips, so source edits are picked up on re-run); (3) sets `process.env.WCE_E2E_FIXTURES = '1'` and `process.env.WCE_E2E_FIXTURES_PATH` on the Playwright runner process.

The module uses ESM-compatible path resolution (`fileURLToPath(import.meta.url)` + `path.dirname`) rather than `__dirname`, because `package.json` declares `"type": "module"` — `__dirname` is undefined in ESM scope and caused a `ReferenceError` in the first run attempt. This was caught during the lifecycle smoke test and fixed before the final validation round.

**`tests/e2e/shared/global-teardown.ts`** — A Playwright globalTeardown module (default-export async function). Uses `try { unlinkSync } catch (ENOENT → warn, other → rethrow } finally { delete env }` to ensure env-var cleanup always runs even when the file is absent or when a non-ENOENT filesystem error is rethrown. The `finally` block is the load-bearing idiom from the task prompt: it makes teardown robust against crashes that prevented the mount.

**`playwright.config.ts`** — Added `globalSetup: './tests/e2e/shared/global-setup.ts'` and `globalTeardown: './tests/e2e/shared/global-teardown.ts'` keys above `projects:`, after `use:`. ES-module-style path strings (not `require.resolve`) are used — consistent with the existing project topology (no `require()` calls appear anywhere in the config).

## Files changed

- `/data/projects/wp-component-editor/tests/e2e/shared/global-setup.ts` — New file. Playwright globalSetup: Docker accessibility preflight, mu-plugin copy-mount, env-var assignment.
- `/data/projects/wp-component-editor/tests/e2e/shared/global-teardown.ts` — New file. Playwright globalTeardown: mu-plugin unlink with ENOENT tolerance, env-var cleanup in `finally`.
- `/data/projects/wp-component-editor/playwright.config.ts` — Edited. Added `globalSetup` and `globalTeardown` keys above `projects:`.

## Deviations

**ESM `__dirname` unavailability (discovered during lifecycle smoke test, fixed same iteration).** The initial implementation used `path.resolve(__dirname, '../../..')` for path resolution, which is the CommonJS pattern. On first run, Playwright threw `ReferenceError: __dirname is not defined in ES module scope` because `package.json` declares `"type": "module"`. The fix replaces `__dirname` with the ESM-canonical pattern: `const __filename = fileURLToPath(import.meta.url); const __dirname = path.dirname(__filename);` using `node:url`'s `fileURLToPath`. This is not a deviation from the task's intent — the task prompt directed path resolution via `path.resolve(__dirname, '../fixtures')` but that pattern only applies in CJS; the equivalent ESM pattern achieves the same result. Fix applied identically to both files before the validations table below.

**`FullConfig` parameter removed from globalSetup signature.** The task prompt's example signature included `FullConfig` as the parameter type. The ESLint `@typescript-eslint/no-unused-vars` rule flagged `_config: FullConfig` as an unused variable (the rule applies to parameters with underscore prefix too when they appear in the function signature). Since globalSetup has no need for the config object, the parameter was removed entirely. Playwright accepts a zero-argument globalSetup function — the type annotation is optional and the function contract is still valid.

## Lessons applied

**`fixture-isolation-for-round-trip-tests`** (prescribed, weight 4): The entire setup-mount-teardown lifecycle exists to satisfy this lesson's invariant. The mu-plugin is copy-mounted at setup and unconditionally removed at teardown. The teardown uses `finally` to guarantee env-var cleanup even when the unlink fails. The tests-never-commit invariant was verified by the lifecycle smoke test: `git status site/web/app/mu-plugins/` returned "nothing to commit, working tree clean" after the run, and `ls site/web/app/mu-plugins/` confirmed `wce-e2e-fixtures.php` was not present. The lesson's discipline — never let a test artefact land in the commit diff — is structurally enforced rather than relying on the developer to remember to clean up.

**`cross-source-schema-parity`** (applied, not prescribed): Before writing any path strings, ran `rg -F 'wce-e2e-fixtures.php'` across both the spec and project-plan to confirm the exact filename (not `wce_e2e_fixtures.php`, not `wce-fixtures.php`). All hits agreed. The mount target `site/web/app/mu-plugins/wce-e2e-fixtures.php` and source path `tests/e2e/mu-plugin/wce-e2e-fixtures.php` appear in the spec and plan identically and match the files written.

## Acceptance Reasoning

**A4 (mu-plugin loads inert without env var):** The setup-mount-teardown pattern preserves A4 as follows. At suite end, `globalTeardown` removes `site/web/app/mu-plugins/wce-e2e-fixtures.php`, restoring the production state (no mu-plugin). If teardown is skipped (unexpected crash), the mu-plugin remains mounted but will load inert in any subsequent request lacking `WCE_E2E_FIXTURES=1` in the PHP process environment. The `getenv('WCE_E2E_FIXTURES') !== '1'` gate is the first executable statement in the mu-plugin — no side effects (define, hooks, filters) fire without it. This gate was verified during e2e-3-1's evaluation. The copy-mount during globalSetup does not violate A4 because the env var is absent from the PHP container environment by default (see Coordination notes).

**"No test artefact in commit diff" invariant:** `globalSetup` writes exactly one file outside `tests/e2e/`: the copy to `site/web/app/mu-plugins/wce-e2e-fixtures.php`. `globalTeardown` removes it unconditionally (or logs a warning if already absent). The lifecycle smoke test confirmed: after `npx playwright test --project=setup-free`, `git status site/web/app/mu-plugins/` showed "nothing to commit, working tree clean". The theme directory (`site/web/app/themes/`) is never touched. `playwright/.auth/` and `tests/e2e/test-results/` are gitignored. Together, the setup+teardown pair leaves the working tree clean after every test run.

## Coordination notes

**Path-resolution scheme used by e2e-3-1's mu-plugin:** The file exists at task-runtime. Line 13 of `tests/e2e/mu-plugin/wce-e2e-fixtures.php`:

```php
define('WCE_E2E_FIXTURES_DIR', dirname(__FILE__) . '/../fixtures');
```

This is the `dirname(__FILE__)` scheme. It resolves correctly from the SOURCE location (`tests/e2e/mu-plugin/`): `dirname(__FILE__)` → `tests/e2e/mu-plugin`, then `/../fixtures` → `tests/e2e/fixtures`. However, at the MOUNTED location (`site/web/app/mu-plugins/`), `dirname(__FILE__)` → `site/web/app/mu-plugins`, then `/../fixtures` → `site/web/app/fixtures` which does not exist.

**Env-var fallback compatibility:** `globalSetup` sets `process.env.WCE_E2E_FIXTURES_PATH` to the absolute path of `tests/e2e/fixtures/`. If the mu-plugin is updated to read `getenv('WCE_E2E_FIXTURES_PATH')` as a fallback when the dirname-relative path doesn't exist, it would work correctly. The env-var is set on the runner process; a PHP mu-plugin reading it via `getenv()` requires the Docker container to forward it (see below).

**Critical container-side propagation gap:** `process.env.WCE_E2E_FIXTURES = '1'` and `process.env.WCE_E2E_FIXTURES_PATH` are set on the Playwright **runner process only**. They do NOT reach the PHP process inside the Docker container automatically. The PHP-FPM pool configuration (`docker/{free,premium}-site/php/yz-custom-pool.conf`) controls which env vars are forwarded to PHP via `env[VAR] = $VAR` directives. Currently only `DB_NAME`, `WP_HOME`, and `WP_SITEURL` are forwarded. For `getenv('WCE_E2E_FIXTURES')` to return `'1'` inside PHP, the pool conf must add:

```
env[WCE_E2E_FIXTURES] = $WCE_E2E_FIXTURES
env[WCE_E2E_FIXTURES_PATH] = $WCE_E2E_FIXTURES_PATH
```

And the docker-compose `environment:` block must pass `WCE_E2E_FIXTURES: '1'` to the container. This task's prompt forbids modifying docker files. The container-side configuration is therefore a **manual one-time prerequisite** for the full fixture isolation path (mu-plugin gate activation) to function end-to-end. The task prompt explicitly anticipates this and instructs documenting it here.

**Consequence for current test run:** The lifecycle smoke test (`WCE_E2E_FIXTURES=1 npx playwright test --project=setup-free`) passes and the teardown invariant holds. The `setup-free` and `setup-premium` projects do not exercise any PHP code path that depends on the mu-plugin gate — they only perform REST-based login. The gate-activation gap becomes relevant in Phase 6/7 when spot-check and kitchen-sink tests exercise the fixture sections, requiring the PHP container to honour the env-gate. Phase 3's evaluator should confirm whether the pool conf update is in-scope for e2e-3-3 or is tracked as a follow-up for Phase 6.

## Validations

| Step | Command | Result |
|---|---|---|
| type-check (pre-smoke) | `npm run type-check` | EXIT 0, no errors |
| lint (pre-smoke) | `npm run lint` | EXIT 0, no errors |
| vitest discovery | `npm run test --` | EXIT 0, 110 files, 1761 tests all passed; no `tests/e2e/shared/*.ts` files picked up (filenames don't match `*.{test,spec}.{ts,tsx}`) |
| build | `npm run build` | EXIT 0, premium build complete |
| make up-all | `make up-all` | Both Docker sites started |
| lifecycle smoke | `WCE_E2E_FIXTURES=1 npx playwright test --project=setup-free --reporter=list` | 1 passed (2.3s) |
| git status (post-teardown) | `git status site/web/app/mu-plugins/` | `On branch main\nnothing to commit, working tree clean` |
| ls mu-plugins (post-teardown) | `ls site/web/app/mu-plugins/` | `bedrock-disallow-indexing/` and `bedrock-autoloader.php` only — no `wce-e2e-fixtures.php` |
| git diff themes (post-teardown) | `git diff site/web/app/themes/` | Empty (shipping theme untouched) |
