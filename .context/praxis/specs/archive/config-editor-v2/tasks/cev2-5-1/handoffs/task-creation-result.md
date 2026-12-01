# Task Creation Result: cev2-5-1

## Task Overview

- **ID**: cev2-5-1
- **Title**: Update ConfigTransformer for new field-type form shapes
- **Phase**: 5 — ConfigTransformer Update
- **What it accomplishes**: Updates the ConfigTransformer's type-specific switch statements to read/write direct handles (e.g., `min`, `multiple`, `display`) instead of namespace-prefixed handles (e.g., `numberMin`, `selectMultiple`, `selectDisplay`). This is the core change that makes the transformer work with the new field-type YAML forms introduced in Phase 1 and wired up in Phase 4.

## Template Catalogue Patterns

- **Generator**: Adapted from `templates/generator/general.md`. Added a comprehensive handle mapping reference table covering all ~28 field types' old→new handle mappings (verified against actual YAMLs at authoring time), detailed predecessor output section covering Phase 4 actual outcomes, explicit type injection mechanism documentation tracing the full data flow from AdminPages through React to the transformer, and round-trip verification emphasis per the acceptance-criteria lesson.
- **Evaluator**: Used `templates/evaluator/php-evaluator.md` (PHP variant). Adapted with a critical "expected test failures" section: the existing ConfigTransformerTest uses old namespace-prefixed handles, so test failures in that file are expected after cev2-5-1 changes the transformer. The evaluator must distinguish expected failures (assertion mismatches from handle rename) from genuine failures (exceptions, errors in other test files). This is the key adaptation — without it, the evaluator would iterate on expected failures.
- **Documentation**: `templates/documentation/standard.md` with minimal adaptation. Commit type set to `feat`.

## Validations Rationale

- `php-test` — PHP-only task modifying ConfigTransformer.php. Confirmed `make test` exists in `config/commands.json`. No TypeScript files are touched so type-check/lint/build are not applicable.

## Prompt Design Choices

### Generator prompt
- Optimised for: handle mapping completeness. The transformer has ~30 switch cases in two mirrored methods, and every case needs updating. The handle mapping table gives the generator a reference to work from rather than having to reverse-engineer each mapping from the YAML files.
- The "read all field-type YAMLs" instruction ensures the generator verifies the table against reality — the table could have errors if YAMLs were modified after Phase 1.
- Predecessor output section describes what Phase 4 actually built (zero code changes in 4-1, injectChildrenSections + breadth-first fix in 4-2) so the generator understands the current code state.
- Explicit boundary: do not modify tests. This prevents scope creep into cev2-5-2's territory.

### Evaluator prompt
- The expected-failure distinction is the most important adaptation. Without it, the evaluator would report ConfigTransformerTest failures as genuine issues and force iteration. With it, the evaluator knows to pass if the only failures are expected assertion mismatches from the handle rename.
- Qualitative review dimensions are tuned to the transformer domain: handle mapping completeness, type injection correctness, structural transform preservation, content-type path safety.

## Concerns and Risks

- **Handle mapping table accuracy**: The table was verified against every field-type YAML at authoring time and is accurate. The generator is still instructed to read actual files in case YAMLs are modified between authoring and execution.
- **Type injection complexity**: The prompt now documents the full data flow: AdminPages loads field-type configs → assembles as `type: sections` field → React creates sections with `handle` = field type name → editor JSON has section handle but no `type` form field → transformer must inject `type` from the section handle. The generator still needs to read the code to understand where the section handle is available in the editor data structure at the point the transformer processes it.
- **Content-type path**: Changes to the transformer could inadvertently break the content-type path even though it's out of scope. The evaluator checks for this.
- **Expected test failures**: The evaluator's expected-failure logic is a judgment call. If the generator introduces bugs that happen to look like handle renames, they could be missed. The cev2-5-2 task and Phase 5 review provide additional safety nets.
