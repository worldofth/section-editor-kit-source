# Evaluator Result: e2e-3-3 (iteration 1) — globalSetup / globalTeardown lifecycle wiring

```yaml
# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: passed
  overall: failed  # S7 Critical finding — path-parity incompatibility

# Verdict
verdict: iterate
iteration: 1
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
| test | `npm run test --` | EXIT 0 — 110 files, 1761 tests all passed; `tests/e2e/shared/*.ts` files not picked up by Vitest (do not match `*.{test,spec}.{ts,tsx}`) |
| build | `npm run build` | EXIT 0 — premium build complete, 37 chunks |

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

Both keys appear at lines 8–9, ABOVE the `projects:` array (line 10). They are top-level config options, not inside any project entry. Paths reference `./tests/e2e/shared/` correctly.

### S2: Mu-plugin source path — PASS

```
$ rg -nF 'tests/e2e/mu-plugin/wce-e2e-fixtures.php' tests/e2e/shared/
tests/e2e/shared/global-setup.ts:9:const MU_PLUGIN_SOURCE = path.join(PROJECT_ROOT, 'tests/e2e/mu-plugin/wce-e2e-fixtures.php');
```

Exact hyphenated filename `wce-e2e-fixtures.php` appears as the `copyFileSync` source in `global-setup.ts`. No drift.

### S3: Mount target path — PASS

```
$ rg -nF 'site/web/app/mu-plugins/wce-e2e-fixtures.php' tests/e2e/shared/
tests/e2e/shared/global-teardown.ts:8:const MU_PLUGIN_TARGET = path.join(PROJECT_ROOT, 'site/web/app/mu-plugins/wce-e2e-fixtures.php');
tests/e2e/shared/global-setup.ts:10:const MU_PLUGIN_TARGET = path.join(PROJECT_ROOT, 'site/web/app/mu-plugins/wce-e2e-fixtures.php');
```

Exact path appears in both files. Setup and teardown use the same target constant — no path mismatch possible.

### S4: Env var setting and clearing — PASS

```
$ rg -nF "WCE_E2E_FIXTURES" tests/e2e/shared/
tests/e2e/shared/global-setup.ts:97:  process.env['WCE_E2E_FIXTURES'] = '1';
tests/e2e/shared/global-setup.ts:98:  process.env['WCE_E2E_FIXTURES_PATH'] = FIXTURES_PATH;
tests/e2e/shared/global-teardown.ts:29:    delete process.env['WCE_E2E_FIXTURES'];
tests/e2e/shared/global-teardown.ts:30:    delete process.env['WCE_E2E_FIXTURES_PATH'];
```

`global-setup.ts` sets `process.env['WCE_E2E_FIXTURES'] = '1'`. `global-teardown.ts` deletes it in the `finally` block. Both `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` are symmetric (set in setup, deleted in teardown).

### S5: Docker preflight in setup — PASS

```
tests/e2e/shared/global-setup.ts:36:    execSync('make isAccessible SITE=free', { ... });
tests/e2e/shared/global-setup.ts:51:    execSync('make isAccessible SITE=premium', { ... });
```

Both sites are polled independently via `execSync`. Non-zero exit throws a hard failure with an actionable error message. Acceptable shape per S5.

### S6: Cleanup-on-error robustness in teardown — PASS

`global-teardown.ts` structure:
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

ENOENT is swallowed (warns, does not rethrow). Unexpected errors rethrow. `finally` block always deletes both env vars regardless of unlink outcome. Load-bearing idiom is correct.

### S7: Path-parity with e2e-3-1's resolution scheme — FAIL (Critical)

`tests/e2e/mu-plugin/wce-e2e-fixtures.php` exists. Line 13:

```php
define('WCE_E2E_FIXTURES_DIR', dirname(__FILE__) . '/../fixtures');
```

This uses `dirname(__FILE__)` only — no `getenv('WCE_E2E_FIXTURES_PATH')` fallback.

**Resolution at SOURCE location** (`tests/e2e/mu-plugin/`):
- `dirname(__FILE__)` → `tests/e2e/mu-plugin`
- `/../fixtures` → `tests/e2e/fixtures` ✓ (correct)

**Resolution at MOUNTED location** (`site/web/app/mu-plugins/`):
- `dirname(__FILE__)` → `site/web/app/mu-plugins`
- `/../fixtures` → `site/web/app/fixtures` ✗ (does not exist)

`global-setup.ts` sets `process.env['WCE_E2E_FIXTURES_PATH']` to the absolute path of `tests/e2e/fixtures/`, which would be the correct env-var bridge — but the mu-plugin does NOT read `getenv('WCE_E2E_FIXTURES_PATH')`. The bridge variable is set on the runner process, but the PHP code does not consume it.

Per S7 table, this is the **INCOMPATIBLE** combination:
> "dirname(__FILE__) only | Setup makes no path contribution; setup uses copy → INCOMPATIBLE — fixtures unreachable at mounted location"

The generator is partially correct: it sets `WCE_E2E_FIXTURES_PATH`. However, the mu-plugin does not read this variable, so the bridge is incomplete. This is a **Critical finding** — the fixture-isolation flow is broken for any Phase 6/7 test that exercises `WCE_E2E_FIXTURES_DIR` (e.g., `wpce/theme_directory` filter, view finder location). The lifecycle smoke passes because `setup-free` only performs REST-based login and does not exercise the PHP filter/action hooks that depend on `WCE_E2E_FIXTURES_DIR`.

**Remediation options (choose one):**
1. **At this task's level (e2e-3-3 recommended):** Modify e2e-3-1's `wce-e2e-fixtures.php` to add a `getenv('WCE_E2E_FIXTURES_PATH')` fallback:
   ```php
   $env_path = getenv('WCE_E2E_FIXTURES_PATH');
   define('WCE_E2E_FIXTURES_DIR', $env_path !== false ? $env_path : dirname(__FILE__) . '/../fixtures');
   ```
   Note: This still requires the PHP container to forward `WCE_E2E_FIXTURES_PATH` via pool conf (see Coordination notes in generator-result-1.md). The pool conf update is an out-of-scope manual prerequisite.
2. **At e2e-3-1's level:** Change to use symlink (not copy) in setup, so `dirname(__FILE__)` resolves correctly from the source tree. This avoids the env-var bridge entirely but requires the symlink target to be reachable from both the Playwright runner and the PHP container.

**Scope note:** Modifying `tests/e2e/mu-plugin/wce-e2e-fixtures.php` is an e2e test file (not production code), so option 1 is in-scope for this task.

### S8: Tests-Never-Commit invariant — PASS

```
$ git status
On branch main
Changes not staged for commit:
  modified:   .context/praxis/specs/automated-e2e-tests/tasks/e2e-3-3/handoffs/index.yaml
  modified:   playwright.config.ts

Untracked files:
  .context/praxis/specs/automated-e2e-tests/tasks/e2e-3-3/handoffs/generator-result-1.md
  .context/praxis/specs/automated-e2e-tests/tasks/e2e-3-3/handoffs/process-reflection-generator.md
  tests/e2e/shared/global-setup.ts
  tests/e2e/shared/global-teardown.ts
```

No modifications to `site/`, `Makefile`, `vite.config.ts`, `package.json`, or `tsconfig.json`. The `playwright.config.ts` diff is minimal:

```diff
diff --git a/playwright.config.ts b/playwright.config.ts
index ff04a430..67ddff87 100644
--- a/playwright.config.ts
+++ b/playwright.config.ts
@@ -5,6 +5,8 @@ export default defineConfig({
   use: {
     ...devices['Desktop Chrome'],
   },
+  globalSetup: './tests/e2e/shared/global-setup.ts',
+  globalTeardown: './tests/e2e/shared/global-teardown.ts',
   projects: [
```

Exactly two lines added. No reformatting, no key reordering, no comment changes.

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

  ✓  1 [setup-free] › tests/e2e/auth/setup-free.setup.ts:12:1 › authenticate against free site (140ms)

  1 passed (763ms)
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

Browser phase result: **passed**. Note: The lifecycle smoke validates the setup-mount-teardown lifecycle (copy, env-var assignment, unlink, env-var cleanup) but does NOT exercise `WCE_E2E_FIXTURES_DIR` in PHP. The S7 path-parity incompatibility is a latent defect that will manifest in Phase 6/7 fixture-exercising tests.

---

## Phase 4: Qualitative Review

### Q1: Idempotency — PASS

`global-setup.ts` uses `fs.copyFileSync(MU_PLUGIN_SOURCE, MU_PLUGIN_TARGET)` with no `fs.existsSync` short-circuit. Repeated runs always overwrite the target. Source edits are always picked up. Correct.

### Q2: Cleanup-on-error robustness — Medium finding

`global-setup.ts` does NOT wrap `copyFileSync` in a try/catch with rollback. Per the prompt's Q2 analysis: "A globalSetup that throws does NOT trigger globalTeardown — Playwright treats setup failures as terminal. The generator's setup MUST clean up its own mounts on any thrown error (use try/catch around the copy with rollback)."

The specific risk: if `copyFileSync` succeeds but a subsequent step throws (in the current implementation, the only subsequent steps are `process.env` assignments which cannot throw), the mu-plugin remains mounted without cleanup. In practice this edge case cannot occur with the current code because the env-var assignments are infallible, but it is structurally non-compliant with the prompt's explicit requirement for try/catch with rollback around the copy.

Recommended fix:
```typescript
try {
  fs.copyFileSync(MU_PLUGIN_SOURCE, MU_PLUGIN_TARGET);
  process.env['WCE_E2E_FIXTURES'] = '1';
  process.env['WCE_E2E_FIXTURES_PATH'] = FIXTURES_PATH;
} catch (err) {
  // Roll back mount on setup failure — globalTeardown will NOT run if
  // globalSetup throws (Playwright lifecycle guarantee).
  try { fs.unlinkSync(MU_PLUGIN_TARGET); } catch { /* ignore if not yet written */ }
  throw err;
}
```

Severity: **Medium** (not Critical — current code has no infallible post-copy steps, so the edge case is theoretical).

### Q3: Path-parity coordination — see S7 Critical finding above

The `WCE_E2E_FIXTURES_PATH` env-var is set by `global-setup.ts` but the mu-plugin does not consume it. The bridge is half-built. See S7 remediation options.

Additionally, the container-side propagation gap (documented clearly in the generator's handoff and in comments in `global-setup.ts`) is a genuine prerequisite for Phase 6/7: PHP-FPM pool conf must forward `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` to the container environment. This is not a defect in this task's deliverable (the task prompt forbids docker-file modification), but should be tracked as a follow-up at the e2e-3-review stage.

### Q4: Vitest exclude completeness — PASS (via include filter, not exclude)

`vite.config.ts` Vitest config (line 123):
```typescript
include: ['**/*.{test,spec}.{ts,tsx}'],
```

The `global-setup.ts` and `global-teardown.ts` files do not match `*.{test,spec}.{ts,tsx}` — they are not picked up. Confirmed by the `npm run test --` run showing exactly 110 files, all in `src/` and `vite-plugins/`. No `tests/e2e/**` file appeared.

Note: The Vitest `exclude` list does NOT explicitly exclude `tests/e2e/**`. This is currently safe because the `include` pattern is restrictive enough. However, if a future file in `tests/e2e/` is accidentally named `*.test.ts` or `*.spec.ts`, it would be picked up. Adding an explicit exclude is a Low recommendation but is not a current defect.

### Q5: TypeScript module-resolution — PASS

`global-setup.ts` and `global-teardown.ts` use ESM-canonical path resolution:
```typescript
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
```

This is correct for ESM scope (`package.json` has `"type": "module"`). `__dirname` is not available in ESM — the generator correctly replaced it with the `fileURLToPath` + `path.dirname` pattern. Type-check passes with exit 0, confirming no module-resolution errors.

---

## Qualitative Feedback

```yaml
feedback:
  - issue: "S7 Critical: mu-plugin uses dirname(__FILE__) only; WCE_E2E_FIXTURES_PATH env-var bridge is set but not consumed by PHP"
    why: >
      At the mounted location (site/web/app/mu-plugins/), dirname(__FILE__) resolves to
      site/web/app/fixtures which does not exist. WCE_E2E_FIXTURES_DIR will be wrong at
      PHP runtime for any Phase 6/7 test that exercises wpce/theme_directory or the view
      finder location. The lifecycle smoke passes only because setup-free does not trigger
      those PHP filter/action hooks.
    suggestion: >
      In tests/e2e/mu-plugin/wce-e2e-fixtures.php, change line 13 to use getenv() with
      dirname(__FILE__) as fallback:
        $env_path = getenv('WCE_E2E_FIXTURES_PATH');
        define('WCE_E2E_FIXTURES_DIR', $env_path !== false ? $env_path : dirname(__FILE__) . '/../fixtures');
      This makes the already-set WCE_E2E_FIXTURES_PATH env-var the live bridge.
      NOTE: This requires the PHP container to forward WCE_E2E_FIXTURES_PATH — document
      as a prerequisite for Phase 6/7 (pool conf update is out-of-scope for e2e-3-3 but
      must be completed before fixture-exercising tests run).
      Alternative: use a symlink instead of copyFileSync so dirname(__FILE__) resolves
      from the source location. Evaluate at e2e-3-review which approach is preferred.
    files:
      - "tests/e2e/mu-plugin/wce-e2e-fixtures.php"
      - "tests/e2e/shared/global-setup.ts"

  - issue: "Q2 Medium: globalSetup does not wrap copyFileSync in try/catch with rollback"
    why: >
      Playwright does not trigger globalTeardown when globalSetup throws. If copyFileSync
      succeeds but a subsequent step throws, the mounted mu-plugin remains with no cleanup.
      Current code has no infallible post-copy steps (env assignments cannot throw), so the
      edge case is theoretical — but future additions to globalSetup could silently introduce
      the residue risk.
    suggestion: >
      Wrap the copyFileSync + env-var assignments in a try/catch that calls unlinkSync
      (swallowing ENOENT) and re-throws, so globalSetup always leaves the filesystem clean
      on error. See Q2 in the evaluator prompt for the recommended code shape.
    files:
      - "tests/e2e/shared/global-setup.ts"

  - issue: "Q4 Low: Vitest exclude list does not explicitly exclude tests/e2e/**"
    why: >
      Currently safe because the include pattern (**/*.{test,spec}.{ts,tsx}) doesn't match
      global-setup.ts or global-teardown.ts. But if any future e2e file is accidentally named
      *.test.ts or *.spec.ts, Vitest would discover it and fail with 'Cannot find module
      @playwright/test'.
    suggestion: >
      Add 'tests/e2e/**' to the exclude array in vite.config.ts's test config for belt-and-
      suspenders protection.
    files:
      - "vite.config.ts"
