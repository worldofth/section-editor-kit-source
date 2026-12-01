# Evaluator Result: e2e-7.5-3 (Iteration 1)

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  php-test: passed
  browser: failed
  overall: failed

errors:
  - check: browser
    command: "npx playwright test --project=kitchen-sink-premium --output=test-results-kitchen-sink-premium"
    exit_code: 1
    baseline: false
    output: |
      1 failed
        [kitchen-sink-premium] › tests/e2e/premium/kitchen-sink.spec.ts:624:3 › Chain 5 — Globals (premium) › 5.1 create-and-save single-section global (CMS-mode round-trip)

      Error: "context" and "page" fixtures are not supported in "beforeAll" since they are created on a per-test basis.
      If you would like to reuse a single page between tests, create context manually with browser.newContext(). See https://aka.ms/playwright/reuse-page for details.
      If you would like to configure your page before each test, do that in beforeEach hook instead.

browser_checkpoints:
  - description: "Phase 1 — PHPUnit: free suite"
    status: passed
  - description: "Phase 1 — PHPUnit: premium suite"
    status: passed
  - description: "Pre-dispatch: permalink structure (free site)"
    status: passed
  - description: "Pre-dispatch: permalink structure (premium site)"
    status: passed
  - description: "Pre-dispatch: leftover mu-plugin check"
    status: passed
  - description: "Pre-dispatch: fixture global.yaml file present and YAML-parseable"
    status: passed
  - description: "Pre-dispatch: cross-source-schema-parity — handle: content"
    status: passed
  - description: "Pre-dispatch: cross-source-schema-parity — type: sections"
    status: passed
  - description: "Pre-dispatch: no preview: key in fixture"
    status: passed
  - description: "Pre-dispatch: production global.yaml byte-identical to HEAD"
    status: passed
  - description: "Pre-dispatch: src/ directory unmodified"
    status: passed
  - description: "Kitchen-sink-free dispatch: 11 passed + 2 skipped"
    status: passed
  - description: "Kitchen-sink-premium dispatch: Chain 5.1"
    status: failed
    expected: "5.1 create-and-save single-section global (CMS-mode round-trip) passes"
    observed: "Error: 'context' and 'page' fixtures are not supported in 'beforeAll' — beforeAll uses { admin, page } which are per-test fixtures; Playwright rejects the hook before any test body executes"
  - description: "Post-run: mu-plugins clean"
    status: passed
  - description: "Post-run: themes dir unmodified"
    status: passed
  - description: "Post-run: tests/e2e/fixtures/ git diff clean"
    status: passed

