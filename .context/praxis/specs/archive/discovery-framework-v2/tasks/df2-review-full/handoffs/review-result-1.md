# Review Result — df2-review-full: Full-spec review of discovery-framework-v2

## Verdict

**REQUEST_CHANGES**

## Summary

The discovery-framework-v2 spec delivered its architectural goal cleanly. The four v1 category SKILLs collapsed into one shared `discovery-framework` SKILL; the orchestrator rewrote into a praxis-`work-next` analogue with lazy-walk suggestion priority; four per-category guidance files seeded and byte-identical between portable templates and the project corpus; dangling concepts swept; init updated; routes.md rewritten to six routes; behavioural validation confirmed across fresh-subject and post-completion scenarios. Six phase reviews closed (Phases 1 and 4 clean, Phases 2 / 3 / 5 / 6 REQUEST_CHANGES → review-fix → APPROVE). Fourteen progress sessions tracked the implementation. The AVL fully transitioned: A1-A4 + A7 Confirmed via Phase 6, A5 Refined with substantive counterexample, A6 Confirmed at Phase 5.

Nine of ten Acceptance Criteria are MET. Criterion 9 (sweep verification zero matches) is PARTIALLY MET due to two live residue hits the Phase 4 and Phase 6 sweeps missed. No Critical findings; no architectural rework required.

REQUEST_CHANGES is recommended for four recoverable mechanical issues, all bounded and review-fix-able:

- **H1** — Dual-Write Retroactive Sweep gap: canonical `reviews/phase-{2,4,5}-review.md` files missing; the per-task handoffs carry the full reviews. Mechanical fix: byte-identical copies (Boundary 1).
- **H2** — Live cross-spec residue: `.context/discovery/templates/session.md:28` carries a broken `discovery-identity` SKILL path reference. Mechanical fix: change `discovery-identity` to `discovery-framework` on line 28.
- **H3** — Live documentation-stale: `.frameworks/discovery/routes/category-retrospective/SKILL.md:151` enumerates five keys but v2 artefacts write four. Mechanical fix: revise the sentence to distinguish v2-current keys from v1-historical keys.
- **H4** — Task index `meta.deviation_tracking` out of sync: on-disk counter shows zero deviations; Phase 5 review names two budget-counted deviations on df2-5-2; the full-spec review prompt itself names the expected baseline as `current_count: 2, tasks_with_deviations: [df2-5-2]`. Mechanical fix: update the counter and df2-5-2's `deviations` array.

After review-fix lands the four mechanical fixes and re-runs the canonical sweep to confirm H2 and H3 are clean, Acceptance Criterion 9 transitions to MET and the spec is ready for `df2-final`.

## Mechanical Fixes for Review-Fix

Review-fix should perform these four mechanical fixes within Boundary 1 (mechanical-only; no semantic re-authoring):

1. **H1 — Three byte-identical copies:**
   ```
   cp .context/praxis/specs/discovery-framework-v2/tasks/df2-2-review/handoffs/review-result-1.md .context/praxis/specs/discovery-framework-v2/reviews/phase-2-review.md
   cp .context/praxis/specs/discovery-framework-v2/tasks/df2-4-review/handoffs/review-result-1.md .context/praxis/specs/discovery-framework-v2/reviews/phase-4-review.md
   cp .context/praxis/specs/discovery-framework-v2/tasks/df2-5-review/handoffs/review-result-1.md .context/praxis/specs/discovery-framework-v2/reviews/phase-5-review.md
   ```

2. **H2 — Single-character-region Edit:**
   In `.context/discovery/templates/session.md` line 28, change `discovery-identity` to `discovery-framework`. The line is part of a YAML-comment block describing where the Element 4 contract lives; the contract now lives in the unified discovery-framework SKILL.

3. **H3 — Single-sentence revision:**
   In `.frameworks/discovery/routes/category-retrospective/SKILL.md` line 151, replace the "five hyphenated keys" sentence with a version that distinguishes v2-current writes from v1-historical tolerance. The recommended revision:
   > "The four hyphenated keys v2 artefacts carry in the YAML appendix are `questions-deployed`, `lenses-touched`, `session-retrospective-notes`, and `re-entry-markers`; the parser also tolerates the v1 `skipped-frameworks` key in historical artefacts on disk."

