agent_step: review-fix
predecessor_reads:
  - task_id: "qfb-1-review"
    handoff: "handoffs/review-result-1.md"
    notes: "reviewer's APPROVE + the five findings (M1/M2/L1/L2/L3) and two Section-3 recommendations — the fix targets"
  - task_id: "qfb-1-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "authoritative scope: Decision 1 REQUEST_CHANGES fix-all (every severity), Decision 2 no-op, Decision 3 both template recs; M1 restricted to the design-contract checker ONLY (do not touch check-tokens)"
  - task_id: "qfb-1-review"
    handoff: "handoffs/process-reflection-review.md"
    notes: "the reviewer's own T3 suggestion (exercise deleted-source AND corrupt-source) informed how the M1 fix was verified"
  - task_id: "qfb-1-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "L1 edit site (the 23-vs-24 miscount) and the transclusion structure feeding the M2 diagram"
tool_friction: []
clean_runs:
  - "M1 fix verified behaviourally by mv-aside of tokens.json → checker exit 2 (was exit 1), then mv-restore + diff to confirm byte-identical restore — first try, no PIPESTATUS friction using the redirect-to-logfile + echo exit=$? pattern."
  - "Regeneration was a clean no-op confirmation: M1 touched only the checker, so `generate:design-contract` ×2 left the artefact byte-identical (sha256 matched the reviewer's Appendix A.1 checksum) and `check:design-contract` stayed exit 0 — schema-generation-invariant held without any hand-edit of the committed contract."
  - "Full gate green first pass: type-check 0, lint 0, 132 files / 2080 tests 0 — no regression from the checker line-move."
  - "De-fenced YAML reflections (L2) re-parsed via js-yaml on the first check with predecessor_reads intact, so the handoff-runtime-read audit-grep discipline survived the cosmetic normalisation."
suggestions:
  - "M2 (dangling frontend-quality-floor-flow.md across 12 tasks) and Decision 3 Rec 2 are the same defect seen twice — a review-time symptom and a create-tasks-time cause. Fixing both in one pass is correct, but it confirms the value of the forward-looking create-tasks guard: authoring the diagram now clears this instance, while the SKILL edit prevents recurrence in later phases. Worth watching whether the sibling `architecture/frontend-framework-flow.md` reference (out of this decision's scope, from the completed frontend-framework spec) trips the same no-op in a future phase."
  - "The reviewer's T3 suggestion (exercise deleted-source AND corrupt-source in the freshness overlay) is a genuine gap the M1 fix half-addresses at the code level but not at the template level — the generative-artefact overlay's T3 still only prescribes a corrupt/malformed perturbation, not a deleted-source case. This was outside the two approved Decision-3 recs so it was NOT applied here; flag it as a candidate T3 amendment for a future review-fix or overlay-maintenance pass."
