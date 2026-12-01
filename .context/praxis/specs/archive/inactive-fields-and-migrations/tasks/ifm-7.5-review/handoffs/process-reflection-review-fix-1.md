agent_step: review-fix
predecessor_reads:
  - task_id: "ifm-7.5-review"
    handoff: "handoffs/review-result-1.md"
    notes: "Pointer to canonical review report at reviews/phase-7.5-review.md — read both."
  - task_id: "ifm-7.5-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "Authoritative scope contract; NEW-1 was raised at decision time and not present in the review report itself."
  - task_id: "ifm-7-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Referenced indirectly via MassMigrationPreviewDialog.tsx existing structure (srcdoc / themeStylesheetUrl strategy); the file's existing comments capture the prior Approach 1 decision that NEW-1 replaces."
tool_friction:
  - pattern: "Grep tool failures via Bash alias"
    detail: "Two attempts to run `grep -E '...'` directly in Bash failed with 'rg: error parsing flag -E'. The user's zsh alias maps grep → rp (ripgrep), but Bash invocations also pick up the alias somehow, and `grep -E` becomes `rg -E` which doesn't accept regex pattern as -E argument. Switched to Grep tool which uses ripgrep correctly, or to `command grep` to bypass the alias for shell commands. Project CLAUDE.md warns about this; remembered after first failure."
    count: 2
  - pattern: "ToolSearch deferred-tool prompt at session start"
    detail: "System reminder listed deferred tools (CronCreate, Monitor, WebFetch, etc.) but I did not need any of them for this work. No fetch attempts were made; the reminder was informational and did not cause any friction."
    count: 0
  - pattern: "IDE diagnostics on PHPUnit test file (expected false positive)"
    detail: "After editing RestEndpointsDescentTest.php to add the M3 tests, the PostToolUse hook reported P1009 (Undefined type 'WP_UnitTestCase') and P1013 (Undefined method 'factory' / 'assertSame') diagnostics. These are expected — WP_UnitTestCase is loaded by the WordPress test bootstrap which the local PHP static analyser doesn't see. The `make test` run inside the Docker container resolved cleanly (premium suite 223/223). Noted in the workflow that these diagnostics are intrinsic to the WP test layer and should not block work."
    count: 1
clean_runs:
  - "Read tool on multiple large files (PreviewController.php 273 lines, RestController.php 2077 lines, MassMigrationPreviewDialog.tsx 264 lines) worked first-pass with offset/limit; no truncation issues even on the 30K-token RestController.php after switching to chunked reads."
  - "Edit tool with `replace_all: false` and unique long context strings: 30+ Edit calls landed first-attempt across PHP, TypeScript, and YAML files. The unique-context discipline (use ~5-10 lines of surrounding context for any non-unique string) avoided every collision."
  - "All six validation gates ran clean on the first attempt at the end of the work (type-check, lint, vitest 1958/1958, build:free, build:premium, make test 406+223). No baseline regressions, no retry cycles."
  - "Glob + Grep tools for navigating the lessons/templates directories were fast and accurate; no false negatives or path-resolution issues."
suggestions:
  - "For PHPUnit test files in WordPress-plugin codebases, the IDE diagnostic noise (WP_UnitTestCase, factory, assertSame all flagged as undefined) is intrinsic. The Bash-tool description for PHP-test edits could include a one-liner noting these P1009/P1013 diagnostics are expected and should be ignored if `make test` (the canonical gate) passes."
  - "The Grep tool warning in the project CLAUDE.md is good but the failure mode (grep → rp alias) catches even Bash-tool invocations, not just shell-prompt usage. Worth a stronger inline note: 'NEVER use `grep` or `grep -E` in a Bash tool command. Always use the Grep tool, or prefix with `command grep` to bypass the alias.' The current prose says 'as i have aliased grep to rp' but the implication that Bash invocations also pick it up is not explicit."
