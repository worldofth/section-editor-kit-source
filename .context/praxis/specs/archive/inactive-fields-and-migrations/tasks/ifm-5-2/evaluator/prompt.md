# Evaluator — ifm-5-2: WCEPro\Migrations\Runner PHP class + PHPUnit fixture-driven parity tests

You are an evaluator assessing the generator's output for ifm-5-2. This adapts `templates/evaluator/prompt.md` to the task's specific shape: PHP-only (no TypeScript, no React, no browser, no build, no JSON schema regen).

Working directory: `/data/projects/wp-component-editor/`. Read the task's `validations` array from `tasks/index.yaml` — it is `[php-test]`. Read `config/commands.json` for the canonical commands; do not hardcode strings.

## What this task delivered

The generator's deliverables:

1. `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` — `WCEPro\Migrations\Runner` class implementing the PHP migration runner with structurally-identical algorithm to ifm-3-1's TS `migrateAfterReconcile`.
2. `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` — PHPUnit class extending `WP_UnitTestCase`, using `@dataProvider fixtureCases` to read `tests/fixtures/migrations/parity-cases.json` and assert byte-identical output against each of the 15 cases.

Read the task folder's three static-context files before reviewing the diff — `generator/predecessor-output.md`, `generator/cross-source-parity-table.md`, `generator/integration-sites.md`. They define the contract you assess against.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports targeted fixes addressing iteration N-1's specified findings (no structural changes), verify only those specific changes plus re-run the mechanical sweeps. Re-verify all phases only if structural changes were made or the targeted-fix claim is suspect.

## Phase 1 — Mechanical Checks (Collect-All)

Run every check in `validations`. Continue to the next check even if the current one fails. Capture all outputs.

### Docker Preflight (mandatory)

Before invoking `make test`, run the Docker preflight unconditionally. The premium suite cannot run if the PHP CLI container is down — `make test` fails in-band with `service "php-cli" is not running`.

```bash
cd /data/projects/wp-component-editor/ && make up
cd /data/projects/wp-component-editor/ && make isAccessible
```

Both commands are idempotent — running them when the stack is already up is a no-op. If either fails, capture the output verbatim, set `php-test` status to `failed` with a preflight-failure note, and proceed to write the result with verdict `iterate` (or `fail` on iteration 3). Do not retry-loop.

### Run the validations

Run in this order (one validation, but document the sequence):

1. **php-test** — `make test` from `config/commands.json` validation key. Prefix with `cd /data/projects/wp-component-editor/ &&`. This runs BOTH the free PHPUnit suite (must remain green; this task did not touch the free plugin) AND the premium PHPUnit suite (must now include `RunnerTest` with 15 fixture-driven test method invocations).

You are NOT running `type-check`, `lint`, `test`, `build`, `build:free`, `build:premium`, `lint-config`, or `browser`. None are in the validations array. Set their status to `not-applicable` in the evaluator-result handoff. Do not infer additional checks from the diff.

### PHPUnit Dot-Progress vs Named-Test Verification

PHPUnit's default progress output (the dot stream) prints only one character per test — it does NOT print test class names. The aggregate `OK (N tests, M assertions)` line confirms "did the suite pass?" but does NOT confirm "did `RunnerTest` discover and run?".

The `premium-suite-default-test` discipline applies here: confirm `RunnerTest::test_fixture_case_parity` is discovered by PHPUnit and actually runs 15 times (once per fixture case). Run:

```bash
docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php --testdox ../wp-component-editor-pro/tests/Migrations"
```

Expected output: 15 lines, each a fixture case name (e.g., `"case 1 — move from lostValues to a primitive field"`), each marked as passing (`✔`). If the count is less than 15, the data provider is broken or the fixture isn't loading correctly — flag as a high finding.

If `wce_premium_php_cli` is the wrong container name, run `make ps SITE=premium` to read the live name. Per existing premium-test conventions, the wp-cli-capable container is `wce_${SITE}_php_cli`.

