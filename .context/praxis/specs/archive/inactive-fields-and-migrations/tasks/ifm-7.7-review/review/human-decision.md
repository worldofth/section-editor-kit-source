# Human Decision — Phase 7.7 review

This step pauses the pipeline for human review of the Phase 7.7 review report. The orchestrator runs this step in the main conversation thread (not in a subagent) and walks through three sequential decision points. Complete all three before the orchestrator proceeds.

Adapts `templates/review/human-decision.md`. The three-gate structure is preserved verbatim; phase-specific framing notes appear inline where relevant.

---

## Decision 1: Code Findings

The review report at `reviews/phase-7.7-review.md` contains code findings organised by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from Section 1, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

Plus phase-specific findings from Appendix A (ifm-7.7-1 refactor cleanup) and Appendix B (ifm-7.7-2 three-outcome diagnostic). These appendices may surface findings that route to Section 1 (code findings) — present those alongside the Section 1 list above.

### Options

**APPROVE** — No code issues need fixing. The pipeline skips the review-fix step.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- Appendix A confirms the refactor cleanup is complete (zero living scaffolds)
- Appendix B confirms the three-outcome diagnostic was evidence-supported and the fix scope matches

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step.

Use when:
- High-severity findings exist
- Pattern inconsistencies need correction
- Appendix A reveals incomplete refactor cleanup (living SectionHandleSelect references)
- Appendix B reveals the outcome decision was unsupported by evidence, OR the fix scope drifted beyond the chosen outcome

Note: "Fix all" means every severity level (Critical, High, Medium, AND Low) plus the appendix findings. Do not skip lows unless explicitly scoping which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked `status: failed` in the task index. Human intervention required.

Use when:
- Critical security vulnerabilities found
- Architectural problems undermine the spec's goals
- Data loss risks

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address
- `BLOCK` — with a brief explanation

---

## Decision 2: Lessons

The review report may contain lesson recommendations in Section 2: new lessons to add, weight adjustments, summary rewrites, deprecations, merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations in Section 3: pattern additions, modifications, deprecations.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each, respond with one of:
- **Approve** — apply as written
- **Modify** — apply with modifications
- **Skip** — do not apply

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — adjust example to "..."
T3: Skip
```

If no template recommendations, respond: `No template catalogue recommendations — proceeding.`

---

## After all three decisions

Write the human-decision handoff capturing all three verdicts. The orchestrator reads this handoff and routes accordingly:

- Decision 1 = APPROVE + all sections clean → skip review-fix, proceed to documentation
- Decision 1 = REQUEST_CHANGES or any non-skip decisions in 2/3 → proceed to review-fix with the scoped decisions as input
- Decision 1 = BLOCK → mark relevant task as failed; documentation step records the blocked state

## Out-of-scope items

Per the Phase 7.5 / 7.6 precedents, if the human surfaces NEW issues during decision-making that are NOT to be folded into ifm-7.7-review's review-fix scope, document them in the human-decision handoff under an "Out-of-Scope Items Surfaced During Decision" section. They will be carved into a future Phase 7.8 (or equivalent) via lightweight create-tasks after ifm-7.7-review closes. Do NOT silently expand the review-fix scope to absorb them.
