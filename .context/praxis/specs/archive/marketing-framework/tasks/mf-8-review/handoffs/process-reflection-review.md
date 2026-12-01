agent_step: review
predecessor_reads:
  - task_id: "mf-8-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing — named the five permanent source files and per-scenario source anchors to re-verify in Appendix A.1"
  - task_id: "mf-8-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "load-bearing — its Phase Behavioural-S per-scenario verdicts and the one Low on A6 were the second layer reconciled against in Appendix A.5 / B"
  - task_id: "mf-8-1"
    handoff: "handoffs/documentation-result-1.md"
    notes: "load-bearing — the AVL Step-3a per-row landed dispositions audited independently in Appendix B"
tool_friction:
  - pattern: "Reading a large SKILL in full to verify a few cited lines"
    detail: "First read marketing/SKILL.md (229 lines) and capacity-envelope.md in full for A.1, then used offset/limit reads for review/marketing-framework/new-cycle targeting only the evidence-cited line ranges — the targeted reads were faster and sufficient because the evaluator's line citations pinned exactly where each anchor lives. No retries, but the first two full reads were larger than the verification strictly needed."
    count: 2
clean_runs:
  - "The coordination-note sweep (rg -n 'COORDINATION-NOTE \\(open\\)') plus the mf8-fixture residue grep (rg -F -l) and git status/log all ran clean in one batched Bash block; the residue grep's exit=2 (no match) was the expected clean signal."
  - "Every evidence-cited line number (e.g. marketing line 126/180/196, capacity-envelope line 19/23, marketing-framework line 207, new-cycle line 154) re-derived exactly from the live source on the first read — no re-reads to relocate a moved anchor."
  - "Reading spec.md's AVL section once up front gave the full landed-row text for Appendix B without any re-read."
suggestions:
  - "For behavioural-validation phase reviews, the review prompt could note that the evaluator's Behavioural-S line citations are precise enough to drive offset/limit Reads on the larger SKILLs from the start, rather than full reads — a minor efficiency note, not a correctness issue."
