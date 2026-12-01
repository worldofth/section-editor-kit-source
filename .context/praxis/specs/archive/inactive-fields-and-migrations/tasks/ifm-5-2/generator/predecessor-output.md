# Predecessor Output — ifm-5-2

This file quotes the load-bearing output of completed dependencies. Read it before authoring the PHP runner or its PHPUnit test class. Treat the quotes as authoritative — do not paraphrase, do not infer alternative shapes.

## Dependency: ifm-5-1 — Shared parity fixture

### Fixture file location and shape

ifm-5-1 authored `tests/fixtures/migrations/parity-cases.json` (host repo root). The file lives at the project root, NOT inside either plugin's tree. From inside the Docker PHP container, the canonical path is `/var/www/html/tests/fixtures/migrations/parity-cases.json` (the repo root is mounted at `/var/www/html`).

The top-level shape:

```json
{
  "_meta": {
    "canonical_source": "tests/fixtures/migrations/parity-cases.json is the canonical source of truth for TS↔PHP migration runner parity; any drift is a finding.",
    "ts_consumer": "src/lib/migrations/runner.test.ts",
    "php_consumer": "site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php"
  },
  "cases": [
    { "name": "case 1 — ...", "input": { ... }, "expected": { ... } },
    ...  // 15 cases total, in order: 1, 2, 3, 4, 5, 6, 7a, 7b, 7c, 7d, 8, 9, 10, 11, 11b
  ]
}
```

Per case:

- `name` (string) — human-readable case identifier, e.g. `"case 1 — move from lostValues to a primitive field"`.
- `input.values` (associative array) — the `Record<string, Field>` passed as the first argument.
- `input.lostValues` (associative array) — the `Record<string, Field>` passed as the second argument.
- `input.fieldConfigs` (sequential array of associative arrays) — the `SectionConfigField[]` passed as the third argument. Each entry has at minimum `{handle, label, type}`; compound types include `fields` or `sections`.
- `input.migrations` (sequential array of associative arrays) — the `MigrationRule[]` passed as the fourth argument. Each rule is either `{from, to}` (move) or `{from, delete: true}` (delete).
- `expected.values` (associative array) — the post-transform `values`.
- `expected.lostValues` (associative array) — the post-transform `lostValues`.
- `expected.failures` (sequential array of associative arrays) — failures appended by the runner during this case. Each entry: `{sectionPath: <array>, rule: <rule object>, reason: <closed-enum string>}`.

### The canonical-source pin sentence

Quoted exactly — copy verbatim into the docblock at the top of `RunnerTest.php`:

> "tests/fixtures/migrations/parity-cases.json is the canonical source of truth for TS↔PHP migration runner parity; any drift is a finding."

The sentence already appears in two locations (the fixture's `_meta.canonical_source` and the TS test file's leading comment). RunnerTest.php is the third location, and the evaluator's confirmatory grep verifies all three.

### Loading the fixture in PHP

Use `json_decode(file_get_contents($path), true, 512, JSON_THROW_ON_ERROR)` to land the fixture as a nested associative array. The `true` flag is critical — without it, JSON objects land as `stdClass` instances and the `@dataProvider` test API expects plain arrays.

Path resolution from `RunnerTest.php`:

```php
private const FIXTURE_PATH = __DIR__ . '/../../../../../../tests/fixtures/migrations/parity-cases.json';
```

`__DIR__` resolves to `/var/www/html/web/app/plugins/wp-component-editor-pro/tests/Migrations`. Going up six levels lands at `/var/www/html`, then `+/tests/fixtures/...` lands at the canonical fixture path. Verify this resolution with `realpath()` at test setup time; if `realpath()` returns `false`, the path is wrong and the test must `markTestSkipped` with a clear error message (do NOT silently no-op).

Alternative path resolution (more robust if the directory depth ever shifts): use the WP test framework's `ABSPATH` constant — `dirname(ABSPATH, 4)` lands at `/var/www/html` since `ABSPATH` is typically `/var/www/html/wp/`. Pick whichever pattern matches existing premium tests; if no existing pattern fits, use the `__DIR__` form and explicitly verify `realpath()`.

## Dependency: ifm-1-2 — PHP Path utility

### Public API

The free plugin at `site/web/app/plugins/wp-component-editor/includes/Migrations/Path.php` exposes:

```php
namespace WCE\Migrations;

final class Path
{
    public static function pathToDotted(array $path): string;
    public static function dottedToPath(string $s): array;
}
```

