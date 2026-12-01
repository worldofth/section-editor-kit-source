# Human Decision — mwpr-3-review: Phase 3 review

This step pauses the pipeline for human review. The orchestrator presents the Phase 3 review report findings across three sequential decision points. The human responds to all three before the orchestrator proceeds.

Phase 3's surface is narrow (one task, one file, ~12-line Makefile addition). The most likely review outcome is APPROVE on all three gates with no findings. The three-gate structure is preserved regardless of outcome because the downstream `review-fix` step's routing depends on having three discrete decisions to read.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline skips the review-fix step for code and continues to documentation.

Use when:
- No critical or high-severity findings exist.
- All findings are minor and can be addressed in future work.
- The overall quality meets your standards.

For Phase 3, APPROVE is the most likely outcome: a narrow Makefile-only diff that passes type-check + lint and the structural verification has limited surface area for defects.

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now (e.g., a recipe arg-shape mismatch, a scope-containment failure, a failed mechanical gate).
- Pattern inconsistencies need correction before they propagate.

Note: "Fix all" means every severity level — High, Medium, AND Low. Do not skip low-severity findings unless you explicitly scope which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- Critical issues that undermine the spec's goals exist.
- Architectural problems that cannot be patched by review-fix.

For Phase 3, BLOCK is implausible — a Makefile-target addition has no plausible failure mode that would warrant blocking the spec.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1 and M2")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

For Phase 3, the most likely Section 2 outcome is "no new lessons recommended" — the narrow surface did not surface a novel pattern. The decision then resolves to a single "No lesson recommendations — proceeding" line.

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

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

For Phase 3, the most likely Section 3 outcome is "no template recommendations" — the existing `generator/general.md` + `evaluator/prompt.md` + `documentation/standard.md` carried the load without exposing gaps. If a recommendation does surface (e.g., "consider a `generator/makefile-edit.md` variant if a third spec needs it"), it is typically a low-priority observation that can be deferred.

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
- **Decision 1 APPROVE AND Decision 2 has no approved entries AND Decision 3 has no approved entries** → review-fix is skipped entirely; the documentation step runs next

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

The documentation step always runs regardless of the human-decision path — it is the single writer of the review task's status to `tasks/index.yaml` and the progress session to `progress/index.yaml`.
