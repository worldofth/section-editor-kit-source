agent_step: evaluator
predecessor_reads:
  - task_id: "dvr-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing for Phase E/Q cross-check — generator's disclosed deviations (5 restructured lines, 1 terminology judgment call) were independently re-verified line-by-line rather than trusted."
tool_friction:
  - pattern: "rg -c prints nothing for zero-match files instead of '<file>:0'"
    detail: "The batched `rg -c '\\x{2014}' <file1> <file2> <file3>` command (as literally specified in the prompt) returned empty output when all three files had zero matches, because ripgrep's -c omits files with no matches from multi-file output rather than printing a 0 line. Had to re-run as a per-file loop to get an explicit 0 recorded for each page in the handoff."
    count: 1
clean_runs:
  - "docs-build command read from commands.json and run with redirect-to-logfile + explicit `echo exit=$?` pattern worked first try, exit 0, log matched generator's reported page count/warnings exactly."
  - "git status/git diff --stat/full git diff sequence for Phase S and P gave a clean, unambiguous read of scope on first pass — no follow-up commands needed to disambiguate what changed."
  - "Locating the banned-term rulebook (voice-rulebook.md) via rg for 'banned|terminology bank|rulebook' inside spec.md, then rg-ing the rulebook itself for the term list, found the canonical 19-term list and the block/component disambiguation nuance in two targeted searches."
suggestions:
  - "For the Phase E em-dash sweep, the prompt's example command could note that a per-file loop (or `rg -c ... | while read` normalizing missing entries to 0) is needed to get an explicit zero recorded per page, since ripgrep's default -c multi-file behavior silently drops zero-match files from output rather than confirming them."
