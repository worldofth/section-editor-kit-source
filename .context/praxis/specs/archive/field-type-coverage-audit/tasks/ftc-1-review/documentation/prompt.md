# Documentation — ftc-1-review: Phase 1 review (Coverage Table)

You are the documentation step in the `ftc-1-review` review task pipeline. The review step has produced a review report, the human-decision step has recorded the human's decisions, and (if `REQUEST_CHANGES` was chosen) the review-fix step has applied remediation. This prompt adapts `templates/documentation/review.md` for Phase 1 of the `field-type-coverage-audit` spec.

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run git commands (no `git add`, `git commit`, `git push`, etc.) — the orchestrator handles all commits after the documentation step returns.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/field-type-coverage-audit`
- `task_id`: `ftc-1-review`
- `task_title`: "Phase 1 review — Coverage table"
- `task_complexity`: `1hr`
- `review_handoff`: path to the review step's handoff at `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-1-review/handoffs/review-result-*.md` (latest iteration)
- `human_decision_handoff`: path to the human-decision step's handoff at `.../handoffs/human-decision-result-*.md`
- `review_fix_handoff`: path to the review-fix step's handoff at `.../handoffs/review-fix-result-*.md` if that step ran (may be absent or null for APPROVE path)
- `task_status_intent`: the orchestrator's intended task status for this review task. For Phase 1, the expected mappings are:
  - `status: passed` on Decision 1 APPROVE
  - `status: passed` on Decision 1 REQUEST_CHANGES with successful review-fix completion
  - `status: failed` on Decision 1 BLOCK or REQUEST_CHANGES with unresolved findings
- `last_session`: the current last session number from `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`
- `review_type`: `phase-review`
- `phase_number`: 1
- `lessons_applied`: any lessons the review-fix step cited as applied during remediation

## Context Loading Procedure

Before starting Step 1 below, load the following files in this order:

1. **Review report** at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-1-review.md` (or `phase-1-re-review.md` on a re-review pass). This is the canonical record of what the AI review found.

2. **The four prior step handoffs** in this task folder, latest iteration only:
   - `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-1-review/handoffs/review-result-*.md`
   - `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-1-review/handoffs/human-decision-result-*.md`
   - `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-1-review/handoffs/review-fix-result-*.md` (only if the review-fix step ran)

3. **The current state of indexes you will edit**:
   - `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml` — to determine `last_session + 1`
   - `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml` — to update `ftc-1-review`'s status, `current_phase`, and `next_task`
   - `.context/praxis/specs/field-type-coverage-audit/spec.md`'s Assumption Validation Log section — if any row was updated by the review-fix step and not yet committed, read the current state so your session prose reflects the actual state

4. **The session template** at `.context/praxis/templates/session.md` for the session file's structural shape.

5. **The deliverable file** at `.context/praxis/diagrams/architecture/field-type-coverage.md` — to confirm the review-fix step's edits (if any) landed and to anchor the session's "Remediation applied" prose in the actual file state.

This Context Loading section parallels the review prompt's "Context Loading Procedure" so the same audit-trail discipline applies at both ends of the pipeline. Do not start Step 1 before completing these reads.

## How to Work

### Step 1: Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). Extract the following facts to write a meaningful session entry:

- **From the review handoff**: overall verdict (APPROVE / REQUEST_CHANGES / BLOCK recommendation), finding counts by severity (Critical / High / Medium / Low), any Section 2 (Lesson Recommendations) and Section 3 (Template Catalogue Recommendations) entries, and Appendix A's reality-audit outcomes (especially the row count, misplacement-annotation count, and global-section row presence).
- **From the human-decision handoff**: Decision 1 verdict (APPROVE / REQUEST_CHANGES / BLOCK) and any specifically-scoped finding IDs. Decision 2 per-recommendation verdicts (Approve / Modify / Skip). Decision 3 per-recommendation verdicts.
- **From the review-fix handoff (if present)**: which findings were actually fixed, which were deferred (and why), what lesson and template catalogue changes landed, validation results, whether the fix surfaced a Pass 2 re-check, and any follow-on tasks the review-fix step flagged.

Do not paraphrase these documents into a lossy summary. Capture concrete decisions and outcomes, including severity counts, deferred items, and lesson/template changes applied.

### Step 2: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session file to `.context/praxis/specs/field-type-coverage-audit/progress/session-{NNN}.md` where `{NNN}` is zero-padded to 3 digits.

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use the structural shape from `.context/praxis/templates/session.md`, but populate it with review-specific content. Required sections for this review session:

- **Summary**: One or two sentences capturing the outcome. Include the review verdict (APPROVE / REQUEST_CHANGES → fixed / BLOCK), whether remediation was applied, and whether Phase 1 is now clean.
- **Review findings**: Organize findings by severity as they appeared in the review report. For each, state whether it was fixed, deferred, or skipped, and the reason for any deferral or skip.
- **Appendix A outcomes**: name the row count the appendix verified, the misplacement-annotation count (expected ≥11), the global-section row's status, and the five-row spot-check results.
- **Human decisions**: what the human approved/modified/skipped for code findings (Decision 1), lesson recommendations (Decision 2), and template catalogue updates (Decision 3).
- **Remediation applied**: what the review-fix step actually changed, grouped by area (coverage table edits, lessons index edits, template catalogue edits, spec.md Assumption Validation Log edits). Cite specific file paths and changes.
- **Deferrals**: any findings deferred to future phases or follow-on tasks. State clearly where the deferral is recorded.
- **Lessons applied**: any lessons the review-fix step cited as influencing its approach.
- **Validation**: confirm `npm run type-check`, `npm run lint`, `npm run test --`, and `npm run build` remain at Phase 1 baseline (Phase 1 modifies no source code, so all four should be unchanged).

