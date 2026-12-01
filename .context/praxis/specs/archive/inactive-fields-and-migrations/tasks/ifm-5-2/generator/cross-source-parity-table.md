# Cross-Source Schema Parity Directive — Phase 5 (PHP side)

This directive codifies the byte-identical surfaces between the TypeScript and PHP implementations of the migration runner. The fixture file authored in ifm-5-1 is the canonical pin; this task's PHP runner consumes the same file. Any drift between the two readers is a CI failure.

The discipline below mirrors the `cross-source-schema-parity` lesson's three-layered defence: **(1) prompt directive enumerates the parity surfaces; (2) static-context file (this one) quotes the canonical text verbatim; (3) evaluator runs confirmatory grep at validation time**.

## The canonical-source pin sentence

Quoted exactly — copy verbatim into the docblock at the top of the `RunnerTest` class:

> "tests/fixtures/migrations/parity-cases.json is the canonical source of truth for TS↔PHP migration runner parity; any drift is a finding."

Locations:

1. **`tests/fixtures/migrations/parity-cases.json`** — inside the top-level `_meta.canonical_source` field (a JSON string). Already populated by ifm-5-1.
2. **`src/lib/migrations/runner.test.ts`** — inside a comment block above the new fixture-driven `describe` block. Already populated by ifm-5-1.
3. **`site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php`** — inside a docblock at the top of the new test class. **This is your responsibility to add in this task.** The evaluator's confirmatory grep verifies all three.

Suggested PHP docblock format:

```php
/**
 * Tests for WCEPro\Migrations\Runner — the PHP migration runner.
 *
 * tests/fixtures/migrations/parity-cases.json is the canonical source of truth
 * for TS↔PHP migration runner parity; any drift is a finding.
 *
 * The fixture file is read by both this PHPUnit class and
 * src/lib/migrations/runner.test.ts. Both must assert byte-identical output
 * for every fixture case; any divergence is a parity failure.
 */
final class RunnerTest extends \WP_UnitTestCase
```

The sentence must appear verbatim, including the `↔` character (U+2194 LEFT RIGHT ARROW). The evaluator runs `rg -F` (literal string match) — drift on punctuation or word order is a finding.

## Byte-identical surfaces

### 1. Rule shape

```json
// Move rule
{ "from": "<dotted-path>", "to": "<dotted-path>" }

// Delete rule
{ "from": "<dotted-path>", "delete": true }
```

In PHP, after `json_decode($json, true)`:

```php
// Move rule
['from' => '<dotted-path>', 'to' => '<dotted-path>']

// Delete rule
['from' => '<dotted-path>', 'delete' => true]
```

To discriminate move vs delete inside the runner: `array_key_exists('to', $rule)` is the move predicate; `array_key_exists('delete', $rule) && $rule['delete'] === true` is the delete predicate. Mutually exclusive by JSON-schema design.

### 2. Path-segment encoding

```
Path = (string | number)[]
```

PHP after `json_decode($json, true)`:

```php
array<int, int|string>  // PHP sequential array of mixed int|string segments
```

The fixture encodes path segments as JSON integers when the segment is `0` or `[1-9]\d*`, otherwise as JSON strings. After `json_decode`, PHP lands integers as `int` and strings as `string`. The integer-segment contract is **load-bearing** even though the current 15-case enumeration doesn't exercise it directly (no migration's `from`/`to` paths contain numeric segments, and all `sectionPath` are empty arrays). Future fixture expansions may add numeric segments.

When the PHP runner calls `WCE\Migrations\Path::dottedToPath($dotted)`, the returned array's int-vs-string typing is the contract that lets the runner's nested-path helpers correctly key into associative vs sequential arrays. Do NOT manually re-coerce after the call.

### 3. Transform-effect shape

For each fixture case, `Runner::migrateAfterReconcile($input)` must produce:

- A `values` array byte-identical to `expected.values`.
- A `lostValues` array byte-identical to `expected.lostValues`.
- A `failures` array byte-identical to `expected.failures`.

**PHP-specific encoding rules to honour for parity:**

- **Empty arrays as JSON `[]` not `{}`**: PHP's `json_encode([])` emits `[]`; `json_encode(new stdClass)` emits `{}`. The fixture asserts `expected.lostValues: {}` (associative array → JSON object) and `expected.failures: []` (sequential array → JSON array). The PHP test must NOT re-encode the runner's output through JSON for comparison — instead compare PHP arrays directly with `assertSame` (strict equality, preserves array-type distinction) against the JSON-decoded `expected.*` values.

  Subtle gotcha: PHP's `json_decode('{}', true)` returns `[]` (an empty PHP array with no keys), and `json_decode('[]', true)` also returns `[]`. The two decode to the same PHP runtime value! So PHP cannot distinguish "JSON object" from "JSON array" once decoded into native arrays. This means the parity assertion can only verify:
  
  1. The PHP runner produces an empty array (which works for both `expected.lostValues: {}` and `expected.failures: []`).
  2. When non-empty, the array has the right keys (associative for values/lostValues; sequential 0..N-1 for fieldConfigs/migrations/failures).
  
  Empty-array shape distinction is unenforceable at the PHP-comparison level. Add a docblock note in the test class explaining this — it's a known limitation, not a bug.

