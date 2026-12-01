agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "ts-prune produces no output when called via npx"
    detail: >
      First run with `npx ts-prune --project tsconfig.json 2>&1 | head -5` completed
      instantly with no output and no exit code surfaced (the pipe consumed the exit
      status). Ran again with explicit `echo EXIT:$?` to confirm exit 0. A third
      full (un-piped) run confirmed the tool is available and simply has no findings
      to report. Three Bash calls were required to establish this with confidence.
    count: 3
clean_runs:
  - "Read of template and catalogue entry both succeeded first call in parallel — no retry needed."
  - "tsc --noUnusedLocals --noUnusedParameters ran cleanly on first attempt, exit 0 with no output."
  - "Baseline files (type-check.txt, lint.txt) read on first attempt with correct paths."
  - "mkdir -p for the handoffs directory succeeded first call with no path errors."
suggestions:
  - >
    For the ts-prune pre-filter step, the catalogue entry could note that exit 0 with
    no output is a valid clean result (not ambiguous), and suggest running without a
    pipe to avoid suppressing the exit code in the first call. This would reduce the
    number of repeat Bash calls needed to confirm the tool is working correctly.
