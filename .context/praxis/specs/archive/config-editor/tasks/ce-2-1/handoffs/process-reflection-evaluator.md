agent_step: evaluator
tool_friction:
  # --- Iteration 1 ---
  - pattern: "Git diff missed newly-added methods on first attempt"
    detail: "Initially ran 'git diff HEAD~1 HEAD' which showed only the Phase 1 review commit changes. The actual ce-2-1 generator changes were uncommitted working-directory changes. Had to re-run 'git diff HEAD' (no range) to see the correct diff showing new methods."
    count: 1
  - pattern: "Browser access blocked — required WP-CLI diagnostic loop"
    detail: "The sections list page returned 'Sorry, you are not allowed to access this page.' before any browser checkpoint could be captured. Required three separate WP-CLI commands to diagnose: list plugins (active), list users (admin has administrator role), eval current_user_can('edit_themes') (returns false), eval DISALLOW_FILE_EDIT constant (true). Four tool calls to identify the root cause."
    count: 1
  # --- Iteration 2 ---
  - pattern: "Create page URL discovery"
    detail: "The prompt specified 'navigate to the create new config page' without an exact URL. First attempt used page=wce-config-new which returned a WordPress error page. Required a rg search of AdminPages.php to discover the correct URL pattern (page=wce-config-edit&type=section&action=create)."
    count: 1
clean_runs:
  - "PHP test command (make test) ran cleanly on first attempt — 204 tests, 538 assertions, all passed (both iterations)."
  - "make isAccessible confirmed site reachability on first attempt."
  - "agent-browser open, snapshot -i, fill, click login flow all worked first time in iteration 2."
  - "Screenshot saves to explicit absolute paths worked correctly first attempt."
  - "DOM verification via agent-browser eval found .cf-section-editor, .cf-section-editor__root, and hidden input on first attempt."
  - "Hidden input sync verification worked cleanly — fill then eval matched expected updated JSON."
suggestions:
  - "The evaluator prompt should note that 'edit_themes' is stripped by DISALLOW_FILE_EDIT and suggest evaluators check this constant when diagnosing 'not allowed' errors on admin pages. A note in the browser testing section — 'if you see a permissions error, check DISALLOW_FILE_EDIT and DISALLOW_FILE_MODS via WP-CLI before debugging further' — would save the diagnostic loop."
  - "The evaluator prompt should clarify whether 'git diff HEAD' (uncommitted changes) or 'git diff HEAD~1 HEAD' (last commit) is the intended review target, since in sequential mode the generator does not commit."
  - "Scenario 3 in the browser test should specify the exact URL for the create page (or describe the URL shape) rather than 'navigate to the create new config page' — without an explicit URL, the evaluator must search source code to discover the pattern."
