agent_step: evaluator
predecessor_reads:
  - task_id: "mf-7-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing for the adaptation-completeness brand-census reconciliation (Phase P item 9) — the generator's per-line census was cross-checked line-by-line against a fresh live grep rather than trusted at face value"
tool_friction:
  - pattern: "Handoff self-check count needed independent re-derivation"
    detail: "Generator's handoff claimed 'eleven lines matched' for the brand grep census; live rg -n and rg -c both returned 10 lines. Had to run rg -o -i 'brand[a-z-]*' | sort | uniq -c plus a per-line occurrence count loop (sed -n \"${l}p\" | rg -o -i 'brand' | wc -l) to establish that the true figure is 10 lines / 16 total substring occurrences (one line, 211, carries 5 occurrences alone), before concluding the discrepancy was a handoff arithmetic slip rather than a missing/misclassified occurrence."
    count: 1
  - pattern: "Verifying a mandated-content classification required reading the generator prompt, not just the evaluator prompt"
    detail: "The evaluator prompt's three named brand-vocabulary legitimacy classes (a/b/c) do not literally cover the 'this structure replaces the brand donor's ...' disclosure sentences (lines 201, 209, 211). Had to open generator/prompt.md directly and find the explicit instruction (line 59: 'state explicitly that these replace the brand donor's Logic-Treatment and foundation-only structures') to confirm these are task-mandated content rather than residual donor vocabulary."
    count: 1
clean_runs:
  - "All Phase P greps (five synthesis names, six appendix keys, three provenance prefixes, bracketed instance grammar, cycle-scoped path + H1, three-gate count with negation/definitional subtraction, total_questions negation, underscored-variant and brand-corpus-residue anti-greps) ran clean on the first attempt with the exact patterns the evaluator prompt prescribed."
  - "Cross-checking the questions-index entry schema directly against the canonical source (init/SKILL.md File 5, lines 501-515) via a targeted Read was a single clean call and gave a stronger parity confirmation than trusting the deliverable's own citation."
  - "Portability grep (Phase Po) and heading-spine grep both returned clean, unambiguous results in one call each."
suggestions:
  - "None beyond what's already captured in the template's Phase P guidance — the brand-census reconciliation would be faster if the evaluator prompt template explicitly named 'mandated re-keying disclosure sentences per the generator prompt' as a fourth legitimacy class alongside (a)/(b)/(c), since this pattern (a task explicitly requiring a 'replaces the donor's X' sentence) is likely to recur on other adapted routes with deliberate re-keyings."
