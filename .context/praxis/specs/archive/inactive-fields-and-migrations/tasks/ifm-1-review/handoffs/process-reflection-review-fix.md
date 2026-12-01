```yaml
agent_step: review-fix
predecessor_reads:
  - task_id: "ifm-1-review"
    handoff: "handoffs/review-result-1.md"
    notes: "load-bearing — full findings catalogue (Section 1/2/3) and the canonical Recommendation 1–5 list for the template catalogue work"
  - task_id: "ifm-1-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "load-bearing — three-gate decisions (REQUEST_CHANGES on Decision 1 with M1+M2 in scope; no Decision 2 work; APPROVE on Decision 3 for all five template recs)"
  - task_id: "ifm-1-review"
    handoff: "reviews/phase-1-review.md"
    notes: "load-bearing — full report with Section 3 Recommendations 1–5 to know which template files to change and what to write"
tool_friction:
  - pattern: "Composition-diagram file too large to Read at once"
    detail: "First Read of composition-diagram.md returned `File content (45867 tokens) exceeds maximum allowed tokens (25000)`. Pivoted to Grep with `-n` to locate the right sections by anchor, then read narrow ranges via `offset`+`limit`. No retries on the original Read attempt — moved directly to Grep."
    count: 1
  - pattern: "Field type choice for the regression test required two attempts"
    detail: "Initially wrote the new sectionsDataLayer.test.ts regression test using `type: 'compound'` for the user-named `values` field. Discovered via `rg -n` that 'compound' is not a valid FieldType in the union; rewrote using `type: 'tabs'` with a `__kind: 'tabs'` payload to match the existing tabs reconciliation pathway. One Edit retry to update both the fieldConfig shape and the assertion shape (TaggedTabsValue)."
    count: 1
clean_runs:
  - "All three M1/M2 code edits applied via Edit on first attempt; main.tsx, HiddenInput.tsx, and sectionsDataLayer.test.ts each took one edit with surrounding context unique enough to anchor."
  - "Type-check, lint, and the targeted vitest run were single-shot passes; no retries or fixups needed after the M2 discriminator change."
  - "Full Vitest suite (1794 tests, 113 files) ran clean in 19.59s on first attempt."
  - "Template catalogue updates applied via parallel reads (php-evaluator.md, evaluator/prompt.md, react-component.md, standard-pipeline.yaml in a single message) then sequential Edit calls per template."
suggestions:
  - "When a template file is known to be large (>25k tokens), the review-fix prompt could note 'composition-diagram.md is large — use Grep with line-numbers to locate sections, then Read with offset/limit' as a one-line hint. Currently each review-fix run on this codebase discovers the same friction independently. Not a major cost but visible."
  - "The FieldType enum could be referenced in the human-decision handoff when the M2 fix proposal names a specific field type for the test case. The human said 'the user has named fields `values` before (e.g., a set of stats values)'; downstream, the implementer had to discover the right field-type spelling for the test fixture. A 'use `type: tabs` for the user-named-values regression test' nudge in the human-decision handoff would have avoided the one-edit pivot."
```
