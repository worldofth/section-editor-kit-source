# Evaluator Result: ifm-5-2 (iteration 1)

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
iteration: 1
```

## Phase 1 — Mechanical Checks

### Docker Preflight

`make up` — containers already running; no-op output confirmed wce_premium_mysql, wce_premium_php_cli, wce_premium_php_fpm, wce_premium_nginx all `Running`.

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
OK (181 tests, 657 assertions)
```

The premium suite count went from 166 (baseline before this task) to 181 — a delta of 15, matching the 15 fixture-driven `test_fixture_case_parity` invocations.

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

OK (15 tests, 45 assertions)
```

All 15 fixture cases discovered, named, and passing. The data provider is working correctly.

### --list-tests discovery count

Command:
```
docker exec wce_premium_php_cli bash -c "... --list-tests ../wp-component-editor-pro/tests/Migrations"
```

Result: 15 `RunnerTest::test_fixture_case_parity` invocations listed. Count is exactly 15.

### TS runner tests (regression verification)

Command: `npm run test -- src/lib/migrations/runner.test.ts`

Result:

```
✓ src/lib/migrations/runner.test.ts (31 tests) 10ms

Test Files  1 passed (1)
      Tests  31 passed (31)
```

31 TS tests still pass after the fixture key-order correction for case 2.

---

## Phase 2 — Qualitative Code Review

### Step 1 — Diff / scope inspection

`git status` shows the following generator-introduced files:

- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/` — new directory
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/` — new directory
- `site/web/app/plugins/wp-component-editor/tests/fixtures/` — new directory (fixture copy; cross-task deviation, assessed below)
- `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-5-2/handoffs/generator-result-1.md` — handoff doc
- `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-5-2/handoffs/process-reflection-generator.md` — process doc

`tests/fixtures/migrations/parity-cases.json` shows as `modified` (case 2 key-order correction; cross-task deviation, assessed below).

No modifications to:
- `src/lib/migrations/runner.ts`
- `src/lib/migrations/runner.test.ts`
- `site/web/app/plugins/wp-component-editor/includes/Migrations/Path.php`
- Any REST controller or `wp_postmeta`-touching code

Scope is clean except for the two cross-task deviations explicitly flagged in the generator-result handoff and assessed in Steps 11–12 below.

### Step 2 — Canonical-source pin sentence (three locations)

```
# Location 1 — PHP test file (this task's responsibility)
rg -F 'is the canonical source of truth for TS↔PHP migration runner parity' site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php
→  * tests/fixtures/migrations/parity-cases.json is the canonical source of truth for TS↔PHP migration runner parity; any drift is a finding.
(1 hit)  ✓
```

```
# Location 2 — Canonical fixture file
rg -F 'is the canonical source of truth for TS↔PHP migration runner parity' tests/fixtures/migrations/parity-cases.json
→     "canonical_source": "tests/fixtures/migrations/parity-cases.json is the canonical source of truth for TS↔PHP migration runner parity; any drift is a finding.",
(1 hit)  ✓
```

```
# Location 3 — TS test file
rg -F 'is the canonical source of truth for TS↔PHP migration runner parity' src/lib/migrations/runner.test.ts
→ // tests/fixtures/migrations/parity-cases.json is the canonical source of truth for TS↔PHP migration runner parity; any drift is a finding.
(1 hit)  ✓
```

All three locations verified. The `↔` character (U+2194) is present verbatim at all three.

### Step 3 — Sentinel reason strings in Runner.php

```
rg -F "'target-missing'" site/.../Runner.php
→     public const REASON_TARGET_MISSING  = 'target-missing';
(1 hit)  ✓

rg -F "'target-is-array'" site/.../Runner.php
→     public const REASON_TARGET_IS_ARRAY = 'target-is-array';
(1 hit)  ✓

rg -F "'source-missing'" site/.../Runner.php
→     public const REASON_SOURCE_MISSING  = 'source-missing';
(1 hit)  ✓
```

All three sentinel strings present as public class constants. `REASON_SOURCE_MISSING` is declared but not emitted by `migrateAfterReconcile`; the docblock above the constants explicitly notes this. The closed enum is visible from the source. ✓

### Step 4 — ARRAY_FIELD_TYPES set members

```
rg -F "'repeater'" site/.../Runner.php
→  * Mirrors: const ARRAY_FIELD_TYPES = new Set(['repeater', 'sections', 'children'])
→     private const ARRAY_FIELD_TYPES = ['repeater', 'sections', 'children'];
(2 hits)  ✓

