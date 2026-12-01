agent_step: evaluator
predecessor_reads:
  - task_id: "sba-6-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Only iteration; load-bearing for the screen-ID inventory table, the body-touch record, the var-vs-hex rationale per plugin, and the documented test-coverage gap (post-edit-with-config chrome-absence) that this evaluator's live browser checkpoint was asked to close."
tool_friction:
  - pattern: "docker exec container-name mismatch for named-test --testdox re-run"
    detail: "The prompt's own example command targets `sek_free_php_cli` for the free-plugin --testdox invocation. That container has no WordPress test-suite bootstrap installed at /tmp/wordpress-tests-lib (make test's default COMPOSE_DIR resolves to the premium site, so only sek_premium_php_cli — which mounts both plugins — has ever run `bin/install-wp-tests.sh`). Ran the same command against sek_premium_php_cli instead; succeeded immediately with identical semantics (same file, same working directory layout, both plugins are mounted into the premium container)."
    count: 1
  - pattern: "agent-browser HTTPS cert error on first open, --ignore-https-errors ignored once daemon already running"
    detail: "First `agent-browser open` on the free site failed with net::ERR_CERT_AUTHORITY_INVALID (local dev cert). Passing --ignore-https-errors on a second `open` call was ignored because the daemon was already running from the earlier `set viewport` call. Had to `agent-browser close` then re-issue `set viewport ... --ignore-https-errors` together before the daemon started, then open succeeded."
    count: 1
  - pattern: "Top-level agent-browser snapshot -i only surfaces the admin sidebar menu, not #wpbody-content"
    detail: "An un-scoped `snapshot -i` on a wp-admin page returns the entire left-nav menu tree (60+ entries) with no main-content elements visible. Had to re-snapshot with `-s '#wpbody-content'` to see the actual page body (list tables, config-editor toolbar, Mass Migration controls) and find edit-links/refs."
    count: 3
clean_runs:
  - "Docker preflight (make up/isAccessible for both SITE=free and SITE=premium) succeeded first try, no crash-is-benign escape hatch needed."
  - "make test full-suite run: single command, exit 0, no retries."
  - "agent-browser login flow (fill username/password, click Log In) worked first try on both sites once the cert-error was resolved."
  - "getComputedStyle(...) via `agent-browser eval` for h1 font-family/weight and stylesheet-presence checks was reliable and fast across all 10 checkpoints — no flakiness."
suggestions:
  - "For the 'docker exec container-name mismatch' friction: the evaluator prompt's example --testdox commands could name the container that actually has the WP test-suite installed (sek_premium_php_cli, given the current Makefile's COMPOSE_DIR default) rather than sek_free_php_cli, or note that both plugins are reachable from either container depending on which one ran test-install."
  - "For the agent-browser cert friction: the evaluator prompt's Preconditions section could note upfront that local dev sites need `agent-browser close` + `set viewport ... --ignore-https-errors` as a single sequence before the first `open`, since a bare `agent-browser open <https-dev-url>` will fail on the self-signed/local cert otherwise."
