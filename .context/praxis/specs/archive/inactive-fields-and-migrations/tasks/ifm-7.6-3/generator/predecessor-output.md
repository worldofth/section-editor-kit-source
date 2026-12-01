# Predecessor output briefing — ifm-7.6-3

## Both runner contracts

**TS runner** (`src/lib/migrations/runner.ts`): `migrateAfterReconcile(values, lostValues, fieldConfigs, migrations, sectionPath?: Path): { values, lostValues, failures }`. Uses path-traversal helpers (`getNestedAtPath`, `setNestedAtPath`, `deleteNestedAtPath`, `resolveFieldConfig`) that descend through tabs nodes by handle. Per FR-5: "Source paths may address nested values inside a tabs-shaped branch in either lostValues or values (e.g., tabs.seo.meta_desc); destination paths may address nested addresses inside fieldConfigs via the same tabs traversal."

**PHP runner** (`site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`): `WCEPro\Migrations\Runner::migrateAfterReconcile($values, $lostValues, $fieldConfigs, $migrations): array`. Mirrors the TS runner byte-identically (ifm-5-2 pinning). Uses `pathExists`, `getAtPath`, `setAtPath`, `removeAtPath` helpers (ifm-5-2 documented `pathExists` as a sound idiom split from `getAtPath` for two-state return).

**Parity contract** (16 cases at task-creation time, `tests/fixtures/migrations/parity-cases.json`):
- Cases 1–5: flat shapes (move from lostValues, move from values, delete from lostValues, delete from values, source-missing)
- Cases 6–9: error paths (target-missing, type-mismatch, conflicting rules)
- Cases 10–12: multi-rule chains
- Cases 13–15: edge shapes (compound array-typed paths emit target-is-array)
- Case 16: (verify at runtime — last case in fixture)

**None of the 16 cases exercise dotted-path-into-tabs.** This is the gap ifm-7.6-3 closes.

## Vitest consumer

`src/lib/migrations/runner.test.ts` reads `parity-cases.json` via `_meta.ts_consumer` declaration and iterates `cases[]`. Re-verify the loop structure at runtime — if it enumerates by index or named cases, new cases at the array end may not pick up automatically. If so, extend the loop.

## PHPUnit consumer

`site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` reads the fixture from `/var/www/tests-fixtures/migrations/parity-cases.json` (bind mount). Per the class docblock (re-verify at runtime):

> tests/fixtures/migrations/parity-cases.json is the canonical source of truth for TS↔PHP migration runner parity; any drift is a finding.

Uses `@dataProvider provide_fixture_cases` to enumerate. New cases at the array end should pick up automatically via the provider. Verify by running `vendor/bin/phpunit --testdox` against the class.

## Section-level descent walkers (NOT relevant here)

ifm-7.5-1's `migrateFieldsLevel` walks section instances. ifm-7.5-2's `SectionDescent` does the same in PHP. **Neither is involved in ifm-7.6-3's coverage cell** — content-type-level migrations operate at the post-type level, before any section descent. The dotted path `tabs.seo.meta_desc` is resolved by the runner's own traversal helpers, not by the descent walkers.

## FR-5 verbatim (from spec.md)

> A new pure function `migrateAfterReconcile(values, lostValues, fieldConfigs, migrations)` runs after `reconcileFields`/`reconcileValues`. For each rule it:
> - locates the source path (in `lostValues` first, then in current `values`);
> - validates the destination path exists in `fieldConfigs` AND lands on a primitive or tabs branch (not an array-typed field);
> - applies the transform (move or delete);
> - on failure, appends a `MigrationFailure` record to a module-level buffer for post-mount surfacing.
>
> **Path traversal contract**: Both `from` and `to` paths support full dotted-path traversal (multi-segment paths). Source paths may address nested values inside a tabs-shaped branch in either `lostValues` or `values` (e.g., `tabs.seo.meta_desc`); destination paths may address nested addresses inside `fieldConfigs` via the same tabs traversal. The runner provides immutable deep-path helpers (`getNestedAtPath` / `setNestedAtPath` / `deleteNestedAtPath`) to honour this contract without mutating inputs. Compound paths into array-typed fields (`repeater.subfield`, `sections.item`, `children.item`) are detected during destination resolution and emit `target-is-array` failures rather than descending into the typed-field's interior.

The contract is unambiguous: tabs traversal IS supported; array-typed traversal is NOT.

## Runtime data shape (nested, NOT flat-dotted)

The `_wce_data['values']` structure for a tabs-shaped post type looks like:

```json
{
  "values": {
    "tabs": {
      "seo": {
        "meta_desc": "actual value",
        "meta_title": "..."
      },
      "content": { "..." }
    }
  },
  "lostValues": {
    "tabs.seo.deprecated_key": "orphan value"
  }
}
```

Important: `values.tabs` is a nested object dict; `lostValues` uses dotted-key string form (because lostValues is flat by design, with dotted keys to preserve location). The runner's traversal must handle BOTH shapes — descending into `values.tabs.seo.meta_desc` (object navigation) AND reading `lostValues['tabs.seo.meta_desc']` (flat string-key lookup).

This is the asymmetry the ifm-7.6-3 fixture cases must encode correctly.
