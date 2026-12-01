agent_step: generator
tool_friction:
  - pattern: "Bash outputDir check returned no output for first attempt"
    detail: "First `rg -n 'outputDir|test-results' playwright.config.ts` returned empty output (no matches) because playwright.config.ts has no explicit outputDir. Had to infer the default from the live directory listing at project root and the gitignore entries."
    count: 1
  - pattern: "grep alias confusion — zsh aliases grep to rp"
    detail: "Prompt explicitly warned against grep; used Bash rg and Grep tool throughout without incident. No friction, just required mindfulness."
    count: 0
clean_runs:
  - "Parallel Read calls for all four context files at task start loaded immediately without issues."
  - "Runtime-read of e2e-5-1 handoffs via ls then Read of generator-result-2.md worked cleanly first attempt."
  - "Live triage-summariser.ts read confirmed exports at lines 16 and 211 exactly as expected — no drift."
  - "All three Edit calls to SKILL.md succeeded on first attempt (file had been Read first, old_string matched uniquely)."
  - "All five rg -F self-check confirmations returned hits on first invocation."
  - "git diff confirmed only the intended three change sites were modified — no stray edits."
suggestions:
  - "The predecessor-briefing states `tests/e2e/test-results/` as the trace dir but the live playwright.config.ts has no outputDir. Adding a note to the briefing or to the prompt saying 'confirm trace dir against both playwright.config.ts and the existing SKILL.md Cleanup Contract' would prevent the discrepancy from requiring a deviation note. The prompt currently says to confirm the trace location but doesn't flag that the existing SKILL.md may differ from the actual Playwright default."
