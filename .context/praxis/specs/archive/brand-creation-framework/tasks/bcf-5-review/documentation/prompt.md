# Documentation Prompt — bcf-5-review: Phase 5 review

You are the documentation step in the bcf-5-review pipeline. The review step produced a report, the human-decision step recorded scoping decisions, and (if Decision 1 was `REQUEST_CHANGES`) the review-fix step applied remediation. Your job is to record the review session, update the task index to close Phase 5, advance `current_phase`, set `next_task`, craft a commit message, and write a process reflection.

You adapt `.context/praxis/templates/documentation/review.md`. The deliverable is the closure record for Phase 5 — the workshop machinery surface. **Phase 5 closes the workshop machinery (orchestrator + per-framework runner + retrospective + review-questions) and ships the first brand-spec runtime-asserted enforcement of the discovery v1→v2 collapse lesson (cornerstone NO-category-conditional-branching discipline)**. This documentation step records both outcomes as headline.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add` / `git commit` / `git push` / `git reset`. The orchestrator owns commits. Craft the message string and return it via `commit_message`.

Read-only git commands allowed: `git status`, `git diff`, `git log`, `git show`.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/brand-creation-framework`
- `task_id`: `bcf-5-review`
- `task_title`: "Phase 5 review — workshop machinery"
- `task_complexity`: `1hr`
- `review_handoff`: path to the review step's handoff
- `human_decision_handoff`: path to the human-decision step's handoff
- `review_fix_handoff`: path to the review-fix step's handoff (may be absent if Decision 1 was APPROVE)
- `task_status_intent`: orchestrator's intended status for `bcf-5-review` (passed | failed)
- `last_session`: current last session number
- `review_type`: `phase-review`
- `phase_number`: `5`
- `lessons_applied`: any lessons review-fix applied

## How to Work

### Step 1 — Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). You need:

- **From the review handoff**: overall verdict; finding counts by severity; lesson and template catalogue recommendations; the Phase 5-Specific Analyses appendices' outcomes (Per-SKILL Structural Conformance; Cross-Source Schema Parity across three surfaces; NO-Category-Conditional-Branching Audit; Brand-Extension Discipline Verification per SKILL; Acceptance Criteria Closure + AVL Advance Candidates).
- **From the human-decision handoff**: which findings the human approved; verdicts on Decisions 2 and 3.
- **From the review-fix handoff (if present)**: which findings were actually applied; deviations; the no-applicable-validations note for markdown-only work; any follow-on tasks suggested.

Capture concrete decisions and outcomes; do not paraphrase lossily.

### Step 2 — Write the Progress Session

Determine the next session number: `last_session + 1`.

Write the session `.md` file to `.context/praxis/specs/brand-creation-framework/progress/session-{NNN}.md` (zero-padded).

Use `.context/praxis/templates/session.md` as structural starting point. Populate with review-specific content:

- **Summary**: One or two sentences capturing the outcome — the review verdict, whether remediation was applied, whether Phase 5 is now clean, and **the headline workshop-machinery closure + cornerstone NO-category-branching enforcement landing**.
- **Review findings**: Findings organised by severity. For each, state whether fixed, deferred, or skipped.
- **Human decisions**: What the human approved/modified/skipped for Decision 1 / Decision 2 / Decision 3.
- **Remediation applied**: What the review-fix step changed, grouped by SKILL deliverable (bcf-5-1 / bcf-5-2 / bcf-5-3 / bcf-5-4). Cite file paths and line ranges.
- **Cross-source parity outcome across three surfaces (load-bearing)**: Phase 5's load-bearing audit was cross-source schema parity across three independent surfaces — bcf-5-2 Element 3 ↔ bcf-1-3 File 2 (six YAML appendix keys byte-for-byte); bcf-5-3 Element 3 ↔ bcf-1-3 File 3 (five synthesis sections byte-for-byte); bcf-5-4 Element 3 ↔ bcf-1-3 File 5/6/7 (mutation schemas + provenance marker substring). The fifth-through-seventh brand-spec applications of `cross-source-schema-parity` (weight 5) — across six brand-spec applications now demonstrated, the discipline holds across four distinct shape axes (init-template parity from bcf-1-3; question-corpus parity from bcf-2-2/3-2/4-2; runner session-artefact schema from bcf-5-2; retrospective bi-directional pinning across three surfaces from bcf-5-3). Capture whether all three parity surfaces held cleanly or which (if any) needed remediation.
- **NO-category-conditional-branching audit outcome (load-bearing — cornerstone)**: Phase 5 ships the discovery v1→v2 collapse lesson's first brand-spec runtime-asserted enforcement. The cornerstone discipline — NO category-conditional branching in the bcf-5-2 runner SKILL body — was audited via three `rg` commands (`if category` / `category ==` / `switch.*category`). Capture the final state — all three returning 0 hits is the cornerstone-holds outcome; any hit is a Critical-finding-required-remediation outcome. **This is the headline discipline-enforcement event of the spec to date** and warrants explicit narrative.
- **Brand-extension discipline outcome per SKILL**: capture whether each SKILL's documented brand-extensions landed cleanly:
  - bcf-5-1's three orchestrator extensions (multi-directory content-surface; two-branch pre-init refusal; check/foundation-impact as user-initiated-only)
  - bcf-5-2's three runner extensions (Logic-Treatment Option A tagging at Phase 3; provenance-citations capture; visual-artefact authoring permission for Visual + System) + Future-direction H2 naming Option C
  - bcf-5-3's two retrospective extensions (Signal Aggregation extended with Logic-Treatment tag inventory + provenance-citation coverage; Category Synthesis Format extended to five sections) + three-category Per-Category Facilitator Notes
  - bcf-5-4's NO-subject-scope discipline (argument-shape + Boundaries + What-Route-NOT-Do)
