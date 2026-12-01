agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "LSP diagnostics noise on WP test-suite classes"
    detail: >
      Every Edit to the two PHPUnit test files triggered PostToolUse IDE
      diagnostics reporting 'Undefined type WP_UnitTestCase' and 'Undefined
      method assertTrue/assertFalse/...'. These are false positives: the WP test
      library and PHPUnit base class are only present inside the Docker php-cli
      container, not on the host LSP include path. They applied to the whole
      pre-existing file, not the edited lines, and did not affect the green
      `make test` run. No action taken.
    count: 2
clean_runs:
  - "make test ran green on both free (550) and premium (257) suites on the first invocation after the source + test edits."
  - "agent-browser login + navigate + eval DOM-probe flow worked first time (snapshot -i to get @refs, fill, click, then eval for editor-state probes)."
  - "agent-browser screenshot with --full and an absolute scratchpad path wrote both PNGs first time (no repeat of the historical repo-relative silent-failure)."
  - "PHP-only change confirmed inert of any bundle rebuild — reloading the admin page reflected the on-disk main.yaml rename immediately (ConfigLoader reads at request time)."
  - "Fixture rename + byte-exact revert left `git status --porcelain -- site/` showing only the four intended deliverable files."
suggestions:
  - >
    Consider a note in test-authoring prompts that host-side LSP diagnostics for
    WP_UnitTestCase / PHPUnit assert* in this repo's PHPUnit tests are expected
    false positives (WP test lib is container-only), so agents do not spend
    cycles trying to 'fix' them.
