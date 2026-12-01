# Session 15 — 2026-05-15 Documentation Step

## Task: ifm-5-2 — WCEPro\Migrations\Runner PHP class + PHPUnit fixture-driven parity tests

**Status**: passed  
**Complexity**: 4hr  
**Iterations**: 2

## Summary

Implemented `WCEPro\Migrations\Runner` with byte-identical algorithm to ifm-3-1's TS runner, and `RunnerTest` consuming `tests/fixtures/migrations/parity-cases.json` via `@dataProvider` to assert all 15 cases pass parity. Evaluator passed on `make test` iteration 2 (both free + premium suites green); canonical-source pin verified at three locations; mutation-invariant assertions added in iteration 2 per evaluator's Medium finding.

## What was implemented

**`WCEPro\Migrations\Runner`** — a pure-PHP final class in `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` implementing `migrateAfterReconcile($values, $lostValues, $fieldConfigs, $migrations): array{values, lostValues, failures}`. Mirrors `runner.ts` structurally: same source-lookup order (lostValues first, then values), same move/delete branching on `array_key_exists('to', $rule)`, same post-iter-2 `resolveFieldConfig` terminal behaviour (return `$match`, not `null`, for non-traversable types with remaining tail). All three sentinel strings (`target-missing`, `target-is-array`, `source-missing`) declared as public class constants; ARRAY_FIELD_TYPES set (`['repeater', 'sections', 'children']`) is a private constant. Seven private helpers mirror TS private functions: `resolveFieldConfig`, `pathExists`, `getAtPath`, `getNestedAtPath`, `setAtPath`, `setNestedAtPath`, `deleteAtPath`, `deleteNestedAtPath`. Inputs copied at entry; all operations return new arrays (PHP copy-on-write immutability discipline).

**`WCEPro\Tests\Migrations\RunnerTest`** — a PHPUnit class in `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` extending `\WP_UnitTestCase`. Uses `@dataProvider fixtureCases` method that reads the fixture file, decodes it with `json_decode(..., true, 512, JSON_THROW_ON_ERROR)`, and yields one entry per case keyed by case name (making `--testdox` output legible). Single test method `test_fixture_case_parity` asserts all three output fields — `values`, `lostValues`, `failures` — with `assertSame` (strict equality, preserving key-order semantics). Iteration 1 asserted output parity only; iteration 2 added mutation-invariant assertions confirming `$values` and `$lostValues` are unchanged after the call (mirroring TS test coverage). Class docblock carries the canonical-source pin sentence verbatim on a single line so `rg -F` confirms it.

**Fixture files**:
- `tests/fixtures/migrations/parity-cases.json` — canonical host-side fixture (modified by case-2 key-order correction; see Deviations section).
- `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` — container-access mirror created because repo-root `tests/fixtures/` is NOT bind-mounted into Docker. Byte-identical to canonical file at commit time.

## Files changed

**New files:**
- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` — new directory `includes/Migrations/`. Contains `WCEPro\Migrations\Runner` with `migrateAfterReconcile`, private path helpers, class constants.
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` — new directory `tests/Migrations/`. Contains `WCEPro\Tests\Migrations\RunnerTest` with `@dataProvider fixtureCases` and `test_fixture_case_parity`.
- `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` — new directory `tests/fixtures/migrations/`. Container-access mirror of canonical fixture.

**Modified files:**
- `tests/fixtures/migrations/parity-cases.json` — One-character key-order correction for case 2's `expected.values`: changed from `{ "new_name": "hello", "other": "world" }` to `{ "other": "world", "new_name": "hello" }` to match actual runtime output order of both runners.

## Validation

**php-test (iteration 2, final):**
- Free-plugin suite: **OK (404 tests, 1313 assertions)** — unchanged
- Premium suite: **OK (181 tests, 687 assertions)** — assertion count increased from 657 (iteration 1) to 687, delta of 30 = 2 new mutation-invariant assertions × 15 fixture cases
- All 15 fixture-driven `test_fixture_case_parity` invocations pass by name in `--testdox` output
- `--list-tests` discovery: exactly 15 invocations

**Canonical-source pin sentence (three locations):**
- Location 1: `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` ✓
- Location 2: `tests/fixtures/migrations/parity-cases.json` ✓
- Location 3: `src/lib/migrations/runner.test.ts` ✓

