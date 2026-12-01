# Human Decision — ftc-1-review: Phase 1 review (Coverage Table)

This step pauses the pipeline for human review of the `ftc-1-review` report at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-1-review.md` (or `phase-1-re-review.md` on a re-review pass). The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

This template adapts `templates/review/human-decision.md` for Phase 1 of the `field-type-coverage-audit` spec. Phase 1 is not a closure phase, so the Closure-Phase Sidebar from the base template is omitted.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from the review report's Section 1, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

If Appendix A (Coverage Table Reality-Audit) surfaced findings that map to Section 1 severities, those are included above. Specifically, the reviewer should highlight:

- Any row-count mismatch between the table and the `FieldType` union (Critical or High — the table's row contract is broken).
- Any missing "should be pro" annotation on the 11 misplaced premium handles (High — Phase 5's migration scope is read from this table).
- Any contradicted cell from the five-row spot-check (High — Phase 10 re-catches but at higher cost).
- Frontmatter shape drift, missing legend, missing "Known gaps" section, missing "How to update" section (Medium).
- Unchanged Assumption Validation Log row A5 still at `Pending` after clean pass (Medium — drives an Edit to `spec.md`, not a code change).

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards
- Appendix A's reality-audit found the table accurate against the codebase

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now (especially missing misplacement annotations or contradicted cells — these directly affect Phase 5's migration scope and Phase 10's audit close)
- Pattern inconsistencies need correction before they propagate (frontmatter shape drift compounds across the architecture-diagrams directory)
- The review identified issues that would compound in later phases (a wrong baseline costs the rest of the spec time)

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task (`ftc-1-1`) is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- The table's row count contradicts the FieldType union (the baseline is structurally wrong)
- Architectural problems undermine the spec's goals (e.g., the coverage table file is at the wrong path, or the frontmatter has the wrong spec name)
- Data loss risks or authentication bypass issues exist (inapplicable for a markdown deliverable, but listed for completeness)

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: add the missing 'should be pro' annotations on map and link, fix the global-section row's YAML-location cell")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

**Present lesson recommendations from the review report's Section 2 here:**

- [list each recommendation, or "None"]

For Phase 1 specifically, the candidate lesson recommendation surface is small (the only prescribed lesson was `two-pass-acceptance-audit`, and it has weight 3 with established precedent across multiple specs). Likely Section 2 outcomes:

- "No new lessons recommended" — common for a single-task phase with one well-established prescribed lesson.
- A weight adjustment to `two-pass-acceptance-audit` if Phase 1's application produced strong evidence in either direction (e.g., "increase to 4 — the dual-boundary application caught cell-content drift the single-boundary application would have missed").
- A new lesson candidate around hand-authored-reference-table-from-multi-source-walk discipline if Phase 1's authoring surfaced a pattern worth codifying for future similar tasks (e.g., Phase 10's re-walk, or a future spec authoring a different audit table).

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

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations.

**Present template catalogue recommendations from the review report's Section 3 here:**

- [list each recommendation, or "None"]

For Phase 1 specifically, the candidate template catalogue recommendation surface is bounded by what a single-task markdown-only phase can demonstrate. Likely Section 3 outcomes:

- A pattern observation that `generator/general.md`'s "Static context declined for canonical project files" guidance applies cleanly to multi-source-walk-into-single-markdown-artefact tasks (pattern observation rather than catalogue change).
- A recommendation to add a section to `generator/general.md` codifying the hand-authored-reference-table shape (if Phase 1 demonstrated the pattern strongly enough that a future generator should pre-pick the shape rather than re-derive it).
- An evaluator-template recommendation if Phase A's two-pass audit revealed a useful refinement worth adding to `evaluator/prompt-markdown-only.md` (e.g., a specific spot-check pattern for enumerable-contract markdown deliverables).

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

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation (in Phase 1's case, inline fixes to the coverage table file)
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

On APPROVE (Decision 1), the review-fix step is skipped and the documentation step records the clean pass.

On REQUEST_CHANGES (Decision 1) with successful review-fix, the documentation step records `status: passed`, advances `current_phase` from 1 to 2, and sets `next_task` to `ftc-2-1`.

On BLOCK (Decision 1), the documentation step records `status: failed` on `ftc-1-review` (and resets `ftc-1-1`'s status if the blocking finding originated there), with `current_phase` left at 1 pending human intervention.

---

(Closure-Phase Sidebar omitted — Phase 1 is not a closure phase. The spec's closure-phase live-verification gates apply at the full-spec review `ftc-review-full`, not here.)
