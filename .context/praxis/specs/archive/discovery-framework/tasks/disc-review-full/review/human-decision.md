# Human Decision — disc-review-full (Full-Spec Review)

This step pauses the pipeline for human review of the full-spec review report at `.context/praxis/specs/discovery-framework/reviews/full-spec-review.md` (or `full-spec-re-review.md` if a re-review). The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

This is the framework's terminal review. APPROVE here clears the spec for `disc-final`, which moves the spec from `.context/praxis/specs/active.yaml` to `.context/praxis/specs/completed.yaml`. REQUEST_CHANGES means review-fix runs and the spec stays in active.yaml until the next iteration passes. BLOCK is reserved for fundamental cross-phase problems that undermine the spec's goals — rare at full-spec stage.

Decisions 2 and 3 are the LAST lesson and template-catalogue evolution opportunities for this spec. Skipping a recommendation here means the change waits for a future spec to surface the same pattern — sometimes the right call, sometimes not.

---

## Decision 1: Code Findings

The review report contains code findings organised by severity. Review them below, then respond with one of the three options.

**Findings from the review report:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline skips the review-fix step for code (lesson and template recommendations may still trigger review-fix per Decisions 2 and 3).

Use when:
- No critical or high-severity findings exist.
- Medium and low findings, if any, can be carried as Recommendations for downstream framework consumers (the spec's `Recommendations for Successor` is not a section but the recommendations live in this review report and survive the spec close).
- The spec's coherence and completeness as a whole meets your standards.

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed before the spec closes.
- A cross-phase inconsistency was surfaced that single-phase reviews missed and the fix is bounded.
- An Assumption Validation Log row needs refinement based on full-spec evidence.

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless you explicitly scope which severities to address (e.g., "fix high and medium, defer low to downstream"). Low-severity findings often catch portability or style drift that is cheap to fix now and disproportionately costly to leave.

**BLOCK** — Critical issues must be resolved immediately. The most relevant terminal task is marked as `status: failed` in the task index. Human intervention is required.

Use when:
- A data flow break prevents the framework's session → retrospective → synthesis chain from working.
- Portability bleed (wp-component-editor / WordPress / npm / Docker references) appears in customer-facing files (SKILL.md descriptions, framework-level routes.md, init scaffold templates) such that the framework would not function in another project.
- An Acceptance Criterion the implementation systematically failed to satisfy across multiple phases (e.g., the orchestrator's Recommend-Don't-Dispatch discipline is structurally absent across multiple state-aggregation paths, not just one).
- A cross-phase architectural drift fundamentally undermines the framework's spec contracts.

BLOCK is unusual at full-spec stage because phase reviews already gated the implementation phases. Reach for BLOCK only when the full-spec lens reveals a problem the phase reviews could not have seen.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale.
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, M3; defer L1 and L2 as Recommendations for downstream").
- `BLOCK` — with a brief explanation of what must be resolved before the spec can close.

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges. **Phase 999 is the last lesson-evolution opportunity for this spec.** Anything skipped here waits for a future spec to surface the same pattern.

**Lesson recommendations from the review report:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change. Use deliberately at full-spec stage; the next opportunity is a future spec.

### Response Format (Decision 2)

List each recommendation by its identifier or short description and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip — wait for next spec to confirm pattern
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations. **Phase 999 is the last template-catalogue-evolution opportunity for this spec.** Anything skipped here waits for a future spec to surface the same pattern.

This spec was unusually rich for catalogue evolution — `generator/session-skill.md` was born during it, `evaluator/prompt-markdown-only.md` was used by every authoring task, and the Autonomous-vs-Live Boundary discipline emerged across three audit tasks. Whatever the review surfaces here is well-evidenced.

**Template catalogue recommendations from the review report:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to the session-skill template only
T3: Skip — defer to dedicated catalogue-cleanup pass
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation.
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits.
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates.

All three decisions feed into a single review-fix step. If Decision 1 is APPROVE and Decisions 2 and 3 have no Approve/Modify entries, review-fix is skipped and the documentation step records a clean pass; the orchestrator then proceeds to dispatch `disc-final`.

If Decision 1 is BLOCK, the documentation step records the failure and `disc-final` is not dispatched; the spec stays in active.yaml until the human decides next steps.
