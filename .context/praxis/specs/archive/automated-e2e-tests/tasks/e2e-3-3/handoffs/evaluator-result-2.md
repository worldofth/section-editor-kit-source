# Evaluator Result: e2e-3-3 (iteration 2) — globalSetup / globalTeardown lifecycle wiring

```yaml
# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: passed
  overall: passed

# Verdict
verdict: pass
iteration: 2
```

---

## Docker Preflight

```
make up-all: Both sites already running (idempotent no-op) — EXIT 0
make isAccessible SITE=free: OK: https://free.wp-component-editor.dev.tom-hopkins.com returned HTTP 200 — EXIT 0
make isAccessible SITE=premium: OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200 — EXIT 0
```

---

## Phase 1: Mechanical Checks

All four TypeScript-suite checks passed with exit code 0.

| Check | Command | Result |
|---|---|---|
| type-check | `npm run type-check` | EXIT 0 — no errors |
| lint | `npm run lint` | EXIT 0 — no errors |
| test | `npm run test --` | EXIT 0 — 110 files, 1761 tests all passed; `tests/e2e/shared/*.ts` not picked up by Vitest (excluded by the new `'tests/e2e/**'` entry AND do not match `*.{test,spec}.{ts,tsx}`) |
| build | `npm run build` | EXIT 0 — premium build complete (✓ built in 2.62s) |

No baseline-failure triage required — all checks passed.

---

## Phase 2: Structural Verification

### S1: globalSetup / globalTeardown keys present at top level — PASS

```
$ rg -nF 'globalSetup' playwright.config.ts
8:  globalSetup: './tests/e2e/shared/global-setup.ts',

$ rg -nF 'globalTeardown' playwright.config.ts
9:  globalTeardown: './tests/e2e/shared/global-teardown.ts',
```

Both keys appear at lines 8–9, ABOVE the `projects:` array (line 10). They are top-level config options, not inside any project entry. Paths correctly reference `./tests/e2e/shared/`. Unchanged from iteration 1.

### S2: Mu-plugin source path — PASS

```
$ rg -nF 'tests/e2e/mu-plugin/wce-e2e-fixtures.php' tests/e2e/shared/
tests/e2e/shared/global-setup.ts:9:const MU_PLUGIN_SOURCE = path.join(PROJECT_ROOT, 'tests/e2e/mu-plugin/wce-e2e-fixtures.php');
```

Exact hyphenated filename `wce-e2e-fixtures.php` appears as the `copyFileSync` source in `global-setup.ts`. No drift. Unchanged from iteration 1.

### S3: Mount target path — PASS

```
$ rg -nF 'site/web/app/mu-plugins/wce-e2e-fixtures.php' tests/e2e/shared/
tests/e2e/shared/global-teardown.ts:8:const MU_PLUGIN_TARGET = path.join(PROJECT_ROOT, 'site/web/app/mu-plugins/wce-e2e-fixtures.php');
tests/e2e/shared/global-setup.ts:10:const MU_PLUGIN_TARGET = path.join(PROJECT_ROOT, 'site/web/app/mu-plugins/wce-e2e-fixtures.php');
```

Exact path appears in both files. Setup and teardown use the same target constant — no path mismatch possible. Unchanged from iteration 1.

### S4: Env var setting and clearing — PASS

```
$ rg -nF "WCE_E2E_FIXTURES" tests/e2e/shared/
tests/e2e/shared/global-teardown.ts:29:    delete process.env['WCE_E2E_FIXTURES'];
tests/e2e/shared/global-teardown.ts:30:    delete process.env['WCE_E2E_FIXTURES_PATH'];
tests/e2e/shared/global-setup.ts:97:    process.env['WCE_E2E_FIXTURES'] = '1';
tests/e2e/shared/global-setup.ts:98:    process.env['WCE_E2E_FIXTURES_PATH'] = FIXTURES_PATH;
```

