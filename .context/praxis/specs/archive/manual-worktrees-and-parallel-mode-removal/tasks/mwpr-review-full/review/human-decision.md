# Human Decision Prompt — mwpr-review-full

This step pauses the pipeline for human review. The orchestrator presents the full-spec review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

Adapted from `templates/review/human-decision.md` — standard three-gate structure with no spec-specific adaptations. Phase 999-Specific Analyses findings sort into the appropriate severity bucket alongside Section 1 findings so the human sees them in a single decision flow.

---

## Decision 1: Code Findings

The full-spec review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

If Phase 999-Specific Analyses appendices surfaced findings (Cross-Grep Residue Verification, Acceptance-Criteria Closure Table, Deviation-Budget Retrospective, Not-Git-Tracked Audit Trail Continuity), include them in the appropriate severity bucket above so the human sees them alongside Section 1's findings.

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The demolition arc is coherent and the closure verifications pass

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step.

Use when:
- Cross-phase inconsistencies, completeness gaps, or unactioned signals need remediation
- The deviation-budget retrospective surfaced an actionable lesson or template recommendation worth applying now
- Pattern drift needs correction before the spec closes

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task (`mwpr-review-full`) is marked as `status: failed` in the task index.

Use when:
- The demolition arc is incomplete in a way that resurrects parallel mode
- Cross-spec residue surfaces in production paths (not just audit-trail locations)
- A criterion is NOT MET and cannot be closed without further implementation work

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, M2, and apply L1 as a new lesson")
- `BLOCK` — with a brief explanation

---

## Decision 2: Lessons

The full-spec review report may contain lesson recommendations. A strong candidate is the docker-layout-drift retrospective from Phase 2's 5-deviation overrun — if the review proposes capturing that as a new lesson, this is where the human decides whether to apply it.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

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

The full-spec review report may contain template catalogue recommendations. Candidates include: a generator template note about re-reading current state before pinning script behaviours (response to docker-layout drift); a documentation template addition for not-git-tracked deliverables; a phase-review template clarification on the appendix-layering convention based on the Phase 4/5 worked examples.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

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

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

On APPROVE for Decision 1, the orchestrator skips review-fix and runs the documentation step directly. On BLOCK, the orchestrator runs documentation with `task_status_intent: failed` to record the block, and the spec cannot advance to mwpr-final until remediation passes a re-review.
