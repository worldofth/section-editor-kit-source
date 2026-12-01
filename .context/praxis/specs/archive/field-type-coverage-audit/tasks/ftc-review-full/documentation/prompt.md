# Documentation Prompt — ftc-review-full

You are the documentation step for `ftc-review-full`. The review step produced a full-spec review report; the human-decision step recorded the human's decisions across all three gates plus the Closure-Phase Sidebar resolution; the review-fix step (if it ran) applied remediation. Your job is to write the session, update indexes, evaluate diagrams, craft a commit message, and write a process reflection.

This task is a review-documentation task. Follow `.context/praxis/templates/documentation/review.md` as your structural reference; this prompt names the field-type-coverage-audit-specific overrides.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run state-changing git commands. The orchestrator handles the commit step after you return your handoff. Read-only git commands (`git status`, `git diff`, `git log`, `git show`) are allowed.

Working directory: `/data/projects/wp-component-editor/`

## Context

The orchestrator passes:

- `spec_path`: `.context/praxis/specs/field-type-coverage-audit`
- `task_id`: `ftc-review-full`
- `task_title`: "Full-spec review — field-type-coverage-audit"
- `review_handoff`: path to `handoffs/review-result.md` (the full-spec review report at `.context/praxis/specs/field-type-coverage-audit/reviews/full-spec-review.md` is the canonical location; the per-task handoff file is the dual-write target)
- `human_decision_handoff`: path to `handoffs/human-decision-result.md`
- `review_fix_handoff`: path to `handoffs/review-fix-result.md` (present if review-fix ran)
- `task_status_intent`: `passed` for APPROVE / successful REQUEST_CHANGES remediation; `failed` for BLOCK / unresolved REQUEST_CHANGES
- `last_session`: current last session number
- `review_type`: `full-spec-review`
- `phase_number`: 999

## Step 1 — Read Prior Handoffs

Read the review handoff (the full-spec review report), the human-decision handoff, and (if present) the review-fix handoff. Extract:

- Review verdict (APPROVE / REQUEST_CHANGES / BLOCK)
- Finding counts by severity from Section 1
- Lesson recommendations from Section 2 (Approve / Modify / Skip per recommendation per human-decision)
- Template catalogue recommendations from Section 3 (Approve / Modify / Skip per recommendation per human-decision)
- Each appendix's outcome (A Dual-Write Sweep: 11 OK or any MISSING; B End-to-End Data Flow: producer/consumer pairs verified; C Cross-Phase Remediation Audit: Phase 7.5 reclassification + Phase 4 spec.md A3 update intact; D A1–A7 Closure: per-row final state; E Cross-Phase Lesson Application: load-bearing-lesson application outcomes; F Template Catalogue Evolution Sweep: per-improvement landing verification; G Deferred Findings Carryforward Audit: per-carryforward verdict)
- Closure-Phase Sidebar outcome: (a) live verification ran with outcome / (b) waiver with rationale / (c) BLOCK
- Human's three decisions verbatim
- Review-fix scope: which findings actually fixed inline, which deferred to follow-on-spec, any follow-on tasks created

Do not paraphrase these documents into a lossy summary. The session entry should capture the concrete decisions and outcomes, including severity counts, the sidebar resolution, and per-appendix outcomes.

## Step 2 — Write the Progress Session File

Determine the next session number: `last_session + 1`. Write `progress/session-{NNN}.md` (zero-padded to 3 digits) using `.context/praxis/templates/session.md` as the structural template.

Required sections for this full-spec review session:

- **Summary**: One or two sentences. Include: the full-spec review verdict, the human's Decision 1 outcome, the Closure-Phase Sidebar resolution (one of: live verification ran and passed / live verification ran and surfaced X / waiver with rationale / BLOCK), whether review-fix ran, and whether the spec is now ready for `ftc-final` (typically yes — full-spec review pass moves `next_task` to `ftc-final`).
- **Review findings**: Organize by severity as they appeared in the full-spec review report. State for each finding whether it was fixed inline, deferred to follow-on-spec, or skipped. Cite the human-decision rationale for any deferrals or skips.
- **Human decisions**: List Decision 1, Decision 2, Decision 3 outcomes verbatim from the human-decision handoff. Include the Closure-Phase Sidebar resolution verbatim.
- **Appendix outcomes**: Brief paragraph or table per appendix (A through G) summarizing the outcome. Particular emphasis on Appendix D (A1–A7 closure state) — this is the spec's contract verification — and Appendix G (deferred findings carryforward) — this is the audit-trail closure check.
- **Remediation applied**: What review-fix actually changed (spec.md A-row updates, AC prose tweaks, coverage-table/prevention-diagram touches, template-catalogue edits, lesson-index edits, phase-review file propagation). Cite specific file paths.
- **Deferrals and follow-on-spec recommendations**: Any findings deferred to future-spec scope; the landing place named (project-plan.md note / next create-spec invocation / etc.).
- **Lessons applied**: Lessons cited by review-fix as influencing its approach.
- **Validation**: For full-spec review, this is "N/A — markdown/YAML deliverable; validations array is empty" unless review-fix triggered substantive code changes whose validations did run.
- **Spec retrospective (brief)**: One paragraph reflecting on the spec's arc — 10 phases, 28 tasks, ~24 sessions, the 4 substantive gaps closed (coverage table + prevention diagram; field-type JSON schema + loader admin-notice surfacing; free/pro YAML migration + global-section close + Phase 7.5 reclassification; dropdown UX fix + kitchen-sink + spot-check). Note the spec's notable disciplines: `discovery-first-scope-expansion-vs-phase-boundary-deferral` across Phases 3/4/9 (3 substantive in-scope fixes); `live-user-reproductions-belong-to-agent-browser-not-playwright` as the browser-gate across Phases 5/6/7/7.5; the canonical instances driving template-catalogue improvements (Phase 4 → Step-3a `git diff -- spec.md` rule; Phase 8 → create-next-tasks path-reference-verification preflight rule). Keep brief; the `ftc-final` documentation step does NOT redo this retrospective.

Write as flowing prose with complete sentences. Use markdown for inline code references, code blocks, and simple headings. Tables are acceptable where genuinely clearer (e.g., the appendix outcome table, the human-decisions table).

## Step 3 — Update the Progress Index

Read `progress/index.yaml`, Edit per `documentation/review.md` Step 3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ftc-review-full
    task_title: "Full-spec review — field-type-coverage-audit"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [<lesson-ids review-fix cited>]
```

Choose `type`:
- `review` for clean APPROVE (no review-fix wave)
- `review-fix` when review-fix ran (most common for REQUEST_CHANGES)

Write the `.md` file before editing the index.

## Step 4 — Update Task Status and Top-Level Index Fields

Read `tasks/index.yaml`. Update:

- **`ftc-review-full.status`**: per `task_status_intent`
- **`ftc-review-full.failure_count`**: increment if failed; unchanged if passed
- **`ftc-review-full.last_failure_reason`**: brief reason if failed; clear if passed
- **`ftc-review-full.lessons`**: append any lesson IDs that review-fix cited as applied

Top-level:

- **`current_phase`**: already 999 (advanced by ftc-10-review's documentation step). Confirm and leave unchanged.
- **`next_task`**: recompute per the priority order. If the full-spec review passed, `next_task` becomes `ftc-final` (the spec-closure task, dependent on `ftc-review-full`). If the full-spec review failed with no retry path, set `next_task` to `null` and flag for human intervention. If a Critical finding created a follow-on task (e.g., `ftc-9.5-1`), that retry task becomes `next_task`.

### Step 4a — Assumption Validation Log Audit (load-bearing for closure)

The spec.md Assumption Validation Log table A1–A7 should be ALL CLOSED (Confirmed / Invalidated / Refined) by the time this task closes. The full-spec review's Appendix D walks the rows; this step's audit is the final sanity sweep.

Walk each row:

1. Read the row's `Current Status`. Any `Pending` or `Assumed` is a documentation gap.
2. If the review-fix step already updated a row, verify the edit landed via `git diff -- .context/praxis/specs/field-type-coverage-audit/spec.md` per the Step-3a verification rule from `templates/documentation/standard.md`. The diff MUST show concrete changes to the row(s) named.
3. If a row is still Pending and the review-fix step did NOT update it (Appendix D's evidence may have been insufficient or the human chose to defer), record the rationale in the documentation result handoff under "Assumption Log audit": which rows were considered, which were updated, which were left as-is, and why.

This is the spec's last opportunity to close the A1–A7 log. `ftc-final`'s documentation step has a fallback audit but should not need it.

## Step 5 — Evaluate Diagrams

The full-spec review-fix may have touched `field-type-coverage.md` or `field-type-addition-surface.md`. Inspect the review-fix handoff's file list:

- If `field-type-coverage.md` was touched (e.g., a stale cell value corrected at full-spec close), confirm the touch is consistent with the Phase 10 closure state.
- If `field-type-addition-surface.md` was touched, confirm the touch is bounded (a targeted touchpoint update, not a rewrite).

Neither diagram needs a `/mermaid-diagram` flag — they ARE the deliverables of the spec, not external diagrams that drift independently. If neither was touched, record "no diagrams affected" in the documentation handoff.

## Step 6 — Craft the Commit Message

Full-spec review commit format depends on outcome:

**APPROVE without review-fix** (the review report is the only deliverable):

```
[ftc-review-full]: chore - Mark full-spec review passed (clean), record session-NNN

