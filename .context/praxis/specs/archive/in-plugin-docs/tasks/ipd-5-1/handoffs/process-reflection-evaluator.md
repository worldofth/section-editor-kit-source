agent_step: evaluator
predecessor_reads:
  - task_id: "ipd-5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read the generator's own handoff for the link-out table, shared-tips rationale, and voice-compliance claims before independently re-deriving each mechanical check — used it to know which DocsLinks methods and Strings methods to scope the sweeps to, not as a substitute for re-running the checks."
tool_friction:
  - pattern: "phpunit --testdox with two file-path arguments silently runs only the first"
    detail: "The prompt's suggested command (`vendor/bin/phpunit --testdox tests/AdminPagesTest.php tests/DocsHelpTabsTest.php`) exited OK with '75 tests, 628 assertions' — exactly AdminPagesTest.php's own count — and printed no DocsHelpTabs test group heading at all. This PHPUnit/CLI combination only honours the first positional test-path argument when multiple are passed; the second file is silently dropped, not merged or errored. Confirmed by re-running each file separately: AdminPagesTest.php alone reproduced the same 75/628 result, and DocsHelpTabsTest.php alone (run for the first time) produced a separate 18 tests/45 assertions, all green."
    count: 1
  - pattern: "agent-browser scoped snapshot (-s '#screen-meta-links') transiently failed with a daemon I/O error, then succeeded implicitly once approached differently"
    detail: "Two consecutive `agent-browser snapshot -s '#screen-meta-links'` calls against the hub page failed with 'Failed to read: Resource temporarily unavailable (os error 11)' — looked like real failures at first but were actually daemon backpressure (multiple bash calls landed as backgrounded commands in quick succession). Resolved by falling back to an unscoped `agent-browser snapshot -i` and grep for 'help|screen option' text, which reliably confirmed the absence of a Help button on the hub screen without needing the scoped selector to resolve cleanly."
    count: 2
  - pattern: "agent-browser click on a submenu link ref did not navigate (stayed on the previous URL); command was also silently backgrounded"
    detail: "Clicking the 'Help & Resources' sidebar link ref (@e46) followed by wait+get-url returned the pre-click URL — the click appears not to have registered a navigation, and the invoking Bash call itself got auto-backgrounded rather than completing inline. Worked around by using `agent-browser open` with the quoted admin.php?page=sek-help-resources URL directly instead of clicking through the sidebar."
    count: 1
clean_runs:
  - "Docker preflight (make up SITE=free, make up SITE=premium, make isAccessible, make isAccessible SITE=free) — all idempotent, all green on first call."
  - "make test — both suites green on first run, matched the generator's reported counts exactly (free 594/1905/1 skipped, premium 281/1382)."
  - "All four bespoke rg sweeps (dist-unchanged, no-hardcoded-docs-url, em-dash, banned-word) and the slug re-verification sweep ran clean on the first invocation with the prompt's given patterns — no adjustment needed."
  - "wp-login-flow via agent-browser (open login URL, snapshot -i, fill username/password, click submit, wait networkidle) worked first time with no retries."
  - "Reading #adminmenu scoped snapshot to confirm the Help & Resources item's position among Config Editor's submenus worked cleanly and gave an unambiguous, directly-quotable result."
suggestions:
  - "For the tool_friction phpunit-multi-path finding: future evaluator prompts that suggest a multi-file --testdox invocation should note the single-argument limitation up front (or suggest a directory/testsuite-level filter instead) so the evaluator doesn't need to rediscover it — this exact command shape appears likely to recur across remaining in-plugin-docs tasks that ship both a submenu test file and a Help-tab regression test file."
  - "For the agent-browser click-then-navigate friction: prefer `agent-browser open '<quoted-admin-url>'` directly over clicking a sidebar link ref when the target URL is already known ahead of time (as it usually is for a fixed admin.php?page=... target) — it's one fewer ref-lifecycle dependency and avoided the backgrounding/non-navigation issue entirely once adopted."
