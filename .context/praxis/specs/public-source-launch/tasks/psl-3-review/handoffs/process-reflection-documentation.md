```yaml
agent_step: documentation
predecessor_reads:
  - task_id: "psl-3-review"
    handoff: "handoffs/review-result-1.md"
    notes: "load-bearing: verdict, finding list, coordination-note disposition table"
  - task_id: "psl-3-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "sign-off points and decision scope"
  - task_id: "psl-3-review"
    handoff: "handoffs/review-fix-result-1.md"
    notes: "Sign-off answers, Coordination notes and Validation sections drove the session; reviews/phase-3-review.md read in full for the note table and sign-off wording"
tool_friction:
  - pattern: "Edit with a hand-retyped old_string over a very long note line"
    detail: "The first attempt to flip the release-pipeline render note failed because I mis-typed a clause (psl-3-2 for psl-3-3) in a 700-character line, and I had also typed a placeholder replacement. The tool refused, so nothing was damaged. Recovered by editing only the unique line prefix and the unique tail as two separate Edits."
    count: 1
  - pattern: "Counting a carried-note total by hand"
    detail: "The prose said five new tokens when the register held four; caught by a re-read against the self-grep and fixed with sed."
    count: 1
clean_runs:
  - "Reading shell-hazards.md with the Read tool before the first Bash call; no zsh hazard hit."
  - "Bounded rg over session-023.md with cut -c1-330 gave the whole 28-note register at a readable size; the unbounded rg over progress/ was avoided after the first call persisted 51 KB to a file."
  - "Self-grep of '^COORDINATION-NOTE \\(open\\)' on the session file returned 14, equal to the notes carried."
suggestions:
  - "The documentation prompt could say to sweep only the newest register file (the one the review names), not progress/, since older sessions hold superseded duplicates and the full sweep persists 50 KB of output."
  - "When the task prompt says to flip a note 'in its source location', name that it is the newest register file; flipping by unique prefix plus unique tail avoids retyping whole long bodies."
```
