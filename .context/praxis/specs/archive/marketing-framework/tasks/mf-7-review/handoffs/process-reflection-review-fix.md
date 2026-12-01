```yaml
agent_step: review-fix
predecessor_reads:
  - task_id: "mf-7-review"
    handoff: "handoffs/review-result-1.md"
    notes: "APPROVE verdict + the two Section-3 template recommendations (T1/T2) that this pass applies"
  - task_id: "mf-7-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "load-bearing scope record — Decision 1 APPROVE / Decision 2 no lessons / Decision 3 T1+T2 Approve; honoured verbatim"
tool_friction:
  - pattern: "Recommendation-target section not yet present in the base template"
    detail: "T1 targets the markdown-only evaluator's 'adaptation-completeness brand-census guidance', but the base template had no such section with named legitimacy classes (the three classes lived in the mf-7-1 task-authored evaluator prompt). Resolved by reading the phase-7-review Section 3 + Appendix A verbatim to recover the exact three-class set, then authoring the standing guidance as a new Phase-P subsection rather than editing a pre-existing block."
    count: 1
clean_runs:
  - "Both Edit calls landed first-try after reading the target files in full (anchored on unique surrounding prose)."
  - "Portability grep and landmark greps ran clean first attempt with the cd-prefixed rg forms."
  - "Progress two-step (write session-028.md, then Edit index.yaml) and the count-bump both applied without retry."
suggestions:
  - "For T1-class recommendations that point at a 'guidance' surface which is actually realised in task-authored prompts (not the base template), the review's Section 3 could name whether the change is a NEW base-template subsection vs an edit to an existing block — this pass had to infer 'add new subsection' from the absence of a pre-existing named-class section."
```