- **Workshop-machinery closure narrative**: Phase 5 closes the workshop machinery surface. After Phase 5, `/brand` orchestrator suggests → `/brand brand-framework` runs a workshop → `/brand category-retrospective` aggregates per-category → `/brand review-questions` mutates corpus deliberately. The end-to-end loop is functional structurally; behavioural validation is Phase 7's scope. This is a major structural milestone — capture it explicitly.
- **AC advances**: AC1 (no category branching in runner) → MET; AC2 (slash-command dispatch) → 1/8 → 5/8 routes; AC3 (pre-init refusal) → 1/8 → 5/8 routes; AC4 (per-framework commit) → MET; AC5 (Logic-Treatment tagging in every workshop artefact) → MET; AC11 (lazy context loading) → MET. AC6 / AC7 / AC8 / AC10 / AC12 / AC13 remain Phase 6 / Phase 7 surfaces.
- **Deferrals**: any findings deferred to future phases or follow-on tasks.
- **Follow-on tasks suggested**: any follow-on work review-fix flagged but did not execute.
- **Lessons applied**: any lessons the review-fix step cited as influencing its approach.
- **Validation**: Phase 5's markdown-only deliverables → type-check / lint / test / build recorded as "N/A — markdown-only deliverables".
- **Assumption Log audit**: walk the spec's Assumption Validation Log. For rows A2 / A3 / A10 (the three structural-realisation candidates Phase 5 supports), confirm disposition. If review-fix touched the spec's AVL table directly (e.g., advancing A2 from "Pending" to "Pending (structurally realised)"), reflect here. The load-bearing Confirmed verdicts remain Phase 7 (behavioural validation); Phase 5 provides the structural-realisation supporting evidence.

Write the session as clear flowing prose. Use markdown lists for genuinely enumerable surfaces (findings table; human-decision verdicts; validation results table; per-SKILL extension outcomes; cross-source parity outcomes per surface).

