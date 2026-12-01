agent_step: evaluator
tool_friction:
  - pattern: "Bash background task notifications interrupting foreground flow"
    detail: "Several agent-browser commands completed in background mode and sent completion notifications mid-session, causing confusion about which output belonged to which command. Specifically 'get text h2' and 'find text Sections click' both ran as background tasks and failed silently, requiring manual URL checks to diagnose."
    count: 4

  - pattern: "WP admin section editor URL discovery"
    detail: "First attempt to navigate to the config editor used a guessed URL format (admin.php?page=wce-section-editor&section=...) which returned 'Sorry, you are not allowed to access this page.' Had to navigate to admin dashboard, get snapshot, then use JS eval to discover the actual URL format (admin.php?page=wce-config and admin.php?page=wce-config-edit&type=section&path=...)."
    count: 2

  - pattern: "agent-browser click with ref failing in background mode"
    detail: "Multiple clicks using @ref syntax were dispatched as background tasks (b7kk3r3jb, b5kykva2c) and failed with exit code 1. The cause appeared to be stale refs after page navigation. Fallback to JS eval (document.querySelector/click) was needed to reliably navigate."
    count: 3

  - pattern: "Modal scroll not working via agent-browser scroll"
    detail: "When the component picker modal was open, agent-browser scroll down 300 did not scroll within the modal overlay. Had to use agent-browser eval with dialog.scrollTop instead. The eval approach also failed to scroll the modal. Ultimately worked around by using the search box inside the modal to filter results."
    count: 2

  - pattern: "Range slider value setting via ArrowRight loop"
    detail: "Setting the range slider to 42 required 42 individual agent-browser press ArrowRight calls in a loop. Each call completed successfully but the loop was slow. An alternative would be to use JS eval to directly set the slider value and dispatch the change event, but that risks not triggering React's synthetic event system. The loop approach worked reliably."
    count: 1

  - pattern: "Publish button not clickable via agent-browser snapshot ref"
    detail: "The Publish button was not visible in the accessibility tree snapshot (no matching ref), requiring fallback to JS eval (document.getElementById('publish').click()). The button exists as a native input[type=submit]#publish not exposed in the a11y tree."
    count: 1

  - pattern: "Test data contamination via browser UI"
    detail: "Scenario 2 (B-1) required adding a field with empty label, then filling it and saving. The save wrote through the WP admin config editor and reformatted cta.yaml (all string values quoted) and left a 'testField' entry in the file. The evaluator attempted to remove the field and re-save, but a second save still wrote a reformatted version with testField persisting. The evaluator cannot revert file changes (no source modification allowed), so this must be flagged in the result."
    count: 1

clean_runs:
  - "All 6 mechanical checks (type-check, lint, test, build, lint-config, lint-config-field-types) ran cleanly on first attempt with correct exit codes"
  - "git diff for fixture-isolation checks ran without issues and all protected files showed no generator changes"
  - "Docker pre-check (make ps, make isAccessible) succeeded on first attempt"
  - "WordPress login flow worked first try via snapshot refs"
  - "Searching 'Kitchen Sink' in component picker immediately found both sections (N-1 scenario)"
  - "JS eval approach to capture window.alert message worked cleanly for B-1 verification"
  - "ksRangeSingle DOM inspection on public page returned correct value '42' on first JS eval"

suggestions:
  - "For Scenario 2 (B-1 save validation), the evaluator prompt should explicitly warn against using a shipped fixture (cta.yaml, kitchen-sink.yaml) as the test bed. It should require creating a new scratch section via Add New in the sections list, then using only that section for the add-field / empty-save test. This prevents contamination of shipped fixtures via YAML reformatting on save-through-browser."
  - "The prompt should note that the WP admin component picker is accessible via admin.php?page=wce-config and config edit via admin.php?page=wce-config-edit&type=section&path=X.yaml — the URL format is not obvious from the admin nav labels."
  - "For range slider interaction, the prompt could suggest using JS eval to call the slider's React fiber dispatch rather than 42 sequential ArrowRight presses, reducing friction for range field testing."
