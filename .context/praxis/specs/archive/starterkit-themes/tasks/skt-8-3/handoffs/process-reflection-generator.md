agent_step: generator
predecessor_reads:
  - task_id: "skt-8-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Only iteration; read for the authoritative landed theme-dir slug (starterkit) and importer showcase-page slug (starterkit-showcase), then independently re-confirmed against live source (DemoImporter.php constants, wp theme list) rather than trusted blind."
  - task_id: "skt-8-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Only iteration; read for the proven free-site provisioning runbook — mirrored the wp core install invocation shape, the create-DB/repoint-.env/recreate-containers ordering, the wp eval-file importer-invocation shape (docker cp + eval-file), the $wpdb DB-verification approach, and the newsletter/vimeo raw-shortcode-fallback-is-not-a-bug precedent, so that finding did not need re-investigation from scratch on the premium site."
tool_friction:
  - pattern: "docker exec into php-cli container for npm build failed — no node/npm binary"
    detail: "`docker exec sek_free_php_cli which node npm` returned exit 127 with `exec: \"node\": executable file not found in $PATH` for both node and npm (composer was present). The task prompt explicitly flagged this as something to 'confirm the mechanism at runtime,' so this was an anticipated discovery, not a surprise — resolved by running the Vite build on the host instead (Node v24.9.0 available), relying on the bind-mount making the host-written public/build/ visible identically inside the containers."
    count: 1
  - pattern: "agent-browser screenshot path flag syntax"
    detail: "First screenshot call used `--full-page` flag which the tool doesn't support (it parsed the following positional path as a CSS selector and errored). Ran `agent-browser screenshot --help`, found the correct flag is `--full` (or `-f`), retried successfully."
    count: 1
  - pattern: "package-lock.json incidental modification from npm install"
    detail: "`npm install` (run to prep the theme build) regenerated two `\"peer\": true` metadata lines in the tracked (non-gitignored) package-lock.json — an npm-version lockfile-normalization artifact, not a real dependency change. Caught via a final `git status --short` sweep before declaring done; reverted with `git checkout --` since the file is committed (unlike public/vendor/node_modules which are gitignored)."
    count: 1
suggestions:
  - "For future Sage-theme-build tasks: the task prompt could pre-state 'the php-cli container has no node/npm; run the Vite build on the host' as a confirmed fact rather than 'confirm the mechanism at runtime' — this generator's discovery cost was small (one docker exec + one which check) but is now a settled fact for this repo's Docker topology, not something worth re-discovering per task."
  - "For any task that runs `npm install` inside a theme/package directory as a build precondition, add a reminder to check `git status` for incidental package-lock.json normalization drift before declaring the task done — this is a generic side effect of npm install (not specific to this theme) that could silently slip into a commit on tasks less careful about the final git-status sweep."
clean_runs:
  - "Fresh-DB creation via docker exec sek_premium_mysql sh -c 'mysql -uroot -p\"$MYSQL_ROOT_PASSWORD\" ...' worked first try, mirroring skt-8-2's documented invocation exactly."
  - "wp eval-file demo-importer re-instantiation (docker cp + wp eval-file, ConfigLoader + DemoImporter constructor args copied verbatim from section-editor-kit.php) worked first try — the wp-eval-bootstrap-globals gotcha from commands.json was correctly anticipated, no trial-and-error needed."
  - "composer install against the renamed starterkit theme directory via docker exec -w <theme-path> <container> composer install worked first try once THEME_DIR's sage-pinning was confirmed."
  - "agent-browser login flow (open login-url, snapshot -i, fill by ref, click by ref) worked first try per the commands.json wp-login-flow recipe."
  - "Live-asset-hash cross-check (comparing document.scripts/stylesheet URLs against the build manifest.json hashes, plus curl HTTP-200 confirmation) worked cleanly as the freshness signal — no stale-cache ambiguity."
