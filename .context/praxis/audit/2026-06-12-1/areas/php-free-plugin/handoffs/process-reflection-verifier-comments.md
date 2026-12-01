```yaml
agent_step: verifier
predecessor_reads:
  - task_id: "finder-comments"
    handoff: "handoffs/finder-comments.md"
    notes: "Primary input — read in full before examining any source file, per verifier template Step 1"
tool_friction:
  - pattern: "rg --include flag rejected"
    detail: "First rg invocation used --include='*.php' (grep-style flag); rg exited with 'unrecognized flag'. Switched to -g '*.php' glob syntax and succeeded on retry."
    count: 1
clean_runs:
  - "Read calls on PreviewController.php (lines 159-184, 408-425, 458-487) returned correct context on first attempt — offset+limit targeting worked without retries"
  - "Read calls on wp-component-editor.php (lines 40-101), AdminPages.php (lines 2-30, 468-482), ConfigFormHandler.php (lines 1-60) all resolved on first attempt"
  - "rg searches for wce_extension_registry (after flag fix) returned unambiguous results confirming zero calls in includes/"
  - "Verifier deliverable and process reflection written in single Write calls without retries"
suggestions:
  - "The dispatch note says 'rg uses -g for glob filtering' but the reminder appears only in CLAUDE.md project instructions; finder and verifier templates do not repeat it. Adding a one-line tool note to the verifier template (matching the LSP note style) would prevent the --include retry on first use."
```