**Sentinel reason strings in Runner.php:**
- `REASON_TARGET_MISSING = 'target-missing'` ✓
- `REASON_TARGET_IS_ARRAY = 'target-is-array'` ✓
- `REASON_SOURCE_MISSING = 'source-missing'` ✓

**ARRAY_FIELD_TYPES set:**
- `'repeater'`, `'sections'`, `'children'` all present in class constant ✓
- Strict membership check via `in_array($type, self::ARRAY_FIELD_TYPES, true)` ✓

**Scope verification:**
- No hardcoded fixture-case names in `RunnerTest.php` ✓
- Single `use WCE\Migrations\Path;` in `Runner.php` — dependency direction correct ✓
- No per-class `getenv` gating or `markTestSkipped` calls in `RunnerTest.php` ✓
- Path resolution uses `__DIR__ + realpath()` pattern (filesystem-agnostic) ✓

**TS runner regression (fixture key-order correction):**
- `npm run test -- src/lib/migrations/runner.test.ts`: 31 tests pass ✓

Note: `type-check`, `lint`, `test`, `build`, `browser` are not-applicable for this task by design.

## Deviations

### Deviation 1 — Container path: fixture not accessible at the briefed container path

**From generator-result:**

> **Briefed**: `predecessor-output.md` stated the canonical fixture's container path is `/var/www/html/tests/fixtures/migrations/parity-cases.json`. The `RunnerTest` path resolution in both `predecessor-output.md` and `integration-sites.md` used `__DIR__ . '/../../../../../../tests/fixtures/migrations/parity-cases.json'` (six `../` levels up from `tests/Migrations/`).
>
> **Actual**: The Docker container mounts only `site/` as `/var/www/html/`. The repo root `tests/fixtures/` directory (host path `/data/projects/wp-component-editor/tests/fixtures/`) is NOT bind-mounted into the container. Confirming the container mount: `Source: /data/projects/wp-component-editor/site → Destination: /var/www/html`. Six `../` levels up from `/var/www/html/web/app/plugins/wp-component-editor-pro/tests/Migrations` lands at `/var/www/html` — not the repo root. The path `/var/www/html/tests/fixtures/...` does not exist in the container.
>
> **Resolution**: Placed a copy of the fixture inside the free plugin's tests directory at `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json`. This path IS accessible inside the container at `/var/www/html/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json`. Updated `RunnerTest`'s path resolution to use three `../` levels (not six): `$candidate = __DIR__ . '/../../../wp-component-editor/tests/fixtures/migrations/parity-cases.json';`. This resolves to `.../plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` — peer plugin, three levels up from `tests/Migrations/`.
>
> The copy is explicitly a container-access mirror. Both files must be kept in sync when the canonical fixture changes (the copy was created to have identical content plus the correction below).
>
> **This is a cross-task finding**: ifm-5-1 did not account for the container mount topology when specifying the fixture's container path. The `predecessor-output.md` claim that `/var/www/html/tests/fixtures/...` is the canonical container path is incorrect. The `host-vs-container-path-discipline` lesson applies — the fix used the `__DIR__ + realpath()` filesystem-agnostic pattern as prescribed, but the target path itself needed correction from the briefing.

**Pre-approved at task-creation time**: No.

**Budget counted**: Yes. The path topology diagnosis and fixture copy placement were necessary prerequisites for achieving parity-test success; the deviation is within scope.

**Why this deviation matters for ifm-5-review and downstream:**

The "single canonical source" property of the parity fixture is compromised architecturally — two files now exist where the discipline intended one. If the canonical `tests/fixtures/migrations/parity-cases.json` is edited in a future task (e.g., adding a case for source-lookup-order parity), the editor must also update the site-tree copy, or the PHP test will test against stale fixture data. The sync obligation is documented in the generator-result's "Coordination notes" section but relies entirely on human discipline rather than tooling enforcement. A future infrastructure task (out of scope for Phase 5) should add a bind mount for `tests/fixtures/migrations` into the Docker container (in `docker/premium-site/docker-compose.yml`), allowing the copy to be deleted and restoring single-source semantics. This finding is flagged explicitly so the ifm-5-review can assess whether to surface the infrastructure gap in Phase 5's closure and mark it as a pre-Phase-6 blocker.

### Deviation 2 — Fixture key-order correction for case 2

**From generator-result:**