Quoted from the implementation:

- `pathToDotted([])` returns `''`.
- `dottedToPath('')` returns `[]`.
- `dottedToPath('tabs.seo.meta_desc')` returns `['tabs', 'seo', 'meta_desc']` (all strings).
- `dottedToPath('fields.2.value')` returns `['fields', 2, 'value']` — note the integer `2`, coerced from the matching regex `/^(0|[1-9]\d*)$/`.
- `dottedToPath('.heading')` and `dottedToPath('heading.')` throw `\InvalidArgumentException`.

### Importing into the premium plugin

`use WCE\Migrations\Path;` from any `WCEPro\Migrations\Runner` source file. The free plugin's autoloader handles `WCE\` → `wp-component-editor/includes/`; the premium plugin's autoloader handles `WCEPro\` → `wp-component-editor-pro/includes/`. Both are registered before either plugin's PHP runs; in test environments, the WP test bootstrap loads both autoloaders before any test code runs.

The free→premium dependency direction is the documented design (assumption A4 in `spec.md`): premium reads free types and utilities directly without a hook contract. Phase 5 validates this dependency direction. If your implementation finds itself wanting to inject `Path` via a constructor or service container, that's a deviation — flag it. The static-method-call shape `Path::dottedToPath(...)` is the convention.

## Dependency: ifm-3-1 — TS migration runner (algorithm reference)

You do NOT consume ifm-3-1's TypeScript code as a runtime dependency — that's the TS-only side. But the PHP runner you author must mirror ifm-3-1's algorithm byte-for-byte at the output level. Below are the load-bearing algorithmic invariants quoted from `src/lib/migrations/runner.ts`.

### Signature (TS) — mirror in PHP

TypeScript:

```typescript
export function migrateAfterReconcile(
  values: Record<string, Field>,
  lostValues: Record<string, Field>,
  fieldConfigs: SectionConfigField[],
  migrations: MigrationRule[],
): { values: Record<string, Field>; lostValues: Record<string, Field> }
```

PHP equivalent (your deliverable):

```php
namespace WCEPro\Migrations;

