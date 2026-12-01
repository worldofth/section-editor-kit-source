agent_step: evaluator
predecessor_reads:
  - task_id: "dvr-3-3"
    handoff: "handoffs/generator-result-2.md"
    notes: "iter-2 delta handoff; load-bearing for the F1 fix description and re-verification claims"
  - task_id: "dvr-3-3"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "own iter-1 finding, re-read to confirm the exact wording flagged (original vs. reworded) before checking the fix"
tool_friction:
  - pattern: "rg -c with a live em-dash glyph in the shell arg prints nothing per-file when the count is 0 (no zero line), unlike grep -c"
    detail: "Ran `rg -c '—' <4 files>` expecting one line per file; got no output at all since rg -c only emits a line for files WITH matches. Had to loop per-file with `${c:-0}` to get an explicit zero reading for each page."
    count: 1
clean_runs:
  - "Direct Read of src/components/fields/FieldRenderer.tsx lines 185-205 to verify the F1 fix's vocabulary claim against source — single read, no retry needed."
  - "docs-build re-run via the config-sourced command (`cd docs-site && npm run build`) succeeded first try, same page count as prior runs."
  - "git diff / git status / numstat checks all ran cleanly against the working tree with no path or quoting issues."
suggestions:
  - "For the em-dash zero-baseline sweep, prefer per-file `rg -c` invocation in a loop (or `rg -c --include-zero` if the installed rg version supports it) rather than passing multiple files to a single `rg -c` call, since the multi-file form only reports files with at least one match and silently omits zero-count files instead of printing `0`."
