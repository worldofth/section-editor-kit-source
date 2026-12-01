agent_step: evaluator
predecessor_reads:
  - task_id: ipd-4-1
    handoff: handoffs/generator-result-1.md
    notes: "Load-bearing for the Section Usage docs-target decision (reuse of DocsLinks::massMigration() vs a new sectionUsage() method) and for the exact list of new Strings.php methods to scope the voice-ban sweep against."
tool_friction:
  - pattern: "--testdox invocation required discovering the correct bootstrap path"
    detail: "Running vendor/bin/phpunit directly from the premium plugin directory failed ('vendor/bin/phpunit: No such file or directory') because vendor/ lives in the free plugin. Had to replicate make test's actual invocation shape: cd into the FREE plugin dir, pass --bootstrap tests/bootstrap.php, and point the test path at ../section-editor-kit-pro/tests/DocsHelpTabsTest.php, with WP_TESTS_LOAD_SEK_PRO=1 set."
    count: 1
  - pattern: "Global Sections live-positive check needed live investigation before trusting the prompt's assumed scenario"
    detail: "The prompt phrased the Global Sections gate as 'if the premium Docker site ships one [global.yaml], verify the two tabs render (positive live)' — implying the positive case was the expected default. Live navigation to admin.php?page=sek-global-sections returned WordPress's generic 'not allowed' page instead of the Help-tab-bearing screen. Had to check wp theme list --status=active and find the active theme (starterkit) has no global.yaml, while a different, inactive theme (sage) does. This confirmed the gate is genuinely closed on this instance and the browser-crash-fallback-via-analysis path applied, rather than indicating a bug."
    count: 1
clean_runs:
  - "Docker preflight (make up SITE=free/premium, make isAccessible) succeeded first try, idempotent against already-running containers."
  - "make test ran clean in one shot, both suites green, no retries needed."
  - "agent-browser login flow + snapshot -s '#wpbody-content' / '#screen-meta' scoping worked first try for both Section Usage and Mass Migration, and for the Dashboard negative check — no strict-mode violations."
  - "All bespoke rg sweeps (dist-diff, docs-URL, em-dash, banword, slug-verification) ran clean on the first invocation with the exact commands given in the prompt."
suggestions:
  - "For tool_friction #2: the evaluator prompt's Global Sections browser section could name the theme-activation check ('wp theme list --status=active' / confirm which theme ships global.yaml) as an explicit pre-navigation step, rather than only describing the fallback after a failed navigate. This would let the evaluator skip the one navigate-and-fail attempt entirely on instances where the active theme has no global.yaml, matching the spirit of 'do NOT burn a navigate-and-fail cycle' even in the case the prompt didn't anticipate as the likely default."
