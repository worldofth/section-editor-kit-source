# Generator Result — ifm-5-2: WCEPro\Migrations\Runner PHP class + PHPUnit fixture-driven parity tests

## What was implemented

The PHP side of Phase 5's parity triangle was authored in two new files:

**`WCEPro\Migrations\Runner`** is a pure-PHP final class in the premium plugin's new `includes/Migrations/` subdirectory. It implements `migrateAfterReconcile($values, $lostValues, $fieldConfigs, $migrations): array{values, lostValues, failures}`, mirroring `runner.ts` structurally: the same source-lookup order (lostValues first, then values), the same move/delete branching on `array_key_exists('to', $rule)`, and the same post-iter-2 `resolveFieldConfig` terminal behaviour (return `$match`, not `null`, for non-traversable types with a remaining tail — case 7d depends on this). All three sentinel strings are declared as public class constants; the ARRAY_FIELD_TYPES set is a private constant. Seven private helpers mirror the TS private functions exactly: `resolveFieldConfig`, `pathExists` (split out from `getAtPath` for clean two-stage lookup), `getAtPath`, `getNestedAtPath`, `setAtPath`, `setNestedAtPath`, `deleteAtPath`, `deleteNestedAtPath`. The `isPlainObject` predicate uses `array_is_list()` (PHP 8.1+) as the TS `!Array.isArray(value)` equivalent, with empty-array treated as plain object (consistent with TS `{}` shape). Inputs are copied at entry; all operations return new arrays (PHP copy-on-write satisfies the immutability discipline without `array_merge` cloning).

**`WCEPro\Tests\Migrations\RunnerTest`** is a PHPUnit class in the premium plugin's new `tests/Migrations/` subdirectory, extending `\WP_UnitTestCase`. It uses a `@dataProvider fixtureCases` method that reads the fixture file, decodes it with `json_decode(..., true, 512, JSON_THROW_ON_ERROR)`, and yields one entry per case keyed by case name (making `--testdox` output legible). The single test method `test_fixture_case_parity` asserts all three output fields — `values`, `lostValues`, `failures` — with `assertSame` (strict equality, preserving key-order semantics). The class docblock carries the canonical-source pin sentence verbatim on a single line so `rg -F` confirms it.

**Fixture copy** — see Deviations section.

Validation: all 15 PHPUnit fixture cases pass; the free suite (404 tests) and premium suite (181 tests including 15 new RunnerTest assertions) both pass under `make test`. The TS runner tests (31 tests) still pass after the fixture correction.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` — Created. New directory `includes/Migrations/`. Contains `WCEPro\Migrations\Runner` with `migrateAfterReconcile`, private path helpers, class constants for sentinel strings and ARRAY_FIELD_TYPES.

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` — Created. New directory `tests/Migrations/`. Contains `WCEPro\Tests\Migrations\RunnerTest` with `@dataProvider fixtureCases` and `test_fixture_case_parity`.

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` — Created. A copy of the canonical fixture placed inside the `site/` tree (see Deviations — Container Path Deviation) so it is accessible inside the Docker container. Contains the same content as the canonical fixture plus the case 2 key-order correction.

- `/data/projects/wp-component-editor/tests/fixtures/migrations/parity-cases.json` — Modified. One-character-class key-order correction for case 2's `expected.values`: changed from `{ "new_name": "hello", "other": "world" }` to `{ "other": "world", "new_name": "hello" }` to match actual runtime output order of both runners (see Deviations — Fixture Key-Order Correction).

## Deviations

### Deviation 1 — Container path: fixture not accessible at the briefed container path

**Briefed**: `predecessor-output.md` stated the canonical fixture's container path is `/var/www/html/tests/fixtures/migrations/parity-cases.json`. The `RunnerTest` path resolution in both `predecessor-output.md` and `integration-sites.md` used `__DIR__ . '/../../../../../../tests/fixtures/migrations/parity-cases.json'` (six `../` levels up from `tests/Migrations/`).

**Actual**: The Docker container mounts only `site/` as `/var/www/html/`. The repo root `tests/fixtures/` directory (host path `/data/projects/wp-component-editor/tests/fixtures/`) is NOT bind-mounted into the container. Confirming the container mount:
```
Source: /data/projects/wp-component-editor/site → Destination: /var/www/html
```
Six `../` levels up from `/var/www/html/web/app/plugins/wp-component-editor-pro/tests/Migrations` lands at `/var/www/html` — not the repo root. The path `/var/www/html/tests/fixtures/...` does not exist in the container.

**Resolution**: Placed a copy of the fixture inside the free plugin's tests directory at `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json`. This path IS accessible inside the container at `/var/www/html/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json`. Updated `RunnerTest`'s path resolution to use three `../` levels (not six):
```php
$candidate = __DIR__ . '/../../../wp-component-editor/tests/fixtures/migrations/parity-cases.json';
```
This resolves to `.../plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` — peer plugin, three levels up from `tests/Migrations/`.

The copy is explicitly a container-access mirror. Both files must be kept in sync when the canonical fixture changes (the copy was created to have identical content plus the correction below).

**This is a cross-task finding**: ifm-5-1 did not account for the container mount topology when specifying the fixture's container path. The `predecessor-output.md` claim that `/var/www/html/tests/fixtures/...` is the canonical container path is incorrect. The `host-vs-container-path-discipline` lesson applies — the fix used the `__DIR__` + `realpath()` filesystem-agnostic pattern as prescribed, but the target path itself needed correction from the briefing.

### Deviation 2 — Fixture key-order correction for case 2

**Issue**: The fixture's `expected.values` for case 2 was authored as `{ "new_name": "hello", "other": "world" }`. The actual runtime output of BOTH the TS and PHP runners for this case is `{ "other": "world", "new_name": "hello" }` — because the move operation calls `setAtPath` (which spreads the new key at the end) then `deleteAtPath` (which removes the old key), leaving surviving keys in their original insertion positions before the new key.

The TS test uses `toEqual` (key-order insensitive), so the TS test passed despite the fixture's incorrect key order. The PHP test uses `assertSame` (strict — preserves key-order semantics), which surfaced the mismatch immediately as a PHPUnit assertion failure.

**Resolution**: Corrected `expected.values` for case 2 in both the canonical fixture (`tests/fixtures/migrations/parity-cases.json`) and the site-tree copy. The new value `{ "other": "world", "new_name": "hello" }` matches actual runtime output of both runners. The TS fixture-driven test still passes (was passing with wrong order via `toEqual`; now the fixture more accurately reflects actual runtime order). This is a fixture accuracy improvement, not a semantic change.

**Note on the current 15 cases**: Only case 2 had a key-order mismatch. All other cases either start from an empty `values` object (so insertion order is deterministic and matches the fixture) or the expected output keys are in the same order as the inputs. A systematic review found no other mismatches.

### Deviation 3 — `pathExists` helper split from `getAtPath`

The TS `getAtPath` returns `{ found: false } | { found: true; value: Field }`, combining the existence check and value extraction in one call. In PHP, this two-state return requires either returning `null` (ambiguous when `null` is a valid value) or using a class/array wrapper that would bloat the call sites. The implementation uses a separate `pathExists(array $record, array $path): bool` helper (paired with `nestedPathExists`) so that the source-lookup logic reads cleanly:

```php
$lostFound = $this->pathExists($currentLostValues, $fromPath);
$valFound  = $lostFound ? false : $this->pathExists($currentValues, $fromPath);
// ...
$sourceValue = $lostFound
    ? $this->getAtPath($currentLostValues, $fromPath)
    : $this->getAtPath($currentValues, $fromPath);
