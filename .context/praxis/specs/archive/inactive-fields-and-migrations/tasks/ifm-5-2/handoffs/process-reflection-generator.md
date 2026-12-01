agent_step: generator
predecessor_reads:
  - task_id: ifm-5-1
    handoff: "progress/session-014.md"
    notes: "Read to understand fixture authoring approach and confirm fixture location claim; the session notes confirmed the file was at tests/fixtures/migrations/parity-cases.json at repo root but did not flag the container-mount topology gap."
  - task_id: ifm-3-1
    handoff: "predecessor-output.md (algorithmic invariants section)"
    notes: "The predecessor-output.md file for ifm-5-2 quotes ifm-3-1's generator-result verbatim — read as the primary algorithm reference rather than the original ifm-3-1 handoff."

tool_friction:
  - pattern: "Fixture path not accessible inside Docker container"
    detail: "The briefing's predecessor-output.md stated the canonical container path as /var/www/html/tests/fixtures/migrations/parity-cases.json. After implementing and running the test, a RuntimeException surfaced at dataProvider collection time showing the path did not resolve. Diagnosed by inspecting docker inspect mounts — only site/ is bind-mounted, not the repo root. Required: (1) creating a copy of the fixture inside site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/, (2) updating RunnerTest's path resolution from six ../ levels to three ../ levels, (3) recalculating the correct container path. Two Docker exec runs and one file write were needed to resolve."
    count: 3
  - pattern: "Canonical-source pin sentence split across two docblock lines"
    detail: "Initial RunnerTest.php docblock wrapped the pin sentence across two lines for readability. The evaluator grep runs rg -F (literal single-line match) so the sentence must be on one physical line. The split was only discovered by running the grep check and getting 0 hits. Required an Edit to join the two lines."
    count: 1
  - pattern: "Fixture key-order mismatch causing assertSame failure for case 2"
    detail: "14/15 tests passed on first run. Case 2 failed because the fixture's expected.values had new_name before other, but the actual PHP output (and actual TS output) has other before new_name. The TS test uses toEqual (order-insensitive) so the fixture was authored with conceptually-correct but order-incorrect expected values. Required reading the TS runner code carefully to trace key-order semantics, then correcting both the canonical fixture and the site-tree copy."
    count: 1

clean_runs:
  - "Runner.php written in one pass with no PHP syntax errors or autoload issues — PSR-4 class resolution worked immediately without composer dump-autoload."
  - "All evaluator confirmatory grep checks passed on first run after the pin-sentence line-join fix."
  - "Docker exec --list-tests showed all 15 fixture cases after the path correction, with no autoload regeneration needed."
  - "make test ran both suites cleanly after the fixture corrections — no secondary failures introduced."
  - "TS tests (31 cases) passed unchanged after the fixture key-order correction, confirming toEqual is order-insensitive as expected."

suggestions:
  - "predecessor-output.md's fixture path section should note the actual Docker container mount topology explicitly: only site/ is bind-mounted as /var/www/html; the repo-root tests/ directory is NOT accessible inside the container. The current statement 'From inside the Docker PHP container, the canonical path is /var/www/html/tests/fixtures/...' is incorrect. Correct it to document the free-plugin tests/fixtures/ placement and the three-../-levels path resolution."
  - "When authoring fixture expected.values for cases where a key is renamed (delete old + insert new), record the actual runtime insertion-order output from the TS runner rather than the conceptually-correct order. The TS toEqual assertions accept either order, but PHP assertSame will fail if the fixture order differs from the actual PHP output. A note in the fixture authoring guide about key-order sensitivity for PHP parity would prevent this class of iter-1 failure."
  - "The cross-source-parity-table.md canonical-source pin sentence suggested wrapping it across two lines in the PHP docblock for readability. This conflicts with the rg -F single-line grep requirement. The suggested format should show the sentence on a single (possibly long) line, or explicitly note that it must not be line-wrapped regardless of the surrounding docblock's line-length convention."
