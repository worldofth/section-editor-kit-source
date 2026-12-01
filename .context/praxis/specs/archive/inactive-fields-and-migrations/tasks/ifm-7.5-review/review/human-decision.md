# Human Decision — Phase 7.5 Review

This step pauses the pipeline for human review. The orchestrator (running in the main conversation thread, NOT a subagent) presents the review report's three sequential decision points. Complete all three before the orchestrator proceeds.

Read `handoffs/review-result.md` first — the review subagent produced it during the prior step. Present each Section's content here before asking for the corresponding decision.

---

## Decision 1: Code Findings

The review report's Section 1 contains code findings organised by severity. Present them below, grouped by severity:

- **Critical** — [list critical findings from review-result.md Section 1, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

Also surface the Phase-Specific Analyses appendix verdicts (A through D) — these are not findings per se but are load-bearing acceptance signals:

- **Appendix A (MT-4 architectural-anchor verification, TS + PHP)**: MET / UNMET / PARTIAL
- **Appendix B (Cross-Source Walker Consistency)**: MET / UNMET / PARTIAL (with finding severity if UNMET)
- **Appendix C (Live Regression Fixture Re-Verification, posts 222/224)**: MET / UNMET
- **Appendix D (Deviation Budget Reconciliation)**: rate normalised / continued to overflow / not assessed

### Options

**APPROVE** — Findings are minor and can be addressed later. The pipeline skips the review-fix step and continues to documentation, which records the clean pass.

Use when:
- No critical or high-severity findings.
- Appendix A is MET on both sides (TS + PHP walkers correctly mirror reconcileFields).
- Appendix C is MET (live fixture verifies post-fix behaviour).
- Any remaining findings can be queued as Phase 999 follow-up or new lessons.

**REQUEST_CHANGES** — Issues need fixing now. The pipeline proceeds to review-fix for remediation, then to documentation.

Use when:
- High-severity findings exist that should be addressed before phase close.
- Appendix A is PARTIAL (walker descent is wrong on one side and needs correction).
- Appendix B is UNMET (walker symmetry broken — likely a High finding in Section 1).
- Pattern inconsistencies need correction before they propagate to Phase 999 (full-spec review).

Note: "Fix all" means every severity level — high, medium, AND low. Do not skip low-severity findings unless explicitly scoped.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked `status: failed` in `tasks/index.yaml`. Human intervention required.

Use when:
- Critical architectural finding (e.g., the recursive-descent walker uses hardcoded paths in violation of the weight-5 lesson).
- Live regression fixture is UNMET (Appendix C verdict shows the bug still reproduces on posts 222/224 — the load-bearing acceptance is broken).
- Data corruption discovered (e.g., apply-all write-back lands in the wrong location at depth).

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale or a note on Phase-999 follow-ups.
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix C1, H1, H2, all mediums; skip L1 L3").
- `BLOCK` — with an explanation of what must be resolved before phase close.

---

## Decision 2: Lessons

The review report's Section 2 contains lesson recommendations: new lessons, weight adjustments, summary rewrites, deprecations, or merges. Present them below:

- [list each recommendation from review-result.md Section 2, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

Phase 7.5's likely lesson recommendations:

- Weight adjustment for `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) — keep at 5, or refine? The lesson was authored at Phase 7 review close, validated by both TS and PHP walker landings; weight 5 is probably correct, but the review may propose detail-file refinements based on what was actually built.
- New sub-lesson candidate: "shared-helper-vs-inline decision for cross-callsite descents" — if multiple callsites in different layers need the same descent shape, a shared helper is preferred over inline duplication, but the trade-off rationale should be documented.
- Possible reinforcement: `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2) — if ifm-7.5-5's MT-5 deletion was a clean refactor, the lesson is validated again; consider weight bump.

### Response Format (Decision 2)

List each recommendation by its identifier or short description and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report's Section 3 contains template catalogue recommendations: new patterns, modifications to existing patterns, or deprecations. Present them below:

- [list each recommendation from review-result.md Section 3, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

Phase 7.5's likely template recommendations:

- `templates/generator/general.md` — codification of the "Architectural anchor cited verbatim in prompt opening" discipline if Phase 7.5's two MT-4 tasks both benefited.
- `templates/evaluator/prompt.md` — codification of the "Path-enumeration grep audit" for any task driven by `section-callsites-must-mirror-reconciliations-recursive-descent` (so future similar tasks inherit the audit automatically).
- `templates/generator/react-component.md` — possibly a small reinforcement of the "primitive availability check" if MT-3's Radix Select reuse went smoothly (or a refinement if friction surfaced).

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

The orchestrator routes based on the combined response:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation.
- **Decision 2 Approve/Modify entries** → review-fix applies lesson index edits.
- **Decision 3 Approve/Modify entries** → review-fix applies template catalogue updates.
- **Decision 1 APPROVE + no Decision 2/3 entries** → skip review-fix, proceed to documentation.

All three decisions feed a single review-fix step. "Fix all" in any decision means every item in that category.

The orchestrator writes `handoffs/human-decision-result.md` capturing the verdict for all three decisions, then routes accordingly.
