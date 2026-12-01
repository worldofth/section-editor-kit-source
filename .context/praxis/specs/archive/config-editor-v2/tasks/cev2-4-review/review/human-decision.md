# Human Decision: Phase 4 Review — Section Config Edit Experience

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

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before they propagate
- The review identified issues that would compound in later phases (Phase 5 ConfigTransformer update depends on clean Phase 4 code)

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately.

Use when:
- Critical security vulnerabilities were found
- The architectural approach (field-type-as-section) fundamentally doesn't work
- Data flow issues would make Phase 5 ConfigTransformer work impossible

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address
- `BLOCK` — with a brief explanation

---

## Decision 2: Lessons

The review report may contain lesson recommendations.

**Present lesson recommendations here:**

- [list each recommendation, or "None"]

For each recommendation:
- **Approve** — apply as written
- **Modify** — apply with modifications
- **Skip** — do not apply

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations.

**Present template catalogue recommendations here:**

- [list each recommendation, or "None"]

For each recommendation:
- **Approve** — apply to catalogue
- **Modify** — apply with modifications
- **Skip** — do not apply

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If none: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step.
