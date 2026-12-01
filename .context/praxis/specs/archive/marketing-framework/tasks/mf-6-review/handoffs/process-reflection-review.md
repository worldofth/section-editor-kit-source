agent_step: review
predecessor_reads:
  - task_id: "mf-6-1"
    handoff: "handoffs/generator-result-2.md, evaluator-result-2.md, documentation-result-1.md, task-creation-result.md"
    notes: "iteration-2 generator/evaluator (the iterate resolved a handoff-completeness gap, no deliverable change); read for the new-cycle contract and the Decisions-seam producer-consumer walk"
  - task_id: "mf-6-2"
    handoff: "handoffs/generator-result-1.md, evaluator-result-1.md, documentation-result-1.md, task-creation-result.md"
    notes: "clean pass iteration 1; documentation-result carries the open routes.md trigger-phrase coordination note routed as L1"
  - task_id: "mf-6-3"
    handoff: "handoffs/generator-result-1.md, evaluator-result-1.md, documentation-result-1.md, task-creation-result.md"
    notes: "clean pass iteration 1; documentation-result carries the open literal-negation anti-grep coordination note dispositioned resolved-in-phase"
tool_friction:
  - pattern: "rg -F with a '|'-joined pattern treated as one literal string, not alternation"
    detail: "An initial attempt to grep the seven plan-section H2 names in one `rg -F '## Objectives|## Strategy summary|...'` returned zero hits because -F disables regex alternation and matched the whole pipe-joined string literally. Re-ran as a per-name loop with `rg -F -c` on each name, which gave the correct 2-per-name counts."
    count: 1
clean_runs:
  - "The coordination-note sweep (`rg -n 'COORDINATION-NOTE \\(open\\)' progress tasks`) located both live notes plus all register-mechanism/template prose hits in one pass, cleanly distinguishing the two live notes from the closed mf-5-1 note and the template references."
  - "The three-way Decisions-grammar byte-check ran clean using `rg -F --` with the end-of-options guard, so the leading `- ` in the list-item pattern was read as pattern text rather than a flag — no 'unrecognized flag' error."
  - "All portability, underscored-variant, brand-residue, and situation-input anti-greps ran as batched per-file loops and returned exit-code 1 (zero matches) uniformly across all three routes on the first invocation."
  - "Canonical schema sources (init File 7/8/12/13, review Element 4, runner grammar) were located via a single `rg -n '^### File '` heading search then read by line offset, avoiding a full read of the 800+-line init SKILL."
suggestions:
  - "Phase-review prompts that ask for a multi-heading presence-and-count grep should note that `rg -F` disables `|` alternation, so a pipe-joined literal must be split into per-pattern greps (a loop) or use `rg -e a -e b ...`. This mirrors the base template's existing leading-dash `rg -F --` guidance and would pre-empt the one wasted grep this review hit."
