agent_step: generator
predecessor_reads:
  - task_id: "skt-8-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Only iteration; load-bearing for the landed theme-directory slug (starterkit-classic) and importer showcase-page slug (starterkit-showcase). Both names were re-confirmed against live source (DemoImporter.php constants, wp theme list output) rather than trusted from prose alone."
tool_friction:
  - pattern: "agent-browser screenshot flag/argument order"
    detail: "First attempt `agent-browser screenshot <path> --full-page` failed — the CLI parsed the path as a CSS selector before the flag ('Unexpected token \"/\" while parsing css selector'). Ran `agent-browser screenshot --help`, discovered the flag must precede the path (`agent-browser screenshot --full <path>`) and the flag is `--full`/`-f`, not `--full-page`. Retried successfully."
    count: 1
  - pattern: "Credential-echo permission denial"
    detail: "A `docker exec ... echo \"root pw resolved: ${MYSQL_ROOT_PASSWORD}\"` sanity-check was blocked by the auto-mode classifier (credential materialization). Did not need to see the value — rewrote the DB-creation command to use the env var directly inside the container's own mysql invocation without ever printing it, which is also the more correct pattern per the docker-db-query commands.json fallback."
    count: 1
clean_runs:
  - "make up/down/wp-cli/permalinks/isAccessible/ps targets all worked exactly as documented in the Makefile on first try, including the CMD= wp-cli wrapper for core install, plugin activate, and theme activate."
  - "docker cp + wp eval-file pattern for the DemoImporter re-instantiation script (per the wp-eval-bootstrap-globals commands.json gotcha) worked first try — no bootstrap-global fatals, clean {page_id, created, already_imported} JSON response."
  - "agent-browser wp-login-flow (snapshot -i -> fill by ref -> click by ref) worked first try with no strict-mode ref collisions on the plain wp-login.php form."
  - "$wpdb-based DB verification (get_row + get_post_meta via wp eval-file) avoided the documented `wp db query` TLS failure entirely — no trial-and-error needed since the gotcha was already flagged in commands.json."
suggestions:
  - "For task-family: cite the exact agent-browser screenshot flag shape (`agent-browser screenshot --full <path>`, flag before path) in commands.json's browser-testing section alongside sek-preview-payload-capture — the flag-after-path form is a natural first guess and fails with a confusing CSS-selector-parse error rather than a usage message."
