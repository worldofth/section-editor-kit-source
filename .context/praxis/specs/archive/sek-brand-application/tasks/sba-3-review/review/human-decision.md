# Human Decision — sba-3-review: Phase 3 Review (Strings Extraction)

This step pauses the pipeline for human review. The orchestrator runs this step in the MAIN conversation thread (not a subagent), presents the phase-3 review report's findings across three sequential decision points, and waits for the human's response at each. Complete all three before proceeding. Per standing feedback: present findings and WAIT — do not pre-apply reviewer-suggested fixes, however minor.

Fill each bracketed slot from `{spec_path}/reviews/phase-3-review.md` before presenting.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Phase 3's high-signal classes: byte-identity breaches (Appendix 1 CHANGED verdicts), coverage gaps (Appendix 3), schema-parity drift (Appendix 2), and any red phase-exit gate (Appendix 4 — including Playwright string-assertion failures, the byte-identity tripwire).

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline skips review-fix and continues to documentation.

Use when: no critical or high findings exist, remaining findings are minor and can be addressed in future work, and the overall quality meets your standards.

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step.

Use when: high-severity findings should be addressed now, byte-identity breaches would corrupt Phase 7's baseline if left, or schema drift would propagate through the store-consuming phases. Note: "Fix all" means every severity level — high, medium, AND low — unless you explicitly scope otherwise.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked `status: failed` in the task index; human intervention required.

Use when: a red phase-exit gate traces to a defect the pipeline cannot remediate, or findings undermine the extraction's premise (e.g., wholesale copy drift).

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1 and all mediums")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report's Section 2 may recommend lesson changes: new lessons, weight adjustments, summary rewrites, deprecations, or merges. Phase-3-flagged candidates the report may have weighed: a byte-identity/extraction-discipline lesson, and evidence toward `cross-category-schema-parity-via-predecessor-read`'s next weight step.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each, respond **Approve** (apply as written), **Modify** (apply with specified changes), or **Skip**.

### Response Format (Decision 2)

```
L-Rec-1: Approve
L-Rec-2: Modify — change summary to "..."
L-Rec-3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report's Section 3 may recommend catalogue changes. Phase-3-flagged candidates the report may have weighed: the extraction-form adaptation of `generator/refactor.md` recurring across all three tasks (catalogue-pattern threshold is 3+), and sba-3-3's config recommendation that `commands.json` gain a `cli-test` key.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each, respond **Approve** (apply as written), **Modify** (apply with specified changes), or **Skip**.

### Response Format (Decision 3)

```
T-Rec-1: Approve
T-Rec-2: Modify — scope it to X only
T-Rec-3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

The orchestrator writes the human-decision handoff recording all three verdicts, then routes:

- **Decision 1 APPROVE** → skip review-fix, proceed to documentation (which records the clean pass). Approved Decision 2/3 items still route to review-fix as metadata-only work if any exist; if none, straight to documentation.
- **Decision 1 REQUEST_CHANGES** → review-fix step runs with the recorded scope (it honours these decisions; it does not re-ask).
- **Decision 1 BLOCK** → skip review-fix, documentation records the blocked state and writes the failure intent.
- **Decision 2/3 Approve/Modify entries** → review-fix applies lesson-index and template-catalogue edits inline regardless of the code-fix path.
