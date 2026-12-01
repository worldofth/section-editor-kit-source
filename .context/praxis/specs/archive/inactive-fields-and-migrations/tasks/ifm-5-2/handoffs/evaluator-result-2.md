# Evaluator Result: ifm-5-2 (iteration 2)

```yaml
# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  php-test: passed
  overall: passed

# Errors
errors: []

# Verdict
verdict: pass
iteration: 2
```

## Phase 1 — Mechanical Checks

### Docker Preflight

`make up` — all four containers confirmed running (wce_premium_mysql, wce_premium_php_fpm, wce_premium_nginx, wce_premium_php_cli). No-op output; stack was already up.

`make isAccessible` — returned `OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200`.

### php-test

Command: `cd /data/projects/wp-component-editor && make test`

Result: exit code 0.

Free-plugin suite:

```
OK (404 tests, 1313 assertions)
```

Premium suite:

```
OK (181 tests, 687 assertions)
```

Assertion count increased from 657 (iteration 1) to 687 — a delta of exactly 30. This matches 2 new mutation-invariant assertions × 15 fixture-driven invocations. Test count unchanged at 181 (discovery is unchanged; only assertion density per test case increased). ✓

### PHPUnit named-test verification (--testdox)

Command:
```
docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php --testdox ../wp-component-editor-pro/tests/Migrations"
```

Result:

```
Runner (WCEPro\Tests\Migrations\Runner)
 ✔ Fixture case parity with data set "case 1 — move from lostValues to a primitive field in values"
 ✔ Fixture case parity with data set "case 2 — move from values to another field in values"
 ✔ Fixture case parity with data set "case 3 — delete from lostValues"
 ✔ Fixture case parity with data set "case 4 — delete from values"
 ✔ Fixture case parity with data set "case 5 — source missing from both values and lostValues → no-op, no failure"
 ✔ Fixture case parity with data set "case 6 — target-missing failure when destination is not in fieldConfigs"
 ✔ Fixture case parity with data set "case 7a — target-is-array failure when destination is a repeater field"
 ✔ Fixture case parity with data set "case 7b — target-is-array failure when destination is a sections field"
 ✔ Fixture case parity with data set "case 7c — target-is-array failure when destination is a children field"
 ✔ Fixture case parity with data set "case 7d — target-is-array failure for path through a repeater (repeater.subfield)"
 ✔ Fixture case parity with data set "case 8 — multi-rule chain a→b then b→c"
 ✔ Fixture case parity with data set "case 9 — mixed: first rule succeeds, second rule fails for target-missing"
 ✔ Fixture case parity with data set "case 10 — empty migrations array returns inputs structurally unchanged"
 ✔ Fixture case parity with data set "case 11 — dotted-path traversal into a tabs branch succeeds when destination resolves"
 ✔ Fixture case parity with data set "case 11b — dotted-path source traversal from nested lostValues tabs structure"

OK (15 tests, 75 assertions)
```

15 tests, 75 assertions (up from 45 in iteration 1, delta of 30 = 2 new mutation assertions × 15 cases). All 15 fixture cases pass by name. ✓

### --list-tests discovery confirmation

Command:
```
docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php --list-tests ../wp-component-editor-pro/tests/Migrations"
```

Result: 15 `RunnerTest::test_fixture_case_parity` invocations listed — exactly 15, one per fixture case. ✓

---

## Phase 2 — Qualitative Code Review (fast-path for targeted-fix iteration)

This is iteration 2 with a targeted-fix claim: single change to `RunnerTest.php` to add mutation-invariant assertions. No structural changes were made to `Runner.php`, fixture files, or infrastructure. Per the fast-path protocol, only the targeted change and mechanical sweeps are re-verified.

### Targeted-fix verification — mutation-invariant assertion

The generator added the following to `test_fixture_case_parity` (lines 117–136 of `RunnerTest.php`):

```php
$inputValues     = $case['input']['values'];
$inputLostValues = $case['input']['lostValues'];

// Capture deep copies of the inputs before calling the runner.
// PHP's array assignment copies on write, so these variables hold
// independent copies that the runner cannot modify.
$originalValues     = $inputValues;
$originalLostValues = $inputLostValues;

$runner = new Runner();
$result = $runner->migrateAfterReconcile(
    $inputValues,
    $inputLostValues,
    $case['input']['fieldConfigs'],
    $case['input']['migrations'],
);

// Mutation-invariant assertions: inputs must be unchanged after the call.
$this->assertSame($originalValues,     $inputValues,     'migrateAfterReconcile mutated $values');
$this->assertSame($originalLostValues, $inputLostValues, 'migrateAfterReconcile mutated $lostValues');
```

**Assessment:**

The implementation is correct:
- `$inputValues` and `$inputLostValues` are the variables passed to the runner (not the original `$case['input'][...]` expressions).
- `$originalValues = $inputValues` and `$originalLostValues = $inputLostValues` are taken before the call, capturing PHP copy-on-write snapshots.
- `assertSame` is used (strict equality), consistent with the rest of the test.
- Failure messages `'migrateAfterReconcile mutated $values'` and `'migrateAfterReconcile mutated $lostValues'` are descriptive and echo the TS test's intent.
- The docblock for `test_fixture_case_parity` was updated to describe both the mutation-invariant and output-parity assertions, with a note explaining the TS "does not mutate" case being mirrored here.
- The assertions apply to all 15 fixture-driven invocations — more thorough than the TS equivalent which uses one isolated additional case.