- **Associative-vs-sequential distinction (when non-empty)**: `values` and `lostValues` are always associative (keyed by handle); `fieldConfigs`, `migrations`, and `failures` are always sequential. The PHP runner must preserve this. For sequential arrays, build them via `$result[] = $entry` (or `array_push($result, $entry)`) to ensure integer-keyed 0..N-1 ordering survives later `json_encode` round-trips.

### 4. Failure-record shape

```json
{
  "sectionPath": [],
  "rule": { "from": "...", "to": "..." },
  "reason": "target-missing"
}
```

PHP:

```php
[
    'sectionPath' => [],
    'rule'        => ['from' => '...', 'to' => '...'],
    'reason'      => 'target-missing',
]
```

Field-key order is not semantically significant in PHP arrays (PHP preserves insertion order; the comparison is by key/value pair, not by order). Match the JSON fixture's key order for readability but do not over-engineer for it.

The `rule` field MUST be a deep copy of the input rule, byte-identical. Do NOT add fields (e.g., `_id`, `__source`) — only `from` + `to` (or `from` + `delete`) appear.

### 5. Sentinel `reason` strings

Closed enum, three values:

- `'target-missing'`
- `'target-is-array'`
- `'source-missing'`

The PHP runner emits only these three strings. **The evaluator runs:**

```bash
cd /data/projects/wp-component-editor/ && rg -F "'target-missing'" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
cd /data/projects/wp-component-editor/ && rg -F "'target-is-array'" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
cd /data/projects/wp-component-editor/ && rg -F "'source-missing'" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
```

Each must return a hit (note: `'source-missing'` is in the closed enum but not emitted by `migrateAfterReconcile` — it must still appear as a class constant or in a docblock comment so the closed-enum is visible from the PHP source). The TS side has all three as string-literal types in `failures.ts`; PHP mirrors by declaring them as class constants:

```php
final class Runner
{
    public const REASON_TARGET_MISSING  = 'target-missing';
    public const REASON_TARGET_IS_ARRAY = 'target-is-array';
    public const REASON_SOURCE_MISSING  = 'source-missing';
    // ...
}
```

This makes the closed enum explicit and grep-friendly. The evaluator's confirmatory grep passes; future readers see the contract at one place.

### 6. ARRAY_FIELD_TYPES set

TypeScript:

```typescript
const ARRAY_FIELD_TYPES = new Set(['repeater', 'sections', 'children'])
```

PHP equivalent:

```php
private const ARRAY_FIELD_TYPES = ['repeater', 'sections', 'children'];

// Membership check (use STRICT comparison to avoid PHP's loose coercion):
in_array($type, self::ARRAY_FIELD_TYPES, true)
```

The strict comparison flag (`true` as third argument) is critical — without it, an integer `0` would match the string `'0'` and other type-coercion bugs surface. The TS `Set.has()` is already strict; the PHP `in_array` strict flag is the equivalent.

Three strings; no more, no fewer. The evaluator greps for each:

```bash
cd /data/projects/wp-component-editor/ && rg -F "'repeater'" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
cd /data/projects/wp-component-editor/ && rg -F "'sections'" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
cd /data/projects/wp-component-editor/ && rg -F "'children'" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
```

### 7. Source lookup order

`lostValues` first, then `values`. Both runners must encode this order identically. In PHP:

```php
$inLost = $this->pathExists($currentLostValues, $fromPath);
if ($inLost) {
    $sourceValue = $this->getAtPath($currentLostValues, $fromPath);
} elseif ($this->pathExists($currentValues, $fromPath)) {
    $sourceValue = $this->getAtPath($currentValues, $fromPath);
} else {
    continue; // source-missing → no-op
}
```

A drift here (PHP checks `values` first) is silent across most current cases but fails any case where the same key exists in both stores. The current 15-case fixture does NOT explicitly exercise this — flag this gap in the task-creation-result for downstream tightening.

### 8. Tabs traversal — destination only

`resolveFieldConfig` traverses `tabs` and `tab` typed field-configs to resolve deeper destination paths. All other types stop at the matched config so the caller's `ARRAY_FIELD_TYPES` check fires correctly for compound paths.

