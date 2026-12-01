# Cross-Source Schema Parity Directive — Phase 5

This directive codifies the byte-identical surfaces between the TypeScript and PHP implementations of the migration runner. The fixture file authored in ifm-5-1 is the canonical pin; ifm-5-2's PHP runner consumes the same file. Any drift between the two readers is a CI failure.

The discipline below mirrors the `cross-source-schema-parity` lesson's three-layered defence: **(1) prompt directive enumerates the parity surfaces; (2) static-context file (this one) quotes the canonical text verbatim; (3) evaluator runs confirmatory grep at validation time**.

## The canonical-source pin sentence

Quoted exactly — this exact sentence must appear in three locations:

> "tests/fixtures/migrations/parity-cases.json is the canonical source of truth for TS↔PHP migration runner parity; any drift is a finding."

Locations:

1. **`tests/fixtures/migrations/parity-cases.json`** — inside the top-level `_meta.canonical_source` field (a JSON string).
2. **`src/lib/migrations/runner.test.ts`** — inside a comment block immediately above the new fixture-driven `describe` block. Plain prose; no JSON encoding. The evaluator greps for the sentence here.
3. **`site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php`** — inside a docblock at the top of the new fixture-driven test class. Plain prose; no JSON encoding. (This is authored in ifm-5-2, not in ifm-5-1; flagged here as the third location for cross-task continuity.)

The evaluator confirms by running `rg -F` against each location and confirming a hit. Drift on punctuation or word order is a finding — copy the sentence verbatim.

## Byte-identical surfaces

The following surfaces must agree byte-for-byte between TS and PHP. The fixture file is the contract; both readers honour it.

### 1. Rule shape

```json
// Move rule
{ "from": "<dotted-path>", "to": "<dotted-path>" }

// Delete rule
{ "from": "<dotted-path>", "delete": true }
```

Constraints:
- `from` and `to` are dotted-path strings; segments separated by `.`.
- `delete` is the literal boolean `true` when present; mutually exclusive with `to`.
- JSON decodes identically in both languages: `json_decode($json, true)` in PHP lands `{from: '...', delete: true}` with `delete` as PHP `true`. The TS side parses to `{from: '...', delete: true}` with `delete` as JS `true`.

### 2. Path-segment encoding

Quoted from ifm-1-2's `Path` discipline:

> "Segments matching `/^(0|[1-9]\d*)$/` are coerced to int; all others remain string."

The fixture encodes path arrays as JSON arrays of mixed `int|string`. TS lands them as `(string | number)[]` via JSON.parse; PHP lands them as `array<int|string>` via `json_decode`. Both must agree on which segments are integers and which are strings. For the current 15-case enumeration, all migration `from`/`to` paths are dotted handle-strings (no numeric segments), and failure records carry `sectionPath: []`, so the integer-segment contract is not exercised yet — but the fixture's JSON encoding must respect it for future expansion.

### 3. Transform-effect shape

Given `(values, lostValues, fieldConfigs, migrations)` as input, the runner produces `{values, lostValues}` as output AND appends zero or more `MigrationFailure` entries to its failure buffer. Both languages must agree on:

- The post-transform `values` object — keys and values byte-identical.
- The post-transform `lostValues` object — keys and values byte-identical.
- The failures array — exactly the same length, with each entry byte-identical in field order and field values.

PHP-specific encoding rules to honour for parity:

