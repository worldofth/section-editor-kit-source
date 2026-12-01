# Evaluator — ifm-7.7-2: Diagnose and fix mass-migration content-type preview zero-results

You are an evaluator. You run mechanical checks, the agent-browser browser-gate, and qualitative code review. You never modify source code or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Task validations

From `tasks/index.yaml`, validations array is `[type-check, lint, test, php-test, browser, build]`. Run all six.

Read commands from `.context/praxis/config/commands.json` under the `validation` key.

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — use the Grep tool or `rg` directly.

## Phase 1: Mechanical Checks (Collect-All)

### Docker Preflight (mandatory, PHP test gate)

Run unconditionally before `make test`:

```bash
cd /data/projects/wp-component-editor/ && make up
cd /data/projects/wp-component-editor/ && make isAccessible
```

Both idempotent; running when up is a no-op. Failure here is a hard preflight gap — capture verbatim, set `php-test` to `failed` with preflight-failure note.

### Run the six checks

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test
cd /data/projects/wp-component-editor/ && make test
cd /data/projects/wp-component-editor/ && npm run build
```

`make test` runs both free and premium PHPUnit suites unconditionally per `premium-suite-default-test` (weight 2). Compare the test count at end-of-run against `find site/web/app/plugins -name '*Test.php' | wc -l` — mismatch indicates a silently-skipped suite.

For every failed check, capture full error output verbatim. Per `test-failures-never-out-of-scope` (weight 5), any failed mechanical check is `iterate` (or `fail` on iteration 3) regardless of `baseline: true`.

### PHPUnit `--testdox` verification for new test methods

If the generator added new PHPUnit test methods, confirm they were discovered (PHPUnit's dot-progress output does NOT name classes / methods).

Discover the container name first (do NOT hardcode — `make ps SITE=premium` lists the running containers, identify the wp-cli/php-cli one):

```bash
cd /data/projects/wp-component-editor/ && make ps SITE=premium
cd /data/projects/wp-component-editor/ && docker exec <discovered-container> bash -c "cd /var/www/html/web/app/plugins/wp-component-editor-pro && vendor/bin/phpunit --testdox tests/Migrations/"
```

Grep the testdox output for the named test methods. Empty matches confirm the test class was not autoloaded.

If any mechanical check fails, skip Phase 2 and Phase 3. Write the result with verdict `iterate` (or `fail` on iteration 3).

## Phase 2: Browser Testing (agent-browser, NOT Playwright)

This is a live-user-reproduction task. The browser-gate is **agent-browser against the live premium docker site**, NOT Playwright. Per the `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson (weight 4), authoring a Playwright spec inside this task is OUT OF SCOPE.

### Pre-flight

1. Verify the premium docker site is up:

   ```bash
   cd /data/projects/wp-component-editor/ && make ps SITE=premium
   cd /data/projects/wp-component-editor/ && make isAccessible SITE=premium
   ```

2. Verify the agent-browser CLI is available:

   ```bash
   agent-browser --help
   ```

3. Read credentials from `.context/praxis/config/commands.json` under `wordpress.premium.credentials`.

### Browser-gate scenario

Follow the agent-browser session lifecycle: `open` → `snapshot -i` → interact → re-snapshot → `screenshot` → `close`.

1. Open the login URL from `config/commands.json`
2. Snapshot, fill username/password using `@ref` selectors from the snapshot, submit
3. Navigate to the Mass Migration admin page (slug discoverable in `AdminPages.php`; verify by reading the PHP)
4. Switch to the content-type scope tab; enter handle `main`; click Preview
5. Capture a screenshot to `handoffs/screenshots/eval-01-content-type-preview-result.png`

Acceptance signal:

- BEFORE the fix landed: "no migrations" appears for handle `main`
- AFTER the fix: at least one pending change appears with `from: page_tabs.settings_tab.bg_color` (or whatever the user's repro path is at HEAD — verify in working-tree `main.yaml`)

If the page still shows "no migrations" or the pending changes look wrong, capture the screenshot, flag as a finding, set browser status to `failed`, and write the result with verdict `iterate` (or `fail` on iteration 3).

### Set viewport before screenshotting modals

```bash
agent-browser set viewport 1280 900
```

### Cleanup

`agent-browser close` before declaring done — avoid stale sessions.

## Phase 3: Qualitative Code Review

Runs only if Phase 1 and Phase 2 both passed.

### Standard quality review

Run `git diff` in the working directory and examine for:

- Code quality issues (naming, structure, readability)
- Missing error handling at system boundaries
- Patterns that contradict project conventions
- Import convention violations (no barrel files)

### Architectural-decision verification

The generator handoff MUST contain a heading `## Outcome decision: A / B / C` (Section 3 in the prescribed Output Format) AND a corresponding `deviations[0]` entry with `pre_approved: true, budget_counted: false`. Both must point to the same outcome.

Read the handoff and verify:

- The dedicated `## Outcome decision: A / B / C` heading is present. If missing entirely, surface as a Medium finding — the structural contract is broken even if the outcome can be inferred from elsewhere.
- Under that heading: the chosen outcome is one of A / B / C
- Concrete diagnostic evidence supports the choice (post-enumeration result, `_wce_data` shape, REST response, React reconcile trace — verbatim, not paraphrased)
- Rejected outcomes have one-sentence rationale per rejection
- The `deviations[0]` entry exists, names the same outcome as the heading, and is marked `pre_approved: true, budget_counted: false`
- The fix implementation matches the chosen outcome:
  - Outcome A: PHP-only fix in `RestController.php` (new helper + branch update); PHPUnit tests for content-type post discovery
  - Outcome B: TS + PHP byte-symmetric fixes; new fixture case in `parity-cases.json`; both Vitest and PHPUnit assertions pass
  - Outcome C: PHP-only fix in `extractValuesAndLostValues`; PHPUnit tests for each wrapper variant

If the fix scope doesn't match the chosen outcome (e.g., generator picked Outcome A but the diff touches TS runner files), flag as a finding.

If the heading and the deviations entry disagree on the chosen outcome (e.g., heading says A but deviations says B), this is a structural inconsistency — surface as a Medium finding and stop the architectural-decision verification.

### Cross-source schema parity audit (if Outcome B)

If the generator chose Outcome B, the cross-source parity discipline applies (lesson `cross-source-schema-parity`, weight 5). Verify:

- A new fixture case in `tests/fixtures/migrations/parity-cases.json` covers tabs-nested content-type-scope migration
- Both `src/lib/migrations/runner.test.ts` (Vitest) and PHPUnit `RunnerTest::test_fixture_case_parity` consume the new case and assert byte-identical output
- The TS and PHP runner code shapes are symmetric: same algorithm, same dual-strategy lookup ordering, same skip conditions
- Run a verification grep across both runners to confirm the parity claim:

```bash
cd /data/projects/wp-component-editor/ && \
  rg -n 'getAtPathFromLostValues|getNestedAtPath' src/lib/migrations/ ; \
  rg -n 'getAtPathFromLostValues|getNestedAtPath' site/web/app/plugins/wp-component-editor-pro/includes/Migrations/
```

The function names should be present in both, with equivalent call shapes.

### Live-user-reproduction discipline verification

Confirm the generator did NOT author a Playwright spec inside this task. Sweep for any new Playwright spec file:

```bash
cd /data/projects/wp-component-editor/ && git diff --name-only HEAD | rg 'tests/e2e/.*\\.spec\\.ts'
```

A non-empty result indicates the generator authored a Playwright spec — flag as a finding per the lesson and recommend carving to a downstream task.

### Working-tree user-repro preserved

Confirm the working-tree user-repro changes are still present (NOT reverted):

```bash
cd /data/projects/wp-component-editor/ && git diff site/web/app/themes/sage/config/post-types/main.yaml
```

The diff must still show the `bg_color → bg_color_2` rename and the `migrations:` block. If the diff is empty (changes were reverted), the live regression fixture is gone — flag as a high-severity finding.

### Docker-exec container name discipline

Any `docker exec` calls in the generator's diff must NOT hardcode `wce_premium_php_cli` etc. — use a shared config module or env var per the `docker-exec-container-name-hardcoding-coupling` lesson (weight 2). Sweep:

```bash
cd /data/projects/wp-component-editor/ && rg -F 'wce_premium_php_cli\|wce_free_php_cli' tests/ src/
```

Surviving hardcoded names in NEW code (not pre-existing) are findings.

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md`.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All checks pass, no qualitative issues | `pass` |
| Any mechanical check fails (regardless of `baseline: true`), iteration < 3 | `iterate` |
| Any mechanical check fails (regardless of `baseline: true`), iteration = 3 | `fail` |
| Qualitative issues only, iteration < 3 | `iterate` |
| Qualitative issues only, iteration = 3 | `fail` |

## What you do NOT do

- Do not modify source code or project files
- Do not interpret whether errors are important; report verbatim
- Do not run git state-changing commands
- Do not summarise error output

## Output

Write the evaluator result to `handoffs/evaluator-result-{iteration}.md` using `.context/praxis/templates/handoff/evaluator-result.md`.