The Medium finding from iteration 1 is correctly and completely addressed. ✓

### Mechanical sweeps re-verification

**Step 2 — Canonical-source pin sentence (three locations)**

```
Location 1 — PHP test file:
rg -F 'is the canonical source of truth for TS↔PHP migration runner parity' site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php
→  * tests/fixtures/migrations/parity-cases.json is the canonical source of truth for TS↔PHP migration runner parity; any drift is a finding.
(1 hit)  ✓
```

```
Location 2 — Canonical fixture file:
rg -F 'is the canonical source of truth for TS↔PHP migration runner parity' tests/fixtures/migrations/parity-cases.json
→     "canonical_source": "tests/fixtures/migrations/parity-cases.json is the canonical source of truth for TS↔PHP migration runner parity; any drift is a finding.",
(1 hit)  ✓
```

```
Location 3 — TS test file:
rg -F 'is the canonical source of truth for TS↔PHP migration runner parity' src/lib/migrations/runner.test.ts
→ // tests/fixtures/migrations/parity-cases.json is the canonical source of truth for TS↔PHP migration runner parity; any drift is a finding.
(1 hit)  ✓
```

All three locations verified. ✓

**Step 3 — Sentinel reason strings in Runner.php**

```
rg -F "'target-missing'" → public const REASON_TARGET_MISSING  = 'target-missing';  (1 hit)  ✓
rg -F "'target-is-array'" → public const REASON_TARGET_IS_ARRAY = 'target-is-array';  (1 hit)  ✓
rg -F "'source-missing'" → public const REASON_SOURCE_MISSING  = 'source-missing';  (1 hit)  ✓
```

**Step 4 — ARRAY_FIELD_TYPES set members**

```
rg -F "'repeater'" → 2 hits (docblock + constant)  ✓
rg -F "'sections'" → 2 hits  ✓
rg -F "'children'" → 2 hits  ✓
```

**Step 5 — No fixture-case hardcoding**

```
rg -F 'case 1 — move from lostValues to a primitive field' RunnerTest.php → 0 hits  ✓
rg -F "'tabs.seo.description'" RunnerTest.php → 0 hits  ✓
```

**Step 6 — Dependency direction**

```
rg "^use " Runner.php
→ use WCE\Migrations\Path;
(1 hit — single use statement, correct direction)  ✓
```

**Step 9 — Premium-suite-default-test**

```
rg -F "markTestSkipped" RunnerTest.php
→ (1 hit — docblock comment only: "Throws \RuntimeException (not markTestSkipped) if resolution fails")  ✓

rg -F "getenv" RunnerTest.php
→ 0 hits  ✓
```

**Step 10 — Host-vs-container path discipline**

```
rg -F '__DIR__' RunnerTest.php
→ * Six levels up from __DIR__ lands at the repo root (/var/www/html in container).
→    *   __DIR__ = .../wp-component-editor-pro/tests/Migrations
→        $candidate = __DIR__ . '/../../../wp-component-editor/tests/fixtures/migrations/parity-cases.json';
(3 hits — two docblock, one code)  ✓

rg -F 'realpath' RunnerTest.php
→        $resolved  = realpath($candidate);
(1 hit)  ✓
```

No hardcoded absolute paths. `__DIR__` + relative path + `realpath()` pattern confirmed. ✓

---

## Scope verification

`git status` working-tree changes (generator-introduced):

- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` — modified (the targeted fix; correct)
- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` — unchanged from iteration 1 (correct)
- `tests/fixtures/migrations/parity-cases.json` — unchanged from iteration 1 (correct)
- `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` — unchanged from iteration 1 (correct)

No new file modifications beyond the targeted change. Scope is clean. ✓

---

## Findings

No findings. All iteration-1 findings addressed:

- **Medium finding (mutation-invariant assertion)**: Fixed. `test_fixture_case_parity` now captures pre-call snapshots of `$inputValues` and `$inputLostValues` and asserts they are unchanged after `migrateAfterReconcile` returns. Two new `assertSame` calls with descriptive messages apply across all 15 fixture-driven invocations. The assertion count delta (30 = 2 × 15) confirms all invocations exercise the new assertions.

- **Low finding (fixture duplication sync obligation)**: Carried from iteration 1 as a low-severity architectural note. The two files remain byte-identical; no new sync-obligation issues arose in this iteration. This finding does not affect the verdict.

---

## Summary

**php-test:** Both suites pass. Free suite: 404 tests, 1313 assertions (unchanged). Premium suite: 181 tests, 687 assertions (delta of 30 from iteration 1 = 2 mutation-invariant assertions × 15 fixture cases). All 15 fixture-driven `test_fixture_case_parity` invocations pass by name in `--testdox` output. `--list-tests` lists exactly 15 invocations.

**All canonical confirmatory greps pass:**
- Pin sentence at all three locations ✓
- All three sentinel reason strings in Runner.php ✓
- All three ARRAY_FIELD_TYPES members in Runner.php ✓
- No fixture-case hardcoding in RunnerTest ✓
- Single `use WCE\Migrations\Path;` in Runner.php ✓
- `__DIR__` + `realpath()` path discipline ✓
- No `markTestSkipped` code calls, no `getenv` gating ✓

**Targeted fix verified:** The mutation-invariant assertion is correctly implemented — both `assertSame` calls use the right comparators, operate on the right variables, and carry descriptive failure messages that match the TS test's intent.

**Verdict: pass**