- **Empty arrays as JSON `[]` not `{}`**: PHP's `json_encode([])` emits `[]`; `json_encode(new stdClass)` emits `{}`. The runner's empty `failures` output must encode as `[]`. The empty `lostValues` (case 1's expected output) must encode as `{}` (associative array, no integer keys). The fixture asserts `expected.lostValues: {}` and `expected.failures: []` — the PHP test must compare against these JSON shapes after re-encoding the PHP runner's output.

- **Associative-vs-sequential array distinction**: PHP arrays double as both maps (`{handle: value}`) and lists (`[0 => v0, 1 => v1]`). The fixture's `values` and `lostValues` are always associative (keyed by handle); `fieldConfigs` and `migrations` and `failures` are always sequential. The PHP runner must preserve this on round-trip — `json_encode` will detect the shape from the keys (sequential 0..N-1 → JSON array; anything else → JSON object). Test cases that construct values/lostValues with handles starting at `0` are a parity hazard; the fixture's case enumeration intentionally avoids numeric-keyed objects.

### 4. Failure-record shape

```json
{
  "sectionPath": [],
  "rule": { "from": "...", "to": "..." },
  "reason": "target-missing"
}
```

Field order: `sectionPath`, `rule`, `reason`. JSON object key ordering is not semantically significant, but the fixture file should write the keys in this order for consistency, and the PHP runner's emitted failures should re-encode to the same key order if a string-level diff is performed (the test layer compares decoded structures, not raw strings, so this is style not contract).

### 5. Sentinel `reason` strings

Closed enum, three values:

- `'target-missing'`
- `'target-is-array'`
- `'source-missing'`

No other values are emitted by either runner. PHP must use the same hyphenated strings, not underscored variants. The evaluator can confirm by `rg -F "'target-missing'"`, `rg -F "'target-is-array'"`, `rg -F "'source-missing'"` against the PHP source (in ifm-5-2 review) and assert each appears as a string literal.

### 6. ARRAY_FIELD_TYPES set

```typescript
const ARRAY_FIELD_TYPES = new Set(['repeater', 'sections', 'children'])
```

PHP must use the same three strings in the same set semantics (membership check, not order). The byte-level surface is the three literal strings. Drift here means a PHP runner could miss `'children'` (or invent a fourth type) and ship parity failures for case 7c — which would surface immediately in the fixture-driven test.

### 7. Source lookup order

`lostValues` first, then `values`. Both runners must encode this order identically. If a key exists in both, the lostValues copy wins and the values copy is left untouched. This is exercised implicitly across the case enumeration but no single case isolates the order — the fixture's test 8 (multi-rule chain) and tests 1 vs 2 (lostValues-source vs values-source) together cover it.

### 8. Tabs traversal — destination only

`resolveFieldConfig` traverses `tabs` and `tab` typed field-configs to resolve deeper destination paths. All other types stop at the match so `ARRAY_FIELD_TYPES` checks fire correctly for compound paths (case 7d). PHP must mirror exactly this rule. The fixture's case 11 exercises positive tabs traversal; case 7d exercises the non-traversal stop-and-fire rule.

## Evaluator confirmatory grep checklist

The evaluator must run these greps as part of the qualitative review and confirm each:

```bash
# 1. Canonical-source pin sentence appears in the fixture
cd /data/projects/wp-component-editor/ && rg -F 'is the canonical source of truth for TS↔PHP migration runner parity' tests/fixtures/migrations/parity-cases.json

# 2. Canonical-source pin sentence appears in the TS test file
cd /data/projects/wp-component-editor/ && rg -F 'is the canonical source of truth for TS↔PHP migration runner parity' src/lib/migrations/runner.test.ts

# 3. Fixture exposes 15 cases
cd /data/projects/wp-component-editor/ && jq '.cases | length' tests/fixtures/migrations/parity-cases.json
# expected: 15

# 4. Case-name enumeration matches the 15-case order
cd /data/projects/wp-component-editor/ && jq -r '.cases | map(.name) | .[]' tests/fixtures/migrations/parity-cases.json

# 5. Every sentinel reason string is one of the three valid values
cd /data/projects/wp-component-editor/ && jq -r '.cases | map(.expected.failures[]?.reason) | unique | .[]' tests/fixtures/migrations/parity-cases.json
# expected: any subset of ['target-missing', 'target-is-array', 'source-missing']

# 6. No other reason strings appear in the fixture
cd /data/projects/wp-component-editor/ && rg -F '"reason":' tests/fixtures/migrations/parity-cases.json | rg -v -F '"target-missing"|"target-is-array"|"source-missing"'
# expected: zero hits
```

Hits 1 and 2 must both succeed (one match each). Hit 3 must return 15. Hit 4 must enumerate the cases in the order the schema document specifies. Hit 5 must contain only sentinels from the closed enum. Hit 6 must return zero lines.

These confirmatory greps are the third layer of the three-layered defence and are non-optional.

## Why this discipline is load-bearing

The fixture file is small (kilobytes), but it is the contract that holds TS and PHP runner behaviour byte-identical. Without the three-layered defence:

- A typo in a PHP sentinel (`'target_missing'` vs `'target-missing'`) ships green on the PHP side (the failure-case fires) but fails the cross-source assertion in `runner.test.ts` — except the TS test only reads the JSON fixture's `expected.failures[].reason`, so a typo on the PHP side wouldn't be caught here. The defence is the PHP test (ifm-5-2) reading the same fixture and asserting against PHP's emitted output. If both sides use the same fixture and both pass, the parity holds.
- A drift in `ARRAY_FIELD_TYPES` (PHP misses `'children'`) ships green on the TS side and the PHP side's test 7c fires the wrong failure (`target-missing` instead of `target-is-array`) — the PHP test fails immediately.
- A drift in source lookup order (PHP checks `values` first) ships green on most cases but fails case 1 (the source is in `lostValues`; if PHP checks `values` first it finds nothing there but then DOES find it in lostValues — still works) or case 4 (delete from values; if PHP checks lostValues first it finds nothing and falls through to values — still works). The lookup-order drift is NOT caught by the current 15-case fixture; a future case where the same key exists in BOTH lostValues and values would expose it. Document this gap in the task-creation-result.

Apply the discipline rigorously. The fixture is the most important artefact in Phase 5; everything else hangs off it.
