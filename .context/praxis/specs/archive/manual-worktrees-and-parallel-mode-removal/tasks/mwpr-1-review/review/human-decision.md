# Human Decision Prompt — Phase 1 review (mwpr-1-review)

This step pauses the pipeline for human review. The orchestrator presents the Phase 1 review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The Phase 1 review report is at `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/reviews/phase-1-review.md` (or `phase-1-re-review.md` if this is a re-review pass).

---

## Decision 1: Code Findings

The review report contains code findings organised by severity. Review them below, then respond with one of the three options.

**Findings from the review report (orchestrator to fill from the report's Section 1):**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline skips the review-fix step for code and proceeds to documentation.

Use when:
- No Critical or High-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Pattern inconsistencies (e.g., a `./` prefix in the bare-glob form, mismatched quote style in `eslint.config.js`) need correction before propagating
- The review identified issues that would compound in later phases

Note: "Fix all" means every severity level — High, Medium, and Low. Do not skip Low-severity findings unless you explicitly scope which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- Critical security vulnerabilities were found
- Architectural problems undermine the spec's goals (Phase 1 surface is narrow; BLOCK is unlikely here, but available)
- Data loss risks or authentication bypass issues exist

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix M1 and L1")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

**Lesson recommendations from the review report (orchestrator to fill from the report's Section 2):**

- [list each recommendation, or "None"]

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

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations. For Phase 1, the most plausible recommendation would be a new `coding/config-file-edit.md` generator variant (if the reviewer judged the inline-the-three-edits pattern worth promoting to a first-class template).

**Template catalogue recommendations from the review report (orchestrator to fill from the report's Section 3):**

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

The orchestrator writes the consolidated decision to `handoffs/human-decision-result-{iteration}.md` and passes that handoff to both review-fix (if it runs) and documentation (so the documentation step's `task_status_intent` reflects the human's verdict).
