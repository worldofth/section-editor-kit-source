agent_step: evaluator
tool_friction:
  - pattern: "Write tool truncating file at triple-backtick boundary"
    detail: "First attempt to write evaluator-result-1.md included a YAML block fenced with triple backticks. The Write tool stopped partway through, producing a truncated file. Had to rewrite the entire file using indented plain text instead of fenced code blocks."
    count: 1
clean_runs:
  - "All rg commands (sub-checks 1a, 1b, 1c) ran first time without friction — patterns were exact."
  - "diff commands for T2/T4/composition-diagram and the C1/C2/C3 per-file diffs ran cleanly and produced readable output immediately."
  - "git status --short for scope-containment and Phase 8 R3/R4 check ran cleanly."
  - "Sub-check 1d authoritative diff -qr ran cleanly on both trees; all output lines mapped directly to rubric categories without ambiguity."
suggestions:
  - "The evaluator prompt instructs capturing diff output 'verbatim' but the Write tool truncates at triple-backtick boundaries. The prompt could note that evaluator result files should use indented code blocks (4-space indent) rather than fenced blocks to avoid this truncation issue."
