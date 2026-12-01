agent_step: generator
tool_friction:
  - pattern: "Bash grep aliased to rp in zsh — rg required instead"
    detail: "Initial attempt to use rg via Bash with a trailing '-' in the pattern failed with 'unrecognized flag -' because the pattern began with a dash. Had to switch to the Grep tool for those searches."
    count: 2
  - pattern: "Save flow architecture required multi-file exploration before classifying B-1"
    detail: "The B-1 finding's fix target was listed as 'React source related to Save flow'. The Save button is a native PHP HTML form submit (not a React button), requiring reads of AdminPages.php, ConfigFormHandler.php, HiddenInput.tsx, FilePathSync.tsx, App.tsx, and EditorStateContext.tsx before the correct architecture was understood. The FilePathSync.tsx pattern was the correct model to follow."
    count: 1
clean_runs:
  - "R-1 and N-1 YAML edits: single Edit calls each, no retries needed"
  - "B-2 children.yaml edit: located correct inline section after reading file, Edit succeeded first time"
  - "Type check (npm run type-check) and build (npm run build) both passed on first attempt"
  - "All predecessor handoffs read correctly without errors; no link rot encountered"
suggestions:
  - "For B-1-style findings involving 'Save flow', the prompt could specify whether the Save button is a React component or a native HTML form submit. This distinction determines whether the fix is a React onClick handler or a DOM submit event listener, saving ~3 file reads."
