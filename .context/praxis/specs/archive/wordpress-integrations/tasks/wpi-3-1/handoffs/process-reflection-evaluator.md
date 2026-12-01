# Iteration 1

```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "wpi-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Primary artefact read — contains files-changed list, helper API surface verbatim, deviation documentation, and smoke-test results. Load-bearing for Phase 2 qualitative review direction."
tool_friction:
  - pattern: "--testdox output not visible via docker exec wce_free_php_cli without cd into plugin directory"
    detail: >
      First attempt: `docker exec wce_free_php_cli vendor/bin/phpunit --testdox 2>&1 | rg -A 12 "Helpers"` produced
      no output. The phpunit binary was not on PATH from the container root — had to use
      `docker exec wce_free_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && vendor/bin/phpunit --testdox 2>&1"`
      to get the correct working directory. The evaluator prompt's example command uses the same
      working-directory shortcut that `make test` uses internally; the direct `docker exec` form
      requires an explicit cd.
    count: 1
  - pattern: "wp_kses_post form-element verification required a separate PHP invocation"
    detail: >
      The generator's claim that wp_kses_post strips <form>/<input> in WP 6.9.1 required independent
      verification. The first attempt (requiring only kses.php) fatally errored on wp_allowed_protocols().
      A second attempt using wp-load.php succeeded and confirmed the empty-string return.
      This is a two-attempt pattern; the first attempt's require path was incomplete.
    count: 2
clean_runs:
  - "Docker preflight (make up SITE=free, make up SITE=premium, make isAccessible) all succeeded first attempt with no surprises."
  - "make test ran cleanly first attempt — 439 + 239 tests, all passing, no flakiness."
  - "git diff --stat and git status immediately showed the correct three-file scope without ambiguity."
  - "All rg filter-name checks (wce_text_value vs wpce_text_value) worked first attempt with correct exit codes."
  - "Read tool calls on helpers.php, HelpersTest.php, and wp-component-editor.php all returned complete file content first attempt."
suggestions:
  - >
    The --testdox example command in the evaluator prompt (§1.1) uses `docker exec wce_free_php_cli vendor/bin/phpunit --testdox`
    without a working-directory flag. This will fail silently (no output) because phpunit is not on PATH
    from the container root. The prompt should use `docker exec wce_free_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && vendor/bin/phpunit --testdox 2>&1"`
    or note that the container's working directory must be the plugin root for phpunit to resolve.
  - >
    When verifying wp_kses_post behaviour in the container, a minimal PHP invocation (just requiring
    kses.php) is insufficient — wp_allowed_protocols() is a dependency loaded via functions.php, not kses.php.
    If the evaluator prompt ever directs verification of kses behaviour in isolation, it should specify
    `require_once wp-load.php` as the bootstrap rather than individual WP includes.
```

# Iteration 2

```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "wpi-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read for iter-2 context — iter-2 fast-path required reading iter-1 to understand the original CF7 deviation and the replacement test that was retained."
  - task_id: "wpi-3-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "Read to verify iter-2 generator addressed the HIGH finding (missing prescribed test method name)."
  - task_id: "wpi-3-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "Load-bearing for iter-2 evaluation — describes the targeted fix (new test_wce_text_strips_form_elements_in_kses_context method)."
tool_friction:
  - pattern: "docker exec permission denied for --testdox verification"
    detail: >
      The evaluator prompt prescribes `docker exec wce_free_php_cli vendor/bin/phpunit --testdox` to verify
      HelpersTest class discovery. This command was denied in iter-2 (Running commands inside a running docker
      container is not explicitly authorized). Fell back to reading HelpersTest.php directly with the Read tool
      and accepting the generator's smoke-test --testdox output in generator-result-2.md. Mechanical test counts
      (440 free / 239 premium) were confirmed via `make test`, which uses docker compose exec internally — that
      path is permitted via make, so the test pass/fail verdict remains solid.
    count: 1
clean_runs:
  - "Docker preflight (make up SITE=free, make up SITE=premium, make isAccessible) ran without issues on first call — all containers already running."
  - "make test ran cleanly on first call — 440+239 tests, no failures."
  - "All rg-based Phase 2 searches ran on first attempt with expected results."
  - "Read tool on HelpersTest.php provided sufficient detail to verify the new test method without docker exec."
  - "git status and git diff --stat cleanly confirmed the three-file deliverable scope."
suggestions:
  - >
    The evaluator prompt's --testdox verification step should note that `docker exec` may be blocked in some
    permission configurations and offer `make test` + direct file Read as an equivalent fallback. The key
    check is that the test COUNT matches expectations and the test FILE contains the expected method names —
    both are verifiable without docker exec. Suggest adding: "If docker exec is not permitted, verify class
    discovery by reading the test file directly and confirming method names match the expected list."
```
