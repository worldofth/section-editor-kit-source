# Task Creation Result — ifm-5-2

## Task overview

ifm-5-2 implements the PHP-side migration runner for the inactive-fields-and-migrations spec's Phase 5: a new `WCEPro\Migrations\Runner` class in the premium plugin with structurally-identical algorithm to ifm-3-1's TypeScript `migrateAfterReconcile`, plus a PHPUnit test class (`WCEPro\Tests\Migrations\RunnerTest`) that reads the SAME shared fixture file at `tests/fixtures/migrations/parity-cases.json` (authored in ifm-5-1) and asserts byte-identical output against each of the 15 cases.

This task completes the third corner of the parity triangle. ifm-5-1 produced the canonical JSON fixture and extended the TS test to consume it; ifm-5-2 produces the PHP runner and the PHPUnit class. With both languages reading the same fixture and both asserting byte-identical output, TS↔PHP runner parity is pinned at the input/output level. Drift between the two implementations surfaces immediately as either suite's test failure; CI runs both `npm run test` (TS) and `make test` (PHP including premium suite) on every commit, so the parity gate is non-bypassable.

The runner is transform-only — given input arrays, it returns new arrays. It does NOT touch WordPress globals, post meta, REST endpoints, or any write path. FR-13's mass-migration write strategy is ifm-6-3's deliverable; REST endpoints are ifm-6-1's. The runner is a pure-PHP leaf consumed by ifm-6-1 onwards.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/general.md` (the backbone for non-React TypeScript and PHP work) and combines it with the cross-source-schema-parity discipline structure drawn from `templates/generator/cross-source-parity-table.md` (the same combination ifm-5-1 used; this task is the symmetric PHP side). General provides the structural backbone — author a PHP class + PHPUnit class — and cross-source-parity-table contributes the byte-identical surface enumeration and the canonical-source-pin discipline.

The static-context file `generator/integration-sites.md` is heavily derived from how Phase 4's ifm-4-2 used its own integration-sites.md, with adaptations for PHP class authoring conventions in the premium plugin tree (namespace `WCEPro\Migrations`, PSR-4 autoload at `includes/`, PHPUnit autoload-dev at `tests/`, fixture-path resolution via `__DIR__` + `realpath()`). The existing premium classes (`SectionWalker`, `GlobalSectionsRepository`, `UsageIndexer`) and their tests serve as shape references quoted in the integration-sites file.

The evaluator prompt adapts `templates/evaluator/prompt.md` to a PHP-only profile: only `php-test` runs as a mechanical check. Phase 1's Docker Preflight section is retained verbatim (mandatory for PHP test gates); the PHPUnit `--testdox`/`--list-tests` named-test verification section is retained (load-bearing for `premium-suite-default-test` compliance). TypeScript checks, browser tests, build are all stripped (`not-applicable`). The qualitative review is tuned to the byte-identical surfaces enumerated in `cross-source-parity-table.md`: the canonical-source pin grep, the sentinel reason strings grep, the ARRAY_FIELD_TYPES grep, the no-fixture-case-duplication grep, the free→premium dependency direction grep, and `--list-tests` count verification.

The documentation prompt adapts `templates/documentation/deviation.md` (not the standard variant) because cross-language parity work routinely surfaces encoding edge cases (associative-vs-list array shape, integer-vs-string coercion, JSON empty-shape distinguishability between `{}` and `[]` in PHP). The deviation template's verbatim-quote discipline is load-bearing here — any encoding-edge deviation must be quoted into the progress session for the Phase 5 review's cross-source parity appendix.

## Validations rationale

Validations array is `[php-test]`.

