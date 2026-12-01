agent_step: verifier
predecessor_reads:
  - task_id: "php-free-plugin-entry-point-audit"
    handoff: "handoffs/finder-entry-point-audit.md"
    notes: "Primary input; read in full before examining any source file per template instructions."
tool_friction:
  - pattern: "rg --exclude-dir flag not supported"
    detail: "First attempt to search for wce() callers used --exclude-dir (GNU grep flag); rg does not support this flag and returned an error. Switched to piping rg output through a second rg -v to exclude vendor/ and dist/ paths."
    count: 1
clean_runs:
  - "Read of wp-component-editor.php and PreviewController.php both succeeded first attempt; line ranges matched finder's citations without retry."
  - "rg search for wce_preview_mode across PreviewControllerTest.php confirmed test coverage of 'fragments' and 'popup' modes cleanly in one call."
  - "Read of helpers.php confirmed theme callers of wce() on first attempt."
suggestions:
  - "Tooling note in the verifier prompt already specifies rg; adding an explicit reminder that --exclude-dir is a grep-only flag (use pipe to rg -v instead) would prevent the failed first call."