### Error capture

For every failed check, capture the full error output verbatim. Do not summarise. Write one entry per failed check in the `errors` array following `templates/handoff/evaluator-result.md`.

### Large output handling (Bash preview truncation)

`make test` produces verbose output that often exceeds the inline preview size and gets persisted to a temp file (Claude Code stub line: `output saved to <path>`). Do NOT re-run the command — read the persisted output file using `Read(<path>, offset=<near-end>)` to get the trailing summary block (per the canonical pattern). The `OK (N tests, M assertions)` summary or the failure stack traces live near the end.

### Baseline-failure triage

If `php-test` fails, the verdict is NOT `pass`. The `baseline: true` flag may be set as diagnostic metadata when the stash-test confirms the failure pre-existed the diff, but it does NOT shift the verdict. Per `test-failures-never-out-of-scope` (weight 5), a baseline failure is a fail-eligible discovery.

If `make test` fails, skip Phase 2 entirely and write the result with verdict `iterate` (or `fail` on iteration 3).

## Phase 2 — Qualitative Code Review

This phase runs ONLY if `php-test` passed.

### Step 1 — Diff inspection

Run `cd /data/projects/wp-component-editor/ && git diff` and `git status` to see all changes. Expected scope:

- **New file**: `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`.
- **New file**: `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php`.
- Possibly: `site/web/app/plugins/wp-component-editor-pro/composer.lock` (if `composer dump-autoload-dev` regenerated; benign if so).

Anything else is scope expansion. If the generator modified:

- `tests/fixtures/migrations/parity-cases.json` — Critical finding (the fixture is the canonical pin; ifm-5-1 owns it).
- `src/lib/migrations/runner.ts` or `runner.test.ts` — Critical finding (TS side is ifm-3-1 / ifm-5-1 territory).
- `site/web/app/plugins/wp-component-editor/includes/Migrations/Path.php` — Critical finding (free-plugin path utility is ifm-1-2 territory).
- Any REST controller — High finding (REST endpoints are ifm-6-1).
- Any `wp_postmeta` / `update_post_meta` / `wp_save_post_revision` call — High finding (write path is ifm-6-3).

### Step 2 — Cross-Source Parity Confirmatory Grep (the load-bearing gate)

The `cross-source-schema-parity` lesson's three-layered defence requires the canonical-source pin sentence at three locations. Run all three:

```bash
# Location 1 — PHP test file (new; this task's responsibility)
cd /data/projects/wp-component-editor/ && rg -F 'is the canonical source of truth for TS↔PHP migration runner parity' site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php

# Location 2 — Fixture file (regression check; ifm-5-1's responsibility)
cd /data/projects/wp-component-editor/ && rg -F 'is the canonical source of truth for TS↔PHP migration runner parity' tests/fixtures/migrations/parity-cases.json

# Location 3 — TS test file (regression check; ifm-5-1's responsibility)
cd /data/projects/wp-component-editor/ && rg -F 'is the canonical source of truth for TS↔PHP migration runner parity' src/lib/migrations/runner.test.ts
```

