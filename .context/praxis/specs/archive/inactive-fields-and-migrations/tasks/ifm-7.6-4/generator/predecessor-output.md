# Predecessor output briefing — ifm-7.6-4

## ifm-3-1 — Runner contract

`migrateAfterReconcile(values, lostValues, fieldConfigs, migrations, sectionPath?: Path): { values, lostValues, failures }` in `src/lib/migrations/runner.ts`.

Per-rule processing flow:

1. Look up `lostValues[rule.from]` (or the dotted-path equivalent via `getNestedAtPath`)
2. If not found, look up `values[rule.from]` (same)
3. If both miss: **silently skip** the rule. No mutation, no failure emitted, no buffer append.
4. If found: resolve destination via `resolveFieldConfig`; emit `target-missing` failure if destination doesn't exist in `fieldConfigs`; emit `target-is-array` if destination is array-typed; otherwise apply the transform.

The `MigrationFailure` shape (`src/lib/migrations/failures.ts`): `{ reason: 'target-missing' | 'target-is-array' | ..., from: string, to?: string, sectionPath?: Path }`. Note: `'source-missing'` is listed in the spec's data-models section but is NOT a reason the current runner emits — source-missing is silent-skip, not failure-emission.

**Re-verify the runner source at runtime** to confirm:
- Source-missing is silent
- The runner's return `failures` array is the local rule-result list (NOT the global buffer)
- The global buffer is appended ONLY for `target-missing` / `target-is-array` / other emission-eligible cases

## ifm-5-2 — PHP parity

`WCEPro\Migrations\Runner::migrateAfterReconcile($values, $lostValues, $fieldConfigs, $migrations): array`. Returns `['values' => ..., 'lostValues' => ..., 'failures' => [...]]`. Byte-identical to TS runner; pinned by 16 cases in `parity-cases.json`.

Case 5 (verbatim from fixture, re-verify at runtime):

```json
{
  "name": "case 5 — source missing from both values and lostValues → no-op, no failure",
  "input": {
    "values": { "a": "1" },
    "lostValues": { "b": "2" },
    "fieldConfigs": [
      { "handle": "a", "label": "a", "type": "text" },
      { "handle": "b", "label": "b", "type": "text" }
    ],
    "migrations": [
      { "from": "nonexistent", "to": "a" }
    ]
  },
  "expected": {
    "values": { "a": "1" },
    "lostValues": { "b": "2" },
    "failures": []
  }
}
```

Both runners pass this case. The contract is therefore pinned at the runner level — what ifm-7.6-4 adds is the explicit-naming + assertion-level coverage.

## ifm-3-2 — Toast surfacing

`src/hooks/useMigrationFailureDrain.ts` drains the module-level failures buffer in `failures.ts` and emits one toast per failure. Source-missing produces no failure, therefore no toast — this is the contract ifm-7.6-4 pins at the user-facing layer (optional Playwright assertion).

The toast format (per ifm-7.5-1's extension): `Migration failed in {handle}: {from}→{to}: {reason}` (when sectionPath is non-empty) or `Migration failed: {from}→{to}: {reason}` (otherwise).

## Fixture consumer pattern

`runner.test.ts` consumes via `_meta.ts_consumer` and iterates `cases[]`. `RunnerTest.php` consumes via `@dataProvider` (verify at runtime — likely `provide_fixture_cases` or similar). Both pass case 5 today.

## Cross-source byte-identical-copy obligation

Same as ifm-7.6-3: the canonical fixture is at host path `tests/fixtures/migrations/parity-cases.json`; the PHP runner reads from the container bind mount `/var/www/tests-fixtures/migrations/parity-cases.json`. Verify mount integrity with sha256 if you append new cases:

```bash
sha256sum tests/fixtures/migrations/parity-cases.json
docker exec wce_premium_php_cli sha256sum /var/www/tests-fixtures/migrations/parity-cases.json
```

Both must match. For ifm-7.6-4 the existing case 5 should already match (no edits needed unless adding new variants); if they diverge today, the mount is broken and the test isn't reading what you think.
