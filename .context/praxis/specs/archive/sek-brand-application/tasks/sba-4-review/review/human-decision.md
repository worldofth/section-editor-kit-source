# Human Decision — sba-4-review: Phase 4 (Token Pipeline)

This step pauses the pipeline for human review. The ORCHESTRATOR runs this step in the main conversation thread — it is not a subagent dispatch. Present the review report's findings across the three sequential decision gates below, then WAIT for the human's response to each before proceeding. Do not pre-apply any fix, however minor, before the decisions land (standing feedback: pause at the review decision gate).

Read the review report at `.context/praxis/specs/sek-brand-application/reviews/phase-4-review.md` (via the review handoff) and populate each gate's presentation slots from it.

---

## Decision 1: Code Findings

Present the report's findings grouped by severity:

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

Also surface, as context for the verdict (not as findings): the Appendix A reproduction results (idempotence, both gates proven to fire), the Appendix C maker sign-off verification, and the Appendix D gate table — a red gate anywhere should be reflected in the recommendation the human is deciding on.

### Options

**APPROVE** — no code issues need fixing; the pipeline skips review-fix and proceeds to documentation.

**REQUEST_CHANGES** — issues need fixing; the pipeline proceeds to review-fix. "Fix all" means every severity including Low.

**BLOCK** — critical issues; the most relevant task is marked failed and human intervention is required.

### Response Format (Decision 1)

Reply `APPROVE`, `REQUEST_CHANGES` (optionally scoping, e.g. "fix H1 and all mediums"), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the report's Section 2 recommendations here:

- [list each recommendation, or "None"]

Known candidate to expect from this phase (present it whether or not the reviewer surfaced it, marked as pre-loaded if absent from the report): **`schema-generation-invariant` weight promotion 2 → 3** — sba-4-1 is the lesson's third independent application (after cef-5-2's origin and ftc-3-1's pipeline extension), and the lesson's own detail file names "applies cleanly to a third independent task" as the promotion trigger. Only present this as satisfied if the review confirmed the application was clean (no hand-edited generated artefacts anywhere in the phase).

For each recommendation the human responds **Approve** / **Modify** (with changes) / **Skip**.

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — ...
L3: Skip
```

If there are none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the report's Section 3 recommendations here:

- [list each recommendation, or "None"]

Known candidate to expect from this phase (present it whether or not the reviewer surfaced it, marked as pre-loaded if absent from the report): **commands.json `check-tokens` validation key** — `npm run check:tokens` joined the phase-exit gate set this phase but has no canonical key, so sba-4-1's evaluator documented it as a task-specific check with a verbatim invocation. Adding the key (value `npm run check:tokens`) lets every later task and review reference it canonically. This is the same path the `cli-test` key took: recommended by sba-3-3's task-creation, approved at sba-3-review's Decision 3, present in commands.json today. (Config edits are review-fix-applied metadata changes, like catalogue edits.)

For each recommendation the human responds **Approve** / **Modify** / **Skip**.

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — ...
T3: Skip
```

If there are none: `No template recommendations — proceeding.`

---

## After All Three Decisions

Route per the review pipeline: Decision 1 `REQUEST_CHANGES`/`BLOCK` triggers the review-fix step for code remediation; approved Decision 2 and Decision 3 items are applied inline by review-fix regardless of the code-fix path (they are metadata/prompt edits). Write the human-decision handoff recording all three verdicts verbatim — the review-fix step follows the scope recorded there without re-asking. `APPROVE` with no approved Decision 2/3 items skips review-fix entirely; documentation then records the clean pass.

One phase-specific routing note: if any approved code fix would CHANGE token values (a script fix that alters regenerated hexes), record in the handoff that the maker sign-off surface re-opens — the review-fix step must re-present the new value diff rather than treating the earlier sign-off as covering different values.