```php
private function resolveFieldConfig(array $path, array $fieldConfigs): ?array
{
    if (count($path) === 0) {
        return null;
    }
    $head = array_shift($path);
    $tail = $path;
    if (!is_string($head)) {
        return null;
    }
    $match = null;
    foreach ($fieldConfigs as $f) {
        if (($f['handle'] ?? null) === $head) {
            $match = $f;
            break;
        }
    }
    if ($match === null) {
        return null;
    }
    if (count($tail) === 0) {
        return $match;
    }
    if (in_array($match['type'] ?? '', ['tabs', 'tab'], true) && isset($match['fields'])) {
        return $this->resolveFieldConfig($tail, $match['fields']);
    }
    return $match;  // POST-ITER-2 CONTRACT: return match, not null
}
```

The `return $match` (not `return null`) on the final line is the post-iter-2 fix from ifm-3-1. Case 7d in the fixture depends on it.

## Evaluator confirmatory grep checklist

The evaluator must run these greps as part of the qualitative review and confirm each passes:

```bash
# 1. Canonical-source pin sentence appears in the PHP test file
cd /data/projects/wp-component-editor/ && rg -F 'is the canonical source of truth for TS↔PHP migration runner parity' site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php
# expected: 1 hit

# 2. Canonical-source pin sentence still appears in the fixture (regression check)
cd /data/projects/wp-component-editor/ && rg -F 'is the canonical source of truth for TS↔PHP migration runner parity' tests/fixtures/migrations/parity-cases.json
# expected: 1 hit

# 3. Canonical-source pin sentence still appears in the TS test (regression check)
cd /data/projects/wp-component-editor/ && rg -F 'is the canonical source of truth for TS↔PHP migration runner parity' src/lib/migrations/runner.test.ts
# expected: 1 hit

# 4. Three sentinel reason strings appear in the PHP runner
cd /data/projects/wp-component-editor/ && rg -F "'target-missing'" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
cd /data/projects/wp-component-editor/ && rg -F "'target-is-array'" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
cd /data/projects/wp-component-editor/ && rg -F "'source-missing'" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
# expected: each has at least 1 hit

# 5. ARRAY_FIELD_TYPES set members appear in the PHP runner
cd /data/projects/wp-component-editor/ && rg -F "'repeater'" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
cd /data/projects/wp-component-editor/ && rg -F "'sections'" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
cd /data/projects/wp-component-editor/ && rg -F "'children'" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
# expected: each has at least 1 hit

# 6. No PHP-side fixture case duplication (the fixture is the single source)
cd /data/projects/wp-component-editor/ && rg -F 'case 1 — move from lostValues to a primitive field' site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php
# expected: 0 hits — RunnerTest reads case names from the fixture, does not hardcode them

# 7. No drift on the reason strings — PHP runner emits only the closed enum
cd /data/projects/wp-component-editor/ && rg -F "'reason'" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
# verify each hit's surrounding string literal is one of the three closed-enum values
```

Hit 1 is the third-location anchor — the cross-task parity proof. Hits 2 and 3 are regression checks (if either fails, ifm-5-1's discipline was broken; flag for re-review of ifm-5-1 rather than fixing here). Hits 4 and 5 are the closed-enum membership proof. Hit 6 is the single-source-of-truth proof — the PHP test must read the fixture, not hardcode cases. Hit 7 is the drift-prevention check.

## Why this discipline is load-bearing

Phase 5's entire risk profile is silent parity drift between TS and PHP. Without the three-layered defence:

- A typo in a PHP sentinel (`'target_missing'` underscored instead of `'target-missing'` hyphenated) ships green if the PHPUnit test's fixture-driven assertion compares `$result['failures'][0]['reason']` against `$expected['failures'][0]['reason']` — both would read the same fixture, both would compare equal. But the TS side asserts against the SAME fixture; if the fixture is correct and the PHP runner emits `'target_missing'`, the PHP test fails. The defence works.
- A drift in `ARRAY_FIELD_TYPES` (PHP misses `'children'`) ships green on the TS side and the PHP side's case 7c fires the wrong failure (`target-missing` instead of `target-is-array`) — the PHP test fails immediately because the expected failure record's `reason` field diverges.
- A drift in source lookup order is NOT caught by the current 15-case fixture (no case has the same key in both stores). Document this gap in the task-creation-result; downstream tightening should add a case for it.
- A drift in case-name enumeration order is caught by the evaluator's enumeration check.

Apply the discipline rigorously. The fixture is the most important artefact in Phase 5; the PHP runner's job is to honour it byte-for-byte.
