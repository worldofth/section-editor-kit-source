agent_step: evaluator
predecessor_reads:
  - task_id: "mf-7-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read for the surviving-`brand`-occurrence census (Appendix A reconciliation) and evaluator-result-1.md for the recorded verdict; the landed SKILL was audited directly rather than trusting either."
  - task_id: "mf-7-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read for the census and the verbatim-marker/subject-agnostic self-checks; landed SKILL audited directly."
tool_friction:
  - pattern: "Leading-dash literal patterns misparse as rg flags"
    detail: "Anticipated per the template's search-tool discipline; used `rg -F -c \"No artefact was written.\"` and quoted brace/bracket literals (`{framework-id}[--{instance-id}]`) with `-F` to avoid the leading-dash and metacharacter traps. No actual failure — pre-empted."
    count: 0
clean_runs:
  - "The full independent grep suite (Appendix A brand-census + residue anti-greps; Appendix B provenance-marker cross-checks and underscored-variant anti-greps; Focus-5 `subjects/` audit; Focus-6 portability; Focus-4 gate-sentence counts; coordination-note sweep) ran as three batched Bash calls with no re-runs."
  - "Every canonical schema source (init Files 1-14, runner Element 3, both brand donors, both landed SKILLs, spec Requirements + Data Models + AVL) was located and read on the first attempt at the paths named in the prompt — no discovery loop."
  - "Git scope confirmation (`git diff --name-status`, `git log --oneline`) resolved the phase start/end commits and the routes.md-untouched fact in one pass each."
suggestions:
  - "The census line-vs-substring ambiguity that cost the mf-7-1 evaluator a re-derivation is already routed as a Section 3 recommendation; no review-step-specific prompt change needed. The review prompt's Appendix A/B/C decomposition mapped cleanly onto the deliverables with no interpretation friction."
