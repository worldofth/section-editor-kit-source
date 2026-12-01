agent_step: generator
predecessor_reads:
  - task_id: ifm-5-2
    handoff: handoffs/generator-result-2.md
    notes: "Read at runtime via predecessor-output.md briefing. Runner.php source re-read directly to confirm migrateAfterReconcile signature and failure record shape."
  - task_id: ifm-1-4
    handoff: "(no direct handoff read — ConfigLoader.php re-read directly)"
    notes: "ConfigLoader.php lines 49-145 read at runtime to confirm getSection/getConfigForPostType/assemblePostType signatures and migrations passthrough at line 141-143."
tool_friction:
  - pattern: "REST server singleton collision — Bootstrap routes blocked test stub routes"
    detail: "All five happy-path tests returned 404 across three iterations. Root cause: premium Bootstrap registers a real RestController at plugins_loaded → rest_api_init before test setUp fires. WordPress REST's first-registered handler wins for same method+route. The initial fix attempt (resetting $GLOBALS['wp_rest_server'] = null) was insufficient because rest_get_server() re-fires rest_api_init, which re-registers the Bootstrap's handler first. The correct fix — remove_all_actions('rest_api_init') before registering the stub controller — was discovered after inspecting global $wp_filter callbacks in the container."
    count: 3
  - pattern: "Anonymous class constructor extra-param pattern required manual verification"
    detail: "Anonymous class extending ConfigLoader with extra constructor params for stub data needed a container test to confirm the override pattern worked. The IDE reported 'Undefined method addSection' (static analysis false positive). Container test confirmed the pattern works correctly."
    count: 1
clean_runs:
  - "All source file reads (RestController.php, Bootstrap.php, Runner.php, RestControllerTest.php, ConfigLoader.php) succeeded first attempt with correct line numbers."
  - "make up confirmed containers already running — no wait needed."
  - "Forbidden patterns audit (rg -F) returned clean on first run after removing update_post_meta from comments."
  - "npm run build passed first attempt with no TS/build errors."
  - "All 13 test methods passed once the remove_all_actions fix was applied — no flaky tests."
suggestions:
  - "The integration-sites.md and prompt could note the Bootstrap route-collision problem and prescribe remove_all_actions('rest_api_init') + $GLOBALS['wp_rest_server'] = null as the canonical test-setUp pattern for migration endpoint tests. The RestControllerTest.php precedent works because those routes (global-sections CRUD) are gated on globalConfig != null, so the Bootstrap's controller (null globalConfig) doesn't register conflicting routes. Migration routes are unconditional, making this collision unique to ifm-6-1."
  - "The prompt's forbidden patterns audit command uses rg -F which matches comments. Clarifying that the audit targets executable code lines (not comment lines) would prevent superficial review friction. Alternatively, the prompt could note that comment-only hits are acceptable as long as there are no executable-code hits."
