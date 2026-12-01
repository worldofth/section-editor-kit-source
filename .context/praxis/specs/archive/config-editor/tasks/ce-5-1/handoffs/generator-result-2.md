# Generator Result — ce-5-1 (iteration 2)

## What was implemented

Two targeted test fixes addressing the two failures identified by the evaluator.

**Fix 1 — ConfigFormHandlerTest key-order mismatch**: The test was using `assertSame($data, $writtenData)` where `$data` had keys in `handle`-first order (`['handle' => 'hero', 'label' => 'Hero Section', 'fields' => []]`), but after wiring the transformer into `handleSubmission()`, `editorToConfig()` builds its output with `label` first. PHP's `assertSame` on arrays is order-sensitive. Changed the assertion to `assertEquals(['label' => 'Hero Section', 'handle' => 'hero', 'fields' => []], $writtenData)`, which uses deep value equality (order-insensitive) and explicitly states the transformer's canonical output shape.

**Fix 2 — ConfigTransformerTest contradictory preset assertions**: The test had `'value' => '0'` (PHP string) in the block-padding preset input, but then asserted `assertStringNotContainsString("'0'", $yaml)`. Symfony YAML correctly single-quotes the string `'0'` to distinguish it from integer `0`, making these two assertions logically incompatible. Changed the preset value to integer `0` (PHP `int`). This means the round-trip assertion `assertEquals($config, $parsed)` now requires integer `0` to survive, which the transformer handles correctly (preset values pass through `addIds`/`stripIds` without type coercion — only dedicated numeric options like `min`/`max`/`step` are coerced). The YAML dump of integer `0` is unquoted, satisfying the `assertStringNotContainsString` assertion.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/ConfigFormHandlerTest.php` — Changed `assertSame($data, $writtenData)` to `assertEquals(['label' => 'Hero Section', 'handle' => 'hero', 'fields' => []], $writtenData)` at line 165 to match the transformer's label-first key ordering without relying on PHP array key insertion order.
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php` — Changed preset `'value' => '0'` (string) to `'value' => 0` (integer) at line 1135 in `test_config_produces_valid_array_for_yaml_dump` to make the round-trip equality assertion and the `assertStringNotContainsString("'0'", $yaml)` assertion logically compatible.

## Deviations

None. Both fixes align exactly with the evaluator's recommended resolutions (Option A for Failure 2 — store as integer, not string).

## Lessons applied

- **acceptance-criteria**: Directly relevant. Both failures stemmed from tests that did not precisely verify the actual data produced. Fix 1 corrects the expected value shape to match what the transformer actually produces; Fix 2 removes a contradictory assertion pair that made correct behaviour impossible to test. The corrected tests now make genuine, coherent assertions about data identity.
