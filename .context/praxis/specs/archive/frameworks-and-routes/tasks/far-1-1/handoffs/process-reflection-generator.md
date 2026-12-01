```yaml
agent_step: generator
tool_friction:
  - pattern: "File must be Read before Edit"
    detail: "Edit calls failed with 'File has not been read yet' for documentation/deviation.md and diagrams/feedback-loop.md. Had to issue Read then retry the Edit. This happened when I tried to batch-copy files and then immediately Edit them without reading the copy first."
    count: 2
  - pattern: "replace_all=false + non-unique old_string risk"
    detail: "Several files had the same spec_path example string (e.g., '.claude/specs/my-feature') across multiple files. Had to be careful to Edit each file separately rather than relying on replace_all across files. No actual failures here but required deliberate attention."
    count: 0
clean_runs:
  - "Bash copy commands worked first time for all 48 files across two batches"
  - "rg reference scans (pre-copy discovery) all returned correct output first try"
  - "Frontmatter spec: rewrites (gotcha #3) applied cleanly across all 4 diagrams"
  - "All composition-diagram.md line 5 wording fix applied cleanly first try"
  - "Shell script internal path analysis (MAIN_WORKTREE pattern) correctly distinguished from literal .claude/ paths without any retry"
suggestions:
  - "For file-manifest.md: reconcile Section F total with the per-file enumeration — Section F says 46 but A-E sum to 48. A discrepancy this early in the spec causes evaluator confusion about the success condition."
  - "For gotchas.md: the .claude/worktrees/ stale comment in worktree-merge.sh and worktree-wp-setup.sh is not covered by any documented rewrite family. Adding a note about .claude/worktrees/ as 'stale comment, no rewrite family, leave as-is' would eliminate the ambiguity."
  - "For generator prompt: when the Read-before-Edit constraint causes friction on fresh copies, the generator prompt could note that files written by cp commands still need to be Read before Edit calls will succeed."
```
