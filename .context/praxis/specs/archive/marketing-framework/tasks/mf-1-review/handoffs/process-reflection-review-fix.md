agent_step: review-fix
predecessor_reads:
  - task_id: mf-1-review
    handoff: handoffs/review-result-1.md
    notes: "review handoff — findings M1/L1/L2, template recs T1/T2, lesson verdicts"
  - task_id: mf-1-review
    handoff: handoffs/human-decision-result-1.md
    notes: "load-bearing — scoping decided here (fix all / lessons approve / templates approve); honoured verbatim, no re-ask"
tool_friction:
  - pattern: "Unscoped registry count grep looked like a discrepancy mid-verification"
    detail: "rg -c '^  - id:' on the init SKILL returned 18 against an expected 17; the 18th match (line 407 'id: q1') is the File 3 session-template YAML placeholder, not a registry entry. Resolved with one rg -n to enumerate the matches. This is precisely the entry-vs-whole-file scoping ambiguity that finding T1 codifies — the fix I was applying reproduced the friction it targets."
    count: 1
clean_runs:
  - "All 5 code Edits (3 in init SKILL, 2 in content-system.md) matched old_string byte-for-byte on first attempt — the review report quoted the exact source lines, so anchors were stable."
  - "Both template Edits (T1, T2) landed first-attempt against unique anchor paragraphs."
  - "Batched the finding-specific verification greps (parity, portability, anti-finding, removed-string) into two Bash calls; all passed as expected."
suggestions:
  - "The T1 subsection added this session directly addresses the one friction pattern above — an evaluator (or review-fix agent) re-running a registry count should scope to the entry indent or block range and cross-check the `- id:` count, per the new 'Entry-Scoped Count Verification' guidance."