Write the session as clear flowing prose with complete sentences. Use markdown for inline code references, code blocks, and simple headings. A findings table with severity columns is acceptable where genuinely clearer than prose.

### Step 3: Update the Progress Index

Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ftc-1-review
    task_title: "Phase 1 review — Coverage table"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

Choose `type` based on what happened:
- `review` for clean APPROVE outcomes where no remediation was needed.
- `review-fix` when the review-fix step ran (most common for REQUEST_CHANGES).

Two-step order: write the `.md` file first, then Edit the index. The index must never reference a non-existent file.

`lessons_applied` reflects what the review-fix step cited as applied (empty `[]` if no review-fix ran or no lessons cited).

### Step 4: Update Task Status and Index Fields

Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. You own the following fields:

**Task-level fields** (find the entry whose `id` is `ftc-1-review`):

1. **status**: Set based on `task_status_intent.status`:
   - `passed` for APPROVE or successful REQUEST_CHANGES remediation
   - `failed` for BLOCK or unresolved REQUEST_CHANGES
2. **failure_count**: If `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: If `failed`, write a brief reason (e.g., "Critical finding C1: coverage-table row count contradicts FieldType union, unresolved after review-fix iter-1"). If `passed`, clear to empty.
4. **lessons** (on the task entry): Append any lesson IDs the review-fix step cited as applied. Reflects what actually influenced the work.

**Top-level index fields**:

5. **current_phase**: On APPROVE or successful REQUEST_CHANGES, advance from 1 to 2 (Phase 1 is closing; Phase 2 is next). On BLOCK, leave at 1 (Phase 1 not closed pending human intervention).

6. **next_task**: Recompute using the priority order:
   - (a) Retry candidates (failed with failure_count < 3), by phase then position.
   - (b) Next pending task whose dependencies are all `passed` or `superseded`, by phase then position.
   - If none remain, `null`.

   On APPROVE / successful REQUEST_CHANGES, `next_task` should be `ftc-2-1` (Phase 2's first task; depends on `ftc-1-1` which is now passed). On BLOCK, `next_task` stays at `ftc-1-1` (which the BLOCK reverted to failed for human intervention) or `null` if `ftc-1-1`'s failure_count >= 3.

### Step 5: Evaluate Diagrams (Conditional)

The review-fix step (if it ran) may have edited `.context/praxis/diagrams/architecture/field-type-coverage.md` directly. The file's frontmatter `updated:` field and `changelog` entries should reflect the review-fix work — the review-fix prompt instructs the agent to bump these in lockstep with cell edits.

If the review-fix step did not run (APPROVE path), no diagram-update invocation is needed.

If the review-fix step DID run and made significant changes (cell corrections, new annotations, frontmatter shape correction), the diagram has been updated by the review-fix agent already; no separate `/mermaid-diagram update` invocation is needed (the coverage table is a `type: reference` diagram, not a mermaid flowchart, so the `/mermaid-diagram` slash command is the wrong tool here — `Edit` against the markdown was the right tool, and the review-fix step used it).

Record in the documentation handoff: "Diagram update was handled inline by review-fix Edit operations against the markdown file; `/mermaid-diagram` not applicable for `type: reference` diagrams."

### Step 6: Craft the Commit Message

The review-fix step (if it ran) may have committed its changes already as one or more wave commits before this documentation step runs. In that case, your commit covers only the documentation artefacts: the new session file, the updated progress index, the updated task index, the handoff artefacts, and (if still uncommitted) the review report. Do NOT re-commit code changes already in the history.

Use the format `[ftc-1-review]: chore - Mark Phase 1 review {passed|failed}, record session-NNN`:

For APPROVE outcomes (clean pass, no review-fix):

```
[ftc-1-review]: chore - Mark Phase 1 review passed (clean), record session-NNN

Close out the ftc-1-review task. Reviewer's Appendix A reality-audit
confirmed the coverage table's 43 rows match the FieldType union, the
11 misplaced-premium-YAMLs annotations are present, and the
global-section gap is flagged. Advance current_phase to 2 and next_task
to ftc-2-1 (prevention diagram authoring).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For REQUEST_CHANGES outcomes with successful review-fix:

```
[ftc-1-review]: chore - Mark Phase 1 review passed (after review-fix), record session-NNN

Close out the ftc-1-review task now that the review-fix wave has
landed. Update the task index to status=passed with the applied
lessons, advance current_phase to 2 and next_task to ftc-2-1, and
register a session-NNN progress entry covering the review verdict,
human decisions, and remediation scope.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For BLOCK outcomes:

```
[ftc-1-review]: chore - Mark Phase 1 review failed (blocked), record session-NNN

Phase 1 review surfaced a blocking finding (cite the C-{n} finding).
Mark ftc-1-review as failed and revert ftc-1-1 to failed status pending
human intervention. current_phase stays at 1; next_task left at
{ftc-1-1 or null per priority order}.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`. Keep the first line under 72 characters.

### Step 7: Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-1-review/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns encountered while reading the prior handoffs and updating the indexes — not on the review content itself.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status (`passed` or `failed`)
- The top-level index fields updated (`current_phase`, `next_task`)
- The commit message
- Any follow-on tasks carried forward to later phases (typically none for a clean Phase 1 review)
- Whether a re-review is recommended (yes for REQUEST_CHANGES outcomes with non-trivial remediation; no for clean APPROVE)
