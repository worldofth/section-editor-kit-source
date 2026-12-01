agent_step: review-fix
predecessor_reads:
  - task_id: "mf-2-review"
    handoff: "handoffs/review-result-1.md"
    notes: "load-bearing — the review report's Section 3 Recommendations 1 and 2 defined the exact T1/T2 content to apply"
  - task_id: "mf-2-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "load-bearing — recorded the verbatim scope (Decision 1 APPROVE / Decision 2 none / Decision 3 T1+T2 approved) this step must honour without re-asking"
tool_friction:
  - pattern: "Large-file paginated Read"
    detail: "composition-diagram.md is ~1197 lines / 82k tokens; the first Read returned only lines 1-310 with a truncation notice. Resolved by grepping for section anchors first (general.md subsection, Template Reference list, category headings) then reading only the two needed windows by offset."
    count: 1
clean_runs:
  - "Backtick-aware anchor verification (rg '^### .generator/...') confirmed the new H3 subsection, Template Reference entry, and T2 subsection all resolve in one batched Bash call — first try, no retries."
  - "Both Edit calls (composition-diagram subsection insert, general.md selection pointer) and the phase-review.md two-appendix insert landed on unique old_string matches first try."
suggestions:
  - "For review-fix prompts that touch composition-diagram.md, pre-note in the prompt that the file exceeds the Read token cap and should be navigated by anchor-grep (backtick-aware `rg '^### .<path>'`) rather than a full Read — this is already implied by the authoring-conventions grep note but restating it in the review-fix Phase-N notes would save one truncated Read."