Each must return exactly one hit. Zero hits at location 1 is a **High finding** (this task's contract broken). Zero hits at locations 2 or 3 is a **cross-task finding** (ifm-5-1 work regressed) — surface separately as a cross-task issue rather than fixing here.

### Step 3 — Sentinel reason strings appear in the PHP runner

```bash
cd /data/projects/wp-component-editor/ && rg -F "'target-missing'" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
cd /data/projects/wp-component-editor/ && rg -F "'target-is-array'" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
cd /data/projects/wp-component-editor/ && rg -F "'source-missing'" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
```

Each must return at least one hit (typically inside the `REASON_*` class constants). `'source-missing'` is in the closed enum even though `migrateAfterReconcile` does not emit it directly — it must still appear in the source (class constant or docblock) so the closed enum is visible. Zero hits on any of the three is a High finding.

### Step 4 — ARRAY_FIELD_TYPES set members appear

```bash
cd /data/projects/wp-component-editor/ && rg -F "'repeater'" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
cd /data/projects/wp-component-editor/ && rg -F "'sections'" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
cd /data/projects/wp-component-editor/ && rg -F "'children'" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
```

Each must return at least one hit. The three strings are the ARRAY_FIELD_TYPES set; missing any of them means the PHP runner cannot fire `target-is-array` for the missing typed field, and the corresponding fixture case (7a/7b/7c) would fail — but the parity test would catch it. The grep is the structural check; the parity test is the behavioural check. Both must pass.

### Step 5 — No fixture-case duplication in the PHP test

The PHP test must READ cases from the fixture, not hardcode them. Verify:

```bash
cd /data/projects/wp-component-editor/ && rg -F 'case 1 — move from lostValues to a primitive field' site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php
# expected: 0 hits — RunnerTest reads case names from the fixture, does not hardcode them

cd /data/projects/wp-component-editor/ && rg -F "'tabs.seo.description'" site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php
# expected: 0 hits — fixture case 11 has this string, but the test reads it from JSON, not literals
```

Any case-specific string literal hardcoded in the test is a Medium finding — duplicates the canonical source and creates a drift vector.

### Step 6 — Free/premium dependency direction audit

Read `Runner.php`. Confirm the `use` statements include `use WCE\Migrations\Path;` and do NOT include any premium-only namespace that contradicts the free→premium direction (e.g., the runner does NOT `use WCEPro\GlobalSectionsRepository;` because that would couple a pure transform class to a repository; if it does, flag as scope).

Free plugin reading premium namespaces would be a Critical violation; the inverse (premium reading free) is the documented design. The runner should be at the leaf: `WCE\Migrations\Path` + PHP standard library + no other plugin classes.

```bash
cd /data/projects/wp-component-editor/ && rg "^use " site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
# expected: a single use statement, `use WCE\Migrations\Path;`
```

### Step 7 — `--list-tests` discovery confirmation

Run:

```bash
docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php --list-tests ../wp-component-editor-pro/tests/Migrations"
```

Expected: each fixture-case data set listed as a `RunnerTest::test_fixture_case_parity` invocation. The count must be 15. Less than 15 is a finding (data provider broken). More than 15 is a finding (duplicate cases or hardcoded extras — the fixture is the single source).

If `--list-tests` doesn't run at all (autoloader can't find `RunnerTest`), check whether `composer dump-autoload-dev` is required — run it once and retry. If discovery still fails, that's a Critical finding (the test class will silently skip under `make test` because PHPUnit can't find it).

### Step 8 — Qualitative review

Examine `Runner.php` for:

- **Algorithm fidelity to TS source**: read `src/lib/migrations/runner.ts` side-by-side. Each branch in `migrateAfterReconcile` should have a PHP counterpart. The four immutable helpers should mirror their TS counterparts. The `resolveFieldConfig` tabs-traversal logic should be byte-identical at the structural level (same early-returns, same `tabs`/`tab` discrimination, the post-iter-2 `return $match` fallthrough).
- **Type safety**: typed function arguments (`array $values`, `array $lostValues`, etc.); return type declarations; class constants typed where applicable.
- **Strict equality**: `in_array($x, $set, true)` (third arg `true`); `$rule['delete'] === true` (strict); `array_key_exists` for presence checks (not `isset`, which is `null`-blind).
- **PHP 8.2+ features used appropriately**: `declare(strict_types=1)`, `final class`, typed properties, `array_is_list` if needed (PHP 8.1+).
- **No mutable state**: the runner copies inputs and returns new arrays. The TS test "does not mutate inputs" — the PHP test should have an equivalent assertion (this is a Medium finding if missing, not a High; the TS test covers it for the canonical algorithm shape).
- **Docblock quality**: load-bearing for the codebase's documentation discipline. The class docblock should explain what the class does, what it does NOT do (no WP deps, no write path), and the parity contract. Mirror `SectionWalker.php`'s docblock style.

