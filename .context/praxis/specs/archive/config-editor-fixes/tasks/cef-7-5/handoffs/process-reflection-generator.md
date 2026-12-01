agent_step: generator
tool_friction:
  - pattern: "Schema-freshness test failure requiring mid-run discovery"
    detail: "Changed Field type in src/types/index.ts but did not run npm run generate:schema before the test suite. The lint-config.test.ts schema-freshness check failed with 'Schema files are stale'. Had to run npm run generate:schema and re-run the full suite. The schema-generation-invariant lesson is prescribed but the run order (type change → schema regen → tests) was not enforced by the prompt — it was discovered by test failure."
    count: 1
  - pattern: "Test assertion mismatch after storage format change"
    detail: "sectionsDataLayer.test.ts asserted checkbox_field defaults to '' in the 'should default string field types to empty string' describe block. After defaulting checkbox to [], the test failed. Had to read the test, identify the affected assertion, remove checkbox_field from that test, and add a separate multi-value test. This is expected friction for a storage-format change but the prompt could have called it out explicitly."
    count: 1
  - pattern: "ButtonGroupField.test.tsx not listed in affected tests"
    detail: "The prompt's test-changes section mentioned SelectField and CheckboxField tests but did not list ButtonGroupField.test.tsx. The fix-all-errors sweep correctly extended to button-group multi-mode, but the two existing multi-selection tests still asserted comma-string behaviour and failed. Had to identify and update them after the first test run."
    count: 1
clean_runs:
  - "isMultiValueField predicate and MULTI_VALUE_ARRAY_TYPES set added to sectionsDataLayer.ts on first attempt — the reconcileFields structure was already familiar from compound field work"
  - "MultiValueFieldProps interface added to types.ts on first attempt — straightforward extension of the existing BaseFieldProps pattern"
  - "FieldRenderer multi-value dispatch branch inserted cleanly — the correct insertion point (before string-coercion path, after compound-fields check) was clear from reading the existing structure"
  - "All three component onChange call sites updated correctly on first attempt — pattern was uniform across SelectField, CheckboxField, ButtonGroupField"
  - "npm run build passed on first attempt after all code changes were made"
  - "PHP make test passed on first attempt — confirms no PHP changes were needed"
suggestions:
  - "For tasks that change src/types/index.ts Field union: add an explicit 'run npm run generate:schema immediately after editing index.ts, before running any tests' instruction to the generator prompt or to the schema-generation-invariant lesson. This would prevent the test-failure discovery loop."
  - "For fix-all-errors sweeps: when the prompt lists affected test files, also list any test files for swept-in field types (button-group in this case). The sweep table in the task description identified button-group as a candidate but the test impact was not reflected in the test-changes section."