`global-setup.ts` sets both `WCE_E2E_FIXTURES = '1'` and `WCE_E2E_FIXTURES_PATH` (absolute path to `tests/e2e/fixtures/`). `global-teardown.ts` deletes both in the `finally` block. Symmetric. Unchanged from iteration 1.

### S5: Docker preflight in setup — PASS

```
$ rg -nF "isAccessible" tests/e2e/shared/global-setup.ts
15:  // Uses `make isAccessible SITE=free` and `make isAccessible SITE=premium`.
36:    execSync('make isAccessible SITE=free', {
51:    execSync('make isAccessible SITE=premium', {
```

Both sites are polled independently via `execSync`. Non-zero exit throws a hard failure with an actionable error message. Acceptable shape per S5. Unchanged from iteration 1.

### S6: Cleanup-on-error robustness in teardown — PASS

`global-teardown.ts` structure (unchanged from iteration 1):
```typescript
try {
  fs.unlinkSync(MU_PLUGIN_TARGET);
} catch (err) {
  const nodeErr = err as NodeJS.ErrnoException;
  if (nodeErr.code === 'ENOENT') {
    console.warn('[globalTeardown] mu-plugin not found...');  // swallow ENOENT
  } else {
    throw err;  // rethrow unexpected errors
  }
} finally {
  delete process.env['WCE_E2E_FIXTURES'];      // always runs
  delete process.env['WCE_E2E_FIXTURES_PATH']; // always runs
}
```

ENOENT swallowed (warns, does not rethrow). Unexpected errors rethrow. `finally` block always deletes both env vars. Load-bearing idiom is correct. Unchanged from iteration 1.

### S7: Path-parity with e2e-3-1's resolution scheme — PASS (was Critical in iteration 1)

`tests/e2e/mu-plugin/wce-e2e-fixtures.php` line 13–14 (after iteration 2 fix):

```php
$wce_env_path = getenv('WCE_E2E_FIXTURES_PATH');
define('WCE_E2E_FIXTURES_DIR', $wce_env_path !== false && $wce_env_path !== '' ? $wce_env_path : dirname(__FILE__) . '/../fixtures');
```

Diff confirming the fix:
```diff
-define('WCE_E2E_FIXTURES_DIR', dirname(__FILE__) . '/../fixtures');
+$wce_env_path = getenv('WCE_E2E_FIXTURES_PATH');
+define('WCE_E2E_FIXTURES_DIR', $wce_env_path !== false && $wce_env_path !== '' ? $wce_env_path : dirname(__FILE__) . '/../fixtures');
```

The fix uses `getenv('WCE_E2E_FIXTURES_PATH')` as primary with `dirname(__FILE__) . '/../fixtures'` as fallback. Per the S7 compatibility table, this is the **Compatible (canonical)** combination:

| Mu-plugin path resolution | Setup contribution | Verdict |
|---|---|---|
| `getenv('WCE_E2E_FIXTURES_PATH')` (env-var read) | Setup sets `WCE_E2E_FIXTURES_PATH` to absolute path | **Compatible (canonical)** |

The `!== ''` guard (in addition to `!== false`) defends against `getenv()` returning an empty string when the env var is set but empty — correct and robust.

**Remaining prerequisite (unchanged, not a code defect):** The PHP-FPM pool conf must forward `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` to the Docker containers before Phase 6/7 fixture-exercising tests can function end-to-end. This is documented in `global-setup.ts` lines 22–33. It is not in scope for this task (docker-file modification is explicitly forbidden). Track for e2e-3-review.

### S8: Tests-Never-Commit invariant — PASS

