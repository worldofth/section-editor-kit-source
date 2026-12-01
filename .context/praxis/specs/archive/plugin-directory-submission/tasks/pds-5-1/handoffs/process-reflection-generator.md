agent_step: generator
predecessor_reads:
  - task_id: "pds-4.5-re-review-2"
    handoff: "progress/index.yaml (session-029 entry) only"
    notes: "No predecessor task touched a harness; the task's dependency is the Phase 3/4/4.5 reviews. Per the prompt, I read the live Makefile, commands.json, pcp-baseline.md and the installed Plugin Check source rather than any predecessor handoff."
tool_friction:
  - pattern: "docker compose exec -T inherits stdin inside a `while read` loop"
    detail: "classify() iterated a log file while helper calls (read_log, truncate_log, the deactivated evidence run) used exec -T; they swallowed the rest of the file, so 21 of 23 artifact lines vanished. Found only because the runtime-fatal mutation showed 2 of 23 lines; fixed with </dev/null on those calls."
    count: 2
  - pattern: "Assumed a class where a trait lives"
    detail: "Smoke asserted class_exists on SEK\\Core\\Support\\ArrayRegistry, which is a trait; first full run exited non-zero on that one assertion. One extra full harness run (about 3 minutes)."
    count: 1
  - pattern: "Accidental extra harness runs"
    detail: "A stray `bash scripts/plugin-check.sh ... --help` and an extra make run were executed while chaining commands; one overwrote build/pcp-report.json before I had copied the planted-control report, so the control run was repeated."
    count: 3
  - pattern: "make masks the script exit code"
    detail: "make returns 2 for any failed recipe, so the 0/1/2 contract is only visible running the script directly; discovered when `make` returned 2 on a gate-red run."
    count: 1
clean_runs:
  - "Reading the installed Plugin Check source and pcp-baseline up front made the pass flags, the production-condition requirement and the Pass K rationale work first time."
  - "Embedding helper PHP as quoted heredocs written with `cat > file` over stdin avoided docker cp ownership problems for small files."
  - "Planted controls proved the V/K partitions on the first attempt (zip and late_escaping in V_repo, unlink only in K_repo)."
suggestions:
  - "In the prompt, say that `make` reports exit 2 for any failing recipe, so the exit-code proofs in Step 10 should run `bash scripts/plugin-check.sh` directly (or define the contract for `make` as zero versus non-zero)."
  - "In the prompt's smoke guidance, note that SEK\\Core\\Support\\ArrayRegistry is a trait (use trait_exists) to prevent the first-run assertion bug."
  - "Add a general-template Shell hazard: `docker compose exec -T` reads the caller's stdin, so any call inside a `while read ... < file` loop needs `</dev/null`."
