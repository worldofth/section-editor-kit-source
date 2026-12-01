# Human Decision — mf-8-review: Phase 8 (Behavioural Validation)

This is the human-decision step for the Phase 8 review. The orchestrator runs it **in the main conversation thread, not as a subagent** — it requires live dialogue. Adapt `.context/praxis/templates/review/human-decision.md` — **read that template at runtime and keep its three sequential decision gates intact** (Decision 1 Code Findings, Decision 2 Lessons, Decision 3 Template Catalogue). This prompt adds only the presenter notes for Phase 8's specifics.

## Before Presenting

Read the review report at `.context/praxis/specs/marketing-framework/reviews/phase-8-review.md`. Present each decision gate populated from the report.

## Presenter Notes

- **Route the four appendices' findings into Decision 1 with provenance.** Appendix A (Behavioural-Evidence Reconciliation), Appendix B (AVL Closure Audit), Appendix C (SKILL-Fix Disposition), and Appendix D (Spec-Level Acceptance Closure) each surface findings the human must see under Decision 1 — name the appendix each finding came from so the human can weigh it (e.g. "M2 — Appendix B: A3's Validation Method cites 'all scenarios' rather than a specific scenario+observation").
- **Present two verdicts verbatim even when clean.** State the **behavioural-evidence-reconciliation verdict** (Appendix A's per-sub-audit PASS/FAIL table — quote-source verbatim, content-surface most-recently-modified, re-entry sort, recording-vs-execution drift, cross-layer parity) and the **AVL closure verdict** (Appendix B's per-row A1–A7 audit) in full, even if both are clean. The whole point of the three-layer discipline is that the reviewer's reconciliation is visible to the human — a silent "all clean" defeats it.
- **Name the mf-review-full inheritance cost.** This is the LAST phase review before full-spec closure. An unreconciled recording layer, an ungrounded AVL row, or a criterion left UNMET in Appendix D does not get a later phase-review to catch it — it propagates straight into mf-review-full. Make this explicit when the human weighs whether to APPROVE or REQUEST_CHANGES.
- **AVL-write ownership.** The AVL rows were written into `spec.md` by mf-8-1's documentation step; this review's Appendix B audits them. If the human wants an ungrounded row corrected, that is a REQUEST_CHANGES routed to review-fix (which edits the spec.md row), not a re-run of mf-8-1.
- **Gate-polarity reminder.** If a finding concerns a "missing gate" in `marketing` or `new-cycle`, note that those routes are non-gated by design — confirm with the human that the finding is about a *fabricated* gate (a real finding) and not a *missing* one (not a finding) before it is scoped into review-fix.

## After All Three Decisions

Write the human-decision handoff recording the verdicts (Decision 1 APPROVE/REQUEST_CHANGES/BLOCK with scoped finding IDs; Decision 2 per lesson recommendation; Decision 3 per template recommendation). The orchestrator routes: REQUEST_CHANGES/BLOCK → review-fix (which reads this handoff and honours the scoping verbatim, never re-asking); APPROVE → straight to documentation. Decision 2/3 Approve/Modify entries are applied inline by review-fix regardless of the Decision 1 path.
