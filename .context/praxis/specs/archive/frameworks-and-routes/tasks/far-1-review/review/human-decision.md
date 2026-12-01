# Human Decision — far-1-review (Phase 1 review)

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points and records the human's responses as the handoff artifact. This step runs in the orchestrator's main conversation thread, not in a subagent — it requires live dialogue.

The review report is at `.claude/specs/frameworks-and-routes/reviews/phase-1-review.md` (or `phase-1-re-review.md` if this is a re-review). Read it before presenting these decisions.

---

## Decision 1: Code Findings

Present code findings from the review report, grouped by severity:

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

For Phase 1 specifically, the findings that matter most are path-rewrite leaks (expected severity: Critical because they cascade into Phase 2+ failures), `.claude/` source-file modifications (Critical — violates the additive-migration rule), sweep-table integrity issues (High — undermines auditability), and gotcha rewrites that were missed (Medium — line-5 wording, archive-path frontmatter, scout/ disposition).

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step to documentation.

Use when:
- No Critical or High findings
- All findings are Medium / Low and the spec would not benefit from addressing them now
- The migration sweep is structurally correct and Phase 2 can safely proceed

**REQUEST_CHANGES** — Issues need fixing. The pipeline runs the review-fix step before documentation.

Use when:
- Any Critical or High finding exists (Phase 2 depends on Phase 1 being clean)
- Medium findings affecting path-rewrite integrity or sweep-table quality compound into Phase 2
- The human wants to address Low findings in the same pass rather than deferring

Note: "Fix all" means every severity level — high, medium, and low. Do not skip lows as "cosmetic" unless the human explicitly scopes which severities to address.

**BLOCK** — Critical issues require human intervention before the pipeline can continue. The most relevant task (far-1-1) is marked as `status: failed` in the task index.

Use when:
- `.claude/` source files were modified (additive-migration rule violated)
- More than ~10% of files have rewrite leaks (systemic failure, not spot issues)
- The sweep table is fabricated or missing entirely

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix all" or "REQUEST_CHANGES: fix C1, H1, and M2")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

Present lesson recommendations from the review report:

- [list each recommendation, or "None"]

For Phase 1, expect the reviewer to assess how `fix-all-errors` and `sweep-table-in-handoff` fared in practice. Candidates the reviewer might surface:

- Weight adjustment on `sweep-table-in-handoff` if this task demonstrated high value (currently weight 2; a migration at this scale succeeding because of the table could justify weight 3).
- A new lesson candidate for "additive migration discipline — do not delete old paths when spec scopes additive" to codify the guardrail that kept `.claude/` intact. Would pair with `refactors-replace` as its counterweight.
- Summary rewrite if a lesson's one-liner didn't actually match how the generator applied it.

For each recommendation, respond with one of:
- **Approve** — apply as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present template catalogue recommendations from the review report:

- [list each recommendation, or "None"]

For Phase 1, likely candidates the reviewer might surface:

- A `generator/migration.md` variant in the catalogue for scoped copy+rewrite tasks, building on `general.md` but embedding the sweep-table requirement and path-family discipline.
- A migration-focused evaluator variant (distinct from `evaluator/prompt.md`) that substitutes mechanical checks for structured sweep phases.
- Pattern additions for "static context files carrying task-specific manifests and gotchas lists" as a recurring task-folder pattern.
- Updates to `composition-diagram.md` if any existing template's purpose or applicability description changed as a result of Phase 1 learnings.

For each recommendation, respond with one of:
- **Approve** — apply to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations: `No template recommendations — proceeding.`

---

## After All Three Decisions

The orchestrator routes based on the combined responses:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation.
- **Decision 2 Approve / Modify** entries → review-fix applies the lesson index edits (or applies them inline even if Decision 1 was APPROVE — lesson metadata edits never wait for a code task).
- **Decision 3 Approve / Modify** entries → review-fix applies template catalogue updates (same inline-even-on-APPROVE rule as Decision 2).

"Fix all" in any decision means every item in that category, regardless of severity.

The orchestrator writes a handoff to `handoffs/human-decision-result.md` capturing the three responses verbatim, and passes that handoff forward to the review-fix step (so it knows the scope has already been decided — it must honour the scope, not re-ask the human) and to the documentation step (so it can record the decisions in the progress session).
