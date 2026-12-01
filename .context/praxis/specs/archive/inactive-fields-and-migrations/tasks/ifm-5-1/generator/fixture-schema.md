# Fixture Schema — tests/fixtures/migrations/parity-cases.json

This file specifies the JSON shape of the canonical parity fixture. The fixture is read byte-identically by both the TS test suite (this task) and the PHP test suite (ifm-5-2). Any drift between the two readers is a CI failure, by design.

## Top-level shape

```json
{
  "_meta": {
    "canonical_source": "tests/fixtures/migrations/parity-cases.json is the canonical source of truth for TS↔PHP migration runner parity; any drift is a finding.",
    "ts_consumer": "src/lib/migrations/runner.test.ts",
    "php_consumer": "site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php"
  },
  "cases": [
    { "name": "...", "input": { ... }, "expected": { ... } }
  ]
}
```

The `_meta` block carries the canonical-source pin sentence enabling the evaluator's confirmatory grep (`cross-source-schema-parity` lesson's three-layered defence). The TS test file must reference this sentence in a comment block at the top of the new parameterised describe block; the PHP test file (ifm-5-2) must do the same. The evaluator greps all three locations.

## Per-case shape

```json
{
  "name": "case 1 — move from lostValues to a primitive field",
  "input": {
    "values": { "existing": "keep" },
    "lostValues": { "heading": "old heading" },
    "fieldConfigs": [
      { "handle": "title",    "label": "title",    "type": "text" },
      { "handle": "existing", "label": "existing", "type": "text" }
    ],
    "migrations": [
      { "from": "heading", "to": "title" }
    ]
  },
  "expected": {
    "values":     { "existing": "keep", "title": "old heading" },
    "lostValues": {},
    "failures": []
  }
}
```

### Required keys per case

- **`name`** (string, required) — human-readable case identifier. Should mirror the ifm-3-1 enumeration: `"case 1 — ..."`, `"case 7d — ..."`, `"case 11b — ..."`. The PHP test uses this as its `@dataProvider` key for `--testdox` output legibility.
- **`input.values`** (object, required) — the `Record<string, Field>` passed as the first argument to `migrateAfterReconcile`.
- **`input.lostValues`** (object, required) — the `Record<string, Field>` passed as the second argument.
- **`input.fieldConfigs`** (array of objects, required) — the `SectionConfigField[]` passed as the third argument. Each entry is `{handle, label, type}` for primitive fields, with extra `fields` / `sections` keys for compound types as specified in `predecessor-output.md`.
- **`input.migrations`** (array of objects, required) — the `MigrationRule[]` passed as the fourth argument. Each rule is either `{from, to}` (move) or `{from, delete: true}` (delete).
- **`expected.values`** (object, required) — the `values` returned from `migrateAfterReconcile`.
- **`expected.lostValues`** (object, required) — the `lostValues` returned from `migrateAfterReconcile`.
- **`expected.failures`** (array of objects, required) — the result of calling `drainFailures()` immediately after `migrateAfterReconcile` returns. Each entry has the shape `{sectionPath: Path, rule: MigrationRule, reason: 'target-missing' | 'target-is-array' | 'source-missing'}`. An empty array is the no-failure case.

### Failure-record shape (load-bearing)

```json
{
  "sectionPath": [],
  "rule": { "from": "heading", "to": "ghost" },
  "reason": "target-missing"
}
```

The `sectionPath` is always the empty array `[]` for the current case enumeration — the runner does not surface section-path context yet (the per-section integration arrives in a later phase). All current `migrateAfterReconcile` failures originate at the top-level so `sectionPath` is `[]`.

The `reason` field is one of three exact strings: `'target-missing'`, `'target-is-array'`, `'source-missing'`. No other values are valid. The PHP runner emits the same three sentinels — drift on these strings is a parity failure.

## Field-config minimal shapes (JSON)

Inline the same minimal shapes that `runner.test.ts` uses, encoded as JSON literals:

```json
// textField('title')
{ "handle": "title", "label": "title", "type": "text" }

// repeaterField('items')
{ "handle": "items", "label": "items", "type": "repeater", "fields": [] }

// sectionsField('content')
{ "handle": "content", "label": "content", "type": "sections", "sections": [] }

// childrenField('nested')
{ "handle": "nested", "label": "nested", "type": "children" }

// tabsField('tabs', 'seo', [textField('meta_desc'), textField('description')])
{
  "handle": "tabs",
  "label": "tabs",
  "type": "tabs",
  "fields": [
    {
      "handle": "seo",
      "label": "seo",
      "type": "tab",
      "fields": [
        { "handle": "meta_desc",   "label": "meta_desc",   "type": "text" },
        { "handle": "description", "label": "description", "type": "text" }
      ]
    }
  ]
}
```

For case 7d (compound path into a repeater), `repeaterField` must include the nested `fields: [{handle: 'title', label: 'title', type: 'text'}]` rather than the empty `fields: []` used in 7a — this matches the test 7d setup in `runner.test.ts`.

## The 15 cases — concrete inputs and expected outputs

The fixture MUST include all 15 cases in this exact enumeration order. The order matters for `--testdox` output legibility and for cross-reference with `predecessor-output.md`.

Cases 1, 2, 3, 4, 5, 10 — primitive moves and deletes with no failures.
Cases 6, 7a, 7b, 7c, 7d, 9 — failures (one or more entries in `expected.failures`).
Case 7d — the compound-path case; `migrations: [{from: 'heading', to: 'items.title'}]` with `fieldConfigs: [{handle: 'items', type: 'repeater', fields: [{handle: 'title', label: 'title', type: 'text'}]}]`; `expected.lostValues: {heading: 'hello'}` (source remains because the rule failed); `expected.failures: [{sectionPath: [], rule: {from: 'heading', to: 'items.title'}, reason: 'target-is-array'}]`.
Case 8 — multi-rule chain; `migrations: [{from: 'a', to: 'b'}, {from: 'b', to: 'c'}]`; both apply in order, end state `{c: <value>}`.
Cases 11 and 11b — tabs traversal.

Read each case's exact input/expected from `runner.test.ts` (the file is in the working tree). Encode each case as a JSON object with the schema above. Do NOT paraphrase from the test file — copy the values byte-identically.

## Validation gates

After writing the fixture file:

1. `cat tests/fixtures/migrations/parity-cases.json | jq '.cases | length'` must equal `15`.
2. `cat tests/fixtures/migrations/parity-cases.json | jq '.cases | map(.name)'` must enumerate the 15 case names in the order above.
3. `cat tests/fixtures/migrations/parity-cases.json | jq '._meta.canonical_source'` must contain the canonical-source pin sentence verbatim.
4. The TS test extension imports the fixture and asserts each case via `it.each(fixture.cases)`. Run the extended test file (`npm run test -- src/lib/migrations/runner.test.ts`) and confirm 15 new fixture-driven cases pass.

The PHP-side gate runs in ifm-5-2. This task's `php-test` validation is intentionally omitted because no PHP code is touched here.