Close out ftc-review-full after the field-type-coverage-audit full-spec review
report landed cleanly with no findings requiring remediation. Update the task
index to status=passed, advance next_task to ftc-final, and register a
session-NNN progress entry covering the review verdict, the seven Phase 999-
specific appendix outcomes (A Dual-Write 11/11 OK; B End-to-End Data Flow
trace clean; C Cross-Phase Remediation intact; D A1-A7 all Confirmed; E
Cross-Phase Lesson Application clean; F Template Catalogue Evolution stuck;
G Deferred Findings Carryforward closed), the Closure-Phase Sidebar
resolution (live verification ran / waived / outcome), and the spec-closure
readiness narrative.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

**REQUEST_CHANGES with review-fix wave** (review-fix already committed its changes):

```
[ftc-review-full]: chore - Mark full-spec review passed, record session-NNN

Close out ftc-review-full after the review-fix wave addressed the approved
findings. Update the task index to status=passed with the applied lessons,
advance next_task to ftc-final, and register a session-NNN progress entry
covering the review verdict, human decisions across all three gates plus
the Closure-Phase Sidebar resolution, the seven Phase 999-specific appendix
outcomes, and the remediation scope landed.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

**BLOCK** (spec cannot close; predecessor needs retry or human intervention):

```
[ftc-review-full]: chore - Mark full-spec review failed (blocked), record session-NNN

ftc-review-full surfaced a Critical finding requiring back-to-Phase-N retry
or human intervention before the field-type-coverage-audit spec can close.
The relevant predecessor (ftc-N-M) has been marked failed; next_task remains
appropriately routed pending the retry. Register a session-NNN progress
entry covering the verdict, the blocking finding, and the retry scope.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the `Co-Authored-By` line as the literal placeholder. Keep the first line under 72 characters.

Tune the prose to match what the review report and review-fix handoff actually recorded. The commit message is the audit trail's last word for the full-spec review; spend the words on what closed or what remains.

## Step 7 — Write Process Reflection

Write `handoffs/process-reflection-documentation.md` per the standard process-reflection format. Focus on tool-call friction patterns: handoff parsing across three decision gates + sidebar, multi-appendix outcome aggregation, spec.md A-row final audit sweep, progress-index final-session sequencing (write file first, then edit index), commit-message prose-density vs word-count trade-off. Do NOT describe what was documented (the documentation result handoff covers that).

## Output Format

Return your results using the documentation-result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- Session file path
- Final task status (`passed` expected for APPROVE / successful REQUEST_CHANGES; `failed` for BLOCK)
- Top-level index updates (current_phase confirmed 999; next_task → ftc-final or null or retry-task-id)
- Commit message (per the appropriate variant above)
- Follow-on tasks created (if any, with task IDs)
- Follow-on-spec deferrals (with landing place named)
- Closure-Phase Sidebar outcome carried from human-decision handoff
- Re-review recommendation (typically NO for full-spec review — the next gate is `ftc-final` spec closure, not a re-review of the full-spec review itself)
- `audit_summary: null` (this is a review task; the audit-summary block is for round-trip audit tasks)
