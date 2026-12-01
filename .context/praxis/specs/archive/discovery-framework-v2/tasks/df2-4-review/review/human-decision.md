# Human Decision Prompt — Phase 4 Review

This step pauses the pipeline for human review. The orchestrator presents
the Phase 4 review report findings across three sequential decision points.
Complete all three before the orchestrator proceeds.

The phase under review is `discovery-framework-v2` Phase 4: a mechanical
sweep removing four token shapes across six surviving SKILL/template/config
files plus the deletion of one tracked template file. The four
soon-to-be-deleted category SKILLs are OUT OF SCOPE for this phase; Phase 5
df2-5-2 removes them wholesale.

---

## Decision 1: Code Findings

The review report contains code findings organised by severity. Review
them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the
review-fix step for code.

Use when:

- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards
- Phase 4-Specific Appendices A/B/C/D all returned clean (sweep
  completeness, init count-arithmetic consistency, pair-symmetry, out-of-scope
  discipline)

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the
review-fix step for code remediation.

Use when:

- High-severity findings exist that should be addressed now
- An init SKILL count-arithmetic drift exists (Step 3 prose / File-N-of-M
  headings / Step 4b table / Step 5 success report disagreement)
- A pair-symmetry break exists between init's File 2 or File 9 inline
  writes and the canonical templates
- Awkward residual prose after a paragraph-level deletion (orphaned
  "Also …" / "However, …" connector) needs correction
- A missing Phase Sw1/Sw2/Sw4/Sw5 sub-check in the evaluator handoff or
  missing Phase Po skip rationale element

Note: "Fix all" means every severity level — high, medium, AND low. Do not
skip low-severity findings unless explicitly scoped which severities to
address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant
task (df2-4-1) is marked as `status: failed` in the task index. Human
intervention is required before the pipeline can continue.

Use when:

- A real residual in-scope sweep miss exists (a bare-form ripgrep hit
  outside the four soon-to-be-deleted category-SKILL directories). The
  sweep's Acceptance Criteria explicitly forbids this; a missed surface
  becomes permanent in the surviving routes once Phase 5 deletes the four
  category SKILLs, and a v3 sweep task would be required to recover.
- An out-of-scope edit that touches the four soon-to-be-deleted category
  SKILLs (this races with Phase 5 df2-5-2 and breaks the spec's phase
  separation).
- An out-of-scope edit that modifies existing session artefacts under
  `.context/discovery/subjects/` (these are immutable historical record).
- A wholesale unexpected file deletion (anything beyond
  `.context/discovery/templates/question-ledger.yaml`).

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address
  (e.g., "REQUEST_CHANGES: fix H1, M1, M2")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add,
weight adjustments to existing lessons, summary rewrites, deprecations, or
merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

**Phase 4 expectation**: the task's `lessons` array was empty; no lessons
were prescribed. The task-creation-result references `sweep-table-in-handoff`
(weight 3) and `refactors-replace` (weight 4) as informing prompt design
without being prescribed. If both patterns surfaced effectively in the
generator's handoff (a per-file candidate/decision/reason sweep table; the
cross-task contract-shift framing honoured), a Section 2 recommendation
might suggest weight or summary refinement for one or both. Otherwise the
typical Section 2 outcome is "No new lessons recommended" with the
rationale that the existing disciplines applied cleanly.

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

List each recommendation by its identifier or short description and your
verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations
— proceeding.`

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new
patterns to add, modifications to existing patterns, or deprecations.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

**Phase 4 expectation**: both the mechanical-sweep generator template and
the sweep-verification evaluator template are codified, and the task
author's departure from the project plan's advisory templates stayed
within the catalogue's existing selection guidance. The typical Section 3
outcome is "No specific recommendations" because no new pattern surfaced
that the codified templates do not already cover. A recommendation might
appear if the Phase 4 execution surfaced a sub-pattern worth promoting
(e.g., a "pair-symmetric inline-write + canonical-template" sub-discipline
that future sweeps could codify) or if a customisation that appeared in
df2-4-1's manifest recurs across this phase plus one other phase in the
spec.

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your
verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template
recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator
routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for
  code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index
  edits
- **Decision 3 Approve/Modify** entries → review-fix applies template
  catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any
decision means every item in that category, regardless of severity or scope.