> **Issue**: The fixture's `expected.values` for case 2 was authored as `{ "new_name": "hello", "other": "world" }`. The actual runtime output of BOTH the TS and PHP runners for this case is `{ "other": "world", "new_name": "hello" }` — because the move operation calls `setAtPath` (which spreads the new key at the end) then `deleteAtPath` (which removes the old key), leaving surviving keys in their original insertion positions before the new key.
>
> The TS test uses `toEqual` (key-order insensitive), so the TS test passed despite the fixture's incorrect key order. The PHP test uses `assertSame` (strict — preserves key-order semantics), which surfaced the mismatch immediately as a PHPUnit assertion failure.
>
> **Resolution**: Corrected `expected.values` for case 2 in both the canonical fixture (`tests/fixtures/migrations/parity-cases.json`) and the site-tree copy. The new value `{ "other": "world", "new_name": "hello" }` matches actual runtime output of both runners. The TS fixture-driven test still passes (was passing with wrong order via `toEqual`; now the fixture more accurately reflects actual runtime order). This is a fixture accuracy improvement, not a semantic change.

**Pre-approved at task-creation time**: No.

**Budget counted**: No. The fixture was an ifm-5-1 deliverable; the correction is a factual accuracy fix that both generators and evaluator treated as maintenance.

**Why this deviation matters for ifm-5-review and downstream:**

The PHP `assertSame` comparator (key-order-sensitive) surfaced a latent fixture inaccuracy that the TS test's `toEqual` (key-order-insensitive) had masked. The corrected fixture now accurately represents what both implementations produce at runtime. This is not a bug in the runner algorithm (both runners produce the same output) but rather a documentation-via-fixture improvement. The TS regression test (31 passing) confirms no algorithmic regression; the fixture's key-order change has no impact on TS test outcomes because `toEqual` is insensitive to order. The cross-source parity guarantee — that TS and PHP produce byte-identical output on the same inputs — is preserved and now more accurately documented.

### Deviation 3 — `pathExists` helper split from `getAtPath`

**From generator-result:**

> The TS `getAtPath` returns `{ found: false } | { found: true; value: Field }`, combining the existence check and value extraction in one call. In PHP, this two-state return requires either returning `null` (ambiguous when `null` is a valid value) or using a class/array wrapper that would bloat the call sites. The implementation uses a separate `pathExists(array $record, array $path): bool` helper (paired with `nestedPathExists`) so that the source-lookup logic reads cleanly:
>
> ```php
> $lostFound = $this->pathExists($currentLostValues, $fromPath);
> $valFound  = $lostFound ? false : $this->pathExists($currentValues, $fromPath);
> // ...
> $sourceValue = $lostFound
>     ? $this->getAtPath($currentLostValues, $fromPath)
>     : $this->getAtPath($currentValues, $fromPath);
> ```
>
> This is a structural PHP adaptation, not a parity deviation — the output is byte-identical to the TS runner. `getAtPath` itself still mirrors the TS structure and is only called after `pathExists` confirms the path exists.

**Pre-approved at task-creation time**: No (architectural adaptation).

**Budget counted**: No. The pattern is a sound PHP idiom that preserves TS algorithm semantics while adapting to PHP's type system constraints.

**Why this deviation matters for ifm-5-review and downstream:**

This is not a deviation in the spec sense but rather a documented adaptation. The split `pathExists`/`getAtPath` pattern is idiomatic for PHP's lack of discriminated-union return types. The byte-identical output across all 15 fixture cases confirms the adaptation is correct. Future PHP work in Phase 6 that imports or re-uses `getAtPath` / `pathExists` should be aware of the split design and the invariant that `getAtPath` assumes the path exists (having been pre-checked by `pathExists`).

## Lessons applied

### `cross-source-schema-parity` (weight 5, prescribed)

The three-layered defence was applied as follows:

1. **Prompt directive enumerating byte-identical surfaces**: All 8 surfaces from `cross-source-parity-table.md` were honoured — rule shape discrimination (`array_key_exists('to', $rule)`), path encoding (via `Path::dottedToPath` with no manual re-coercion), transform-effect shape (assertSame on all three output fields), failure-record shape (sectionPath, rule, reason keys in stated order), sentinel reason strings (class constants matching verbatim values), ARRAY_FIELD_TYPES set (three strings, strict membership check), source lookup order (lostValues first), tabs traversal (only tabs/tab types recurse, post-iter-2 `return $match` contract). The evaluator's confirmatory grep checks verified all surfaces post-implementation.

