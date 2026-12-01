```yaml
agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "IDE diagnostics false positives on WP_UnitTestCase"
    detail: "After writing HelpersTest.php, the IDE emitted P1009/P1013 errors for WP_UnitTestCase and its assertion methods. These are false positives — the IDE lacks WordPress test stubs. All other test files in the suite use the identical pattern. No code change was needed; the diagnostics were dismissed after confirming the pattern against SectionRenderServiceTest.php."
    count: 1

  - pattern: "wp_kses_post behaviour discovery via live test run"
    detail: "The prompt stated that CF7's <form>/<input> output survives wp_kses_post. This was incorrect for WP 6.9.1: <form> was removed from $allowedposttags in WP 5.0.1 and <input> was never in the list. Two tests failed on the first make test run. Diagnosed by (1) reading kses.php in the container and (2) running a debug test class (KsesDebugTest.php, later removed) to confirm the actual output. Required two iterations of test authoring."
    count: 2

  - pattern: "Docker container not running on first test attempt"
    detail: "First attempt to run docker exec wce_free_php_cli failed with 'container is not running'. Had to run make SITE=free up before the test invocation."
    count: 1

  - pattern: "debug test file needed manual cleanup"
    detail: "KsesDebugTest.php was temporarily created in the tests/ directory to confirm kses behaviour, then had to be removed via docker exec rm before the final make test run. A test file created for diagnosis purposes is excluded from the suite only if removed before the run; the removal step added a small amount of overhead."
    count: 1

clean_runs:
  - "New file creation for includes/helpers.php — Write tool succeeded first attempt, content matched the prompt spec verbatim."
  - "Edit to wp-component-editor.php — single require_once insertion between autoloader and define() block, succeeded on first attempt."
  - "All self-containment rg checks (function wce_text / apply_filters / do_shortcode / wp_kses_post / require_once / sage theme zero-hit) passed on first attempt after the files were created."
  - "Final make SITE=free test run (after test fixes) — 439 tests OK, no unexpected failures."

suggestions:
  - "The prompt's claim that 'CF7's <form> output survives wp_kses_post' is incorrect for WP 6.9.1. The test authored from that claim caused two failures. The predecessor-output.md or prompt should include a caveat: 'verify that <form> and <input> are in $allowedposttags at runtime before writing the CF7-shape test; WP 5.0.1 removed <form> from $allowedposttags and the conditional re-add at kses.php:1089 only fires when <input> is ALREADY present'."
  - "The prompt should note that docker containers may need to be started before running make test — either add a make SITE=free up precondition or note the container-name check pattern."
```
