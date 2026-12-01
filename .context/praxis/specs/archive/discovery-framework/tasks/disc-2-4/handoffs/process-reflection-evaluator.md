agent_step: evaluator
tool_friction:
  - pattern: "rg -L inversion confusion"
    detail: "rg -L is supposed to list files NOT matching the pattern. Instead of returning an empty list or a clean set of non-matching files, the output appeared to show file lines with '- L' prefixed, creating ambiguous output. Had to cross-verify by reading individual files directly rather than relying on the -L flag output. Affected source-presence check."
    count: 1
clean_runs:
  - "All three canonical index.yaml files read in a single parallel batch without friction."
  - "Framework definition files and Category 4 index.yaml files read in a single parallel batch."
  - "Portability grep and generic-attribution grep both returned exit code 1 on first attempt — clean zero-match results."
  - "Per-lens coverage verification via rg 'lens: {lens-id}' ran cleanly across all three frameworks in one compound command each."
  - "git status and git diff --stat returned clean, readable output confirming scope containment immediately."
  - "Section-header checks (rg -l for Purpose, Expectation, History) all returned 20 files each on first attempt."
suggestions:
  - "For the source-presence check, the prompt specifies rg -L which in this shell environment produced confusing line-prefixed output rather than clean file paths. A more reliable alternative for this check would be: rg -c 'source:' <paths> | rg ':0$' to find files with zero source matches. Adding a note to the evaluator prompt about this rg -L behavior on the project's shell would prevent re-encountering the same confusion."
