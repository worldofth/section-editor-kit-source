# Human Decision Prompt — Full-Spec Review (frameworks-and-routes)

This step pauses the pipeline for human review of the full-spec review report. The orchestrator presents findings across three sequential decision points. Complete all three before the pipeline proceeds.

This is a closure-phase review. After nine clean phase reviews, the expected outcome is APPROVE — the spec moves from `active.yaml` to `completed.yaml` via the downstream far-final task. REQUEST_CHANGES is appropriate when cross-phase issues need inline fixes (Assumption Validation Log updates, stale findings, small boundary leaks). BLOCK is a last resort for cross-phase architectural defects the phase reviews missed.

Keep in mind the closure context: full-spec findings frequently overlap with work that would be cleaner handled in a follow-on spec rather than stretching this spec further. Section 3 in particular may surface template catalogue recommendations equivalent to the Phase 8 review's R1–R4 (which were deliberately carried out of Phase 9 scope). The usual disposition is to **Skip** or **Modify** for scope — record them as post-spec intent — unless they are small enough to land inline without expanding closure substantially.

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
- Assumption Validation Log tells a truthful story
- Carry-forwards from phase reviews are either resolved or explicitly deferred
- The three-tree boundary holds (no unexpected path-rewrite leakage)
- Residual medium/low items are either cosmetic or captured as post-spec intent

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- Assumption Validation Log has inaccuracies (overclaims or stale Pending rows)
- Stale phase-review findings surfaced that should be resolved before closure rather than carried forward silently
- Path-rewrite residuals exist beyond the documented intentional preserve
- Route file descriptions diverge meaningfully from `routes.md` entries or `frameworks/README.md` disambiguation signals

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless you explicitly scope which severities to address.

**BLOCK** — Critical issues must be resolved immediately. `far-review-full` is marked as `status: failed` in the task index. A follow-on remediation spec is required before closure.

Use when:
- Cross-phase architectural defect undermines a core claim (e.g., the routing chain does not actually resolve, or the three-tree split has structural contamination the phase reviews missed)
- Data integrity issue discovered only at the cross-phase view

### Response format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix M1 and all lows")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

At closure, lesson recommendations are often weight adjustments drawn from cross-phase evidence (a lesson prescribed and applied across 3+ phases may warrant a weight bump) or new-lesson candidates that surfaced across phases. The Phase 6 review flagged `handoff-claim-fidelity` as a new-lesson candidate — verify the status of that and any similar candidates.

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response format (Decision 2)

List each recommendation by its identifier or short description and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

**Closure scope note**: the Phase 8 review's R1–R4 recommendations (evaluator-first framing inside standard pipeline, Phase 1 replacement in evaluator/prompt.md, generator/general.md additions) were explicitly deferred out of Phase 9 by user direction. If Section 3 of this review re-surfaces those or close equivalents, the typical disposition is **Skip** with a note that they are tracked for a future spec (the subsequent framework the user plans to build would be the natural place to exercise them). **Approve** only if the recommendation is small enough to land inline without expanding closure substantively. **Modify** is appropriate when the recommendation is good but should be scoped differently before applying.

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change (typical for R1–R4-shaped recommendations deferred to post-spec)

### Response format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip — deferred to follow-on spec
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After all three decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

For a clean APPROVE across all three gates, the review-fix step does not run. The documentation step records the review verdict and the pipeline advances to the far-final task, which performs the active.yaml → completed.yaml move.
