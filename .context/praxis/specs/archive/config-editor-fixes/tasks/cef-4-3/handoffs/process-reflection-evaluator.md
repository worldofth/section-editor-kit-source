agent_step: evaluator
tool_friction:
  - pattern: "Background command auto-cancelled for wait --load networkidle"
    detail: "One 'agent-browser wait --load networkidle && agent-browser snapshot -i' call was dispatched as a background task (ID bbdkvj5rb) and failed. Had to re-snapshot immediately after as a foreground call. This happened when the second command in a chained && sequence with wait was run."
    count: 1

  - pattern: "grep alias conflict — had to switch to rg or inline alternative"
    detail: "The prompt says grep is aliased to rp in zsh config. Several attempts to use pipe-to-grep for checking diff content failed with rg regex parse errors on patterns with | (alternation). Had to use separate rg calls or the 'grep' command in a workaround. rg alternation requires PCRE syntax which differs from POSIX."
    count: 3

  - pattern: "agent-browser get text for specific field value returned wrong output"
    detail: "Called 'agent-browser get text @e325' expecting the Label field value; instead got the Description textarea's content. The get text command appears to return the aria-label or nearby label text rather than the input value for textboxes. Had to rely on the snapshot's aria/button text which showed the full hidden field values."
    count: 1

clean_runs:
  - "Docker preflight (make ps, make up, make isAccessible) all passed first-call with no retries"
  - "All six mechanical checks (type-check, lint, test, build, lint-config-field-types, php-test) passed on first run without any issues"
  - "Browser login flow worked cleanly first attempt with no session or auth issues"
  - "Snapshot -i correctly showed the Hidden field accordion expanded with all four controls visible"
  - "Save Config produced a clean round-trip; git diff confirmed DL-3 fixed on first attempt"
  - "WP-CLI post meta inspection confirmed sectionId stored in _wce_data on first call"
  - "git status correctly identified uncommitted changes for all three modified/new files"

suggestions:
  - "For the grep alias friction: add a reminder in the evaluator prompt's 'Working Directory' section that rg must be used for all search operations, and that | in rg patterns requires -e flag or PCRE mode (-P). Example: 'Use rg with -e for alternation: rg -e \"pattern1\" -e \"pattern2\"'"
  - "For agent-browser wait chaining: explicitly note in the evaluator prompt that 'agent-browser wait --load networkidle' should be a separate Bash call rather than chained with && to avoid background dispatch"
