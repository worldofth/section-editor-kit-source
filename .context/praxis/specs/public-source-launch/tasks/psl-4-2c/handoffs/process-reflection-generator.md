agent_step: generator
predecessor_reads:
  - task_id: "psl-4-2b"
    handoff: "handoffs/generator-result-2.md"
    notes: "Source of the flake report (index.ts:250 window is not defined); the cause turned out to be in the test file's import order, not the poll."
tool_friction:
  - pattern: "CLI flag discovery"
    detail: "`vitest run --setupFiles` is not a CLI option in this Vitest (CACError, tried twice); had to use a temporary vitest config merging the base config with setupFiles."
    count: 2
  - pattern: "Invalid first probe"
    detail: "A probe pasted at the top of a scratch copy of the test showed nothing, because the static import is hoisted above in-file code and the leaking evaluation ran before the wrapper. Cost one run; a setup-file probe was needed."
    count: 1
  - pattern: "zsh unmatched glob"
    detail: "`rm -f $S/ra/*` on an empty dir printed a no-match error (harmless)."
    count: 1
clean_runs:
  - "20-run file loops with exits and error counts written to logs, read afterwards."
  - "Mutant runs on scratch copies, deleted afterwards; git status diff showed only the intended file."
suggestions:
  - "In the prompt, name 'static imports are hoisted above vi.stubGlobal' as a first candidate to check; it was the whole cause and the 'under real timers' wording led toward the dynamic imports."
  - "Prompt for flaky-leak tasks could recommend a setup-file probe (temporary vitest config) instead of an in-file one, since module evaluation order defeats in-file probes."
