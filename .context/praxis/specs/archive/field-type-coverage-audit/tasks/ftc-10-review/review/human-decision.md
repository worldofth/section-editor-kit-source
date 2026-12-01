# Human Decision — Phase 10 Review

This step pauses the pipeline for human review of the Phase 10 review report. The orchestrator runs in the main conversation thread and presents the report's findings across three sequential decision points. Complete all three before the orchestrator proceeds.

---

## Decision 1: Code Findings

The review report for Phase 10 contains code findings (drawn from focus areas F1–F6 plus Appendix A's independent re-walk). Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from Section 1, or "None"]
- **High** — [list high-severity findings from Section 1, or "None"]
- **Medium** — [list medium-severity findings from Section 1, or "None"]
- **Low** — [list low-severity findings from Section 1, or "None"]

If Appendix A surfaced disagreements between the table and the recipe evidence, they appear as Critical findings in Section 1 above (the appendix tabulates evidence; the spine carries the severity-tagged verdict).

### Options

**APPROVE** — No code issues need fixing. The coverage table accurately reflects the post-Phase-9 state and is ready as the audit closure deliverable.

Use when:
- No critical or high-severity findings exist
- All findings are minor and the closure is sound
- Appendix A's spot-checks all agreed with the table

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for remediation.

Use when:
- High or Medium findings need addressing (vague annotations, stale prose, missing changelog entry, etc.)
- Pattern inconsistencies in the closure work would compound later (e.g., a wrong cell value that propagates into the full-spec review)
- "Fix all" means every severity level — high, medium, AND low — unless you explicitly scope which severities to address.

**BLOCK** — Critical issues make the audit unclosable as-is.

Use when:
- A cell in the table claims ✅ but Appendix A's recipe evidence shows ❌ — the audit closure is wrong
- A Pass-2 disagreement was silently absorbed by the generator instead of surfaced as a Deviation
- The relevant predecessor task needs to be marked `failed` and re-run via work-next before Phase 10 can close

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, M1, M2 inline")
- `BLOCK` — with a brief explanation of what must be resolved before Phase 10 can close

---

## Decision 2: Lessons

The review report's Section 2 (Lesson Recommendations) may contain new lessons to add, weight adjustments, summary rewrites, deprecations, or merges. The two prescribed lessons for ftc-10-1 (`two-pass-acceptance-audit`, `audit-procedure-as-template-deliverable`) are assessed under "Prescribed vs Applied Analysis".

**Present lesson recommendations from the review report here:**

- [list each recommendation from Section 2, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

List each recommendation by its identifier and verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report's Section 3 (Template Catalogue Recommendations) may include pattern additions, modifications, or deprecations. The Phase 10 review is asked to assess whether `create-next-tasks` would benefit from an `audit-closure` generator template variant. The recommendation may be "defer to second occurrence" or "add now".

**Present template catalogue recommendations from the review report here:**

- [list each recommendation from Section 3, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once you have responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

The Closure-Phase Sidebar (live-regression closure verification) from the base human-decision template does NOT apply to Phase 10. Phase 10 is the audit-closure phase, not the spec-closure phase. The full-spec review (ftc-review-full) is where the live-regression-closure sidebar applies, because that is the closure-phase review for a spec containing live-site reproduction work (Phases 5, 6, 7 used agent-browser against the docker sites).
