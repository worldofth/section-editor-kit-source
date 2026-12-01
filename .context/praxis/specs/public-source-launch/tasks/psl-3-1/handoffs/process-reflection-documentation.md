agent_step: documentation
predecessor_reads:
  - task_id: "psl-3-1"
    handoff: "handoffs/generator-result-1.md, handoffs/evaluator-result-1.md"
    notes: "Deviations section holds D1, so deviation.md was followed; the two process reflections were read for friction only"
  - task_id: "psl-2-review"
    handoff: "progress/session-015.md"
    notes: "carried its eight open notes; the Yoast note's owner was a phase-creation step, not a task, so it was re-addressed to psl-3-4a"
tool_friction:
  - pattern: "Truncated Read of a long template"
    detail: "deviation.md exceeds the 25000-token Read cap; the first Read (no range, in one batch with other reads) returned 370 of 483 lines and a second ranged Read was needed for the Step 4 tail. One extra call; I did not follow standard.md's `offset 1 limit 301` pointer because I had batched the read"
    count: 1
  - pattern: "Unanchored first coordination sweep returned 50 KB"
    detail: "The prompt's `rg -n 'COORDINATION-NOTE \\((open|closed)' progress spec.md` prints every closed and re-carried copy across 15 sessions and was persisted to a file; a second anchored `^COORDINATION-NOTE \\(open` sweep with `cut -c1-420` was what the carry-forward actually needed"
    count: 1
  - pattern: "Prompt count wording versus register shape"
    detail: "The prompt expected notes only for `For psl-3-x:` lines plus one operations token; the generator's `For psl-3-review:` line held three separate items and the diagram decisions added two more, so the token count (10 new) had to be derived from the handoff rather than the prompt"
    count: 1
clean_runs:
  - "Read shell-hazards.md and every template with the Read tool before the first Bash call; no =====/word-split/coloured-ls hazards hit"
  - "Self-grep of the session returned 18 lines for 18 carried notes on the first run, and the task-index read-back showed the new values on the first read"
  - "Every Edit followed a Read of the same file in this session; the session-015 Yoast flip was a single-token edit"
suggestions:
  - "The documentation prompt could say to run only the anchored open-note sweep (`^COORDINATION-NOTE \\(open`) for the carry-forward and keep the `(open|closed)` form for the disposition count, since the combined form is dominated by closed copies"
  - "standard.md's opening paragraph names the deviation.md split as `offset 1 limit 301`, then `offset 302`, but deviation.md's Step 4 starts at line 302 and runs to 390; say so in the pointer (a third range, `offset 371`) or move the split to the Step 4 / Step 5 boundary, so a step that follows the pointer needs no third read"