- **php-test** runs `make test` per `config/commands.json`. Per the Makefile's `test` target, both PHPUnit suites run unconditionally — the free suite (no changes from this task) and the premium suite (now includes the new `RunnerTest::test_fixture_case_parity` with 15 data-set invocations). The `premium-suite-default-test` discipline is load-bearing: the test class must show in `make test` output without per-class env-var gating. Confirmed present: `make test` runs both suites by default; `WP_TESTS_LOAD_WPCE_PRO=1` is the suite-level gate that already exists, not a per-class gate this task would introduce.
- **type-check** is excluded — no TypeScript edits. ifm-5-1 already extended `runner.test.ts`; this task does not touch any `.ts` or `.tsx` file.
- **lint** is excluded — no TypeScript edits. PHP lint is not a configured validation in `config/commands.json`.
- **test** (Vitest) is excluded — the TS-side gate already ran in ifm-5-1.
- **build / build:free / build:premium** are excluded — no React, no bundle impact. The runner is server-side PHP only.
- **browser** is excluded — no UI changes; no Playwright spec authored.
- **lint-config** is excluded — no YAML config edits.

## Prompt design choices

The generator prompt is optimised for **structural algorithm fidelity** to ifm-3-1's TS source plus **byte-identical surface parity** at the input/output level. The prompt enumerates eight byte-identical surfaces explicitly (rule shape, path-segment encoding, transform-effect shape, failure-record shape, sentinel reason strings, ARRAY_FIELD_TYPES, source lookup order, tabs traversal) and points the generator at each surface's static-context quote-block.

The three-layered defence is the structural backbone:

1. **Prompt directive** — Step 1 (algorithmic invariants), Step 2 (PHPUnit class shape), Step 3 (informal validation), Step 4 (canonical-source pin grep check).
2. **Static-context verbatim quotes** — `predecessor-output.md` quotes ifm-5-1's fixture schema, ifm-1-2's PHP Path API, and ifm-3-1's TS runner algorithm; `cross-source-parity-table.md` enumerates every byte-identical surface with PHP-side examples; `integration-sites.md` quotes the exact namespace/file-path/autoload conventions.
3. **Evaluator confirmatory grep** — the evaluator's prompt embeds a checklist of `rg -F` queries covering the canonical-source pin (three locations), the three sentinel reason strings, the three ARRAY_FIELD_TYPES members, the no-fixture-duplication contract, and the single `use WCE\Migrations\Path` import.

Static context files chosen:

- **`generator/predecessor-output.md`** — quotes ifm-5-1's fixture file location + canonical-source pin sentence + per-case schema; ifm-1-2's `WCE\Migrations\Path` PHP class signature; ifm-3-1's TS runner algorithm with all eight algorithmic invariants quoted verbatim from `runner.ts` plus ifm-3-1's deviation history (test 11/11b split, iter-2's `return match` fix). Without this file the generator would re-derive these contracts from the source files; the test 11/11b split and the iter-2 fix are especially load-bearing — case 7d and case 11b both depend on them.
- **`generator/cross-source-parity-table.md`** — the byte-identical surface enumeration with PHP-specific encoding rules (PHP arrays' associative-vs-sequential distinction, `array_key_exists` vs `isset`, strict comparison flag for `in_array`, JSON `{}` vs `[]` decode-ambiguity in PHP). Also carries the evaluator's confirmatory grep checklist. Without this file the parity surfaces would likely diverge in PHP-specific shapes — e.g., the generator might use `isset` (null-blind) for presence checks rather than `array_key_exists`, breaking case 2 (which has a `null`-valued field) silently.
- **`generator/integration-sites.md`** — exact file paths, namespace conventions, PSR-4 autoload registration (both `WCEPro\` for source and `WCEPro\Tests\` for tests, already declared in `composer.json`), fixture-file path resolution from `__DIR__` (six `../` levels lands at `/var/www/html` in container), existing premium-class shape references with file paths. Without this file the generator might place the runner at the wrong namespace level (`WCEPro` without the `Migrations` subnamespace), or use a hardcoded absolute path for fixture loading, or call `composer dump-autoload` unnecessarily.

Context files considered but excluded:

- The full `runner.ts` source — the prompt instructs the generator to read it directly at runtime; including as static context would duplicate the canonical source.
- A separate `phpunit-conventions.md` — the conventions are inline in `integration-sites.md` (`@dataProvider` shape, `WP_UnitTestCase` base, `assertSame` strict equality). Adding a separate file would dilute signal.
- The Makefile — the test target's invocation is quoted in `predecessor-output.md` so the generator understands the `WP_TESTS_LOAD_WPCE_PRO=1` gating contract and the premium-suite invocation form.

## Concerns and risks

- **Empty-array shape distinguishability gap**: PHP's `json_decode` returns both `{}` and `[]` as empty PHP arrays. The fixture asserts `expected.lostValues: {}` (associative) and `expected.failures: []` (sequential). After `json_decode($json, true)`, both decode to the same PHP empty array. The PHP test's `assertSame([], $result['lostValues'])` and `assertSame([], $result['failures'])` cannot distinguish them at the comparison level — both pass for an empty PHP array regardless of whether the runner emits "intended associative" or "intended sequential" shape. The TS side enforces this distinction; the PHP side cannot. This is a known limitation of the PHP language, NOT a bug in the runner or the test. The documentation step quotes this into the progress session; the Phase 5 review's Appendix A will note it as a known PHP-side limitation.

- **Source lookup order drift gap**: the current 15-case fixture does NOT include a case where the same key exists in BOTH `lostValues` and `values`. A drift where PHP checks `values` first would not be caught by the current parity tests. This gap is flagged here and in `cross-source-parity-table.md`; downstream tightening (a 16th fixture case at fixture-evolution time) would close it. ifm-5-review may surface this as a Medium finding for fixture coverage expansion in a future phase or as a follow-on task.

- **`composer dump-autoload-dev` may be required**: the existing `composer.lock` includes the `WCEPro\Tests\` autoload mapping but the optimised classmap may need refresh for `RunnerTest` to discover. ifm-1-2 confirmed subdirectory discovery works without regeneration for `WCE\Tests\Migrations\PathTest`; the same should hold here for `WCEPro\Tests\Migrations\RunnerTest` (same PSR-4 → subdirectory convention). If discovery fails on first run, `composer dump-autoload-dev` is the canonical refresh; the prompt instructs the generator to run it as a fallback rather than as a default.

- **Path resolution depth fragility**: `__DIR__ . '/../../../../../../tests/fixtures/...'` (six levels up) is path-depth-fragile. If the premium plugin's test directory ever moves (e.g., to `wp-component-editor-pro/tests/php/`), the resolution breaks silently. The `realpath()` check throws a clear `\RuntimeException` rather than no-op-ing, so the failure is visible. The alternative — `dirname(ABSPATH, 4)` — is more robust if `ABSPATH` is the right anchor; `ABSPATH` typically is `/var/www/html/wp/` so `dirname(ABSPATH, 4)` lands at the WP install parent, not the repo root. Either form works; the `__DIR__` + `realpath()` form is the safer default.

- **PHPUnit `--testdox` output relies on the data-provider key being the case name**: the generator must use `yield $case['name'] => [$case]` (named yield) rather than `yield [$case]` (sequential yield). If the form is wrong, `--testdox` shows generic numeric data set names ("with data set #0", "with data set #1") and the evaluator's named-test verification has nothing to grep for. The integration-sites file explicitly calls this out; risk is low but real.

- **Free-plugin `WCE\Migrations\Path` not autoloaded in premium tests**: the WP test bootstrap loads both plugins when `WP_TESTS_LOAD_WPCE_PRO=1`, but in some test isolation scenarios (e.g., if a future task adds `--testsuite` partitioning), the free plugin might not load. The runner's `use WCE\Migrations\Path` would then fatal at class-load time. The current Makefile configuration loads both — risk is low — but worth flagging.

- **High-deviation expectation**: cross-language byte-identical parity historically surfaces 1-3 deviations per implementation (encoding asymmetries, PHP-array semantics, JSON edge cases). The deviation budget for this task is approximately 1-2 deviations within the spec's plan-budget of 4-6 deviations across 16 tasks. The deviation documentation template handles the iteration cleanly.

No predecessor task is missing — ifm-5-1 (fixture + TS test), ifm-1-2 (Path PHP class), and ifm-3-1 (TS runner reference) are all complete and their handoffs are read by the generator. The validation suite (`make test` alone) is adequate for the task's complexity because the load-bearing parity proof is the fixture-driven assertion shape itself, and PHPUnit covers it.
