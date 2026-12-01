# Human Decision — disc-8-review (Phase 8)

This step pauses the pipeline for human review of the Phase 8 review report at `.context/praxis/specs/discovery-framework/reviews/phase-8-review.md` (or `phase-8-re-review.md` if a re-review). The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

Phase 8 is the framework's terminal implementation phase: the orchestrator (disc-8-1) and the end-to-end validation audit (disc-8-2). Approving this phase clears the framework for the Phase 999 full-spec review; requesting changes here means the full-spec review waits on remediation.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Findings from the review report:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work or carried forward to the full-spec review
- The overall integration quality meets your standards

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before the full-spec review fires
- The review identified integration issues that would compound when downstream frameworks consume the foundation artefact

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant Phase 8 task is marked as `status: failed` in the task index. Human intervention is required.

Use when:
- The orchestrator's recommend-don't-dispatch semantic is structurally absent (the runtime would auto-invoke)
- The audit's no-simulation discipline was violated (the audit fabricated session outcomes)
- The audit's fixture-isolation discipline failed (`.context/discovery/` is not byte-identical to its pre-task state)
- An integration drift fundamentally undermines the framework's spec contracts

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix M1 and M2; defer L1 to full-spec review")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges. Phase 8 is the last phase-scoped lesson-evolution opportunity before the full-spec review.

**Lesson recommendations from the review report:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change (it can be reconsidered at full-spec review)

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

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations. Phase 8 is the last phase-scoped template-catalogue-evolution opportunity. The full-spec review may add cross-phase recommendations after this gate.

**Template catalogue recommendations from the review report:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.
