agent_step: documentation
predecessor_reads:
  - task_id: "psl-2-7"
    handoff: "handoffs/generator-result-1.md"
    notes: "Only iteration 1 lists D1; iteration 2 reads None without withdrawing it, so the every-iteration union rule decided the template (deviation.md)."
  - task_id: "psl-2-7"
    handoff: "handoffs/evaluator-result-2.md"
    notes: "Source of the A3 and A8 statuses, the wording correction for the Validation Method, and the docs-site inventory."
  - task_id: "psl-2-6"
    handoff: "progress/session-013.md"
    notes: "Source of the eight open notes re-carried verbatim."
tool_friction:
  - pattern: "Unanchored register sweep output too large"
    detail: "The prompt's `rg -n 'COORDINATION-NOTE \\((open|closed)' progress spec.md` returns every copy across sessions (34 KB), and the Bash result was persisted instead of shown. Re-ran with the `^COORDINATION-NOTE \\(open` anchor and `cut -c1-420`, then read session-013 lines 76-110 in full for the verbatim bodies."
    count: 1
  - pattern: "Template switch needed two ranged reads"
    detail: "deviation.md exceeds one Read, so it took two ranges (1-386, 387-end), as its own header warns."
    count: 1
clean_runs:
  - "All spec.md, tasks/index.yaml and progress/index.yaml edits landed on the first Edit call, after a Read of each target. The git diff on spec.md showed both AVL rows, and the read-back showed status passed and next_task psl-2-review."
  - "The anchored self-grep returned 9 lines, equal to 1 fresh plus 8 re-carried tokens, on the first run."
suggestions:
  - "In the documentation prompt, give the open-note sweep as the anchored `^COORDINATION-NOTE \\(open` form over progress/ only, since the unanchored `(open|closed)` form returns every closed and frozen copy and overflows the Bash output."
  - "Name the latest session file that holds the notes to re-carry (here session-013.md:90-106), so the step does not need a second sweep to locate the verbatim bodies."