final class Runner
{
    /**
     * @param array<string, mixed> $values
     * @param array<string, mixed> $lostValues
     * @param array<int, array<string, mixed>> $fieldConfigs
     * @param array<int, array<string, mixed>> $migrations
     * @return array{values: array<string, mixed>, lostValues: array<string, mixed>, failures: array<int, array<string, mixed>>}
     */
    public function migrateAfterReconcile(array $values, array $lostValues, array $fieldConfigs, array $migrations): array;
}
```

Note the PHP return shape includes `failures` as a third key. TypeScript surfaces failures via a module-level buffer (`failures.ts`); PHP has no equivalent module-level mechanism that lives between PHPUnit cases cleanly. Returning failures from the call site is the PHP-idiomatic shape and lets PHPUnit assert against `$result['failures']` directly. The fixture's `expected.failures` is read both by the TS test (after `drainFailures()`) and the PHP test (after extracting `$result['failures']`). Byte-equality between the two extracted arrays is the parity proof.

This is a known structural difference between the two implementations — both runners produce the same set of failures for the same input, but TS holds them in a side-channel and PHP returns them inline. Treat the return-shape difference as the canonical mapping, NOT a deviation.

### Algorithmic invariants (mirror exactly)

Quoted from `src/lib/migrations/runner.ts`:

1. **ARRAY_FIELD_TYPES** — `const ARRAY_FIELD_TYPES = new Set(['repeater', 'sections', 'children'])`. PHP equivalent: `private const ARRAY_FIELD_TYPES = ['repeater', 'sections', 'children']`. Membership check via `in_array($type, self::ARRAY_FIELD_TYPES, true)` (note the strict comparison flag — important to avoid `0 == 'repeater'` style coercion bugs).

2. **Source lookup order** — `lostValues` first, then `values`:

   ```typescript
   const lostResult = getAtPath(currentLostValues, fromPath)
   const valResult = lostResult.found ? { found: false as const } : getAtPath(currentValues, fromPath)
   ```

   In PHP: check `lostValues` for the path; if found, use it. Else check `values`; if found, use it. Else the rule is a no-op (`continue`). If a key exists in BOTH, the `lostValues` copy wins — `values` is left untouched.

3. **Tabs traversal — destination only**. Quoted from `resolveFieldConfig`:

   ```typescript
   if ((match.type === 'tabs' || match.type === 'tab') && 'fields' in match) {
     return resolveFieldConfig(tail, match.fields as SectionConfigField[])
   }
   return match
   ```

   For all non-`tabs`/`tab` types with remaining tail, return the matched config (NOT null). The caller then checks `ARRAY_FIELD_TYPES.has(destConfig.type)` — for `repeater`/`sections`/`children` this fires as `target-is-array`. This is the post-iter-2 contract from ifm-3-1; case 7d in the fixture exercises it.

4. **Source-missing is a no-op, not a failure**. When both `lostValues` lookup and `values` lookup return not-found, the rule is silently skipped (`continue` in TS; same in PHP). The `'source-missing'` sentinel in the closed enum exists but is not emitted by `migrateAfterReconcile` itself — it remains reserved for future use.

5. **Immutable inputs**. `migrateAfterReconcile` returns new arrays; it does NOT mutate either argument. In PHP, take a copy via `$currentValues = $values;` and `$currentLostValues = $lostValues;` at the start and operate on the copies. PHP's array-copy semantics (copy-on-write at the array level) means assignment is sufficient; you do not need `array_merge([], $values)`. Test by asserting that the caller's `$values` and `$lostValues` are unchanged after the call (a parity-equivalent of the TS test "does not mutate the input").

6. **Multi-segment path traversal**. For paths like `'tabs.seo.meta_desc'`, the runner traverses into nested associative arrays via private helpers `getNestedAtPath` / `setNestedAtPath` / `deleteNestedAtPath`. PHP mirror: implement structurally-equivalent private methods. Use `array_key_exists($key, $array)` to test presence (the explicit form — `isset($array[$key])` returns false for keys whose value is `null`, which would be incorrect here).

   The TS implementation copies parent objects on each level rather than mutating in place (`return { ...obj, [head]: updatedChild }`). PHP equivalent uses array assignment, which already copies semantically: `$copy = $obj; $copy[$head] = $updatedChild; return $copy;`.

7. **Move-rule branch**:

   ```typescript
   if ('to' in rule) {
     const toPath = dottedToPath(rule.to)
     const destConfig = resolveFieldConfig(toPath, fieldConfigs)
     if (!destConfig) {
       appendFailure({ sectionPath: [], rule, reason: 'target-missing' })
       continue
     }
     if (ARRAY_FIELD_TYPES.has(destConfig.type)) {
       appendFailure({ sectionPath: [], rule, reason: 'target-is-array' })
       continue
     }
     // Apply: write to destination, remove from source.
     currentValues = setAtPath(currentValues, toPath, sourceValue)
     if (inLost) {
       currentLostValues = deleteAtPath(currentLostValues, fromPath)
     } else {
       currentValues = deleteAtPath(currentValues, fromPath)
     }
   }
   ```

   PHP `array_key_exists('to', $rule)` is the test for the move branch. The `'to' in rule` JS shape is structurally equivalent.

8. **Delete-rule branch**:

   ```typescript
   } else {
     // Delete rule — remove source, no destination validation needed.
     if (inLost) {
       currentLostValues = deleteAtPath(currentLostValues, fromPath)
     } else {
       currentValues = deleteAtPath(currentValues, fromPath)
     }
   }
   ```

   PHP equivalent: `array_key_exists('delete', $rule) && $rule['delete'] === true`. The delete rule has no destination validation — no failure is emitted on missing destination because there is no destination.

### MigrationFailure shape (mirror exactly)

```typescript
type MigrationFailure = {
  sectionPath: Path
  rule: MigrationRule
  reason: 'target-missing' | 'target-is-array' | 'source-missing'
}
```

PHP equivalent emitted entry:

```php
[
    'sectionPath' => [],          // empty array for the current case enumeration
    'rule'        => $rule,       // the rule that failed, byte-identical to the input rule
    'reason'      => 'target-missing',  // or 'target-is-array' / 'source-missing'
]
```

The `sectionPath` field MUST be encoded as a JSON array `[]` when re-encoded via `json_encode`. In PHP, an empty array encodes as `[]` when it has no integer keys 0..N-1. Since `[]` literally has no keys, `json_encode([])` correctly emits `[]`. If the runner ever populates `sectionPath` non-empty, ensure the populated array's integer keys are 0..N-1 (sequential) so `json_encode` emits a JSON array, not a JSON object.

### ifm-3-1 deviations (verbatim)

Quoted from ifm-3-1's generator-result handoff:

> "Multi-segment path traversal for source/destination values. The prompt described the runner's path operations with an implication of top-level single-segment key access. The test requirement 11 ('move from `tabs.seo.meta_desc` to `tabs.seo.description` succeeds') requires that both the source lookup and the destination write handle multi-segment dotted paths against `Record<string, Field>`. Implementing only single-segment access would have made test 11 a structural no-op (source always missing → always a no-op, not a success). The deep immutable traversal helpers (`getNestedAtPath`, `setNestedAtPath`, `deleteNestedAtPath`) were added as private functions. No exported API changed."

> "Test case 11 split into 11 + 11b. The canonical test 11 uses a top-level orphaned key (`meta_desc` in lostValues) with a tabs-destination path to exercise `resolveFieldConfig` tab-branch traversal. An additional test 11b exercises the full round-trip where both source and destination are multi-segment nested paths."

The PHP runner must implement the same multi-segment helpers. The fixture's case 11 and case 11b exercise these helpers directly; without the PHP equivalents, both cases fail.

ifm-3-1 iter-2 fix (verbatim):

> "Changed the terminal case for non-traversable types with a remaining tail from `return null` to `return match`. Previously, when the path had remaining segments and the current match was not a `tabs`/`tab` type, the function returned `null`. Now it returns the matched field config (e.g., the repeater itself), so the caller's `ARRAY_FIELD_TYPES.has(destConfig.type)` check fires correctly as `target-is-array`."

The PHP `resolveFieldConfig` equivalent must implement the same return-match-not-null contract. Case 7d in the fixture is the proof.

## Existing premium-plugin shape references

Read these existing files to absorb the project's premium-PHP conventions:

- **`site/web/app/plugins/wp-component-editor-pro/includes/SectionWalker.php`** — pure-PHP tree-walker for `_wce_data`. Demonstrates the namespace convention (`WCEPro`), the typed-array docblock style, the no-WordPress-dependencies discipline.
- **`site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php`** — a focused single-purpose premium class. Mirrors the constructor-less / instance-method shape that fits PHPUnit's setUp-per-test model. Note the namespace `WCEPro` (not `WCEPro\Whatever` — top-level inside `includes/`).
- **`site/web/app/plugins/wp-component-editor-pro/tests/UsageIndexerTest.php`** — the PHPUnit test pattern for premium classes. Extends `WP_UnitTestCase`. Demonstrates `setUp`/`tearDown` discipline for state isolation.
- **`site/web/app/plugins/wp-component-editor-pro/tests/SectionWalkerTest.php`** — pure-PHP test (no WordPress dependencies); demonstrates the cleanest test pattern for utility classes that don't need WP globals.

For RunnerTest, follow the SectionWalkerTest shape — the runner does not need WordPress globals (no posts, no meta, no hooks), so a pure-PHP PHPUnit class extending `\WP_UnitTestCase` (for fixture loading + standard PHPUnit machinery) is the right fit.

## Makefile + bootstrap context

`make test` runs both PHPUnit suites unconditionally:

```bash
# from Makefile target `test`:
cd /var/www/html/web/app/plugins/wp-component-editor && \
  echo "[make test] Running free-plugin suite..." && \
  vendor/bin/phpunit && \
  echo "[make test] Running premium-plugin suite..." && \
  if [ -d "../wp-component-editor-pro/tests" ]; then \
    WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php ../wp-component-editor-pro/tests; \
  else \
    echo "[make test] Premium test directory not found — skipping premium suite."; \
  fi
```

Key points:

- The premium suite uses the FREE plugin's bootstrap (`tests/bootstrap.php` is the free-plugin one), with `WP_TESTS_LOAD_WPCE_PRO=1` exported to enable the premium plugin loader.
- The premium suite's test paths are `../wp-component-editor-pro/tests` — recursive discovery, subdirectory `Migrations/` will be picked up by default phpunit configuration (the discovery uses `suffix="Test.php"` recursive). The new `RunnerTest.php` lands at `../wp-component-editor-pro/tests/Migrations/RunnerTest.php` and is discovered automatically.

The free-plugin's `phpunit.xml.dist` controls discovery for the free suite; the premium suite uses ad-hoc invocation. Confirm during implementation by running `--list-tests` after writing `RunnerTest.php` (see evaluator prompt's PHPUnit named-test verification section).

`premium-suite-default-test` lesson (load-bearing): if any env-var gating is needed beyond `WP_TESTS_LOAD_WPCE_PRO=1` for RunnerTest to run, that gating itself is a finding. The test class must show up in `make test` output by default.
