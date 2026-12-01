agent_step: evaluator
iteration: 4  # updated after iter-4 pass (iter-3 content preserved below)
predecessor_reads:
  - task_id: "ifm-7.6-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read to understand original deliverable (fixture, Playwright spec, PHPUnit extension)."
  - task_id: "ifm-7.6-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "Read to understand iter-1 findings (Docker TTRPC baseline failure, qualitative audits passed)."
  - task_id: "ifm-7.6-1"
    handoff: "handoffs/evaluator-result-2.md"
    notes: "Read to understand iter-2 findings (migration destination conflict root cause)."
  - task_id: "ifm-7.6-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "Read to understand iter-2 fix (massNewHandle rename) before evaluating iter-3 state."
tool_friction:
  - pattern: "Docker exec env-var inspection permission denied"
    detail: >
      iter-3: docker exec wce_premium_fpm sh -c 'env | grep -E ...' was denied by sandbox as a
      production-container env dump. The pre-dispatch check calls for this but it is blocked.
      Non-blocking because globalSetup completing confirms the env-var propagation worked.
    count: 1
  - pattern: "rg -E flag conflict with piped ls output (zsh alias context)"
    detail: >
      iter-3: ls site/web/app/mu-plugins/ | rg -E 'wce-e2e' failed with
      'rg: error parsing flag -E: grep config error: unknown encoding: wce-e2e'. The CLAUDE.md
      notes grep is aliased to rp in zsh. When piped from ls, the -E is interpreted as an
      encoding flag by rg rather than the extended-regex flag. Workaround: ran ls separately
      and inspected the output directly. No retry needed.
    count: 1
  - pattern: "Multi-round diagnosis loop for globalSetup failure before checking the WP debug log"
    detail: >
      iter-2: The Playwright globalSetup failure (free site returning HTTP 500) required ~15 Bash
      calls to diagnose. Root cause was finally found by checking the WordPress debug log — a
      one-step action that should have been the FIRST diagnostic move after seeing persistent
      HTTP 500. The WordPress debug log immediately showed the PHP Fatal RuntimeException about
      duplicate migration destinations in wce_e2e_test.yaml.
    count: 15
  - pattern: "Repeated Playwright dispatch attempts before root cause identified"
    detail: >
      iter-2: Ran npx playwright test 4 times (including one confirmation run) before discovering
      the fixture conflict. Each run takes ~33 seconds (30s globalSetup timeout + teardown).
      The nginx access log and PHP error log should have been checked after the FIRST failed
      run rather than after extensive timing experiments.
    count: 4
clean_runs:
  - "iter-4: All Phase 1 mechanical checks (type-check, lint, test, build, php-test) completed first-try. Playwright browser test passed on first dispatch (2 passed, 9.4s, wall-clock 10187ms). All qualitative audits green. Zero retries."
  - "iter-3: All Phase 1 mechanical checks (type-check, lint, test, build, php-test) completed first-try. Sequential execution; no parallelism friction."
  - "iter-3: make up and make isAccessible ran cleanly. Docker preflight passed immediately."
  - "iter-3: Reading playwright.config.ts confirmed spot-check-premium project name without discovery loop."
  - "iter-3: Post-run cleanup verification (git status mu-plugins, git diff fixtures, ls mu-plugins) ran clean first-try."
  - "iter-3: Root cause analysis of Layer 2 failure was deterministic — reading Runner.php + parseHiddenInputWrapper identified the empty-lostValues JSON-array edge case in one pass."
  - "iter-2: All Phase 1 mechanical checks completed first-try with no friction. make up, make isAccessible, and Docker preflight passed immediately."
  - "iter-2: Post-run cleanup verification ran clean first-try. Fixture conflict was confirmed by cross-referencing git diff, YAML file, and ConfigLoader source — three reads, no retries."
suggestions:
  - >
    iter-4 addition: The evaluator prompt's canonical PHPUnit invocation hardcodes
    --bootstrap /var/www/html/web/app/plugins/wp-component-editor-pro/tests/bootstrap.php
    which does not exist. The correct path is tests/bootstrap.php in the free plugin directory.
    Update the prompt to: docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor
    && WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php --testdox
    /var/www/html/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php"
  - >
    iter-3 addition: The evaluator prompt's Qualitative Audit 1 (multi-layer assertion completeness)
    should add a note about PHP empty-array encoding: "When the Layer 2 assertion reads back _wce_data
    after the apply handler has emptied lostValues, PHP encodes the empty array as [] (JSON array),
    not {} (JSON object). If the spec's shape discriminator checks !Array.isArray(lostValues), this
    edge case will fail silently. Verify that parseHiddenInputWrapper or equivalent handles
    lostValues: [] as a valid wrapper shape."
  - >
    iter-2 addition: The evaluator prompt's Phase 2 pre-dispatch checks should add: "After a globalSetup
    failure where the site returns HTTP 500, check the WordPress debug log before investigating
    container timing: docker exec wce_free_php_fpm cat /var/www/html/web/app/debug.log | tail -30.
    A PHP fatal error in the log pinpoints the root cause immediately."
  - >
    iter-2 addition: Qualitative Audit 5 (additive-only fixture edits) should include a semantic
    uniqueness check: "After confirming no deletions/modifications, also verify all `to:` values in
    migrations are unique within the YAML. Duplicate destinations cause ConfigLoader to throw a
    RuntimeException that crashes both sites whenever WCE_E2E_FIXTURES=1 is active."
  - >
    iter-3 pre-dispatch note: The docker exec env-var propagation check calls for a sandbox-blocked
    command. The prompt should mark it as "advisory — skip with note if docker exec env is blocked;
    globalSetup completion confirms propagation."
