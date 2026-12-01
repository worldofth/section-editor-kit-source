```yaml
agent_step: review
predecessor_reads:
  - task_id: "pds-review-full"
    handoff: "handoffs/task-creation-result.md"
    notes: "first attempt; no earlier review/human-decision/review-fix handoffs exist"
  - task_id: "pds-5-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "sign-offs 1-7 (composer.json, AC 6, timing, vendor, A7, currency, readiness) read via a research subagent"
  - task_id: "pds-4.5-re-review-2"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "sign-off 5 (children-stub acceptance) closes register note :122"
tool_friction:
  - pattern: "zsh does not word-split an unquoted variable holding several paths"
    detail: "A per-note copy finder built as f() { rg ... $P } with P='progress spec.md' failed with 'IO error: progress spec.md'; re-ran the loop under bash -c"
    count: 1
  - pattern: "`cmd | cut ...; echo rc=$?` reports cut's status"
    detail: "Two zero-hit sweeps printed rc=0 from cut, not rg; re-ran with rg -c to read the real result"
    count: 2
  - pattern: "Note-copy keyword missed a list-embedded copy"
    detail: "The keyword 'prefix' for [pds-1-review → pds-6-2] missed session-005.md:99; 'rationale' catches all 9 copies. Found by reconciling the per-note counts (97) against the 100-line sweep"
    count: 1
  - pattern: "PHPUnit 9 has no --display-skipped"
    detail: "Identifying the one skipped test needed `phpunit -v`"
    count: 1
  - pattern: "Glob `tasks/*-review/` misses the `-review-2` folder"
    detail: "An ls of human-decision handoffs omitted pds-4.5-re-review-2; the prompt warns about this for reviews/ but not for tasks/"
    count: 1
clean_runs:
  - "All closure gates ran in one background script, strictly in sequence, with per-gate logfiles and $? read directly; no re-run needed except the isAccessible startup race"
  - "The in-container teardown checks and the active-plugin/theme check via docker compose exec worked first time"
  - "Two background research subagents (process retrospective; prior-review and lesson integration) ran in parallel with the gates"
suggestions:
  - "full-spec-review prompts: give the exact keyword per note for copy-finding (e.g. 'rationale', not 'prefix'), and state the expected total so the reviewer can reconcile counts"
  - "Add to the shared shell-hazards list: read a zero-hit search's exit code from rg itself, never from a trailing `| cut`/`| head`"
  - "When a re-proof sha differs with an empty product diff, prescribe root-causing it (diff the shipped CSS/JS selector set against the commits since the baseline) rather than only explaining it from the commit log"
```