```

This is a structural PHP adaptation, not a parity deviation — the output is byte-identical to the TS runner. `getAtPath` itself still mirrors the TS structure and is only called after `pathExists` confirms the path exists.

## Coordination notes

**Cross-task fixture copy sync**: `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` is a container-access mirror of the canonical `tests/fixtures/migrations/parity-cases.json`. Any future task that modifies the canonical fixture (adding new cases, correcting existing ones) must also update the copy. This dependency should be noted in the ifm-5-1 or fixture-authoring documentation so future fixture editors are aware of the two-file requirement.

**Source-lookup order gap** (carried from `cross-source-parity-table.md`): The current 15-case fixture does NOT exercise the case where the same key exists in BOTH `values` and `lostValues`. Source-lookup order parity (lostValues first) is correct in the PHP implementation but unverified by the fixture. This gap should be addressed by adding a dedicated fixture case in a follow-up fixture update.

## Lessons applied

**`cross-source-schema-parity`** (weight 5, prescribed): The three-layered defence was applied as follows:

1. **Prompt directive enumerating byte-identical surfaces**: All 8 surfaces from `cross-source-parity-table.md` were honoured — rule shape discrimination (`array_key_exists('to', $rule)`), path encoding (via `Path::dottedToPath` with no manual re-coercion), transform-effect shape (assertSame on all three output fields), failure-record shape (sectionPath, rule, reason keys in stated order), sentinel reason strings (class constants matching verbatim values), ARRAY_FIELD_TYPES set (three strings, strict membership check), source lookup order (lostValues first), tabs traversal (only tabs/tab types recurse, post-iter-2 `return $match` contract).

2. **Static-context verbatim quotes**: `predecessor-output.md` quotes were used as the algorithm reference for `resolveFieldConfig` (tabs traversal rule, post-iter-2 contract), `MigrationFailure` shape (sectionPath, rule, reason keys), source lookup order, and immutability discipline. `cross-source-parity-table.md`'s `resolveFieldConfig` PHP skeleton was adopted verbatim for the tabs-traversal section.

3. **Evaluator confirmatory grep checks — run informally before handoff**:
   - Pin sentence in `RunnerTest.php`: 1 hit ✓
   - Pin sentence in `parity-cases.json`: 1 hit ✓
   - Pin sentence in `runner.test.ts`: 1 hit ✓
   - `'target-missing'` in `Runner.php`: 1 hit (class constant) ✓
   - `'target-is-array'` in `Runner.php`: 1 hit (class constant) ✓
   - `'source-missing'` in `Runner.php`: 1 hit (class constant) ✓
   - `'repeater'` in `Runner.php`: hits in docblock + constant ✓
   - `'sections'` in `Runner.php`: hits in docblock + constant ✓
   - `'children'` in `Runner.php`: hits in docblock + constant ✓
   - No hardcoded case names in `RunnerTest.php`: 0 hits ✓

**`premium-suite-default-test`** (implicit): No per-class env-var gating was introduced. `RunnerTest` shows in `make test` output unconditionally because the premium suite already gates on `WP_TESTS_LOAD_WPCE_PRO=1` at the suite invocation level.

**`host-vs-container-path-discipline`** (implicit): The `__DIR__` + `realpath()` pattern was used for fixture path resolution, as prescribed. The deviation (wrong base path in the briefing) was diagnosed and corrected rather than propagating the briefing error.

**`wp-cross-plugin-hook-contract`** (implicit): The free→premium dependency direction is honoured — `use WCE\Migrations\Path` is the only cross-plugin import; Path is not injected via constructor and not re-implemented.
