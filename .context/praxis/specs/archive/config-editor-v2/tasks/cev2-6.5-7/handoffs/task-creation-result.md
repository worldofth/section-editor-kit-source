# Task Creation Result — cev2-6.5-7

## Task Overview

- **ID**: cev2-6.5-7
- **Title**: Fix injectChildrenSections recursion and trim tab/sections field-type YAMLs
- **Phase**: 6.5
- **Context**: Fixes the infrastructure bug that caused cev2-6.5-4 (content-type editor rewrite) to fail its save round-trip. The rewrite itself is committed and correct — the bug is in how field-type configs are injected into nested children nodes.

## Template Catalogue Patterns

- **Generator**: Adapted from `generator/general.md`. The prompt is highly specific — it includes exact code references for the bug location, the recommended fix (Option B from evaluator analysis), and line-by-line instructions for trimming tab.yaml and sections.yaml. No generic template sections needed.
- **Evaluator**: Adapted from `evaluator/prompt.md`. Stripped TypeScript checks (type-check, lint, test, build) since this task only modifies PHP and YAML. Retained php-test, lint-config-field-types, and browser. Browser scenarios are the critical gate — specifically the save round-trip that verifies the hierarchy is preserved.
- **Documentation**: Based on `documentation/standard.md` with a special addition: the documentation step resets cev2-6.5-4's status to passed when cev2-6.5-7 passes, since the infrastructure fix unblocks the rewrite.

## Validations Rationale

- `php-test`: The pre-processing change in `loadFieldTypes()` could affect PHP behaviour — tests verify no regression.
- `lint-config-field-types`: The YAML trimming must produce valid field-type configs.
- `browser`: The save round-trip is the primary acceptance criterion — it cannot be tested by unit tests alone because the bug manifests through the PHP→JSON→React→PHP pipeline.
- No TypeScript checks: This task modifies zero TypeScript files.

## Prompt Design Choices

The generator prompt embeds the exact bug location (line numbers, code snippets) and the evaluator's recommended fix rather than asking the generator to diagnose the issue. This is intentional — the diagnosis is complete, the fix is well-defined, and the generator's job is execution, not investigation.

The evaluator prompt includes 5 browser scenarios: hierarchy rendering, save round-trip (critical), section editor regression, and verification that both YAML files were correctly trimmed. The round-trip gate requires a byte-level before/after diff of the YAML file.

## Concerns and Risks

- **One-level pre-processing depth**: The fix pre-processes configs one level deep. If a future field type nests children three levels deep, the same issue could recur. This is acknowledged and acceptable for the current use case (tabs → tab → fields).
- **PHP test impact**: The pre-processing loop changes what `loadFieldTypes()` returns. If existing tests assert specific field counts in the meta-config, they may need updating.
