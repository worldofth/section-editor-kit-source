# Human Decision Result — audit-3-review

```yaml
decision_1_code_findings: REQUEST_CHANGES
scope:
  fix:
    - M1   # Add applicability-constraint enumeration step to audit-recon.md (also catches at generator side) — handled as part of Section 3 template recommendation S3-1
    - M2   # Add rg-Fc-vs-occurrence-count discipline note to cross-source-parity-table.md (handled as S3-3)
    - L1a  # L1 fix variant (a): update canonical-sources.md briefing in future Phase 4-5 tasks to use grep-content anchors instead of line ranges
  skip:
    - L2   # Recon-plan lessons-compliance per-area + project-aware duplication — Phase 2 human gate corrects at audit time
    - L3   # Phase 6 forward reference points to audit-5-1 — by design, informational only

decision_2_lessons: SKIP
notes: |
  All Section 2 recommendations skipped per human decision. The three prescribed
  lessons (cross-source-schema-parity, handoff-runtime-read, test-failures-never-out-of-scope)
  remain unchanged. Possible candidates (reality-test-as-acceptance-criterion,
  four-static-context-file-pattern) are deferred to Phase 4-5 confirmation as the
  review recommended.

decision_3_templates: APPROVE_ALL
items:
  - S3-1   # Add applicability-constraint enumeration step to audit-recon.md
  - S3-2   # Promote Phase R (Reality-Test Verification) to first-class optional phase in prompt-markdown-only.md
  - S3-3   # Add rg -Fc line-vs-occurrence-count discipline note to cross-source-parity-table.md

routing: review-fix
rationale: |
  Decision 1 is REQUEST_CHANGES with explicit scope (M1, M2, L1a) AND Decision 3
  approves three template changes. Both routes through the review-fix step.
  Decision 2 is SKIP so no lesson changes feed into review-fix.

  Note on M1/M2 overlap with S3 items: M1's remediation IS S3-1 (template
  enhancement to audit-recon.md). M2's remediation IS S3-3 (template note to
  cross-source-parity-table.md). The two are doctrinally separate (a "finding
  fix" in Section 1 vs a "template recommendation" in Section 3) but the
  actual edits collapse into the same template updates. review-fix should
  treat them as the same operation per template file and not double-apply.

  L1a is a forward-only convention change: the canonical-sources.md briefing
  template used at task-creation time should switch from line-range citations
  to grep-content anchors. The fix lands in the task-creation template, not
  in the already-shipped audit-route/SKILL.md citations (which are
  bibliographic anchors and will not be retroactively rewritten).
```

## Decision summary

The human reviewed the Phase 3 review report and recorded the following:

- **Decision 1 — Code Findings**: REQUEST_CHANGES with explicit scope. Fix M1, M2, and L1 variant (a). Skip L2 and L3.
- **Decision 2 — Lessons**: Skip all Section 2 recommendations.
- **Decision 3 — Templates**: Approve all three Section 3 recommendations (S3-1, S3-2, S3-3).

The pipeline routes to the review-fix step.