```

---

## Verdict

```yaml
verdict: iterate
iteration: 1
```

**Reason:** S7 Critical finding — the mu-plugin's `dirname(__FILE__)` path resolution is incompatible with the copy-mount strategy at the mounted location. `WCE_E2E_FIXTURES_PATH` is correctly set by `global-setup.ts` but the mu-plugin does not read it. The fixture-isolation flow is broken for any Phase 6/7 test that exercises `WCE_E2E_FIXTURES_DIR`. All mechanical checks pass and the lifecycle smoke passes, but the static compatibility analysis reveals a latent defect that must be resolved before this task can be marked complete.

**Carry-forward for iteration 2:**
1. Fix S7 (Critical): Modify `tests/e2e/mu-plugin/wce-e2e-fixtures.php` to add `getenv('WCE_E2E_FIXTURES_PATH')` fallback — or choose the symlink strategy — so the mounted file can resolve the fixtures directory correctly.
2. Fix Q2 (Medium): Wrap the copy-mount block in `global-setup.ts` with a try/catch+rollback so setup failures do not leave residue.
3. Low: Consider adding `tests/e2e/**` to the Vitest exclude list for belt-and-suspenders protection.
4. Prerequisite (not a code change): PHP-FPM pool conf must forward `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` to the Docker containers before Phase 6/7 fixture-exercising tests can function end-to-end. Track for e2e-3-review.
