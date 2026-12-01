```yaml
agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "ESLint react-refresh/only-export-components blocked exported helper"
    detail: "Initial implementation exported serialiseForClipboard from InactiveFieldsPanel.tsx to allow direct unit testing. The react-refresh/only-export-components ESLint rule fired because the file also exports InactiveFieldsPanel. Had to remove the export and pivot the test strategy to cover branches via the component clipboard integration path. Single extra lint run to confirm the fix."
    count: 1
clean_runs:
  - "type-check passed on first run with no errors"
  - "All 13 InactiveFieldsPanel tests passed on first test run after implementation"
  - "Full 1958-test suite passed clean on first run with no regressions"
  - "Read + Edit tool calls succeeded in order (file read before each edit)"
suggestions:
  - "The prompt could note the react-refresh/only-export-components constraint as a reason not to export the helper. The prompt says 'extracted as a module-level function (preferred — easier to unit-test independently)' implying an export, but the ESLint rule in this project forbids mixing component and non-component exports. A note like 'do not export the helper — keep it module-level unexported and test via the component integration path' would prevent the single-iteration redirect."
```
