agent_step: evaluator
predecessor_reads:
  - task_id: ms-4-1
    handoff: "handoffs/generator-result-1.md"
    notes: "The generator result under evaluation — carried the per-page editorial checklist and the banned-term/em-dash reconciliation tables that Phase 2/3 independently re-verified."
tool_friction:
  - pattern: "zsh does not word-split unquoted variables"
    detail: "A `for` loop passed `$ROOTS` (a space-joined multi-path string) to `rg`; under zsh this is one argument (an invalid path), not three, so rg errored and 2>/dev/null swallowed it — every per-stem sweep printed an empty result under its header, falsely reading as 'all absent'. Caught it because `component`/`block` were KNOWN to have hits; re-ran with explicit inline paths. Lesson: in zsh use `${=VAR}` to force split, or inline the paths."
    count: 1
  - pattern: "em-dash sweep authored with the glyph errored (exit 2)"
    detail: "First em-dash sweep used `$'—'` (a literal glyph) plus a non-existent content dir in the path list → rg exit 2 (error), ambiguous with 'matches found'. Re-authored with the Unicode escape `\\x{2014}` and dropped the absent dir → clean exit 1 (zero matches). The prompt's 'author the sweep with the Unicode escape, never the glyph' is exactly right."
    count: 1
clean_runs:
  - "The three marketing mechanical gates each ran first-try with exit codes read directly off `echo \"TOKEN exit=$?\"` into a logfile + cat — no pipe-masking."
  - "`git diff --stat` + full `git diff` in one call gave the complete copy-only scope picture immediately."
  - "Reading the gate test (no-emdash.test.ts) once gave the exact 19-term regexes + 6 allowlist anchors, making the Phase-2 reconciliation deterministic."
suggestions:
  - "The prompt (and CLAUDE.md) already warn about rg flag quirks; add a one-line note that zsh also does NOT word-split unquoted `$VAR` into multiple path args — author multi-root sweeps with explicit inline paths or `${=VAR}`. Would have saved one re-run of the per-stem loop."
