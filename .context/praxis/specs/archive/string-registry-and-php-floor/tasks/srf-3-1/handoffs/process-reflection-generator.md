agent_step: generator
predecessor_reads:
  - task_id: "srf-2-1"
    handoff: "N/A — read the live deliverable file directly (packages/sek-core/src/Support/ArrayRegistry.php), not a handoff document"
    notes: "The task prompt directed reading the trait's live source rather than srf-2-1's handoff prose, since the trait's public surface (entries()/get() contract) is what's load-bearing, not the narrative of how it was built. Read the file directly and confirmed the get()/entries() signatures matched the prompt's description exactly."
  - task_id: "srf-2-2"
    handoff: "N/A — verification target only (site/web/app/plugins/*/languages/*.pot), not a handoff document"
    notes: "Used the committed .pot baselines as the byte-identity guard per the task's Verification section; did not need to read srf-2-2's generator-result handoff since the .pot files themselves were the artefact to diff against."
tool_friction:
  - pattern: "phpunit multi-file positional args silently ran only the last file"
    detail: "First attempt at running the four free-plugin test files passed all four as positional arguments to a single `vendor/bin/phpunit --bootstrap tests/bootstrap.php tests/A.php tests/B.php tests/C.php tests/D.php` invocation. It reported 19 tests passing — which matched DocsLinksTest.php's count alone, not the sum of all four files' test counts. Re-ran each file individually to get real per-file confirmation; all four then reported separately and summed correctly."
    count: 1
  - pattern: "premium-plugin test path resolution across containers"
    detail: "The pro plugin's tests/ directory is only bind-mounted into the sek_premium_php_cli container, not sek_free_php_cli (the free container only has the pro plugin's top-level dir with no tests/ subfolder). First attempt to run the pro DocsHelpTabsTest via the free container's phpunit vendor failed with 'Cannot open file'. Second attempt, executed from inside sek_premium_php_cli using the free plugin's vendor/bin/phpunit (mirroring the Makefile's cross-plugin invocation shape exactly), succeeded."
    count: 1
clean_runs:
  - "Scripted regex-based rewrites (Python inline scripts via Bash) for the 11 Strings.php docblock references and the remaining test-file call sites worked correctly on the first pass — verified by re-running the completeness sweep immediately after, which returned exactly the expected zero."
  - "PHP syntax linting via `docker exec sek_free_php_cli php -l` / `sek_premium_php_cli php -l` on all 11 changed files succeeded cleanly on the first attempt, no retries needed."
  - "`make make-pot` regeneration against the converted working tree (no git stash, per the task's explicit instruction) produced an empty `git diff --stat` on the first run."
  - "Full `make test` gate (both suites) ran clean on the first attempt after the individual test-file runs had already passed — no surprises at the aggregate level."
suggestions:
  - "For future tasks that dispatch multiple PHPUnit test files as positional CLI arguments in one invocation, note in the task template that PHPUnit's CLI does not merge multiple file-path arguments into one suite the way a shell glob might suggest — pass a directory, a testsuite name from phpunit.xml, or invoke files individually. This would have saved one throwaway invocation."
  - "For tasks touching the premium plugin's test suite specifically, the task template could note upfront which container (sek_premium_php_cli, not sek_free_php_cli) has the pro plugin's tests/ directory mounted, and that the free plugin's vendor/bin/phpunit is the one to invoke from within that container (mirroring the Makefile's WP_TESTS_LOAD_SEK_PRO=1 cross-plugin pattern) — this is a one-time lookup that recurs across every task touching pro-plugin tests."
