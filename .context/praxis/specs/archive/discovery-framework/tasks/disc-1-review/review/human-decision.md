# Human Decision Prompt: disc-1-review

This step pauses the review pipeline for human input after the review step completes. The orchestrator reads this file, fills the placeholders with findings from the review report at `.context/praxis/specs/discovery-framework/reviews/phase-1-review.md`, presents the three decision gates in the main conversation thread, and writes the combined result to `handoffs/human-decision-result.md`.

This step is not an agent step. It runs in the orchestrator's main conversation thread because it requires live dialogue with the human.

---

## Decision 1: Code Findings

The review report contains findings organised by severity. Phase 1 is a markdown-only scaffolding phase, so "code findings" here means documentation findings — portability bleed, pattern-parity issues, missing Status paragraph clarity, incomplete trigger phrases, scope containment violations, and so on.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No issues need fixing. The pipeline skips review-fix and proceeds to documentation.

Use when:
- No critical or high-severity findings exist
- All findings are minor and acceptable as-is for a scaffolding phase
- Portability discipline holds, pattern parity is intact, the routes.md Status paragraph is clear

**REQUEST_CHANGES** — Issues need fixing. The pipeline proceeds to review-fix for remediation.

Use when:
- Any portability hit exists in the new `.frameworks/discovery/**` content or the new `### discovery` registry entry (even a single identifier leak is structurally significant)
- Routes.md is missing the Status paragraph, or the paragraph fails to flag that SKILL.md files do not exist yet
- Pattern parity with praxis is broken (missing workflow-stage groupings, wrong number of routes, off-spec link syntax)
- The communication-style reference diverges from the praxis original

Note: "Fix all" means every severity level. Do not skip lows unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues require human intervention before the pipeline can continue.

Use when:
- The framework tree or registry entry is fundamentally misshapen (not recoverable by targeted edits)
- The authoring direction for Phase 2 would be undermined by the current state

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may surface lesson recommendations: new lessons observed during Phase 1, weight adjustments for existing lessons, summary rewrites, deprecations, or merges. For Phase 1 specifically, watch for whether the `three-layered-portability-discipline` lesson was validated by the phase's execution (a third independent application of the three-layer pattern in a scaffold context may warrant a weight increase).

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report may surface template catalogue recommendations. For Phase 1, watch for:

- Whether the pattern of "markdown-only deliverable with empty validations array" warrants first-class treatment in the composition diagram or a new evaluator-template variant (currently expressed as heavy per-task adaptation of `evaluator/prompt.md` with the mechanical phase skipped)
- Whether the three-phase-verification shape (structural + parity + portability grep + qualitative) is reusable enough to codify as a catalogue pattern

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three gates, the orchestrator writes `handoffs/human-decision-result.md` capturing the three responses and routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix for remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.