feedback:
  - issue: "beforeAll in Chain 5 uses per-test fixtures (page, admin)"
    why: "Playwright's beforeAll hook in a describe block with mode: 'serial' does not support page-scoped fixtures (page, context, admin). The admin fixture wraps page, which is created per-test. This causes Playwright to fail the entire describe block with 'context and page fixtures are not supported in beforeAll' before any test runs."
    suggestion: |
      Replace the beforeAll nonce-reading with a beforeEach hook (matching Chain 6's pattern at line 721). Since there is only one test in Chain 5, beforeEach is semantically identical and Playwright accepts it. Change:

        test.beforeAll(async ({ admin, page }) => {
          await admin.visitAdminPage(
            'admin.php',
            'page=wce-config-edit&type=section&action=create',
          );
          nonce = await readNonce(page);
        });

      To:

        test.beforeEach(async ({ admin, page }) => {
          await admin.visitAdminPage(
            'admin.php',
            'page=wce-config-edit&type=section&action=create',
          );
          nonce = await readNonce(page);
        });

      The afterAll with the worker-scoped { request } fixture is correct and should remain unchanged.
    files:
      - "tests/e2e/premium/kitchen-sink.spec.ts"

  - issue: "Globals admin class name in coordination notes does not match production code"
    why: "The evaluator prompt's pre-dispatch probe uses class WCE\\Pro\\Admin\\GlobalsListPage, but the actual class is WCEPro\\AdminPages (in includes/AdminPages.php). The generator's coordination notes do not document the correct fully-qualified class name, so the probe as written returns 'missing' for a working installation. This is a documentation gap in the handoff, not a code defect — the class is confirmed present when probed with the correct name (docker exec ... wp eval 'echo class_exists(\"WCEPro\\AdminPages\") ? \"registered\" : \"missing\";' → registered)."
    suggestion: "In the next iteration's coordination notes, document the actual class as WCEPro\\AdminPages (namespace WCEPro, class AdminPages, file includes/AdminPages.php). Do not use a GlobalsListPage class name that does not exist."
    files:
      - "tests/e2e/premium/kitchen-sink.spec.ts"

verdict: iterate
iteration: 1
```

---

## Phase 1 — PHPUnit Detail

Both suites green at Phase 7 baseline counts. No drift.

- Free suite: `OK (377 tests, 1278 assertions)` — exact Phase 7 baseline match
- Premium suite: `OK (166 tests, 612 assertions)` — exact Phase 7 baseline match
- Total: 543 = 377 + 166 — matches A3 confirmed outcome

PHPUnit fixture leak check: `rg -F "tests/e2e/fixtures" site/web/app/plugins/wp-component-editor-pro/tests/` — zero hits. Fixture invisible to PHPUnit as designed.

Production global.yaml: `git diff site/web/app/themes/sage/config/post-types/global.yaml` — empty diff. Scope-containment intact.

## Phase 2 — Pre-Dispatch Detail

**Permalink structure**: both Docker sites return `/%postname%/` — non-empty, precondition met.

**Container env-var propagation**: `WCE_E2E_FIXTURES=` and `WCE_E2E_FIXTURES_PATH=` visible but empty (expected pre-dispatch — runner sets at globalSetup). Precondition met.

**Leftover mu-plugin**: clean.

**Fixture file** (`tests/e2e/fixtures/post-types/global.yaml`): present, YAML-parseable. Python output:
```
{'fields': [{'label': 'Section Content', 'handle': 'content', 'type': 'sections', 'sections': ['kitchen-sink-free', 'kitchen-sink-premium']}]}
```

**Cross-source-schema-parity**: both `handle: content` and `type: sections` match across production and fixture global.yaml. The deliberate divergence (sections list) is the only difference.

**No `preview:` key**: confirmed absent from fixture.

**Production global.yaml**: byte-identical to HEAD.

**Globals admin class probe**: the evaluator prompt's probe used class name `WCE\Pro\Admin\GlobalsListPage` which does not exist. The correct class is `WCEPro\AdminPages`. When probed with the correct name:
```
docker exec -e WCE_E2E_FIXTURES=1 -e WCE_E2E_FIXTURES_PATH=/var/www/e2e-fixtures wce_premium_php_cli \
  wp eval 'echo class_exists("\\WCEPro\\AdminPages") ? "registered" : "missing";'
→ registered
```
The class is correctly registered. This is a probe-design discrepancy in the evaluator prompt (wrong class name), not a generator defect.

**src/ directory**: `git diff --stat src/` — empty. No scope violation.

## Phase 2 — Dispatch Results

### kitchen-sink-free

Wall-clock: 14,005 ms (within 300,000 ms budget; baseline comparison: ~15,400 ms)

Result: **11 passed + 2 skipped**

Note: The evaluator prompt predicted "11 passed + 1 skipped" after e2e-7.5-2. The actual result is 11 passed + 2 skipped. Investigation: Chain 3 (live preview, premium-only) and Chain 5 (globals, premium-only) are both scope-skipped. The "1 skipped" prediction appears to have been an error in the evaluator prompt's expectation — Chain 3 has always been scope-skipped in free (confirmed by reviewing `tests/e2e/free/kitchen-sink.spec.ts` line 247). The correct stable state is 11 passed + 2 skipped, not 11 + 1. This is not a generator defect; the free spec was not modified by this task.

### kitchen-sink-premium

Wall-clock: 16,999 ms (within budget)

Result: **12 passed + 1 failed (Chain 5.1)**

Failure:
```
Error: "context" and "page" fixtures are not supported in "beforeAll" since they are created on a per-test basis.
```

Root cause: `test.beforeAll(async ({ admin, page }) => { ... })` at line 596 uses `admin` and `page` which are per-test fixtures. Playwright rejects this at setup time before any test body executes. The fix is to change `beforeAll` to `beforeEach` — functionally identical with a single-test describe block, and Playwright supports per-test fixtures in `beforeEach`.

This is a generator-introduced defect, not a pre-existing baseline issue.

## Phase 2 — Post-Run Cleanup

All four cleanup invariants clean:
1. `git status site/web/app/mu-plugins/` — nothing to commit
2. `git diff site/web/app/themes/` — empty
3. `ls site/web/app/mu-plugins/` — only `bedrock-disallow-indexing` and `bedrock-autoloader.php` (no e2e-fixtures artifact)
4. `git diff tests/e2e/fixtures/` — empty (fixture YAML not mutated by dispatch)

## Phase 3 — Qualitative Review

Qualitative review was conducted on the git diff. Most deliverables are correct.

**Fixture file** (`tests/e2e/fixtures/post-types/global.yaml`):
- Structural shape matches production exactly — single sections-type field with `handle: content`, `type: sections`, no `preview:` key. ✓
- Section handles contain only `kitchen-sink-free` and `kitchen-sink-premium` — no production handles leaked. ✓
- Two-space indentation, no trailing whitespace. ✓

**Premium spec Chain 5 block** (`tests/e2e/premium/kitchen-sink.spec.ts`):
- Correct describe shape: `test.describe('Chain 5 — Globals (premium)', ...)` with `test.describe.configure({ mode: 'serial' })`. ✓
- Three layers present (POST + GET + PATCH + GET). ✓
- `afterAll` cleanup uses worker-scoped `{ request }` fixture for DELETE. ✓
- Timestamp-suffixed `uniqueId` (`chain5-ks-${Date.now()}`). ✓
- `test.describe.serial` regression: zero hits. ✓
- Free spec untouched: `git diff tests/e2e/free/kitchen-sink.spec.ts` — empty. ✓
- Other premium chains (1, 2, 3, 4, 6) untouched in diff. ✓
- **DEFECT**: `beforeAll` uses per-test fixtures `{ admin, page }` — causes runtime rejection. Must be `beforeEach`. ✗

**Cross-source-schema-parity audit table**: present in generator handoff. ✓

**Sweep table**: present with all four required rows (fixture author, Chain 5 rewrite, free Chain 5 skip, production global.yaml skip). ✓

**Scope containment** (`git status` modified/new files):
- `tests/e2e/fixtures/post-types/global.yaml` (new) ✓
- `tests/e2e/premium/kitchen-sink.spec.ts` (modified) ✓
- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-3/handoffs/index.yaml` (modified — task bookkeeping) ✓
- No production `global.yaml`, no free spec, no mu-plugin modified. ✓

## Deviation Validation

The generator's deviation from the static context file's REST API expectation is **correct and well-substantiated**. The production premium plugin (`RestController.php`) uses namespace `wce/v1` and routes `/global-sections` — not the `wp/v2/wce_global` standard WP post-type API. The premium plugin stores globals in a custom table (`wp_wce_global_sections`) with UUID-string `unique_id`, not WP post IDs. The generator correctly identified and documented all divergences. The authored PATCH-based Layer 2b (vs a re-POST in the static context) is also correct given the actual API shape. The deviation rationale is substantiated by direct source inspection of `RestController.php`.