```
$ git status
On branch main
Changes not staged for commit:
  modified:   .context/praxis/specs/automated-e2e-tests/tasks/e2e-3-3/handoffs/index.yaml
  modified:   playwright.config.ts
  modified:   tests/e2e/mu-plugin/wce-e2e-fixtures.php
  modified:   vite.config.ts

Untracked files:
  .context/praxis/specs/automated-e2e-tests/tasks/e2e-3-3/handoffs/evaluator-result-1.md
  .context/praxis/specs/automated-e2e-tests/tasks/e2e-3-3/handoffs/generator-result-1.md
  .context/praxis/specs/automated-e2e-tests/tasks/e2e-3-3/handoffs/generator-result-2.md
  .context/praxis/specs/automated-e2e-tests/tasks/e2e-3-3/handoffs/process-reflection-evaluator.md
  .context/praxis/specs/automated-e2e-tests/tasks/e2e-3-3/handoffs/process-reflection-generator.md
  tests/e2e/shared/global-setup.ts
  tests/e2e/shared/global-teardown.ts
```

Modified files: `playwright.config.ts` (2 lines: globalSetup + globalTeardown), `tests/e2e/mu-plugin/wce-e2e-fixtures.php` (e2e test artefact, endorsed in-scope by evaluator-result-1 S7 scope note), `vite.config.ts` (1 line: `tests/e2e/**` added to exclude), `handoffs/index.yaml` (tracking metadata).

No modifications to `site/`, `Makefile`, `package.json`, `tsconfig.json`. `playwright.config.ts` diff adds exactly two lines (no reformatting, no key reordering, no comment changes). `vite.config.ts` diff adds exactly one entry to the exclude array. `wce-e2e-fixtures.php` diff replaces one line with two (the env-var-primary / dirname-fallback pattern). All in-scope.

---

## Phase 3: Browser (Lifecycle Smoke)

### Step 1: Pre-condition

```
$ ls site/web/app/mu-plugins/
bedrock-disallow-indexing/
bedrock-autoloader.php
```

`wce-e2e-fixtures.php` is absent. Pre-condition clean.

### Step 2: Lifecycle run

```
$ WCE_E2E_FIXTURES=1 npx playwright test --project=setup-free --reporter=list

Running 1 test using 1 worker

  ✓  1 [setup-free] › tests/e2e/auth/setup-free.setup.ts:12:1 › authenticate against free site (112ms)

  1 passed (663ms)
EXIT: 0
```

### Step 3: Post-condition

```
$ ls site/web/app/mu-plugins/
bedrock-disallow-indexing/
bedrock-autoloader.php

$ git status site/web/app/mu-plugins/
On branch main
nothing to commit, working tree clean

$ git diff site/web/app/themes/
(empty)
```

All post-conditions clean. `wce-e2e-fixtures.php` absent. No working-tree residue.

Browser phase result: **passed**. The lifecycle smoke validates the full setup-mount-teardown cycle: mu-plugin copied, env vars set, setup-free test passes, mu-plugin removed, env vars deleted. Lifecycle is clean.

**Note (carry-forward):** The lifecycle smoke does NOT exercise `WCE_E2E_FIXTURES_DIR` in PHP (setup-free only performs REST-based login and does not trigger the `wpce/theme_directory` filter or `view.finder` action). The path-parity correctness of the S7 fix will only be fully verified at e2e-3-review when fixture-exercising tests exercise those PHP hooks — and only after the PHP-FPM pool conf forwards `WCE_E2E_FIXTURES_PATH` to the container environment.

---

## Phase 4: Qualitative Review

### Q1: Idempotency — PASS

`global-setup.ts` uses `fs.copyFileSync(MU_PLUGIN_SOURCE, MU_PLUGIN_TARGET)` with no `fs.existsSync` short-circuit. Repeated runs always overwrite the target. Source edits are always picked up. Unchanged from iteration 1. Correct.

### Q2: Cleanup-on-error robustness — PASS (was Medium in iteration 1)

`global-setup.ts` now wraps `fs.copyFileSync` and the subsequent `process.env` assignments in a `try/catch` block (lines 82–108):

