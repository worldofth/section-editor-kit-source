# Human Decision: cef-3-review — Phase 3 audit findings

This step pauses the pipeline for the human. The orchestrator presents the review report's findings inline and walks the human through three sequential decision points. The orchestrator is running this in the main conversation thread, not in a subagent — there is no model field on this step. The human's responses are captured into the human-decision handoff.

Read the review report at `.claude/specs/config-editor-fixes/reviews/phase-3-review.md` (or `phase-3-re-review.md` on re-review). Present the findings, lesson recommendations, and template catalogue recommendations as described below.

---

## Decision 1: Code findings (audit-quality findings for Phase 3)

Present the review's Code Findings section inline, grouped by severity. Remember that for this phase, "code findings" are actually **findings.md quality findings** and **scope-containment findings** — the subject matter is the audit document itself, not code changes.

Present findings as:

- **Critical** — [list critical findings verbatim, or "None"]
- **High** — [list high-severity findings verbatim, or "None"]
- **Medium** — [list medium-severity findings verbatim, or "None"]
- **Low** — [list low-severity findings verbatim, or "None"]

### Options

**APPROVE** — findings.md is accepted as-is. Phase 3 passes.

Use when:
- No critical or high-severity findings exist
- Findings.md is sharp enough that `/create-tasks` can generate Phase 4's task list from it
- Any medium or low findings can be addressed in future work

**REQUEST_CHANGES** — findings.md needs editing. The review-fix step will be invoked.

Use when:
- Findings in findings.md are miscategorised and those miscategorisations would mislead Phase 4
- Citations are implausible in ways that would waste Phase 4's time
- The Cosmetic section is ungrouped and bloats findings.md
- Findings.md is under-specified for some drifts and Phase 4 cannot plan from them

Note: "Fix all" includes Low severity. For this phase specifically, "fix all" most often means "edit findings.md to re-categorise and re-group" — code changes are unlikely to be part of review-fix here.

**BLOCK** — critical issues force a stop. The cef-3-1 task is marked `failed`.

Use when:
- The review surfaced scope-containment evidence that the generator modified source code during the audit (`out-of-scope-validation` violation with committed evidence)
- Phase 1's `post_type` fix regressed — findings.md shows the array-to-scalar crash has returned
- The audit was blocked mid-flight (browser save crashed and the audit could not complete); cef-3-1 must be re-run after Phase 1 is re-opened

### Response format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a short rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix M1 and M3; skip L2")
- `BLOCK` — with an explanation of what must be resolved

---

## Decision 2: Lessons

Present the review's Lesson Recommendations section inline.

**Lesson recommendations from the review report:**

- [list each recommendation verbatim, or "None"]

For this phase specifically, likely lesson signals include: whether `out-of-scope-validation` held under the scope-containment check (reinforcement candidate, weight increase), whether a new lesson around "document-producing tasks need audit-mode framing" is warranted if the generator slipped into remediation mode.

For each recommendation, respond with:
- **Approve** — apply as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply

### Response format (Decision 2)

List each recommendation and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

Respond `No lesson recommendations — proceeding.` if the review surfaced none.

---

## Decision 3: Template catalogue

Present the review's Template Catalogue Recommendations section inline.

**Template catalogue recommendations from the review report:**

- [list each recommendation verbatim, or "None"]

A likely Phase-3 signal here: whether praxis should have a dedicated "audit" or "document-producing" generator template variant, or whether `generator/general.md` with Phase-3-style adaptations is good enough. If the review recommends adding one, the human's Decision 3 vote determines whether review-fix creates the new template.

For each recommendation, respond with:
- **Approve** — apply as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply

### Response format (Decision 3)

List each recommendation and your verdict:

```
T1: Approve
T2: Modify — scope to X only
T3: Skip
```

Respond `No template recommendations — proceeding.` if none surfaced.

---

## After all three decisions

Write the human-decision handoff to `.claude/specs/config-editor-fixes/tasks/cef-3-review/handoffs/human-decision-result.md` capturing the three verdicts with any rationale the human provided. The orchestrator then routes:

- Decision 1 `REQUEST_CHANGES` or `BLOCK` → triggers the review-fix step for code/document remediation.
- Decision 1 `APPROVE` → skips review-fix; documentation step runs next and records the clean pass.
- Decision 2 and 3 `Approve`/`Modify` entries → review-fix applies lesson/template changes inline regardless of Decision 1.

## Post-approval workflow reminder (Phase 3 specific)

When Decision 1 is `APPROVE`, the pipeline completes for Phase 3. **Before Phase 4 can begin, the human must run `/create-tasks` against `findings.md` to generate Phase 4's task list.** The orchestrator does not do this automatically — per the plan, Phase 4's tasks are intentionally deferred until the audit's findings are known. Surface this reminder to the human in the handoff so the manual step is not forgotten. Phrase it as a clear next-action note, not a footnote.

When Decision 1 is `REQUEST_CHANGES`, the `/create-tasks` step does not happen until review-fix and the subsequent documentation step complete with a passing status. A re-review is recommended after review-fix.

When Decision 1 is `BLOCK`, the cef-3-1 task is marked `failed` and Phase 4 cannot start. The human decides what to do about the blocker (re-open Phase 1, re-run cef-3-1, expand scope).
