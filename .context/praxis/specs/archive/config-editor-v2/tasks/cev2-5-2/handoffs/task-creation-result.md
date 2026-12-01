# Task Creation Result: cev2-5-2

## Task Overview

- **ID**: cev2-5-2
- **Title**: Update ConfigTransformer round-trip tests
- **Phase**: 5 — ConfigTransformer Update
- **What it accomplishes**: Updates ConfigTransformerTest.php to use direct handles matching the transformer changes from cev2-5-1. After this task, all PHP tests should pass. The round-trip tests are the primary evidence that the transformer works correctly with the new form shapes.

## Template Catalogue Patterns

- **Generator**: Adapted from `templates/generator/general.md`. Key adaptation: the generator is explicitly instructed to read the actual ConfigTransformer.php state after cev2-5-1's changes rather than assuming the plan's predicted interface. This follows the predecessor output principle — work with what was actually built, not what was planned. Coverage requirements are spelled out: all ~28 field types, edge cases, structural transforms.
- **Evaluator**: Used `templates/evaluator/php-evaluator.md`. Unlike cev2-5-1's evaluator which had expected-failure logic, this evaluator expects ALL tests to pass — the entire purpose of this task is to fix the tests. Qualitative review is tuned to test quality: coverage completeness (cross-reference against field-type YAMLs), handle correctness, assertion quality, edge case coverage.
- **Documentation**: `templates/documentation/standard.md` with minimal adaptation.

## Validations Rationale

- `php-test` — PHP-only task modifying ConfigTransformerTest.php. Tests must all pass after this task. No TypeScript involvement.

## Prompt Design Choices

### Generator prompt
- The "read actual state" instruction is the most important design choice. The generator depends on cev2-5-1's output, and the actual implementation may differ from the plan's predictions. Hardcoding assumed handle names would create brittle prompts that break on deviation.
- Coverage requirements enumerate specific categories (simple, option-heavy, nested, compound, WordPress, structural transforms, edge cases) to prevent the generator from taking shortcuts on less common field types.
- Boundary: modify ONLY the test file. If the generator discovers transformer bugs, document them in the handoff but do not fix — keeps scope clean.

### Evaluator prompt
- No expected-failure exceptions — all tests must pass. This is the simplest evaluator configuration.
- Coverage completeness check: the evaluator cross-references test methods against field-type YAMLs to identify untested field types. This is the acceptance-criteria lesson in action.

## Concerns and Risks

- **Dependency on cev2-5-1 accuracy**: If cev2-5-1 has bugs, the tests written by cev2-5-2 could encode those bugs as passing assertions. The Phase 5 review is the safety net for this.
- **Test data construction**: Building correct editor JSON test data for all 28 field types requires understanding both the YAML form shapes and the transformer's expectations. The generator needs to read both the transformer and the YAMLs.
- **Missing coverage**: The existing test file covers most field types but could have gaps. The generator is instructed to add tests for any missing types.
