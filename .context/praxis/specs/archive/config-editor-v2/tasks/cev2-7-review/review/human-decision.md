# Human Decision Prompt — Phase 7 Review

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before they propagate
- The review identified issues that would compound in later phases

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed` in the task index.

Use when:
- Critical security vulnerabilities were found
- Architectural problems undermine the spec's goals
- Data loss risks or authentication bypass issues exist

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address
- `BLOCK` — with a brief explanation

---

## Decision 2: Lessons

The review report may contain lesson recommendations.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with:
- **Approve** — apply as written
- **Modify** — apply with modifications (specify)
- **Skip** — do not apply

### Response Format (Decision 2)

```
L1: Approve
L2: Skip
```

If no lesson recommendations: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with:
- **Approve** — apply as written
- **Modify** — apply with modifications (specify)
- **Skip** — do not apply

### Response Format (Decision 3)

```
T1: Approve
T2: Skip
```

If no template recommendations: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step
- **Decision 2 Approve/Modify** entries → review-fix applies lesson changes
- **Decision 3 Approve/Modify** entries → review-fix applies template updates

All three decisions feed into a single review-fix step.
