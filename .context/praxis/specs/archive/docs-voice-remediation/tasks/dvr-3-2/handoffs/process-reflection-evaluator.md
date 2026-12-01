agent_step: evaluator
predecessor_reads:
  - task_id: "dvr-3-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing for Phase E/Q cross-check — generator's disclosed deviations (7 restructured lines, 4 terminology judgment calls) were independently re-verified line-by-line rather than trusted."
  - task_id: "dvr-3-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "used as the structural/format precedent for this evaluator's own handoff (same six-phase prompt shape, same override rationale for Phase 0) rather than re-deriving the section layout from the template alone."
tool_friction:
  - pattern: "rg -c prints nothing for zero-match files instead of '<file>:0'"
    detail: "The batched `rg -c '\\x{2014}' <file1> ... <file6>` command (as literally specified in the prompt) returned empty output with a non-zero shell exit when all six files had zero matches, because ripgrep's -c omits files with no matches from multi-file output rather than printing an explicit 0 line. Re-ran as a per-file loop (`rg -o '\\x{2014}' <file> | wc -l`) to get an explicit 0 recorded for each of the six pages in the handoff. This is the identical friction dvr-3-1's evaluator logged; the prompt's example command still has not been adjusted to loop form."
    count: 1
  - pattern: "shell variable expansion across a multi-line heredoc-style command silently broke a file-list argument"
    detail: "First attempt at the banned-term-bank grep used a `files=\"...\"` variable assigned on one line and referenced as `$files` (unquoted) two lines later in the same bash invocation; ripgrep received the literal multi-path string as a single unsplit token and errored with an IO error naming the whole concatenated string as one nonexistent path. Re-ran with the six file paths spelled out directly as positional arguments (no intermediate variable) and it worked. Root cause not fully diagnosed (likely word-splitting/quoting nuance in the sandboxed bash invocation) but the workaround (avoid intermediate path-list variables for rg, pass paths literally) is reliable."
    count: 1
clean_runs:
  - "docs-build command read from commands.json and run with redirect-to-logfile + explicit `echo exit=$?` pattern worked first try, exit 0, log matched generator's reported page count (32) exactly."
  - "git status / git diff --stat / full git diff sequence for Phase S and P gave a clean, unambiguous read of scope on first pass across all six files — no follow-up commands needed to disambiguate what changed."
  - "Heading-spine check via `git diff <file> | rg '^[+-]#'` cleanly isolated the single intentional heading change (the `templatePath` colon swap) from zero false positives across six files in one loop."
  - "Code-fence-touch check via `git diff <file> | rg -c '^[+-]```'` (all six returned empty/0) gave a fast, decisive confirmation that no code block was altered, corroborating the generator's truthfulness-pin claim without having to manually diff every fenced block."
suggestions:
  - "For the Phase E em-dash sweep, the prompt's example command should be rewritten as a per-file loop (or documented as needing one) since ripgrep's default -c multi-file behavior silently drops zero-match files from output rather than confirming them — this is now the second consecutive dvr-3 task where the evaluator had to discover and work around this independently."
  - "Avoid assigning a multi-path file list to a shell variable before passing it to rg in this sandboxed bash environment; pass paths as literal positional arguments instead to sidestep the word-splitting IO error observed here."
