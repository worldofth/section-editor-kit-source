# Human Decision Prompt — Phase 5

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

**APPROVE** — No code issues need fixing.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step.

Use when:
- High-severity findings exist that should be addressed now
- Handle mapping errors or missing field types need correction before Phase 6
- Test coverage gaps need filling before the transformer is considered reliable
- Pattern inconsistencies would propagate into content-type transformer work (Phase 6 depends on this phase's transformer being correct)

Note: "Fix all" means every severity level. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues. The most relevant task is marked as `status: failed`.

Use when:
- The transformer fundamentally does not work with direct handles
- Data loss or corruption occurs during round-trip
- Assumption A1 (transformer simplification) is invalidated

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
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with:
- **Approve** — apply as written
- **Modify** — apply with modifications
- **Skip** — do not apply

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step.
