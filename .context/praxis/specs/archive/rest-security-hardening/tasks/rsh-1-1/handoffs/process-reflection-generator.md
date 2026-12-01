agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "Large canonical file requires paginated Read + rg confirmation instead of one-shot Read"
    detail: "RestController.php (2400+ lines) and RestControllerTest.php (2360+ lines) both exceeded the single-Read output cap and were truncated at ~1420 lines; needed a second Read with offset to see the remainder (migrations handlers, tail of the test file) before editing. Handled per the task's own line-number-drift guidance by re-locating edit sites via structural markers (route registration calls, permission_callback keys, method names) rather than the quoted advisory line numbers, which had in fact drifted somewhat from the prompt's estimates."
    count: 2
  - pattern: "Test-isolation bug surfaced only by appending new tests after the existing test file's tail"
    detail: "First make test run failed with test_delete_global_section_succeeds_for_administrator returning 500 instead of 204. Root-caused via reading registerFreshControllerWithRepo() and two content-types-ranked custom-controller tests: they null $GLOBALS['wp_rest_server'] and remove_all_actions('rest_api_init') to isolate a one-off controller registration but never restore it, and WordPress's first-registered-route-wins dispatch semantics meant my newly-appended tests (running after the H1c throwing-repo test) silently hit the stale stub controller. Fixed by resetting the REST server state in tearDown(). This took one iteration of diagnosis (read the helper methods, trace do_action/remove_all_actions/rest_get_server semantics) before landing on the fix."
    count: 1
clean_runs:
  - "Route registration edits (three permission_callback swaps) were single, unambiguous string replacements — Edit succeeded first try on each, guided by the unique surrounding context (route path + HTTP method const) rather than line numbers."
  - "make ps / make isAccessible preflight showed both Docker stacks already up; no need to bring them up or down."
  - "make test (both suites) ran cleanly to completion in ~17s combined, no timeout or flakiness across both runs."
suggestions:
  - "For tasks touching RestControllerTest.php specifically, the task prompt's static-context list could flag the registerFreshControllerWithRepo/content-types-ranked wp_rest_server-nulling pattern as a known test-isolation trap for any task that appends tests after those sections — would have saved the one diagnosis iteration."
