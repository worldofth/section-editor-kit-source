# Human Decision: Phase 6 Review (audit-route)

This script runs in the main conversation thread (not a subagent) after the review step produces `reviews/phase-6-review.md`. The orchestrator reads the report, populates the three decision gates below with the report's findings, and walks the human through them sequentially.

This prompt **adapts** `.context/praxis/templates/review/human-decision.md`. The three-decision-gate structure is preserved verbatim; Phase 6-specific severity-guidance is layered into the per-decision presentation paragraph as a calibration aid.

---

## Decision 1: Code Findings

The review report contains code findings organised by severity, plus the Phase 6-Specific Analyses D1–D3 appendix whose findings route to Section 1 as subsections or to their own appendix observations.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

**Phase 6-specific severity calibration** (the reviewer's severity calls; you can override during your decision):

- **D1 findings (procedure correctness — four deliverables of audit-6-1)**: typically Medium-Low. If a deliverable did not land at all or landed materially differently, the finding may rise to High.
- **D2 findings (cross-source-schema-parity)**: typically Medium-High. Three-source trigger-phrase parity violation is High; composition-diagram cardinality mismatch is Medium unless it indicates a missing template (then High).
- **D3 findings (assumption-log feedback loop)**: typically Medium-High. A4 row Edit missing either of the two required elements (multi-run-validation acknowledgement AND § Review Triggers pointer — both are mandatory) is High because audit-5-review M2 DEFERRAL would be left unclosed.

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step. Use when no Critical or High findings exist and Mediums/Lows can wait for Phase 999 (audit-review-full) or post-v1 review-spec.

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step. Use when High-severity findings exist; pattern inconsistencies need correction before audit-review-full; the review identified issues that would compound in the cross-spec review.

Note: "Fix all" means every severity — Critical, High, Medium, AND Low. Do not skip lows unless you explicitly scope which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked `status: failed` in `tasks/index.yaml`. Use when:
- Audit-6-1's A4 row Edit did not land — audit-5-review M2 DEFERRAL is unclosed.
- Trigger-phrase parity violation across all three files (SKILL.md / routes.md / README.md) — readers can't locate the route via natural-language invocation.
- Composition-diagram audit-surface cardinality mismatch indicating a missing template.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1 and all D2 findings; defer D3's L1 nit")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report's Section 2 may contain lesson recommendations: new lessons, weight adjustments, summary rewrites, deprecations, or merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None — Section 2 stated no new lessons recommended"]

**Phase 6-specific lesson context**: Phase 6 has a single conservative implementation task. New lessons unlikely to surface from a single-task documentation phase; weight adjustments unlikely (cross-source-schema-parity at weight 5 is already fundamental); deprecation unlikely. Most likely outcome: "No new lessons recommended — existing corpus adequately covers Phase 6's discipline shape."

For each recommendation (if any), respond with:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report's Section 3 may contain template catalogue recommendations: new patterns, modifications, or deprecations.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None — Section 3 stated no new template catalogue recommendations"]

**Phase 6-specific template-catalogue context**: Phase 6 may surface cross-spec patterns at recurrence thresholds:

- **Tenth-consecutive Phase Po skip**: documentation-only observation — the codification (Phase 5 Rec 6 in `prompt-markdown-only.md`) is stable; no new codification action expected.
- **First README under any praxis route**: audit-6-1 establishes a convention. If a recommendation surfaces to codify this in a template (e.g., "Route README authoring template"), consider whether the one-instance pattern is ready for codification or should wait for a second route's README.
- **Three-source trigger-phrase parity surface**: new schema-parity surface. Pattern is one-instance after this task; codification likely premature; observation worth tracking.

For each recommendation, respond with:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications
- **Skip** — do not apply this change

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template recommendations: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once you have responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers the review-fix step for code remediation.
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits inline.
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates inline.

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

The documentation step always runs after the human-decision step (and after the review-fix step if it ran). It records the decisions in a progress session, updates `audit-6-review` task status, advances `current_phase` from 6 to 999 on pass (the next phase is the cross-spec full-spec review at Phase 999, `audit-review-full`), and sets `next_task` to `audit-review-full`.

If Decision 1 is BLOCK, the documentation step records the blocked state, sets `audit-6-review` status to `failed`, and leaves `current_phase` at 6.

If Decision 1 is REQUEST_CHANGES and the review-fix step completes successfully, the documentation step records `audit-6-review` status as `passed` (the review pipeline's standard close-out shape) and advances `current_phase` to 999.

If Decision 1 is APPROVE (most likely outcome for Phase 6 given the conservative scope), the documentation step records `audit-6-review` status as `passed` and advances `current_phase` to 999. Review-fix is skipped.
