# Human Decision Prompt — bcf-1-review: Phase 1

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The review report for Phase 1 of brand-creation-framework is at `.context/praxis/specs/brand-creation-framework/reviews/phase-1-review.md`. Read it before issuing decisions.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. The orchestrator presents them below.

**Findings from the review report:**

- **Critical** — [orchestrator: list critical findings from the review report, or "None"]
- **High** — [orchestrator: list high findings, or "None"]
- **Medium** — [orchestrator: list medium findings, or "None"]
- **Low** — [orchestrator: list low findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards
- Phase 1's three deliverable surfaces (dispatch, category templates, init route) are operational and pattern-consistent

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before Phase 2 dispatches against this Phase 1 infrastructure
- The review identified cross-source schema parity drift, foundation-refusal ordering issues, or framework registry gaps that would propagate downstream

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless explicitly scoped.

**BLOCK** — Critical issues must be resolved immediately. The most relevant implementation task (likely `bcf-1-3` if the init SKILL is structurally broken, or `bcf-1-1` if the dispatch surface is broken) is marked as `status: failed` in `tasks/index.yaml`. Human intervention is required before the pipeline can continue.

Use when:
- The dispatch surface is structurally broken and cannot be invoked
- The init SKILL's foundation-refusal ordering is inverted (the ordering rule is broken)
- The 24-framework registry in bcf-1-3's File 1 is missing one or more framework ids
- Cross-source schema parity between bcf-1-3's File 2 and the spec's Data Models is fundamentally broken in a way that would corrupt Phase 5's runner-to-be
- Category templates and the init registry disagree on framework category assignments

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges. Section 2 of the report covers this.

**Recommendations from the review report:**

- [orchestrator: list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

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

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations. Section 3 of the report covers this.

**Recommendations from the review report:**

- [orchestrator: list each recommendation, or "None"]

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
