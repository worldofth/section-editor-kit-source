agent_step: generator
tool_friction:
  - pattern: "Docker containers not running on first test attempt"
    detail: "make test failed immediately with 'service php-cli is not running'. Had to run make up first, then retry."
    count: 1
  - pattern: "Existing tests broken by implementation change"
    detail: "Changed edit URL pattern in list tables caused two pre-existing tests to fail. Discovered only after running the full test suite. Had to update both tests to match the new URL shape before the suite went green."
    count: 1
clean_runs:
  - "All Read calls for context files (MetaBox.php, AdminPages.php, wp-component-editor.php, ConfigFileManager.php, AdminPagesTest.php) succeeded first attempt."
  - "All Edit calls applied cleanly without needing re-reads — the old_string values were sufficiently unique."
  - "New tests for renderEditPage/renderCreatePage all passed on the first run after the existing-test fixes."
suggestions:
  - "For the 'Docker not running' friction: the prompt could include a pre-flight step to check docker status (make ps / make isAccessible) before running make test, rather than letting it fail silently."
  - "For the 'existing tests broken by URL change' friction: the prompt could explicitly note when an implementation change will affect existing test assertions, and remind the agent to update those tests rather than only adding new ones."