2. **Static-context verbatim quotes**: `predecessor-output.md` quotes were used as the algorithm reference for `resolveFieldConfig` (tabs traversal rule, post-iter-2 contract), `MigrationFailure` shape (sectionPath, rule, reason keys), source lookup order, and immutability discipline. `cross-source-parity-table.md`'s `resolveFieldConfig` PHP skeleton was adopted verbatim for the tabs-traversal section.

3. **Evaluator confirmatory grep checks**: All 10 canonical checks passed post-implementation (pin sentence at three locations, three sentinel strings, three ARRAY_FIELD_TYPES members, no hardcoded case names, single `use` statement). The iteration-2 mutation-invariant fix widened the test coverage shape to match the TS test's "does not mutate" assertion across all 15 fixture cases rather than a single isolated case.

The fixture file at `tests/fixtures/migrations/parity-cases.json` is the single authoritative source; both languages read it (TS directly, PHP via container-access mirror), both assert byte-identical output on fixture inputs. The canonical-source pin sentence appears in three locations (TS test, fixture metadata, PHP test) to make the parity claim visible and greppable across codebases.

### `premium-suite-default-test` (applied, not prescribed)

`RunnerTest` runs unconditionally under `make test` via the existing `WP_TESTS_LOAD_WPCE_PRO=1` suite-level gating; no per-class env-var gating was introduced. The evaluator's `--list-tests` check confirmed 15 data-set invocations are discovered. This is the canonical use-case for the lesson — a new premium-suite test class lands and the suite count visibly increases from 166 to 181 (delta of 15).

### `host-vs-container-path-discipline` (applied, not prescribed)

Fixture path resolved via `__DIR__ + realpath()` (filesystem-agnostic). Verified to land at `/var/www/html/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` inside the Docker container; the same resolution works on the host filesystem when running PHPUnit outside the container. The deviation (incorrect base path in `predecessor-output.md`) was diagnosed and corrected rather than propagating the briefing error into the test.

### `wp-cross-plugin-hook-contract` (applied, not prescribed)

The free→premium dependency direction is honoured — `use WCE\Migrations\Path` is the only cross-plugin import in `Runner.php`; no premium-namespaced classes leak into the free plugin tree. The path utility is a read-only dependency (no constructor injection, no global state); the runner is pure PHP transforming its inputs to outputs.

### `test-failures-never-out-of-scope` (iteration 2)

The evaluator's Medium finding (missing mutation-invariant assertions) was treated as in-scope and fixed immediately rather than deferred. The generator's iteration-2 change added explicit assertions that `$values` and `$lostValues` are unchanged after calling `migrateAfterReconcile`, mirroring the TS test's "does not mutate the input" assertion and applying it across all 15 fixture cases.

## Cross-task continuity

The Phase 5 review (ifm-5-review) will audit:

- **Cross-source parity (appendix A)**: the canonical-source pin at three locations, the 15-case enumeration order in fixture vs PHP `--testdox` output, byte-identical PHP runner outputs against fixture expectations, and the fixture duplication sync obligation (Deviation 1).
- **Premium-suite default verification (appendix B)**: `make test` runs `RunnerTest` without per-class gating; suite count increased visibly from 166 to 181.
- **Free/premium boundary audit (appendix C)**: the runner's single `use WCE\Migrations\Path` import is the documented design; no premium-only dependencies in the free plugin.
- **Mutation invariant coverage (appendix D)**: iteration-2 mutation-invariant assertions (2 per fixture case × 15 cases = 30 assertions) apply across all data-provider invocations, not just one isolated case.

These audit anchors signal to ifm-5-review's reviewer where to find the supporting evidence for cross-source parity claims and to assess whether the fixture duplication (infrastructure gap) should be surfaced as a pre-Phase-6 blocker.

## Diagrams evaluated

No diagrams updated. The PHP runner is a leaf-level utility class with no production caller until ifm-6-1's REST endpoints land. At this stage, the runner has only PHPUnit's fixture-driven test as its exerciser; it has no admin-page or REST integration yet. Surfacing it on the architecture diagrams now (reconciliation-flow, crud-operations, or overall-architecture) would overstate its current reach and would be premature.

Diagram updates are deferred to ifm-6-1 (REST endpoints) and ifm-6-2 (admin page + React island) when the runner gains production callers and integration points that warrant architectural visibility.