4. **H4 — Task index update:**
   In `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`, update `meta.deviation_tracking.current_count` from `0` to `2`, and `meta.deviation_tracking.tasks_with_deviations` from `[]` to `[df2-5-2]`. Update df2-5-2's `deviations: []` array to record the two within-task pointer updates per Phase 5 review's Section 2 record (the inline File 2 YAML comment block in `init/SKILL.md` plus the three pointer updates in `category-retrospective/SKILL.md` — both applied per the refactors-replace cross-task contract-shift discipline as in-scope cleanup).

**Post-fix verification:** After H2 and H3 are applied, re-run the canonical sweep:

```
cd /data/projects/wp-component-editor/
rg -F "skipped-frameworks" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
rg -F "discovery-identity" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
```

Both should return zero hits.

## Report Location

The full review report was written to:

`.context/praxis/specs/discovery-framework-v2/reviews/full-spec-review.md`

The report follows the three-section spine (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) plus the three closure-phase appendices (Dual-Write Retroactive Sweep / AVL Closure Audit / Spec-Level Acceptance Closure) prescribed by the review prompt at `.context/praxis/specs/discovery-framework-v2/tasks/df2-review-full/review/prompt.md`.

## Key Verification Outcomes

### Section 1 — Code Findings
- Critical: None
- High: 4 (H1 dual-write gap; H2 session.md broken path; H3 category-retrospective stale enumeration; H4 deviation_tracking out of sync)
- Medium: 2 (M1 content-surface extraction not exercised against v2-written artefacts; M2 phase-review template-evolution backlog never landed in templates)
- Low: 4 (L1 orchestrator's slash-command path naming convention; L2 gate-count phrasing ambiguity; L3 stat precision; L4 audit-trail note on Phase 5 in-scope sweep)

### Section 2 — Lesson Recommendations
- No new lessons (Phase 6 already codified `conversational-skill-validation-discipline` weight 3)
- No weight adjustments
- Optional sharpening for `refactors-replace` (extend consumer-surface enumeration to prose-level pointer references) — deferred to second-instance trigger
- No deprecations; no merges

### Section 3 — Template Catalogue Recommendations
- 8 specific recommendations surfaced
- Recommendations 1-3 (high priority): drop `-E` flag from prompt-markdown-only.md and skill-implementation.md; add negative-assertion-collision pre-publish reminder to skill-implementation.md; add spec-to-prompt cross-check pre-publish step to skill-implementation.md
- Recommendations 4-6 (medium priority): codify Phase Po default-skip clause; sharpen mechanical-sweep.md catalogue and inventory guidance; extend general.md / prompt-markdown-only.md for conversational-vs-autonomous validation pattern
- Recommendations 7-8 (low priority): phase-review.md Phase 6 worked example; prompt-markdown-only.md S1 rule wording clarification

### Appendix A — Dual-Write Retroactive Sweep
- 3 PRESENT canonical files (phases 1, 3, 6)
- 3 MISSING canonical files (phases 2, 4, 5)
- All 6 per-task handoffs PRESENT; phases 2, 4, 5 handoffs carry the full review reports as opposed to pointer summaries
- Mechanical fix: three byte-identical copies (H1)

### Appendix B — AVL Closure Audit
- All 7 rows OK on independent audit
- A5 Refined verdict carries gold-standard counterexample naming what `identity.md` Character paragraph describes vs does NOT describe
- No row at Pending; no row at Assumed-confidence; no row with boilerplate Outcome

### Appendix C — Spec-Level Acceptance Closure
- 9 of 10 criteria MET
- 1 criterion PARTIALLY MET (criterion 9, sweep verification — H2 and H3 are the gaps)
- Canonical sweep re-run at this review: 6 of 8 greps return zero hits; 2 return one hit each (the H2 and H3 surfaces)

## Closing Note

The spec is structurally sound and ready to transition to completed once the four mechanical fixes land. No semantic rework required. The Section 3 template-catalogue recommendations are deferred backlog for future template-evolution sweeps; none blocks this spec.
