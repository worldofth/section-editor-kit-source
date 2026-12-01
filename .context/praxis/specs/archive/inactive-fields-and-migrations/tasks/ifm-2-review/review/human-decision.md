# Human Decision — Phase 2 Review

This step pauses the pipeline for human review of the Phase 2 review report. The orchestrator presents the review report's findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The orchestrator runs this step in the main conversation thread (not a subagent) because it requires live dialogue with the human. The orchestrator reads the review report at `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-2-review.md`, fills in the placeholder content below from the report's three sections, and presents the resulting prompt to the human.

---

## Decision 1: Code Findings

The Phase 2 review report contains code findings organised by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from Section 1, or "None"]
- **High** — [list high-severity findings from Section 1, or "None"]
- **Medium** — [list medium-severity findings from Section 1, or "None"]
- **Low** — [list low-severity findings from Section 1, or "None"]

Additionally, present the Phase 2-specific appendix outcomes:

- **Appendix A (InactiveFieldsPanel Integration Verification)** — [summarise: all "Y" / mixed / N items, citing the file:line for each "N"]
- **Appendix B (Per-Section Delete History-Observability Trace)** — [summarise: all "Y" / mixed / N items, citing the trace step at which each "N" occurred]
- **Appendix C (Playwright Spec Multi-Layer Audit)** — [summarise: Layer 1 / Layer 2 / cleanup / bundle-precondition Y-or-N items, with severity classification for each N]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards
- All three Phase 2 appendices are all "Y"

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Any appendix has an "N" item that is in-scope to fix (the architectural override was missed, the patch flow is incomplete, the Playwright spec is missing Layer 2)
- Pattern inconsistencies need correction before they propagate to Phase 3+ (where the migration runner consumes the same lostValues surface)

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- Critical security vulnerabilities were found
- Architectural problems undermine the spec's goals
- Data loss risks or authentication bypass issues exist
- The architectural-decision-context override was completely ignored (per-section panel mounted in ComponentCard, top-level panel mounted in App)

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums; Appendix B item 3")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The Phase 2 review report may contain lesson recommendations in Section 2.

**Present lesson recommendations from the review report here:**

- [list each recommendation from Section 2, or "None — Section 2 records 'No new lessons recommended' with rationale"]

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

The Phase 2 review report may contain template catalogue recommendations in Section 3.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation from Section 3, or "None — Section 3 records 'No template catalogue changes recommended'"]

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

All three decisions feed into a single review-fix step. The combined human-decision handoff is written to `handoffs/human-decision-result.md` and consumed by `review-fix.md`.

If Decision 1 is `APPROVE` AND Decisions 2 and 3 have no Approve/Modify entries, the review-fix step is skipped and the documentation step runs immediately to close the review.
