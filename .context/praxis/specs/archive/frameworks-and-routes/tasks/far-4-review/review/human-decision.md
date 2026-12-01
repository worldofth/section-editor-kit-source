# Human Decision — Phase 4 review

This step pauses the pipeline for human review of the Phase 4 review report. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The orchestrator runs this step in the main conversation thread (not in a subagent) because it requires live dialogue with the human. The orchestrator reads the report at `.claude/specs/frameworks-and-routes/reviews/phase-4-review.md`, fills in the placeholders below from the report's contents, and presents each decision gate inline.

---

## Decision 1: Code Findings

The Phase 4 review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline skips review-fix and continues to documentation to record the clean pass.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards

**REQUEST_CHANGES** — Issues need fixing. The pipeline proceeds to the review-fix step for code remediation, then documentation.

Use when:
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before they propagate
- The review identified issues that would compound in later phases (Phase 5 specifically — init bugs caught here are cheaper than init bugs caught at Phase 5)

Note: "Fix all" means every severity level — high, medium, AND low. Do not skip low-severity findings unless explicitly scoped which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant Phase 4 task is marked as `status: failed` in `tasks/index.yaml`. Documentation step still runs and records the blocked state.

Use when:
- The init route would not produce a usable `context/praxis/` tree at all (Phase 5 would have nothing to validate)
- A project-agnostic violation is severe enough that init is unusable in another project (defeats the spec's portability goal)
- Architectural problems undermine the spec's intent

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The Phase 4 review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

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

The Phase 4 review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations. Phase 4 is the second use of `generator/skill-implementation.md` in this spec (after Phase 3) and may surface template adaptation patterns worth catalogue updates.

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

The orchestrator writes the human's responses to `handoffs/human-decision-result.md` so the documentation step can record them in the progress session.
