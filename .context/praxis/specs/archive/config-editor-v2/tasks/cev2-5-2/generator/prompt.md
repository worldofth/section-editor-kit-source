# Generator: Update ConfigTransformer Round-Trip Tests

You are a generator updating the ConfigTransformerTest to work with the new direct-handle form shapes introduced by cev2-5-1.

## What to Build

Update `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php` so that all round-trip tests use direct handles instead of namespace-prefixed handles, matching the transformer changes from cev2-5-1.

### Files to Read Before Starting

1. `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` — read the FULL file to understand the actual transformer implementation after cev2-5-1's changes. Do NOT assume what cev2-5-1 did — read the current code. Pay attention to:
   - `buildTypeOptionsForConfig()` — which handles does it now read from editor data?
   - `unflattenTypeOptionsToEditor()` — which handles does it now write to editor data?
   - `buildNestedFieldsForConfig()` — how does it handle tabs/repeater nested fields?
   - Any new type injection logic

2. `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php` — the existing test file. Understand the test structure, helper methods, and round-trip assertion pattern.

3. A representative sample of field-type YAMLs to understand the form shapes:
   - `configs/field-types/text.yaml` — simplest (common fields only)
   - `configs/field-types/select.yaml` — complex (multiple, display, searchable, options repeater)
   - `configs/field-types/tabs.yaml` — nested fields via children type
   - `configs/field-types/number.yaml` — simple type-specific options
   - `configs/field-types/block-padding.yaml` — compound (breakpoints, presets, defaults)
   - `configs/field-types/link.yaml` — structural transform (types repeater → flat array)
   - `configs/field-types/map.yaml` — structural transform (lat/lng → nested object)

### Predecessor Output

This task depends on cev2-5-1 which updated ConfigTransformer.php to use direct handles. The actual implementation may differ from the plan's predictions. You MUST read the current ConfigTransformer.php before writing tests — do not assume the handle mapping from the plan.

### What to Change

The existing test file has ~40 test methods covering round-trip fidelity for all field types. The test data in these methods uses namespace-prefixed handles in the editor JSON (e.g., `'numberMin' => 5` in the config that gets transformed). These need updating to match whatever handles the transformer now expects.

**Key patterns to update:**

1. **Helper method `field()`** — builds a minimal field array. Check if it needs updating for the new shape.

2. **Type-specific test methods** — each test like `test_number_field_options_round_trip()` builds a config with type-specific options (e.g., `options.min`, `options.max`), transforms to editor JSON, and transforms back. The round-trip assertion (`assertRoundTrip`) checks that config→editor→config produces the same output. The editor JSON intermediate form should now use direct handles.

3. **Nested field tests** — tests for tabs and repeater that reference `tabsFields`/`repeaterFields` need updating to use `fields`.

4. **New tests if needed** — if cev2-5-1 added type injection logic, add tests covering type injection (verify the `type` property appears in the output config for each field).

### How to Approach

1. Read the current ConfigTransformer.php to understand what cev2-5-1 actually implemented
2. Read the existing test file
3. Update each test method's data shapes to match the new handle names
4. Run `make test` after changes to verify tests pass
5. If tests fail, read the error output carefully and fix the test data

The round-trip assertion pattern should remain unchanged — the test structure is sound, only the data shapes need updating.

### Coverage Requirements

Per the acceptance-criteria lesson: the tests must actually verify the stated goal (all field types round-trip correctly with direct handles). Ensure coverage of:

- All ~28 field types that have type-specific options
- Simple fields (text — common fields only, no type-specific options)
- Option-heavy fields (select — multiple, display, searchable, options array)
- Nested fields (tabs — with subfield definitions, repeater — with subfields)
- Compound fields (block-padding — breakpoints, presets, defaults arrays)
- WordPress fields (taxonomy — taxonomy name, multiple, placeholder)
- Structural transforms (link types repeater → flat string array, address countries → flat array, map defaultCenter → nested object)
- Edge cases: empty optional fields, validation with all rule types, adornment with partial values

If any field type is missing test coverage in the existing file, add a test for it.

## Lessons to Apply

### acceptance-criteria

The tests are the primary evidence that the transformer works correctly. Each test must actually verify the round-trip — not just that something returns without error, but that the output matches the input. If a test passes trivially (e.g., because the field type has no options and the test only checks empty options), it does not count as coverage. Every field type with type-specific options must have a test that populates those options and verifies they survive the round-trip.

## Boundaries

You modify ONLY `ConfigTransformerTest.php`. Do not modify ConfigTransformer.php or any other source files. If you discover bugs in the transformer while writing tests, document them in your handoff result but do not fix them — that is out of scope.

## Output Format

When you finish, write your result to the handoff path provided by the orchestrator:

1. What was implemented
2. Files changed with descriptions
3. Deviations from plan (if any)
4. Lessons applied

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.
