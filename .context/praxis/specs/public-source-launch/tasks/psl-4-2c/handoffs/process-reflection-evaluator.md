agent_step: evaluator
predecessor_reads:
  - task_id: "psl-4-2c"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing: leak analysis, mutants and the recorded dist hash"
tool_friction:
  - pattern: "Dist tree hash algorithm unspecified"
    detail: "The prompt and generator gave only 'sha256 over sorted <sha256>  <path> lines'; five variants of sort locale, separators and trailing newline never reproduced the generator's c2f9... hash, so I could only prove build determinism, not equality with the recorded value"
    count: 1
  - pattern: "rg -h used as 'no filename'"
    detail: "`rg -h 'Tests ' file` printed rg's help (grep habit); re-ran with ANSI-stripped sed + rg"
    count: 1
  - pattern: "ANSI colour in vitest logs"
    detail: "Totals lines did not match plain `rg '^\s*Tests '`; needed sed to strip escapes"
    count: 1
clean_runs:
  - "Reading shell-hazards with the Read tool first avoided the `=====` hazard"
  - "Scratch mutant copy in the same dir plus rm, with md5 of git diff and porcelain diff, confirmed a clean restore"
suggestions:
  - "Give the exact dist-hash command (or a script path) in the prompt and generator handoff so the evaluator can compare against the recorded value."
  - "State in the prompt that vitest logs need ANSI stripping (or pass --no-color / NO_COLOR=1) for total-line matching."
  - "Check 3/5 wording: clearAllTimers() removal cannot trip a real-interval pin; ask for a useFakeTimers()-removal mutant instead."