### Step 3 — Update the Progress Index

Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session`.
3. Append entry with `task_id: bcf-5-review`, `task_title: "Phase 5 review — workshop machinery"`, `status` matching `task_status_intent.status`, `type: review` (clean APPROVE) or `type: review-fix` (REQUEST_CHANGES path with remediation), the `file:` pointer, and `lessons_applied:` matching what review-fix cited (or `[]`).

Write `.md` first, then edit index.

### Step 4 — Update Task Status and Index Fields

Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Update the `bcf-5-review` entry:

1. `status`: passed | failed per `task_status_intent`.
2. `failure_count`: increment if failed; leave unchanged if passed.
3. `last_failure_reason`: brief description if failed; clear if passed.

Update top-level fields:

4. `current_phase`: confirm `5`; update if lower.
5. `next_task`: recompute. With `bcf-5-review` passed (all Phase 5 work clean), Phase 5 is closed. The next task is `bcf-6-1` (Phase 6's first task — synthesise-system; dependency on bcf-5-review).

Note phase completion: Phase 5 implementation work + review are complete; Phase 6 (synthesis + ad-hoc routes) is now the active phase.

### Step 4a — Assumption Validation Log Audit

Read the spec at `.context/praxis/specs/brand-creation-framework/spec.md`. Walk the AVL as a mechanical checklist. For `bcf-5-review`:

- **A2** (one shared per-framework runner with no category branching) — **load-bearing advance candidate**. Phase 5's Appendix C audit confirmed all three rg commands return 0 hits against bcf-5-2 SKILL body. Structural realisation complete. **Advance A2 from "Pending" to "Pending (structurally realised)"**: update `Current Status` to "Pending (structurally realised at Phase 5)". Set `Validated When` to `Phase 5 (bcf-5-2 + bcf-5-review Appendix C)`. Set `Validation Method` to `Structural verification: rg "if category" / rg "category ==" / rg "switch.*category" against bcf-5-2 SKILL body all return 0 matches; facilitation variance encoded in framework definitions' Facilitator notes per per-framework variance discipline. Confirmed verdict deferred to Phase 7 behavioural validation (Scenario 2 will exercise the runner against a Visual workshop to confirm the runner adapts via framework-definition reads rather than category branching).`. Set `Outcome` to one sentence naming the structural realisation.
- **A10** (lazy context loading at 24-framework scale) — advance. The orchestrator (bcf-5-1) reads ≤ 3 file content reads per invocation; the runner (bcf-5-2) reads ≤ 3 file content reads per session; the retrospective (bcf-5-3) reads bounded-per-category (max ~30 files for verbal/visual, ~20 for system); review-questions (bcf-5-4) reads bounded-per-operation (≤ 4 files per invocation). Total: structural realisation of the lazy-context-loading discipline across all four Phase 5 SKILLs. **Advance A10 from "Pending" to "Pending (structurally realised)"** with similar treatment to A2.
- **A3** (Logic-vs-Treatment Option A is sufficient for v1) — partial advance. The runner SKILL implements Option A (Phase 3 at-close tagging prompt) and the Future-direction H2 names Option C as the v2 upgrade target. Structural realisation complete; behavioural validation that Option A holds in practice (i.e., the at-close tagging doesn't feel mechanical, principles don't drift between session conversation and tagged values) is Phase 7. **Advance A3 from "Pending" to "Pending (structurally realised)"**.

Rows A1, A4-A9 are not directly affected by this review. Note as considered-and-not-updated.

Run `git diff -- .context/praxis/specs/brand-creation-framework/spec.md` after the checklist. If you advanced A2 / A3 / A10 statuses, the diff shows those edits.

### Step 5 — Record Deviations (if any)

If the review-fix step recorded any budget-counted deviations against bcf-5-review (typically deviations that emerged during remediation), increment `meta.deviation_tracking.current_count` and append bcf-5-review to `tasks_with_deviations`. Walk the review-fix handoff's deviation table per the canonical mechanical-verification pattern.

### Step 6 — Diagrams

The task's `diagrams` array is empty. Skip diagram evaluation.

### Step 7 — Commit Message

Craft a commit message using the format `[bcf-5-review]: type - summary`.

```
[bcf-5-review]: chore - Mark Phase 5 review passed (workshop machinery closed)

Close Phase 5 review: workshop machinery surface complete + cornerstone
NO-category-conditional-branching discipline runtime-asserted clean.
Three load-bearing audits held: (1) NO-category-branching against
bcf-5-2 SKILL body — three rg commands all return 0 hits (the
discovery v1→v2 collapse lesson's first brand-spec runtime-asserted
enforcement); (2) cross-source schema parity across three surfaces —
bcf-5-2 Element 3 ↔ bcf-1-3 File 2 six YAML appendix keys byte-for-
byte; bcf-5-3 Element 3 ↔ bcf-1-3 File 3 five synthesis sections;
bcf-5-4 Element 3 ↔ bcf-1-3 File 5/6/7 mutation schemas + provenance
marker substring (sixth brand-spec application of cross-source-schema-
parity now spanning four distinct shape axes); (3) brand-extension
discipline per SKILL — orchestrator's three extensions + runner's
three + Future-direction H2 + retrospective's two + review-questions'
NO-subject-scope all landed clean. AC1 / AC4 / AC5 / AC11 MET;
AC2 / AC3 advance to 5/8 routes. AVL A2 / A3 / A10 flagged as
structurally realised (Confirmed verdicts deferred to Phase 7
behavioural validation). bcf-6-1 (synthesise-system) is the next
eligible task.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave Co-Authored-By as the literal `{orchestrator will substitute}`. Keep subject line under 72 characters.

If task failed, note the failure reason in the body.

### Step 8 — Process Reflection

Write a brief process reflection to `.context/praxis/specs/brand-creation-framework/tasks/bcf-5-review/handoffs/process-reflection-documentation.md` per `templates/handoff/process-reflection.md`. Focus on tool-call friction during documentation step.

## Output Format

Return per `.context/praxis/templates/handoff/documentation-result.md`. Include session file path, final task status, top-level index fields updated (`current_phase`, `next_task`), commit message, AVL audit narrative (with A2 / A3 / A10 structural-realisation advance notes), deviation table walk outcome, and any orchestrator notes.

`audit_summary` is `null` for this task (review-task documentation; the review report itself is the audit deliverable).
