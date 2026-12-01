# Human Decision Result — far-4-review (Iteration 1)

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES**

Fix M1: refine `spec.md` Assumption Validation Log row A6 to reference Phase 4 implementation evidence.

- Proposed edit: append `"; implemented in Phase 4 (init writes context/praxis/config/commands.json at the documented path per seed-set manifest)."` to the Outcome column for A6.
- Priority: Medium (documentation hygiene).
- No Critical, High, or Low findings.

## Decision 2: Lessons

**Verdict: No lesson recommendations — proceeding.**

No new lessons, no weight adjustments, no summary rewrites, no deprecations, no merges.

## Decision 3: Template Catalogue

**All recommendations approved.**

- **P4-1 (deferred)**: Acknowledged. `generator/infrastructure-index.md` candidate is doubly-confirmed (Phase 3 + Phase 4). Phase 7 is the pending third-data-point. No catalogue action now; Phase 7 task author should check whether they make the same adaptations.
- **P4-2 (deferred)**: Acknowledged. `evaluator/qualitative.md` (or `evaluator/markdown-authoring.md`) candidate is evidence-rich. Defer formal recommendation to Phase 5 or Phase 7 review.
- **P4-3 (action)**: **Apply now.** Add count-from-list directive to `frameworks/praxis/templates/generator/skill-implementation.md`: "When the task embeds a count from a source document (e.g., 'Files to Write (N)'), verify the count by independently counting the list items rather than trusting the heading."
- **P4-4 (action)**: **Apply now.** Add optional fast-path-for-targeted-fix-iterations block to `frameworks/praxis/templates/evaluator/prompt.md`: "If this is iteration N>1 and the generator's iteration-N handoff reports the changes are targeted fixes addressing iteration N-1's specified findings (no structural changes), verify only those specific changes plus re-run the mechanical sweeps from earlier iterations. Re-verify all phases only if structural changes were made or if the targeted-fix claim appears dubious."

## Review-fix Scope

The review-fix step should:

1. Edit `.claude/specs/frameworks-and-routes/spec.md` — refine A6 Outcome column per M1.
2. Edit `frameworks/praxis/templates/generator/skill-implementation.md` — add count-from-list directive per P4-3.
3. Edit `frameworks/praxis/templates/evaluator/prompt.md` — add fast-path-for-targeted-fix-iterations block per P4-4.

No lesson index edits. No template deprecations.