```typescript
try {
  fs.copyFileSync(MU_PLUGIN_SOURCE, MU_PLUGIN_TARGET);
  process.env['WCE_E2E_FIXTURES'] = '1';
  process.env['WCE_E2E_FIXTURES_PATH'] = FIXTURES_PATH;
} catch (err) {
  // Roll back any partial mount so globalSetup leaves no filesystem residue.
  try {
    fs.unlinkSync(MU_PLUGIN_TARGET);
  } catch {
    // Ignore — file may not have been written yet (copyFileSync failed).
  }
  throw err;
}
```

The rollback calls `unlinkSync(MU_PLUGIN_TARGET)` with a silent inner catch (handles the case where `copyFileSync` failed before writing anything). The original error is then re-thrown. This matches the recommended code shape from evaluator-result-1 Q2 exactly. Structural guarantee is in place.

### Q3: Path-parity coordination — PASS

The S7 fix resolves the path-parity issue. `global-setup.ts` sets `process.env['WCE_E2E_FIXTURES_PATH'] = FIXTURES_PATH` and the mu-plugin now reads `getenv('WCE_E2E_FIXTURES_PATH')` as primary. The bridge is complete at the code level. The remaining prerequisite (PHP-FPM pool conf forwarding the env var to the container) is out-of-scope and documented as a carry-forward for e2e-3-review.

### Q4: Vitest exclude completeness — PASS (was Low in iteration 1)

`vite.config.ts` line 124 now reads:
```typescript
exclude: ['**/node_modules/**', '**/dist/**', '.claude/context/**', '.claude/parallel-worktrees/**', 'tests/e2e/**'],
```

The `'tests/e2e/**'` entry has been added. Belt-and-suspenders protection is now in place — any future `*.test.ts` or `*.spec.ts` file added under `tests/e2e/` will be explicitly excluded from Vitest discovery. Confirmed by the `npm run test --` run showing exactly 110 files (unchanged count), with `tests/e2e/shared/*.ts` not appearing in the run.

### Q5: TypeScript module-resolution — PASS

Unchanged from iteration 1. `global-setup.ts` and `global-teardown.ts` use ESM-canonical path resolution (`fileURLToPath(import.meta.url)` + `path.dirname`). Type-check passes with exit 0.

---

## Carry-forward for e2e-3-review

1. **PHP-FPM pool conf prerequisite:** Before Phase 6/7 fixture-exercising tests can function end-to-end in the Docker environment, the pool conf for both sites (`docker/{free,premium}-site/php/yz-custom-pool.conf`) must include:
   ```
   env[WCE_E2E_FIXTURES] = $WCE_E2E_FIXTURES
   env[WCE_E2E_FIXTURES_PATH] = $WCE_E2E_FIXTURES_PATH
   ```
   This is a one-time manual prerequisite that cannot be performed from the Playwright runner (docker-file modification was out of scope for e2e-3-3). The code-level bridge is now complete; only the container-side forwarding is missing.

2. **Path-parity smoke check:** The S7 fix is structurally correct but the `WCE_E2E_FIXTURES_DIR` constant's value in a live PHP process is not verifiable from this task's lifecycle smoke (which exercises auth login only, not fixture hooks). A follow-up smoke at e2e-3-review should include a request that exercises the `wpce/theme_directory` filter to confirm `WCE_E2E_FIXTURES_DIR` resolves to the expected absolute path.

---

## Verdict

```yaml
verdict: pass
iteration: 2
```

**Reason:** All five checks pass. S7 Critical finding is resolved — `wce-e2e-fixtures.php` now uses `getenv('WCE_E2E_FIXTURES_PATH')` as primary with `dirname(__FILE__)` fallback, completing the env-var bridge that `global-setup.ts` already wired. Q2 Medium finding is resolved — `copyFileSync` is wrapped in a try/catch with rollback. Q4 Low finding is resolved — `'tests/e2e/**'` added to Vitest exclude. All S1–S8 structural checks pass. Browser lifecycle smoke passes with clean post-conditions. No remaining Critical, High, or Medium qualitative findings.
