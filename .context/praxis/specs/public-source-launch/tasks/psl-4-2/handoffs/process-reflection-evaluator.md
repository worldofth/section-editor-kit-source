agent_step: evaluator
predecessor_reads:
  - task_id: "psl-4-2"
    handoff: "handoffs/generator-result-3.md"
    notes: "the header lines and the key: value block were the claims re-derived; iterations 1 and 2 were maker-decision stops and were not read"
tool_friction:
  - pattern: "Backgrounding a subshell with a trailing & inside a run_in_background Bash call"
    detail: "The wrapper exited at once with code 0 and the child was killed, leaving partial logs and no .exit files; I re-ran the three commands in the foreground. A script file run with run_in_background (no inner &) worked every time."
    count: 1
  - pattern: "cat aliased to bat"
    detail: "`cat file.exit` printed a bat error for a missing file in colour and hid the real cause; the Read tool or `echo $(<file)` avoids it."
    count: 1
  - pattern: "My own mutation probes were wrong, not the script"
    detail: "Four first-run failures were harness defects: an assertion that the output holds no '.git' while the header line says '.git/ skipped'; a byte flipped inside the stripped sourceMappingURL comment; a base64url probe equal to the base64 core for a hex value; a ZIP probe with shifted offsets. Each cost a second harness run. Checking each probe against the code path it targets before running would have saved the round."
    count: 4
  - pattern: "diff -rq reports an empty directory my own deletion left"
    detail: "Deleting sprites/test-icons.svg from the scratch dist left an empty sprites/ directory that diff -rq listed as 'Only in'. Files counts (36/36) showed it was harmless; delete empty directories before the diff."
    count: 1
clean_runs:
  - "Reading the template ranges needed (Build Invariants, runtime-integration, subprocess audit, verdict rules) with offset/limit after the first capped Read."
  - "One mktemp scratch dir printed once and reused by literal path; every long output went to a file first."
  - "Driving the script's exported functions (privacyScanDirectory, checkIgnoreParity, compareDistMaps, prepareBuildDist, syncWorkingCopy, checkCommitEmail) from node with scratch env paths, so no real .env was read and no value was written anywhere."
  - "The two dry runs, the overlay-clone suites and the reference download all ran first time."
suggestions:
  - "In evaluator prompts that ask for mutation sets over a scanner, add one line: write each probe's expected outcome against the exact code path first, and run a positive control per probe class before trusting a 'not caught' result (the base64url and ZIP-offset probes)."
  - "In the evaluator template's background-run advice, say to put long commands in a script file and run it with run_in_background, never with an inner `&`."
