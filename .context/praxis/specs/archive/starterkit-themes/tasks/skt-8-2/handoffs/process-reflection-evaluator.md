agent_step: evaluator
predecessor_reads:
  - task_id: "skt-8-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read the generator's own handoff (not a cross-task predecessor) to understand claimed steps, deviations, and screenshot inventory before independently re-verifying via docker/DB/browser."
tool_friction:
  - pattern: "agent-browser screenshot flag/path ordering"
    detail: "First attempt used `--full-page <path>` which agent-browser mis-parsed the path as a CSS selector (no leading `-`/`--` recognized before the positional arg in that order), erroring 'Unexpected token \"/\" while parsing css selector'. Ran `agent-browser screenshot --help` and found the correct form is `agent-browser screenshot [path] --full` (short flag `-f`), with path as the leading positional. Retried successfully."
    count: 1
  - pattern: "network requests log requires explicit --clear + reload to capture a fresh page-load's requests"
    detail: "First `agent-browser network requests` call after navigating returned 'No requests captured' even though the page had already loaded (navigation happened before the log was primed). Cleared the log with `--clear` and issued an explicit `reload`, after which the full request list (~20 entries) appeared. Matches the documented lesson in commands.json (`sek-preview-payload-capture` note) about the log being a session-relative rolling buffer requiring clear+reload — same discipline applied here to a plain page load, not just the preview iframe case."
    count: 1
clean_runs:
  - "wp eval via $wpdb (docker exec sek_free_php_cli wp eval ...) worked first try — discovered the showcase page by post_name/post_type property (not hardcoded id) and read _sek_data postmeta length + head in one shot."
  - "Login via wp-login-flow (fill #user_login, #user_pass, click #wp-submit) worked first attempt with no selector discovery needed."
  - "curl -k against the theme's public/css and public/js asset URLs directly (bypassing agent-browser) was a fast, reliable way to confirm HTTP 200 on the no-build asset ship without needing to parse agent-browser's request log for status codes (which turned out not to expose a status field at all)."
suggestions:
  - "For the `network requests --json` friction: agent-browser's captured request objects (per this version) include method/url/resourceType/headers but NO response status code — an evaluator wanting a 404 check cannot get it from `network requests --json` alone. Worth noting in commands.json's docker-db-query-style shared-gotcha section (or a new 'agent-browser-network-status' note) that response-status verification needs a fallback (curl -k against the asset URL directly, as done here) rather than expecting agent-browser's network log to expose it — would save a future evaluator a dead-end grep for a \"status\" field that isn't there."
