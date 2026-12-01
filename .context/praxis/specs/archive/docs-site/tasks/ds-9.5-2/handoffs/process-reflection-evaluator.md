agent_step: evaluator
predecessor_reads:
  - task_id: "ds-9.5-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "read for scope of edits and the generator's own sweep/build output before independently re-running both"
tool_friction:
  - pattern: "Bash PIPESTATUS through `tail` lost the real exit code"
    detail: >
      First build run piped `npm run build 2>&1 | tail -60; echo "BUILD_EXIT=${PIPESTATUS[0]}"`
      and BUILD_EXIT printed empty (zsh non-interactive quirk with the array
      expansion in this invocation form). Re-ran the build redirecting to a
      scratchpad log file and checking `$?` directly instead, which worked
      cleanly.
    count: 1
clean_runs:
  - "All four residue-sweep rg commands from the prompt ran verbatim and returned exit=1 (no match) on the first try."
  - "docs-build (cd docs-site && npm run build) via the log-file + $? pattern succeeded first try, exit 0, 33 pages, matching the generator's reported count."
  - "Reading both edited MDX files in full and cross-checking every Phase 3 checklist item against line content required no retries."
suggestions:
  - "For docs-build exit-code capture in this shell, prefer redirecting to a file and reading $? directly rather than piping through tail with PIPESTATUS — avoids the pattern hit in tool_friction above."
