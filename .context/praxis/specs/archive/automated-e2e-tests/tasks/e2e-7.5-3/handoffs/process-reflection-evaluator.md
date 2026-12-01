```yaml
agent_step: evaluator
iteration: 1
tool_friction:
  - pattern: "docker exec with rg fails inside Alpine container"
    detail: "The prompt's pre-dispatch env-var check uses 'rg' inside the container (docker exec ... sh -c 'env | rg -F WCE_E2E'). The php-fpm container is Alpine-based with no rg installed; the sh exec exits 127. Had to fall back to plain grep. This is a container tooling mismatch that the evaluator prompt doesn't account for."
    count: 1
  - pattern: "Globals admin class probe returns wrong result due to incorrect class name"
    detail: "The evaluator prompt instructs probing class_exists('WCE\\Pro\\Admin\\GlobalsListPage'). That class does not exist — the actual class is WCEPro\\AdminPages. The probe returned 'missing' initially, requiring investigation of the premium plugin source tree to determine the correct class name and re-run the probe. The generator's coordination notes did not document the correct fully-qualified class name."
    count: 1
clean_runs:
  - "PHPUnit suite run via make test: both suites green on first attempt, exact baseline counts"
  - "Fixture YAML file present, Python parse clean, cross-source-schema parity confirmed in two Grep calls"
  - "Kitchen-sink-free dispatch: clean first run, 11 passed + 2 skipped, wall-clock within budget"
  - "Kitchen-sink-premium dispatch: clean first run, failure immediately surfaces the beforeAll fixture-type error"
  - "Post-run cleanup checks: all four invariants clean on first check"
  - "git diff scope-containment: modified file list exactly matches expected deliverables"
suggestions:
  - "The pre-dispatch Globals admin class probe should specify the class name as WCEPro\\AdminPages (the actual class in includes/AdminPages.php), not WCE\\Pro\\Admin\\GlobalsListPage which does not exist. Generator coordination notes should be required to include the exact FQN used in the probe."
  - "The docker exec env-var propagation check should use grep instead of rg (rg not available in Alpine php-fpm containers). Change 'docker exec wce_premium_php_fpm sh -c \"env | rg -F WCE_E2E\"' to 'docker exec wce_premium_php_fpm sh -c \"env | grep WCE_E2E\"'."
  - "The evaluator prompt's expected free kitchen-sink result ('11 passed + 1 skipped') does not match the actual stable state (11 passed + 2 skipped). Chain 3 has always been scope-skipped in free; the prediction should read '11 passed + 2 skipped'. Correcting this prevents a false-positive finding on future evaluations."
---
iteration: 2
tool_friction:
  - pattern: "Playwright network trace extraction required multi-step Python parsing"
    detail: "To confirm the exact HTTP status codes (POST 201, GET 200, PATCH 404, DELETE 204) after the test run, had to unzip trace.zip and write a Python script to parse the JSONL-formatted network files. The trace schema uses nested snapshot.request.method / snapshot.response.status keys — not obvious. Required 3-4 iterations to get the parsing working."
    count: 3

  - pattern: "PHP-FPM container logs cleared by globalSetup force-recreate"
    detail: "The Playwright globalSetup force-recreates PHP-FPM containers to propagate WCE_E2E env vars. This destroys the container log history, so request logs from the test run are unavailable via docker logs. Needed the Playwright trace as the alternative evidence source."
    count: 1

  - pattern: "Root-cause investigation — multiple dead-end hypotheses before finding real cause"
    detail: "The rest_global_section_not_found error (404) despite a row existing required investigating: route regex, sanitize_text_field behavior, CLIENT_FOUND_ROWS, PHP type declarations in closures, ConfigLoader section expansion, URL resolution. Each required 2-4 tool calls to refute. The actual root cause (same-second no-op update → 0 $wpdb->update() rows_affected) required building a WP-CLI reproduction and cross-referencing the DELETE 204 from the trace."
    count: 8

  - pattern: "WP-CLI dispatch simulation diverged from real HTTP behavior"
    detail: "Using $patchRequest->set_param('section_data', ...) without set_body/Content-Type in a WP-CLI wp_rest_server->dispatch() call produced different routing behaviour than a real HTTPS request. Added noise to the investigation before discovering set_body() + Content-Type header was needed for a faithful simulation."
    count: 2

clean_runs:
  - "make test (PHPUnit): both suites green at baseline counts on first attempt"
  - "All pre-dispatch probe commands ran cleanly on first attempt"
  - "kitchen-sink-free dispatch: 11 passed + 2 skipped, no flakes, within budget"
  - "git diff scope-containment checks all clean on first attempt"
  - "Python yaml.safe_load fixture parse worked first attempt"
  - "Playwright trace unzip + directory listing worked first attempt"

suggestions:
  - "Add a note to the evaluator prompt that PHP-FPM container logs are cleared by globalSetup force-recreate; the Playwright trace.zip is the canonical evidence source for HTTP exchange reconstruction — not docker logs."
  - "The evaluator prompt's Layer 2b failure investigation section should explicitly mention the MySQL CLIENT_FOUND_ROWS / 0-rows-affected pattern as a known failure mode for same-second no-op PATCH round-trips. This would cut the investigation by ~6 tool calls."
  - "Recommend the generator include a 'no-op update returns true' unit test in the GlobalSectionsRepository PHPUnit suite to catch the 0-rows-affected misclassification at the unit level before it surfaces in e2e."
---
iteration: 3
tool_friction:
  - pattern: "rg unavailable in Docker PHP containers — requires grep fallback"
    detail: "The prompt specifies 'env | rg -F WCE_E2E' inside the PHP-FPM container; rg is not installed in Alpine-based containers. Used 'env | grep WCE_E2E' as a fallback. This recurs every iteration of every evaluator that runs this pre-dispatch check — the prompt command is consistently wrong."
    count: 1
  - pattern: "Class name mismatch in prompt probe command"
    detail: "The evaluator prompt still references WCE\\Pro\\Admin\\GlobalsListPage in the Phase 2 fixture probe, though a callout note (added after iter 1) redirects to WCEPro\\AdminPages. The callout is easy to miss if reading quickly; the literal docker exec command in the code block uses the wrong class."
    count: 1

clean_runs:
  - "PHPUnit make test: both suites green at exact baseline counts on first attempt"
  - "All fixture authoring probes (YAML parse, cross-source parity, no preview key) returned expected values on first attempt"
  - "kitchen-sink-free dispatch: 11 passed + 2 skipped, no flakes, within budget"
  - "kitchen-sink-premium dispatch: 13 passed, 0 skipped — Chain 5.1 fully passing including Layer 2b, no failures or retries"
  - "Post-run cleanup checks: all four invariants clean on first check"
  - "Scope-containment git status: exactly the expected modified/new files"

suggestions:
  - "Update the evaluator prompt's WCE_E2E container env-var check to use grep instead of rg — rg is not present in the Alpine PHP containers. This has recurred in all three iterations and is a trivially fixable prompt defect."
  - "Update the Phase 2 Globals admin class probe command to use WCEPro\\AdminPages directly, removing the now-stale WCE\\Pro\\Admin\\GlobalsListPage reference from the code block. The callout note partially mitigates this, but the code block is what evaluators copy-paste."
```