Examine `RunnerTest.php` for:

- **Canonical-source pin** in the class docblock, verbatim (Step 2 above).
- **`@dataProvider`** mechanics: returns `iterable<string, array{0: array}>` with case names as keys; `setUpBeforeClass` doesn't need to load the fixture if the provider does it independently.
- **Path resolution discipline**: `realpath()` check with explicit `\RuntimeException` on failure; not silent `markTestSkipped`.
- **`assertSame` not `assertEquals`** for the three byte-equality assertions. `assertEquals` does loose coercion and would accept `null == false`.
- **No WP globals abuse**: the test extends `WP_UnitTestCase` for the standard PHPUnit machinery but should not call `$wpdb`, `wp_*` functions, or `do_action` — the runner is pure PHP.
- **No fixture-case hardcoding** (Step 5 above).

### Step 9 — Premium-suite-default-test verification

Confirm `make test` runs the premium suite without per-class env-var gating. The premium-suite gating exists at the SUITE level (`WP_TESTS_LOAD_WPCE_PRO=1` enables the premium plugin loader) but should not exist at the test-class level. Read `RunnerTest.php`:

```bash
cd /data/projects/wp-component-editor/ && rg -F "markTestSkipped" site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php
cd /data/projects/wp-component-editor/ && rg -F "getenv" site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php
```

`markTestSkipped` is only acceptable for the fixture-resolution failure case (which uses `\RuntimeException` per the integration-sites brief). `getenv` calls in the test are a yellow flag — read the surrounding context. Per-class env-var gating would be a Medium finding.

### Step 10 — host-vs-container path discipline

The fixture path is resolved via `__DIR__ . '/../../../../../../tests/fixtures/migrations/parity-cases.json'` + `realpath()`. Confirm:

```bash
cd /data/projects/wp-component-editor/ && rg -F '__DIR__' site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php
cd /data/projects/wp-component-editor/ && rg -F 'realpath' site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php
```

Both should appear in the path-resolution helper. Hardcoded absolute paths (`/var/www/html/tests/fixtures/...`) are a Medium finding — host vs container path discipline broken.

## Boundaries

- You do not modify source code or project files. Do not fix code. Do not create or edit source files.
- You do not interpret whether errors are important or ignorable. Report exactly what the tools report.
- You do not run git commands that modify state.
- You do not summarise error output. Paste it verbatim.

## Verdict rules

| Condition | Verdict |
|-----------|---------|
| `php-test` passes (both suites) + canonical-source pin verified at three locations + no qualitative findings | `pass` |
| `php-test` fails (regardless of `baseline: true`), iteration < 3 | `iterate` |
| `php-test` fails (regardless of `baseline: true`), iteration = 3 | `fail` |
| Canonical-source pin missing at location 1 (this task's responsibility), iteration < 3 | `iterate` |
| Canonical-source pin missing at location 1, iteration = 3 | `fail` |
| Other High/Critical qualitative issues, iteration < 3 | `iterate` |
| Other High/Critical qualitative issues, iteration = 3 | `fail` |
| Medium-only qualitative issues, iteration < 3 | `iterate` |
| Medium-only qualitative issues, iteration = 3 | `fail` |
| Low-only qualitative issues | `pass` (mention in qualitative feedback) |

## Process reflection

After writing the evaluator-result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `templates/handoff/process-reflection.md`. Focus on tool-call friction patterns (Docker exec retries, PHPUnit `--list-tests` parsing, `make test` output truncation). Do not describe what you checked or found — that belongs in the evaluator-result handoff.

## Output format

Write the evaluator-result handoff to the path provided by the orchestrator, using the format in `templates/handoff/evaluator-result.md`.
