agent_step: evaluator
predecessor_reads:
  - task_id: "ifm-7.5-1"
    handoff: "handoffs/generator-result-3.md"
    notes: "Primary load-bearing read — iter-3 changes described here (fixture YAML additions and Playwright spec rewrite)"
  - task_id: "ifm-7.5-1"
    handoff: "handoffs/evaluator-result-2.md"
    notes: "Required context — iter-2 verdict and root-cause analysis (page post type / E2E fixture isolation mechanism). The iter-3 evaluator prompt explicitly requires reading this file."
tool_friction:
  - pattern: "docker exec wp sandbox permission denial"
    detail: "docker exec wce_premium_php_cli wp option get permalink_structure --allow-root was denied by sandbox permissions (same as iter-2). Proceeded without permalink check; site accessibility at HTTP 200 and successful auth setup test indicate WordPress is operating normally."
    count: 1
clean_runs:
  - "All five mechanical checks (type-check, lint, test, build:free, build:premium) ran cleanly on first attempt with zero errors."
  - "Bundle mtime check via stat -c worked correctly first attempt."
  - "make up && make isAccessible ran cleanly; all four premium containers confirmed running."
  - "Playwright dispatch fired and produced a clear, actionable error message at 0 ms (no timeout, no ambiguity in root cause)."
  - "rg -F path-enumeration grep returned clean 0-hits on first attempt."
  - "All source file reads (migrateSections.ts, wce_e2e_test.yaml, migrations-test-section.yaml, migrations-recursive-descent.spec.ts, App.tsx Toaster check) worked first attempt."
suggestions:
  - "The evaluator prompt lists 'permalink structure check' as a pre-dispatch step but the sandbox always denies docker exec WP-CLI commands in this environment. The prompt should note that if the sandbox denies docker exec, the evaluator should proceed if make isAccessible passes and the auth setup test succeeds — both are stronger signals than the permalink check alone."
  - "The generator prompt should explicitly warn that @wordpress/e2e-test-utils-playwright page, admin, and context fixtures are per-test scoped and CANNOT be used in beforeAll/afterAll hooks. The beforeAll pattern for shared post lifecycle must use browser.newContext() with an explicit storageState path, or must avoid page entirely (WP-CLI only for seeding). This pattern has caused three consecutive browser failures and should be documented as a spec-authoring invariant."
