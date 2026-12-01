agent_step: documentation
predecessor_reads:
  - task_id: "pds-4.5-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing: root causes, fix design, reversion proofs, live check, deviations D1 and D2, deferred observations"
  - task_id: "pds-4.5-3"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "verdict pass; accepted D1, D2 and the content-editor behaviour change"
  - task_id: "pds-4.5-2"
    handoff: "progress/session-026.md and session-027.md (register, not a handoff)"
    notes: "origin and re-carry copies of the two notes closed here"
tool_friction:
  - pattern: "Shell echo of a row of equals signs aborted a multi-command Bash call"
    detail: "A `echo =====` separator was parsed by zsh as a command and the whole chain exited 1 before the later commands ran; had to re-run the reads without the separator"
    count: 1
  - pattern: "Deviation template read in ranges"
    detail: "The template's own warning required Read with offset/limit; the first sed output was cut by a failing chain, so it was read twice"
    count: 1
clean_runs:
  - "In-place flip of four line-start tokens with a scripted edit that asserted each line's prefix first, then a re-grep confirming 4 closed and the 1 narrative mention untouched"
  - "Index edits (progress, tasks, meta counters) validated by a YAML parse and the `deviations: []` mechanical check"
suggestions:
  - "Task prompts that name a deviation template could say which of the two templates' step numbers apply (deviation.md Step 3b is the coordination register, standard.md Step 3d), since the numbering differs and caused one extra lookup."
  - "Avoid `echo =====` separators in zsh Bash calls; use `printf '%s\\n' ---` or no separator."
