agent_step: evaluator
predecessor_reads:
  - task_id: "skt-6-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Iteration 1 — read to know what to verify (claimed file list, 8 deviations, live-conformance sequence) before independently re-running the same checks rather than trusting the account."
tool_friction:
  - pattern: "make isAccessible failed once right after docker compose up"
    detail: "Immediately after `make up SITE=premium`, `make isAccessible` (no SITE arg, defaults to premium) returned HTTP 404 — containers were still warming up (nginx/php-fpm not yet ready to serve). A single retry ~8s later against both SITE=free and SITE=premium explicitly returned HTTP 200 for both. Not a real failure, just a race between container start and first health check."
    count: 1
  - pattern: "find over site/web/app/themes/fieldwork-classic without excluding node_modules"
    detail: "First `find ... -type f` listed thousands of node_modules files (2.5MB output, truncated to a side file) before I added `-not -path '*/node_modules/*'` to get the actual 24-file tracked-file list."
    count: 1
clean_runs:
  - "wp eval smoke tests (render-mode filter, resolveTemplateFile traversal vectors, isAllowedPath) all worked first try inside the sek_free_php_cli container via docker exec."
  - "agent-browser wp-login-flow (open login → snapshot -i → fill/click by @ref → wait networkidle) worked first try with no ref-resolution issues."
  - "Iframe contentDocument inspection via agent-browser eval, using the wysiwyg-id-prefix exclusion filter from the skill's documented pattern, worked first try even though this page had no wysiwyg field mounted — applying the filter defensively cost nothing."
  - "make test (php-test) ran both free and premium PHPUnit suites in one docker exec call as documented in commands.json, both green on first run."
suggestions: []
