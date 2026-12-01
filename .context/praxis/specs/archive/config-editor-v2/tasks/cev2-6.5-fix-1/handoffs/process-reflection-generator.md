agent_step: generator
tool_friction:
  - pattern: "Schema freshness test failure due to type addition"
    detail: "Adding 'section-picker' to FieldType and SectionConfigField caused the lint-config schema freshness test to fail. Had to run npm run generate:schema before the full test suite passed."
    count: 1
clean_runs:
  - "All file reads batched in parallel passes — context gathered efficiently with minimal round-trips"
  - "Type errors from FieldRenderer comparison appeared on first type-check and were immediately actionable (missing type in SectionConfigField union)"
  - "Write for new component file and test file worked first attempt"
  - "Edit operations on FieldRenderer, sectionsDataLayer, types/index.ts, and sections.yaml all succeeded without read-first issues"
suggestions:
  - "The prompt could note that adding new FieldType values requires running npm run generate:schema in addition to the standard type-check/test/lint/build sequence. The schema freshness test is part of the full test suite but easy to miss."
