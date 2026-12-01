# Human Decision Prompt — df2-2-review: Phase 2

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The review report for Phase 2 of discovery-framework-v2 is at `.context/praxis/specs/discovery-framework-v2/reviews/phase-2-review.md`. Read it before issuing decisions.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. The orchestrator presents them below.

**Findings from the review report:**

- **Critical** — [orchestrator: list critical findings from the review report, or "None"]
- **High** — [orchestrator: list high findings, or "None"]
- **Medium** — [orchestrator: list medium findings, or "None"]
- **Low** — [orchestrator: list low findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before Phase 4 sweep and Phase 5 category SKILL deletion dispatch against this orchestrator
- The review identified deliberate-deletion sweep hits, Three-Element Contract gaps, lazy-context-loading commitment breaches, or registry-shape validator gaps

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless explicitly scoped.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task (`df2-2-1`) is marked as `status: failed` in `tasks/index.yaml`. Human intervention is required before the pipeline can continue.

Use when:
- The orchestrator is structurally broken and Phase 4 sweep targets cannot be derived against it
- The dispatch target is still one of the four deleted category SKILLs (a Phase 5 deletion would orphan the orchestrator's dispatch surface)
- The slash-command dispatch surface at `.claude/skills/discovery.md` was modified (the `deterministic-dispatch-vs-dynamic-execution` lesson's structural assertion was violated)
- Deliberate-deletion sweeps surface critical v2-deleted surfaces still embedded

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges. Section 2 of the report covers this.

**Recommendations from the review report:**

- [orchestrator: list each recommendation, or "None"]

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

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations. Section 3 of the report covers this.

**Recommendations from the review report:**

- [orchestrator: list each recommendation, or "None"]

Plausible recommendations for Phase 2 review include:

- A new `generator/` variant for "rewrite SKILL in place collapsing phase-gated flow to suggestion-driven flow" tasks if `df2-2-1`'s authoring surfaced patterns that don't fit `skill-implementation.md` cleanly.
- A new `evaluator/` sub-check pattern requiring positive-pattern presence alongside the existing anti-pattern absence sweeps — the Phase 2 evaluator added a Phase S7 ("required positive-pattern presence") that may generalise.
- Selection-guidance updates clarifying when to use `skill-implementation.md` for in-place SKILL rewrites vs new SKILL authoring.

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

Once you have responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates
- **Decision 1 APPROVE** plus empty/Skipped Decision 2 + 3 → skip review-fix, proceed directly to documentation

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.
