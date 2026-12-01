agent_step: review-fix
tool_friction:
  - pattern: "Initial Read of full review report exceeded token limit"
    detail: "First Read attempt on full-spec-review.md returned a token-limit error (26182 tokens vs 25000 max). Recovered by reading in two offset/limit windows."
    count: 1
  - pattern: "Template path drift between report and on-disk filename"
    detail: "Review report referenced `generator/audit-procedure.md` as the canonical template path; the actual on-disk template is `generator/audit-procedure-template.md`. The per-task copies under spec/cef task folders are named `audit-procedure.md`. Resolved by Glob to confirm the canonical template name and applied the T3 edit there."
    count: 1
  - pattern: "T3 step-number ambiguity in review report"
    detail: "Review report literally said 'extend Step 2's text' but Step 2 in audit-procedure-template.md is the mutate step, while the absent-tree disposition logically lives at fixture-snapshot time (Step 1). First placed the edit at Step 1, then reverted and re-placed at Step 2 to honour the report's literal step-number directive."
    count: 1
  - pattern: "T2 already-applied detection"
    detail: "Generator/audit.md already had the Autonomous-vs-Live Boundary section from the Phase 4 review-fix update (the composition diagram confirms this). No edit was needed; the human-decision approval was honoured by verifying the four sub-disciplines were each present."
    count: 1
clean_runs:
  - "M1 / M2 / L1 spec-md and e2e-validation.md edits applied via single Edit calls each — exact-string match worked first time."
  - "Lesson index.yaml weight bump and summary append applied via single Edit calls each."
  - "Composition diagram sync edits applied via single Edit calls per template description, no retries."
suggestions:
  - "Future review-fix prompts should explicitly note when a finding has already been addressed by a prior phase review-fix (T2 was already applied at Phase 4 review-fix per the composition diagram description). The review report's recommendation list could include an 'already applied' status flag rather than re-prescribing the edit."
  - "When a review report cites a template path, the path should be the on-disk filename verbatim (here: `generator/audit-procedure-template.md`, not `generator/audit-procedure.md`). The `audit-procedure.md` form is reserved for per-task copies under spec task folders."
  - "Step-number references in review reports should match the step numbering of the file being edited. The T3 finding's 'Step 2' was logically a Step 1 concern; either the report should have said Step 1, or the template's Step 1 should be re-titled. Consider adding the edit anchor verbatim (e.g., 'after the heading `## Step 2 — Mutate`') so review-fix has no ambiguity."
