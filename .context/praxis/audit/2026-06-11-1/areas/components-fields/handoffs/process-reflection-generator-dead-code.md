agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "ts-prune unavailability ambiguous via npx"
    detail: >
      `npx ts-prune --project tsconfig.json` exited 0 with zero output — no error, no
      candidates. It was initially unclear whether this meant the tool ran and found nothing,
      or the tool was absent. A follow-up `which ts-prune` confirmed the binary was not found,
      and a package.json check confirmed it is not a devDependency. The npx zero-exit / zero-output
      pattern is ambiguous and required a secondary check to distinguish "tool unavailable" from
      "tool ran and found zero issues". Ran twice to confirm consistent result.
    count: 2
clean_runs:
  - "Read of audit-finder.md template and dead-code.md catalogue entry both succeeded first attempt."
  - "Read of recon-plan.yaml and baseline files (type-check.txt, lint.txt, tsconfig.app.json) all succeeded first attempt."
  - "tsc --noUnusedLocals --noUnusedParameters ran cleanly first attempt with unambiguous zero output."
  - "Baseline directory listing and handoffs directory listing both succeeded first attempt."
suggestions:
  - >
    The dead-code catalogue entry could disambiguate the ts-prune npx failure mode: add a note
    that `npx ts-prune` exits 0 with no output when the binary is absent (not installed), and
    instruct finders to run `which ts-prune` or `npx ts-prune --help` as a secondary availability
    check before concluding the tool ran and found zero issues.
