# Human Decision Prompt — Full-Spec Review

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

This is the final gate before closing the config-editor-v2 spec. Your decisions here determine whether the spec can be marked as complete or whether further remediation is needed.

---

## Decision 1: Code Findings

The full-spec review report contains code findings organized by severity across all phases. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** -- [list critical findings, or "None"]
- **High** -- [list high-severity findings, or "None"]
- **Medium** -- [list medium-severity findings, or "None"]
- **Low** -- [list low-severity findings, or "None"]

### Options

**APPROVE** -- No code issues need fixing. The spec is coherent and complete. Minor issues can be addressed in future work outside this spec's scope.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards for closing the spec
- End-to-end data flows are intact and cross-phase consistency is maintained

**REQUEST_CHANGES** -- Issues need fixing before the spec can be closed. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed before closing
- Cross-phase inconsistencies need correction
- Completeness gaps were identified that the spec should have covered
- Data flow breaks or boundary problems were found

Note: "Fix all" means every severity level -- high, medium, and low. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** -- Critical issues undermine the spec's goals. The spec cannot be closed in its current state. Human intervention is required.

Use when:
- Critical security vulnerabilities were found
- Architectural problems undermine the spec's stated goals
- Acceptance criteria from the spec are unmet
- End-to-end data flows are broken

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` -- optionally with a brief rationale
- `REQUEST_CHANGES` -- optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums")
- `BLOCK` -- with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** -- apply this change as written
- **Modify** -- apply with modifications (specify what to change)
- **Skip** -- do not apply this change

### Response Format (Decision 2)

List each recommendation by its identifier or short description and your verdict:

```
L1: Approve
L2: Modify -- change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations -- proceeding.`

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** -- apply this change to the catalogue as written
- **Modify** -- apply with modifications (specify what to change)
- **Skip** -- do not apply this change

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify -- scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations -- proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** -> triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** entries -> review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries -> review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.
