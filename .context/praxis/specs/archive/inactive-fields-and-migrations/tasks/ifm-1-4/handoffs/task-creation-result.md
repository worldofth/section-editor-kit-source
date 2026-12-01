# Task Creation Result — ifm-1-4

## Task overview

ifm-1-4 adds PHP-side support for the migrations YAML schema introduced in ifm-1-1: `ConfigTransformer.php` gains a `transformMigrationsToConfig` method that mirrors the existing `transformValidationToConfig` (lines 297–327) and wires into the per-config dispatch loops in `editorToConfig` and `configToEditor`, and `ConfigLoader.php` gains a load-time conflict-validation step that rejects configs where two migration rules in the same config share a non-empty `to` path. PHPUnit coverage is six round-trip cases in `ConfigTransformerTest.php` and three conflict-validation cases in `ConfigLoaderTest.php`. The task closes spec acceptance criterion AC-10 ("Conflict validation fires") at the data-layer level and lays the PHP-side foundation for Phase 4's `MigrationsEditor` UI (which consumes the transformer's editor-form output) and Phase 5's PHP migration runner (which consumes the loader's validated configs).

The task exists at this position because every later phase depends on the YAML migrations array surviving its trip through PHP: Phase 4's editor needs round-trip fidelity, Phase 5's runner needs validated input. Putting the round-trip and the conflict validation in Phase 1 means Phase 4 can assume "if it's in the editor, it'll save correctly" and Phase 5 can assume "if it loaded, it has no conflicts."

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/general.md` — pure PHP work, no React, no praxis-infra. The "adapt" choice fits cleanly because the work has two named files to mirror (`ConfigTransformer.php`, `ConfigLoader.php`) with specific patterns to follow (`transformValidationToConfig` at lines 297–327 is the structural model). The generator template's "Read existing patterns first" / "Prefer surgical edits" / "Keep it minimal" stance maps directly to the task's shape: don't invent — mirror the validation-array pattern with migrations-array content.

The evaluator prompt adapts `templates/evaluator/prompt.md` with four task-specific audits. Audit A (test case enumeration via `rg`) and Audit B (asymmetric transformer pattern adherence) catch the most common drift symptoms — missing test cases and invented symmetry where the existing pattern is asymmetric. Audit C (`_id` stamping in editor-side direction) catches a specific "tests pass while production fails" gap: the round-trip tests don't exercise the editor UI, so if the generator forgets to stamp `_id`, the tests will pass but the React-side repeater will break in Phase 4. Audit D (conflict validation surface check) verifies the loader's error-surfacing matches existing patterns rather than inventing new ones.

The documentation prompt is `templates/documentation/standard.md`. No deviation variant — the planned approach is concrete. Task-specific notes call out the AC-10 closure, the A6 partial-validation touchpoint, and the premium-suite `make test` gate (lesson `premium-suite-default-test`, weight 2) so the session surfaces all three.

## Validations rationale

The validations array is `[php-test, lint-config]`.

- **`php-test`**: PHPUnit covers both the round-trip tests in `ConfigTransformerTest.php` and the conflict-validation tests in `ConfigLoaderTest.php`. `make test` runs both the free-plugin suite (where these tests live) and the premium-plugin suite (where no changes were made but the gate confirms nothing premium-side regressed). Command exists in `config/commands.json`.
- **`lint-config`**: The existing YAML configs must continue to validate against the regenerated schemas (which now include the optional `migrations` field per ifm-1-1). lint:config is the canonical "did the schema tightening break any shipped YAML?" gate. There's intentional overlap with ifm-1-1's lint-config gate — ifm-1-1's covered the TS-side schema generation; this gate covers the PHP read path. Command exists in `config/commands.json`.

`type-check`, `lint`, `test`, `build`, and `browser` are excluded: no TypeScript or JavaScript files are touched, no UI surface, no bundle implication. Including them would burn iterations on irrelevant validation.

## Prompt design choices

The generator prompt is optimised for **disciplined mirroring** of an asymmetric existing pattern. The PHP `ConfigTransformer.php` has a subtle convention: `transformValidationToConfig` exists at lines 297–327, but `transformValidationToEditor` does NOT — the editor-side conversion is inside `transformFieldsToEditor`'s per-field loop, which stamps `_id` on each entry. The prompt names this asymmetry explicitly and instructs the generator to mirror it (build `transformMigrationsToConfig` to match `transformValidationToConfig`, and integrate into the existing per-field loop on the editor-side direction rather than building a parallel `transformMigrationsToEditor`). The evaluator's Audit B re-checks this — if the generator drifts to symmetric naming, the lint passes but the convention drifts.

The prompt embeds the conflict-validation semantics carefully: `to` collision = conflict; `from` collision among delete rules is fine; `from` collision among move rules is technically fine but operator-confusing. The prompt acknowledges the operator-confusing case as Low-priority follow-up; the canonical check is `to` collision only. This calibrates the generator's defensive-code scope.

The "Order of operations" sequences reads-before-writes: read the existing transformer end-to-end first, identify the per-field loop where `_id` stamping happens, read the existing loader's error-surfacing pattern, read one existing test for the convention, then implement. The sequence is structural — get oriented before editing — and surfaces the asymmetric pattern early enough that the generator catches it before writing.

The prompt's "Tests" section is the most prescriptive part — six explicit round-trip cases and three explicit conflict cases, each with a one-line description of what it asserts. The prescriptiveness is calibrated: the test names are deterministic so the evaluator's Audit A can `rg` for them, and the assertions are specific enough that the generator can't write a stub.

No static context files are placed in the task folder. The prompt names file paths, line ranges, and structural markers. The lessons-index gives the generator the universal lessons. A static context file would duplicate.

## Concerns and risks

Three concerns.

First, **the asymmetric transformer pattern is genuinely subtle and easy to misread**. A generator who skims `ConfigTransformer.php` and sees `transformValidationToConfig` may infer "there must be a paired `transformValidationToEditor`" — and inventing the paired method would technically work (the round-trip tests would pass) while drifting from the established convention. The prompt names the asymmetry explicitly, and the evaluator's Audit B is the safety net. If the generator does drift, the iteration cycle catches it, but the asymmetry is the only meaningful convention here so the prompt prioritises it.

Second, **the `_id` stamping in the editor-side direction is invisible from the round-trip tests**. Round-trip tests `configToEditor → editorToConfig` produce identical config arrays whether `_id` was stamped or not (because the stamping is added by `configToEditor` and stripped by `editorToConfig`). The React-side repeater is what breaks if `_id` is missing. The evaluator's Audit C reads the diff to confirm `migrations` was added to the per-field loop AND `_id` is stamped on each entry — but the audit is a code-read, not a behavioural test. Phase 4's `MigrationsEditor` browser test (ifm-4-2) will be the end-to-end canary; if Audit C catches the gap, great; if it slips through, Phase 4 surfaces the regression. Acceptable risk for Phase 1 scope.

Third, **the conflict validation depends on ConfigLoader's existing error-surfacing pattern, which the prompt requires the generator to discover** — and ConfigLoader may use more than one pattern in different parts of the file. The prompt names a three-step tiebreaker priority: (1) match any existing "load-time validation rejection" precedent exactly; (2) else use ConfigLoader's consistent unrecoverable-error pattern if one exists; (3) else default to `throw new \RuntimeException(...)` because it's the canonical PHP shape for invariant violations, it's catchable by PHPUnit's `expectException` without WordPress-test-harness contortions, and it's what `\WP_UnitTestCase` consumers expect. The generator records the chosen pattern AND the tiebreaker that drove the choice in the handoff so future PHP error sites (Phase 4+) can follow the same precedent. The evaluator's Audit D reads the existing pattern and the new code's match; if the patterns differ, the audit surfaces it — but the tiebreaker shifts the discriminator from "ambiguous" to "auditable".

Validation coverage feels right for the deliverable: PHPUnit covers both the transformer and the loader, `make test` runs both plugin suites, lint:config covers the schema-to-YAML compatibility. The 1hr complexity estimate matches the scope. The deviation budget allocates room for a discovery-first deviation here — if the loader's existing error-surfacing pattern is unconventional, the generator absorbs the cost in scope and surfaces as a coordination note. The biggest risk is Audit C's invisibility-of-`_id` gap if it slips through; the mitigation is Phase 4's browser test which will catch any regression there.
