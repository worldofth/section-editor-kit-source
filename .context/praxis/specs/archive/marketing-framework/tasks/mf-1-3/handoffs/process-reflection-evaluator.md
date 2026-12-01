agent_step: evaluator
predecessor_reads:
  - task_id: "mf-1-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "iteration 1; load-bearing for Phase A Pass 1 (Acceptance Reasoning) and for cross-checking the recorded deviations (questions-index hyphenation, preferences.yaml key rebase, framework-id Phase-1-proposal status)"
tool_friction:
  - pattern: "Registry repeatable:true grep needed manual scoping"
    detail: "The task prompt's literal instruction ('repeatable: true appears exactly 2 times (rg -c)') returns 4 when run unscoped against the whole SKILL.md — 2 actual registry entries plus 2 prose restatements of the same fact (a comment inside File 1's own YAML block, and the Step 4 verification-table prose). Had to re-run scoped to the File 1 code-block line range and cross-reference an independent `- id:` count to confirm the entry-level fact (2) was correct before concluding the raw 4-count was not itself a finding."
    count: 1
clean_runs:
  - "All Cross-Source Schema Parity greps (category ids, appendix keys, provenance prefixes, cycle.yaml/kpis.yaml keys, calendar enum, review sections, filename grammar, sixteen-term anti-finding sweep) ran clean on first attempt with `rg -F`/`rg -n`, one term per invocation as prescribed — zero retries needed."
  - "Portability grep (Phase Po) and the negative `.context/marketing/` existence check both returned the expected results on first run."
  - "Reading the full brand donor SKILL.md alongside the marketing SKILL.md side-by-side (both via Read, no diff tool) was sufficient for the Phase P parity comparison without needing a literal `diff` invocation, since the two files' paths/counts differ throughout (8→14 files, brand→marketing terminology) and a line-level diff would have been mostly noise."
suggestions:
  - "For the repeatable:true / repeatable:false registry sub-checks in this evaluator prompt template, specify the scope explicitly (e.g., 'scoped to File 1's fenced YAML block' or 'count only lines matching ^    repeatable: true') rather than a bare 'rg -c' instruction — the current phrasing is ambiguous between whole-file and entry-scoped counts whenever the same fact is restated in prose elsewhere in the file (a maintenance-note comment and a verification table both legitimately restate the rule here), and an evaluator running the literal instruction unscoped would read the resulting mismatch as a false failure."
