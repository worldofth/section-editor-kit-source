# Human Decision: Phase 1 Review — Field-Type YAML Authoring

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

---

## Decision 1: Code Findings

The review report contains findings about the ~28 field-type YAML files. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. Proceed past review-fix.

**REQUEST_CHANGES** — Issues need fixing. Proceed to review-fix for remediation.

Note: "Fix all" means every severity level including low. Do not skip lows unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address
- `BLOCK` — with explanation

---

## Decision 2: Lessons

The review report may contain lesson recommendations.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each: **Approve**, **Modify** (specify changes), or **Skip**.

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If no lesson recommendations: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations.

**Present template catalogue recommendations here:**

- [list each recommendation, or "None"]

For each: **Approve**, **Modify** (specify changes), or **Skip**.

### Response Format (Decision 3)

```
T1: Approve
T2: Skip
```

If no recommendations: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human responds to all three, the orchestrator routes accordingly:
- Decision 1 REQUEST_CHANGES or BLOCK triggers review-fix
- Decision 2/3 Approve/Modify entries feed into review-fix
- All three decisions feed into a single review-fix step
