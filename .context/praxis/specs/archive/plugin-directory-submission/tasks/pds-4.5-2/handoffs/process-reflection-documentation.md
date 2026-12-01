agent_step: documentation
predecessor_reads:
  - task_id: "pds-4.5-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing: probes, root cause, fix design, D1, coordination notes"
  - task_id: "pds-4.5-2"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "D1 assessment (accepted), gate counts, bespoke checks"
  - task_id: "pds-4.5-1"
    handoff: "progress/session-024.md and session-025.md"
    notes: "source copies of the note being closed"
tool_friction:
  - pattern: "Prompt said the inbound note has one copy; the sweep found two line-start tokens"
    detail: "rg -n -F on the origin tag returned session-024.md:53 and the re-carry session-025.md:90 (plus four narrative mentions). Flipped both; session-025's stated count of 16 is now 15 open."
    count: 1
clean_runs:
  - "Reading deviation.md in ranges, python scripted edits of both index files, yaml.safe_load parse check, self-grep counts matched."
suggestions:
  - "The prompt's expected-copies hint should say 'at least one' since the review-fix re-carry in the next session is also a line-start token."
