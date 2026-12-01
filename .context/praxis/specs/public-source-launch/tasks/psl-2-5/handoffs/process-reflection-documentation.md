agent_step: documentation
predecessor_reads:
  - task_id: "psl-2-5"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read in full; its Deviations section (D1 to D4) switched the step to deviation.md."
  - task_id: "psl-2-5"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "Read in full; the pass verdict and the independent route, handle and rewrite-rule evidence fed the session."
  - task_id: "psl-2-4"
    handoff: "progress/session-011.md"
    notes: "Read for session style and to confirm which open notes the last session carried (it carried none as line-start tokens)."
tool_friction:
  - pattern: "deviation.md exceeds one Read"
    detail: "The template is 477 lines; the first Read returned 378 and a second Read from offset 379 was needed, plus separate Reads of standard.md and the handoff template."
    count: 1
  - pattern: "/mermaid-diagram not available as a skill"
    detail: "The prompt tells the step to invoke /mermaid-diagram update-status, but no such skill is listed in the dispatched step. Each of the five diagrams was marked outdated by hand-editing status, updated and a changelog entry in the front matter, which needed a Read of each header before two Edits (ten Edits plus seven Reads)."
    count: 5
  - pattern: "Mistaken Edit call"
    detail: "One Edit with a placeholder old_string against tasks/index.yaml was issued by mistake and failed harmlessly with 'String to replace not found'."
    count: 1
  - pattern: "Truncated rg output hid note bodies"
    detail: "The first sweep piped through cut -c1-400, which truncated the notes' bodies; a second Bash call with sed -n on the named lines was needed to copy five re-carried bodies verbatim."
    count: 1
clean_runs:
  - "The Edit-after-Read precondition held for every spec-tree edit because each file was opened with the Read tool first."
  - "The two-step order (session file, then index) and the read-back of tasks/index.yaml with rg and a python3 yaml load confirmed status, next_task, the meta counters and the derived tasks_with_deviations list on the first attempt."
  - "The anchored self-grep returned 8 line-start open tokens, equal to the 5 re-carried plus 3 new notes."
suggestions:
  - "Name the fallback in the documentation prompt when /mermaid-diagram is unavailable (edit status, updated and changelog in the front matter), so the step does not need to discover it."
  - "Have the prompt list the old-owner notes that remain open for already-passed owners (here [psl-2-2 → psl-2-3] and [psl-2-2 → psl-2-4]) so the step does not have to judge whether to flip them."
  - "State in the generator template that a Deviations item's claims about test-file edits must name the actual change; the generator-result said check-package-pro.test.ts moved with the Tier A identifier when the diff is the Freemius menu slug fixture."