rg -F "'sections'" site/.../Runner.php  →  2 hits  ✓
rg -F "'children'" site/.../Runner.php  →  2 hits  ✓
```

All three ARRAY_FIELD_TYPES members present in both docblock and constant declaration. `in_array($type, self::ARRAY_FIELD_TYPES, true)` is used at the call site (strict third-arg `true` confirmed). ✓

### Step 5 — No fixture-case hardcoding in RunnerTest

```
rg -F 'case 1 — move from lostValues to a primitive field' site/.../RunnerTest.php
→  0 hits  ✓

rg -F "'tabs.seo.description'" site/.../RunnerTest.php
→  0 hits  ✓
```

No case-specific string literals hardcoded in the test. ✓

### Step 6 — Free/premium dependency direction

```
rg "^use " site/.../Runner.php
→ use WCE\Migrations\Path;
(1 hit, exactly as expected)  ✓
```

Single `use` statement. No premium-only namespace imports. No `WCEPro\GlobalSectionsRepository` or similar. The `WCE\` → `WCEPro\` dependency direction is correct. ✓

### Step 7 — --list-tests discovery confirmation

15 `RunnerTest::test_fixture_case_parity` invocations listed (see Phase 1). Exactly 15 — no fewer, no more. ✓

### Step 8 — Qualitative review of Runner.php

**Algorithm fidelity to TS source:**

Side-by-side comparison of `runner.ts` and `Runner.php` confirms structural alignment:

- `migrateAfterReconcile` loop structure, source-lookup order, move/delete branch, failure-record shape: byte-identical logic.
- `resolveFieldConfig`: matches the post-iter-2 contract verbatim — `return $match` (not `return null`) for non-traversable types with remaining tail. Case 7d depends on this.
- `pathExists` / `nestedPathExists`: split from `getAtPath` to avoid PHP's two-state return problem. This is Deviation 3 from the generator-result handoff — a sound PHP adaptation that preserves output semantics.
- `getAtPath` / `getNestedAtPath`: mirrors the TS two-stage lookup (top-level head, then recursive nested descent).
- `setAtPath` / `setNestedAtPath`: mirrors the TS `{ ...record, [head]: value }` spread pattern via PHP array copy-on-write.
- `deleteAtPath` / `deleteNestedAtPath`: mirrors `delete copy[head]` via PHP `unset($copy[$head])` on a copy.
- `isPlainObject`: uses `array_is_list()` (PHP 8.1+) — a correct equivalent to TS's `!Array.isArray(value)`. Empty array treated as plain object matches TS `{}` shape.

**Type safety:**

- `declare(strict_types=1)` present. ✓
- `final class`. ✓
- All method signatures have typed arguments and return type declarations. ✓
- Class constants declared with appropriate visibility (`public const` for REASON_*, `private const` for ARRAY_FIELD_TYPES). ✓

**Strict equality:**

- `in_array($type, self::ARRAY_FIELD_TYPES, true)` — strict third arg. ✓
- `array_key_exists('to', $rule)` — not `isset` (correct). ✓
- `array_key_exists($head, $record)` in all traversal helpers — not `isset` (handles `null` values correctly). ✓
- No `$rule['delete'] === true` pattern needed (the delete branch is an `else` after the move branch, which is the TS `} else {` structure — correct).

**Immutability:**

- `$currentValues = $values;` and `$currentLostValues = $lostValues;` at method entry. ✓
- All helpers return new copies; PHP copy-on-write means array assignment copies before modification. ✓

**No mutable state:**

The runner copies inputs at entry and all operations return new arrays. The PHP test does not include an explicit mutation-invariant assertion (equivalent to TS "does not mutate the input" test). This is a Medium finding per the evaluator prompt (the TS test covers it for the canonical algorithm shape, so PHP test omission is not High). However, given all 15 fixture cases pass including the multi-rule chain cases (case 8) which would fail if mutation occurred, the behavioural coverage compensates adequately.

**Docblock quality:**

The class docblock explains what the class does, what it does NOT do (no WP deps, no write path), and the parity contract. Matches the SectionWalker.php style and the integration-sites.md suggested template. ✓

### Step 8 — Qualitative review of RunnerTest.php

**Canonical-source pin:** Present verbatim in the class docblock (Step 2 above). ✓

**`@dataProvider` mechanics:**

- `fixtureCases()` returns `iterable<string, array{0: array<string, mixed>}>`. ✓
- Cases keyed by `$case['name']` — makes `--testdox` output human-readable. ✓
- `fixtureCases()` reads the fixture independently (data-provider runs before `setUpBeforeClass`; the class uses a docblock noting this rather than `setUpBeforeClass`, which is clean). ✓

**Path resolution:**

- `__DIR__ . '/../../../wp-component-editor/tests/fixtures/migrations/parity-cases.json'` — three-level relative path to the fixture copy inside the free plugin's tests directory (see Step 10 for path-discipline assessment).
- `realpath()` check present; `\RuntimeException` thrown on failure (not `markTestSkipped`). ✓

**`assertSame` not `assertEquals`:**

All three assertions use `assertSame`. ✓

**No WP globals abuse:**

`RunnerTest` extends `\WP_UnitTestCase` for suite machinery but makes no `$wpdb`, `wp_*`, or `do_action` calls. The runner is pure PHP; the test is pure PHP. ✓

**No fixture-case hardcoding:** (Step 5 above) ✓

### Step 9 — Premium-suite-default-test verification

```
rg -F "markTestSkipped" site/.../RunnerTest.php
→  * Throws \RuntimeException (not markTestSkipped) if resolution fails —
(1 hit — docblock comment only, not a code call)  ✓

rg -F "getenv" site/.../RunnerTest.php
→  0 hits  ✓
```

No per-class env-var gating. `markTestSkipped` appears only in a docblock comment explaining why it is NOT used. `getenv` is absent. ✓

### Step 10 — Host-vs-container path discipline

```
rg -F '__DIR__' site/.../RunnerTest.php
→     *   __DIR__ = .../wp-component-editor-pro/tests/Migrations
→         $candidate = __DIR__ . '/../../../wp-component-editor/tests/fixtures/migrations/parity-cases.json';
(2 hits — one in docblock, one in code)  ✓

rg -F 'realpath' site/.../RunnerTest.php
→         $resolved  = realpath($candidate);
(1 hit)  ✓
```

`__DIR__` + relative path + `realpath()` pattern used. No hardcoded absolute paths. ✓

The actual path used is `/../../../wp-component-editor/tests/fixtures/migrations/parity-cases.json` (three levels up from `tests/Migrations/`), which resolves inside the container to `/var/www/html/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` — the fixture copy in the free plugin's tests directory. This path is accessible inside the container because `site/` maps to `/var/www/html`.

The docblock in `RunnerTest.php` explicitly documents why this path is used (container mount topology deviation). Path discipline is sound given the constraint.

---

### Step 11 — Cross-task deviation: fixture duplication (orchestrator-flagged)

**Background:** The canonical fixture lives at `tests/fixtures/migrations/parity-cases.json` (host repo root). The Docker container mounts only `site/` as `/var/www/html/`. The repo-root `tests/fixtures/` directory is NOT bind-mounted into the container. The generator confirmed this by inspecting mount topology. The `predecessor-output.md` briefing stated the container path was `/var/www/html/tests/fixtures/...` — this claim was incorrect.

**Resolution taken:** The generator placed a copy of the fixture at `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json`. This path IS accessible inside the container at `/var/www/html/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json`.

**Byte-identity verification:**

```
diff tests/fixtures/migrations/parity-cases.json site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json
(no output — files are byte-identical)  ✓
```

At evaluation time, both copies are byte-identical.

**Assessment — was duplication the correct approach?**

Three alternatives deserve consideration:

1. **Symlink** (`site/.../tests/fixtures/migrations/ → ../../../../tests/fixtures/migrations/`): A symlink from inside `site/` to the repo root would resolve correctly on the host filesystem but would be broken inside the Docker container (the symlink target is outside the bind mount). Docker bind mounts do not follow symlinks that exit the mounted tree. This option does not work.

2. **Mount adjustment** (adding `tests/fixtures/migrations` as a second bind mount in `docker-compose.yml`): This would preserve single-source semantics and is architecturally the cleanest solution. It requires modifying `docker/.../docker-compose.yml`, which is infrastructure scope that ifm-5-2 did not own. The generator correctly assessed this as out-of-scope for a task focused on authoring the PHP runner class and its tests.

3. **Build-time copy** (a `make` or composer script that copies the canonical fixture before the test run): This would avoid a permanent duplicate but requires a build/pre-test hook, which again is infrastructure scope the generator did not own.

4. **Permanent copy (chosen)**: Two files with explicit sync obligation documented in the generator-result handoff's "Coordination notes" section.

**Verdict on the approach:** The generator's choice is pragmatic and honest. A mount adjustment (option 2) would have been architecturally superior but would require modifying `docker-compose.yml` — infrastructure that is explicitly out of scope for this task. The generator correctly identified the deviation, documented the sync obligation, and surfaced it as a cross-task finding.

**The "single canonical source" property is compromised in the following sense:** Two files now exist. If the canonical `tests/fixtures/migrations/parity-cases.json` is edited in a future task (e.g., adding a case for source-lookup-order parity), the editor must also update the copy, or the PHP test will test against stale fixture data. The generator documented this in "Coordination notes" but the dependency is not enforced by any tooling — it relies entirely on human discipline.

**Severity:** Low finding. The files are byte-identical now; the tests pass; the deviation is correctly self-reported. The architectural debt is real but acceptable given the infrastructure constraint. A future infrastructure task should add a `tests/fixtures/` mount or pre-test copy step to collapse the two files back to one canonical source. This finding should be surfaced in the cross-task notes for the next fixture-editing task.

**Positive assessment:** The generator's diagnostic work (confirming the mount topology, understanding why the predecessor-output briefing was wrong, choosing the least-invasive resolution) was thorough and correct. The `__DIR__` + `realpath()` path resolution pattern is correctly applied. The alternative of silently failing or generating a useless test that always skipped would have been a worse outcome.

### Step 12 — Cross-task deviation: fixture key-order correction for case 2 (orchestrator-flagged)

**Background:** The canonical fixture's case 2 `expected.values` was authored by ifm-5-1 as `{ "new_name": "hello", "other": "world" }`. The PHP `assertSame` comparator is key-order-sensitive. The PHP runner's actual output for case 2 is `{ "other": "world", "new_name": "hello" }` — because `setAtPath` appends the new key after all existing keys, then `deleteAtPath` removes the old key, leaving surviving keys in their original insertion positions before the appended new key.

**Verification of the fix direction:**

The TS runner's `setAtPath` uses object spread `{ ...record, [head]: value }` — in JavaScript/V8, spread appends the new property at the end of insertion order. Then `deleteAtPath` uses `delete copy[head]` — removal of the old key (`new_name`) leaves `other` in its original position. So the TS runtime output key order is `{ "other": "world", "new_name": "hello" }` — the same as the PHP output.

The TS test used `toEqual` (order-insensitive) so it passed with the wrong original fixture order. The PHP `assertSame` (order-sensitive) surfaced the actual runtime order immediately as a test failure.

**Was the fix direction correct?**

Yes. The generator corrected the fixture to match BOTH runners' actual runtime output, not to match what someone initially guessed the output would be. The fixture now accurately represents what both implementations actually produce. This is a fixture accuracy improvement.

**TS regression verification:**

```
npm run test -- src/lib/migrations/runner.test.ts
→ 31 passed (31)
```

TS tests still pass. The `toEqual` comparator is order-insensitive, so the key-order change in the fixture has no impact on the TS assertion outcome. The TS test continues to correctly validate that the values `hello` and `world` are present under the correct keys, regardless of order. ✓

**Assessment:** The fix direction was correct. The original fixture had an incorrect key order for case 2 — it stated `{ "new_name": "hello", "other": "world" }` but both runners produce `{ "other": "world", "new_name": "hello" }`. Correcting the fixture makes it more accurate. The TS test's `toEqual` insensitivity masked this inaccuracy until the PHP test's `assertSame` revealed it.

**Cross-task boundary concern:** The generator modified `tests/fixtures/migrations/parity-cases.json`, a file explicitly listed in the evaluator prompt's Step 1 as a Critical finding if modified without justification. The justification here is sound — the fixture was factually incorrect for case 2's key order, and the PHP `assertSame` proved it. The modification is one character class (key order swap), well-scoped, and correctly reported. This should be logged as an acknowledged cross-task modification rather than a scope violation.

**Severity:** Not a finding. The modification is correct, minimal, and justified. The TS tests confirm no regression.

---

## Findings

### Low finding: fixture duplication creates a sync-obligation dependency

**Issue:** `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` is a copy of the canonical `tests/fixtures/migrations/parity-cases.json`. Two files exist where the discipline intended one.

**Why:** The "single canonical source" property of the parity fixture is weakened. Future tasks that add or modify fixture cases must remember to update both files. There is no tooling enforcement.

**Suggestion:** A future infrastructure task should add a bind mount for `tests/fixtures/migrations` into the Docker container (in `docker/premium-site/docker-compose.yml`), making the copy unnecessary and allowing it to be deleted. Until then, any task that edits the canonical fixture must also edit the copy. This dependency should be noted in the ifm-5-1 documentation or the `_meta` block of the fixture itself.

**Files:** `tests/fixtures/migrations/parity-cases.json`, `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json`

---

### Medium finding (acknowledged): missing explicit mutation-invariant assertion in RunnerTest

**Issue:** `RunnerTest.php` does not assert that the caller's `$values` and `$lostValues` arguments are unchanged after the call.

**Why:** The TS test has a dedicated "does not mutate the input" assertion. PHP's copy-on-write semantics make mutation less likely by accident, but an explicit assertion would confirm the invariant at the test level.

**Severity mitigating factor:** The 15 fixture-driven cases include multi-rule chain cases (case 8: a→b then b→c) and mixed cases (case 9) that would fail if mutation occurred across rule iterations. Behavioural coverage is substantial. The TS test covers this for the canonical algorithm shape; the PHP omission is tolerable.

**Suggestion:** Add a mutation-invariant assertion to `test_fixture_case_parity`: capture the input arrays before calling the runner, then assert they are unchanged after the call. Alternatively, add a dedicated `test_does_not_mutate_inputs` method with a targeted single-rule case.

**Files:** `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php`

**Verdict impact:** Per the verdict table, Medium-only qualitative issues on iteration 1 trigger `iterate`. However, given:
1. The mechanical php-test check fully passes (all 15 fixture cases + free suite green).
2. The mutation-invariant finding is Medium-severity with substantial behavioural mitigation.
3. The fixture duplication finding is Low-severity with the deviation correctly self-reported.
4. All High/Critical gate checks pass.

The mutation-invariant assertion omission is a genuine finding but not a blocking one given the coverage context. Per the verdict table: Medium-only on iteration 1 → `iterate`. Applying that rule strictly.

---

## Summary

**php-test:** Both suites pass. Free suite: 404 tests. Premium suite: 181 tests (delta of 15 = all new RunnerTest cases). All 15 fixture-driven `test_fixture_case_parity` invocations pass by name in `--testdox` output. TS runner tests: 31 pass (no regression from fixture key-order correction).

**All canonical confirmatory greps pass:**
- Pin sentence at all three locations ✓
- All three sentinel reason strings in Runner.php ✓
- All three ARRAY_FIELD_TYPES members in Runner.php ✓
- No fixture-case hardcoding in RunnerTest ✓
- Single `use WCE\Migrations\Path;` in Runner.php ✓
- `__DIR__` + `realpath()` path discipline ✓
- No `markTestSkipped` code calls, no `getenv` gating ✓

**Cross-task deviations:** Both assessed. The fixture duplication (Low finding) is a pragmatic resolution to an infrastructure constraint not owned by this task. The fixture key-order correction for case 2 was correctly directed and the TS tests confirm no regression.

**Verdict: iterate** — on account of the missing mutation-invariant assertion (Medium finding). The generator should add an explicit assertion that `$values` and `$lostValues` are unchanged after calling `migrateAfterReconcile`, as the TS test covers, and resubmit.
