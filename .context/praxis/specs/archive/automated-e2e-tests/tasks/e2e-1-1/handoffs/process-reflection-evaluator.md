agent_step: evaluator
iterations_covered: 2

# Iteration 1 friction
tool_friction:
  - pattern: "git diff output too large to read inline"
    detail: "Running 'git diff' returned a 126KB persisted-output file due to the package-lock.json regeneration. The inline preview was truncated at 2KB. Had to read targeted sections of package.json and package-lock.json via rg and Read separately to confirm the lockfile entries."
    count: 1
  - pattern: "Pre-existing failure attribution required stash-test workaround"
    detail: "The evaluator prompt provides no mechanism for identifying pre-existing failures. When type-check, test, and build all failed, a stash-based baseline comparison was needed: git stash, re-run type-check, confirm identical output, git stash pop. This pattern is not described in the evaluator prompt but was necessary to avoid a misleading iterate verdict that would blame the generator for failures it didn't cause."
    count: 1
  # Iteration 2 friction
  - pattern: "Bash truncation on long type-check / build output"
    detail: "The type-check and build commands produce ~12,000 characters of error output. The Bash tool truncated the middle section with '[N characters truncated]'. The beginning and end were preserved so the errors section could still be populated, but confirming the truncated middle required cross-referencing the iteration-1 result."
    count: 2
clean_runs:
  - "Phase 2 rg -F greps both worked first attempt — correct file paths, correct literal strings, both returned matches (iterations 1 and 2)"
  - "ls tests/e2e/ and find .gitkeep commands ran cleanly — confirmed all six subdirectories present"
  - "Parallel read of commands.json and evaluator-result template loaded cleanly at the start"
  - "rg checks on playwright.config.ts for premature scope (setup-*, storageState, dependencies) returned clean zero-match on first attempt"
  - "Iteration 2 acknowledgement check: generator-result-2.md was read first-try and the acknowledgement section was immediately locatable at the top of the file"
suggestions:
  - "Add a 'baseline-check' instruction to the evaluator prompt: when all mechanical checks fail with errors confined to pre-existing files (none in the generator's diff), run a stash-based baseline comparison and document the result. This prevents misleading iterate verdicts for infrastructure scaffold tasks that touch only config files and package manifests."
  - "Add a prompt note that 'git diff' output may exceed inline read limits when package-lock.json is regenerated. Instruct the evaluator to read specific sections of changed files directly (Read tool or targeted rg) rather than relying on the full diff for lockfile verification."
  - "For commands known to produce very long output (type-check with many pre-existing errors), the evaluator prompt could suggest piping output to a temp file and reading in sections to avoid inline truncation. Alternatively, explicitly note that truncated error sections may be filled from the previous iteration's errors block when the set is confirmed unchanged."
