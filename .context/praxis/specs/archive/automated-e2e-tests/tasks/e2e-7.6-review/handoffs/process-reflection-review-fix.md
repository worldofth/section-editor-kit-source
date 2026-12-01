agent_step: review-fix
tool_friction:
  - pattern: "L1 typo had wider scope than the finding stated"
    detail: "The L1 finding named `_handle` → `handle` as a 4-occurrence typo, but inspection of the actual production code at tests/e2e/free/kitchen-sink.spec.ts:739–740 + 822 showed the briefing's pseudo-JSON also drifted on a sibling property (`_id` vs the actual `id`). Made a judgement call to extend the fix to the sibling property within the same surgical pseudo-JSON line for shape parity. Surfaced explicitly in the handoff's Decisions section."
    count: 1
  - pattern: "Hypothesis 5 placement required scope decision"
    detail: "Decision 3 Rec 1 said 'Add Hypothesis 5 to investigation section'. The audit-procedure template had no explicit Investigation section pre-edit (only Step 3 Dispatch + Step 4 Restore). Made a judgement call to author a new `#### Investigation guidance (when verdict is MISSED)` subsection under Step 3, including Hypotheses 1–4 alongside the new Hypothesis 5 so the section is self-contained and walks the auditor through full triage. Surfaced explicitly in the handoff's Decisions section."
    count: 1
clean_runs:
  - "H1 cross-reference fix landed in single Edit call (the Recommendations section header was unique enough to anchor)."
  - "Three new lesson detail files written via Write tool in single batch (parallel calls)."
  - "Index.yaml total_lessons increment + three appended entries via two Edit calls (one for the count, one for the appended block)."
  - "Bash `rg --output` collision pattern landed cleanly in the existing `> **IMPORTANT: \`grep\` is aliased...** ` callout block — the existing block's structure made it the natural anchor."
suggestions:
  - "When a review finding identifies a typo in a documentation file, the review-fix executor should be explicitly authorised to fix sibling typos in the same line/structure for shape parity (L1's `_handle` + `_id` co-occurrence is the canonical case). Codified in the Decisions section of this handoff but worth promoting to the parent template's review-fix prompt."
  - "When Decision 3 approves a template addition (e.g., 'Add Hypothesis N to investigation section') but the target template does not yet have the named subsection, the executor should be explicitly authorised to author the missing subsection's containing structure so the addition lands in a coherent context. Currently captured in this run's Decisions section; could be promoted to the review-fix template."
