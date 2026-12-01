# Human Decision Prompt — far-3-review

This step pauses the pipeline for human review of Phase 3 (routes.md authoring). The orchestrator presents the review report's findings across three sequential decision gates. Complete all three before the orchestrator proceeds.

The orchestrator reads this prompt, fills in the placeholders below from the review report at `.claude/specs/frameworks-and-routes/reviews/phase-3-review.md`, and presents the result to the human in the main conversation thread (not a subagent).

---

## Decision 1: Code Findings

The review report contains code findings organised by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline skips the review-fix step for code and proceeds to documentation.

Use when no critical or high findings exist, all findings are minor and can be addressed in future work, and overall quality meets your standards.

**REQUEST_CHANGES** — Issues need fixing. The pipeline proceeds to the review-fix step for code remediation.

Use when high-severity findings exist that should be addressed now, pattern inconsistencies need correction before they propagate, or the review identified issues that would compound in later phases.

Note: "Fix all" means every severity — high, medium, and low. Do not skip lows as "cosmetic" unless you explicitly scope the decision (e.g., "fix the highs and mediums").

**BLOCK** — Critical issues must be resolved immediately. The relevant task is marked `status: failed` in the task index; human intervention is required before the pipeline continues.

Use when critical issues exist that undermine the spec's goals or produce data-loss risks.

### Response Format (Decision 1)

Reply with one of:

- `APPROVE` — optionally with a brief rationale.
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1 and all mediums").
- `BLOCK` — with a brief explanation of what must be resolved.

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons, weight adjustments, summary rewrites, deprecations, or merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation from the report, or "None"]

For each recommendation, respond with one of:

- **Approve** — apply this change as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

### Response Format (Decision 2)

List each recommendation by identifier or short description with your verdict. Example:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new patterns, modifications, or deprecations. Phase 3 is the third phase in this spec — template catalogue recommendations from Phase 1 and Phase 2 may now be at third-confirmation threshold, and Phase 3 may have surfaced new ones.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation from the report, or "None"]

For each recommendation, respond with one of:

- **Approve** — apply this change to the catalogue as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

Where a recommendation was surfaced in Phase 1 or Phase 2 and Phase 3 strengthens it to third confirmation, explicitly acknowledge that in your response — the review-fix step will benefit from knowing whether you are acting on accumulating signal or on Phase 3-only signal.

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once all three responses are recorded, the orchestrator routes:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation.
- **Decision 2 Approve / Modify** entries → review-fix applies lesson index edits.
- **Decision 3 Approve / Modify** entries → review-fix applies template catalogue updates.

All three decisions feed a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

The orchestrator writes this handoff to `handoffs/human-decision-result-{iteration}.md` in the far-3-review task folder, capturing the human's responses verbatim.
