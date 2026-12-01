# Human Decision Result — ms-5-review (Phase 5: Legal / policy layer)

Recorded by the orchestrator directly from the main-thread decision gate (step `type: human`). Reviewer recommendation was APPROVE; the human elected to fix all code findings anyway.

## Decision 1 — Code Findings

**Verdict: REQUEST_CHANGES — fix all.**

"Fix all" means every finding in the category, including Lows. The findings to fix:

- **L1** — `spec.md` AVL row A5 `Validated When` cell reads "Phase 5 (ms-5-1)" while the row is intentionally still `Pending` (runtime validation deferred to Phase 7). Reword the cell to a partial-evidence marker that cannot be misread as "validation completed in Phase 5", e.g. `Phase 5 (ms-5-1): intent authored; runtime validation Phase 7`. One-cell `spec.md` edit.
- **L2** — The analytics-posture ↔ live-PostHog-config coordination is carried as prose + AVL A5 only, not as a greppable `COORDINATION-NOTE (open)` token. Add a belt-and-suspenders greppable `COORDINATION-NOTE (open)` token so the Phase 7 review's `rg` sweep independently surfaces the forward dependency (anchor it where the Phase 7 / analytics work will see it — e.g. alongside AVL A5 and/or in the ms-7-1 task context). A5 remains the load-bearing anchor.

Appendix A verdict (legal-layer content & conformance) was **MET**; no acceptance item, license conflation, out-of-scope edit, or hardcoded external URL to fix.

### Human legal-review of the five flagged items

The human did NOT raise a REQUEST_CHANGES wording change on any of the five human-legal-review items. Recorded as **accepted-as-adequate at this gate** for voice/presence/scope purposes, with the following standing pre-publish caveats carried forward (NOT code fixes for review-fix):

1. MIT download-license scope — accepted.
2. MIT/GPL distinction — accepted.
3. No-warranty / limitation-of-liability clause wording — accepted.
4. Impressum identity — **placeholder** (`contact@sek.example.invalid`, no registered legal name / postal address). Accepted as a deliberate placeholder; must be filled with real registered identity + contact before the site goes live. Launch-gating, not a Phase-5 code fix.
5. EU-region analytics posture + retention figures — accepted as authored intent; to be confirmed against the live PostHog config in Phase 7 (ms-7-1), tracked by AVL A5 and L2's coordination token.

## Decision 2 — Lessons

**Approved.** The reviewer recommended no new lessons, no weight adjustments, no rewrites/deprecations/merges. The human approved this assessment — no lesson-index edits to apply.

## Decision 3 — Template Catalogue

**Approved — apply Recommendation 1.** Add the zsh array-subscript caveat to `templates/review/phase-review.md` § Search-Tool Discipline (and the generator `general.md` enumerate-then-reconcile sweep example): note that `rg -oi "$stem[a-z-]*"` parses `$stem[a-z-]` as a zsh array subscript (`(eval): bad math expression`) — brace-delimit as `${stem}[a-z-]*`. Sibling to the existing `${=ROOTS}` word-split note.

## Orchestrator routing

- Decision 1 REQUEST_CHANGES → run the `review-fix` step (fix L1 + L2).
- Decision 2 → no lesson edits.
- Decision 3 Approve → review-fix applies the template-catalogue edit (Recommendation 1) regardless of the code-fix decision.
- Documentation step runs afterward to record the outcome and close the review task.
