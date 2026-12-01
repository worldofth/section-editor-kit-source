# Human Decision: cef-1-review (Phase 1)

This is NOT a subagent step. The orchestrator runs this script in the main conversation thread, reading the Phase 1 review report and presenting it to the human across three sequential decision gates. All three decisions feed into a single review-fix step.

This prompt adapts [.claude/templates/review/human-decision.md](.claude/templates/review/human-decision.md) verbatim — the three-gate structure (code findings, lessons, template catalogue) stays intact. Phase 1 has no unusual decisions that would warrant custom wording. The orchestrator fills in the placeholders below from `.claude/specs/config-editor-fixes/reviews/phase-1-review.md` at run time.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Findings from the review report:**

- **Critical** — [list critical findings from Section 1, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. Skip the review-fix step, go to documentation.

Use when no critical or high-severity findings exist, remaining findings are minor and can wait, and the overall quality meets your standards.

**REQUEST_CHANGES** — Issues need fixing. Proceed to review-fix.

Use when high-severity findings exist that should be addressed now, pattern inconsistencies need correction before Phase 2 extends the showcase fixture, or the review identified issues that would compound when Phase 3 audits the full round-trip.

Note: "Fix all" in this spec means every severity level including Low. The `review-fix-all-scope` lesson is load-bearing here — do not skip low-severity findings unless you explicitly scope the fixes.

**BLOCK** — Critical issues must be resolved before the phase can close. Mark the most relevant implementation task as `status: failed` in the tasks index.

Use when the browser save round-trip was skipped or ran against the wrong fixture (Phase 1's exit criterion is real save success, not PHPUnit pass), when the fix dodges the root cause (invented coercion, dual-path branching, silenced cast without contract change), or when the crash reproduces under a post-remediation save attempt.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments, summary rewrites, deprecations, or merges.

**Recommendations from the review report:**

- [list each recommendation from Section 2, or "None"]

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

Phase 1 is a small phase. It's plausible that `refactors-replace` (weight 3) would earn a weight bump to 4 if the lesson genuinely prevented a dual-path outcome here — watch for that in the review's Lesson Recommendations section. Similarly, `reconciliation-awareness` (weight 3) is exactly the category of learning Phase 1 exercises. Neither a bump nor a rewrite is guaranteed; let the review's evidence drive the decision.

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new patterns, modifications to existing patterns, or deprecations.

**Recommendations from the review report:**

- [list each recommendation from Section 3, or "None"]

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

A plausible template-catalogue note from Phase 1 is the observation that the `generator/add-field-type-yaml.md` template is being adapted for existing-file edits (see cef-1-1's manifest customisations). If the review flags this as a pattern, a new `generator/edit-field-type-yaml.md` variant may be proposed. Approve, modify, or skip based on whether the pattern is recurring enough to warrant a catalogue entry.

---

## After All Three Decisions

Once the human has responded to all three gates, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers the review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope, per `review-fix-all-scope`.

Write the consolidated decisions to `handoffs/human-decision-result.md` so the review-fix step and the documentation step both see the same scoping record.
