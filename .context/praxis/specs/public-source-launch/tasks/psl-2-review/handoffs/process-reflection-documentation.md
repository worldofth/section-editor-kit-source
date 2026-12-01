agent_step: documentation
predecessor_reads:
  - task_id: psl-2-review
    handoff: "handoffs/review-fix-result-1.md"
    notes: "Load-bearing: its Coordination notes and Residue noticed sections told this step which two new notes to write. The review-fix step also performed the diagram front-matter edits, so no mermaid-diagram call was needed."
  - task_id: psl-2-review
    handoff: "handoffs/human-decision-result-1.md"
    notes: "Sign-off answers 4 to 6 and the wording of the Yoast note came from here."
tool_friction:
  - pattern: "Large first sweep output"
    detail: "The first combined Bash call (ls, index tail, COORDINATION-NOTE sweep) exceeded the output cap and was persisted to a file. The note bodies had to be re-fetched with a second, cut-down call. A first `rg -n ... | cut -c1-330` would have fitted."
    count: 1
  - pattern: "Re-carry bodies needed verbatim"
    detail: "Re-carried tokens must keep their bodies unchanged, but the sweep truncates lines. The full bodies were read from session-014.md lines 100-126 with sed instead."
    count: 1
clean_runs:
  - "Read shell-hazards.md with the Read tool before the first Bash call; no zsh hazard fired."
  - "Self-grep of open tokens returned 8 on the first run, matching the 8 carried notes."
  - "Index edits: Write the session first, then Edit progress/index.yaml and tasks/index.yaml; each file was read before editing."
suggestions:
  - "The documentation prompt could say to read the newest session's Coordination Notes section by line range for re-carry bodies, since a truncated sweep cannot supply them."
  - "The prompt's mention of 'five line-start tokens' for the three notes was stale, since Phase 2 added three more Phase 5 notes (six distinct). A prompt saying 'recompute the distinct set from the newest session' would not go stale."
