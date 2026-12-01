# Documentation Prompt — ftc-7.5-review

You are the documentation step for ftc-7.5-review, a phase-review task. The prior steps in this pipeline are:

- `review` — produced the Phase 7.5 review report at `reviews/phase-7.5-review.md`
- `human-decision` — recorded the human's decisions across three gates (code findings, lessons, template catalogue)
- `review-fix` — applied approved remediation (conditional; runs only if human chose REQUEST_CHANGES)

Your job is to write the progress session, update the task status, evaluate diagrams if review-fix touched architectural code, craft a commit message for the documentation artifacts, write a process reflection, and report your results.

This prompt adapts `.context/praxis/templates/documentation/review.md`. Read that template first for the universal review-documentation disciplines (read prior handoffs without lossy summary; write session at `progress/session-{NNN}.md`; update progress index; update task status per `task_status_intent`; conditional diagram evaluation; commit-message format).

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. The spec path is `.context/praxis/specs/field-type-coverage-audit/`.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, or any state-changing git command. The orchestrator commits after you return. Read-only git commands (`git status`, `git diff`, `git log`) are encouraged.

## Step 1 — Read Prior Handoffs

Read the three prior handoffs (review-fix is conditional — present only if the human chose REQUEST_CHANGES):

- `tasks/ftc-7.5-review/handoffs/review-result.md` (or `review-result-{iteration}.md`) — the review verdict, findings by severity, lesson recommendations, template catalogue recommendations, four phase-specific appendices.
- `tasks/ftc-7.5-review/handoffs/human-decision-result.md` — which findings the human approved for remediation, which were skipped, lesson and template catalogue verdicts.
- `tasks/ftc-7.5-review/handoffs/review-fix-result.md` (if review-fix ran) — which findings were applied, deviations, validation results, follow-on tasks.

Do not paraphrase these into a lossy summary. The session entry must capture the concrete decisions and outcomes.

## Step 2 — Write the Progress Session File

Determine the next session number: `last_session + 1` (read `progress/index.yaml`).

Write the session to `.context/praxis/specs/field-type-coverage-audit/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use the session template from `.context/praxis/templates/session.md` as a structural starting point, populated with review-specific content:

- **Summary**: one or two sentences capturing the outcome. Include the review verdict (APPROVE / REQUEST_CHANGES / BLOCK), whether remediation was applied, and whether Phase 7.5 is now clean.
- **Review findings**: organize by severity as they appeared in the report. For each, state whether it was fixed, deferred, or skipped. The Phase 7.5-Specific Appendices (A–D) should be summarised inline — call out Appendix B's parity verdict (load-bearing) and any DIVERGE rows specifically.
- **Human decisions**: what the human approved/modified/skipped for code findings (Decision 1), lessons (Decision 2), and template catalogue (Decision 3).
- **Remediation applied**: what the review-fix step actually changed, grouped by area (cross-source artefacts, build profile / feature-flag groups, lesson index, template catalogue). Cite specific file paths.
- **Deferrals**: any findings deferred to future phases or follow-on tasks. State where the deferral is recorded.
- **Lessons applied**: any lessons the review-fix step cited as influencing its approach.
- **Validation**: final type-check / lint / test / build results after review-fix.

Write as clear flowing prose with complete sentences. Use markdown for inline file references and headings. Tables are appropriate for findings + severity columns and for cross-source parity verdicts.

## Step 3 — Update the Progress Index

Read `progress/index.yaml`, then Edit it:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ftc-7.5-review
    task_title: "Phase 7.5 review"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [list of lessons the review-fix cited]
```

Type:
- `review` for clean APPROVE (no review-fix ran)
- `review-fix` when review-fix ran (REQUEST_CHANGES)

## Step 4 — Update Task Status and Index Fields

Read `tasks/index.yaml`. Update the `ftc-7.5-review` entry:

1. **status**: per `task_status_intent.status` from the orchestrator:
   - `passed` for APPROVE or successful REQUEST_CHANGES remediation
   - `failed` for BLOCK or unresolved REQUEST_CHANGES
2. **failure_count**: increment by 1 if failed; unchanged if passed.
3. **last_failure_reason**: brief reason if failed; empty if passed.
4. **lessons** (on the task entry): append any lesson IDs the review-fix step cited as applied. The task's prescribed-lessons array was empty (`[]`); this captures what the review-fix actually applied.

Top-level index fields:

5. **current_phase**: the task's phase is `7.5`. If the current `current_phase` is lower, update.
6. **next_task**: recompute per the priority order. After ftc-7.5-review passes, the next pending task is `ftc-8-1` (Phase 8 — extend free-tier kitchen-sink), which has dependencies `[ftc-5-1, ftc-6-1, ftc-7-1, ftc-7.5-1]`. All four are passed (ftc-7.5-1 passed in the prior task in this phase). Set `next_task: ftc-8-1`.

## Step 5 — Evaluate Diagrams (Conditional)

Skip if review-fix didn't touch code affecting diagrams.

If review-fix touched the coverage table or prevention diagram during remediation (Appendix B remediation, for example), evaluate whether the updates are consistent with the implemented changes. Use the review-fix handoff's file list to identify changed areas.

For each potentially affected diagram:

1. Read the diagram file at `.context/praxis/diagrams/architecture/field-type-coverage.md` or `field-type-addition-surface.md`.
2. Assess impact:
   - **No impact** (review-fix didn't touch diagram-affecting code): no action.
   - **Minor update needed**: `/mermaid-diagram update {path} "{description}"`.
   - **Major update needed**: `/mermaid-diagram update-status {path} outdated "Review-fix ftc-7.5-review: {brief reason}"`.
   - **Uncertain**: flag as `outdated`.

When in doubt, flag. False positives are better than silent drift.

## Step 6 — Craft the Commit Message

In most review flows, the review-fix step's changes are still uncommitted (the orchestrator commits at the end). Your commit covers the documentation artifacts (new session file, updated progress index, updated task index, handoff artifacts) AND any uncommitted review-fix code changes.

Use the format `[ftc-7.5-review]: review - <brief outcome>`:

For APPROVE (no review-fix ran):

```
[ftc-7.5-review]: review - Mark Phase 7.5 review passed (clean), record session-NNN

Close out the ftc-7.5-review task after a clean APPROVE verdict.
Phase 7.5 (adhoc reclassification of block-padding, link, icon as
free-tier) closes without remediation. Update the task index to
status=passed, advance current_phase to 8 if applicable, set
next_task to ftc-8-1, and register a session-NNN progress entry
covering the review verdict.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For REQUEST_CHANGES with successful remediation:

```
[ftc-7.5-review]: review - Mark Phase 7.5 review passed (remediation applied), record session-NNN

Close out the ftc-7.5-review task after successful review-fix
remediation. Apply lesson index updates per Decision 2 and template
catalogue updates per Decision 3 (if any). Update the task index to
status=passed, advance current_phase to 8 if applicable, set
next_task to ftc-8-1, and register a session-NNN progress entry
covering the review verdict, human decisions, and remediation scope.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For BLOCK:

```
[ftc-7.5-review]: review - Mark Phase 7.5 review failed (blocked), record session-NNN

Block Phase 7.5 closure pending human resolution of <finding>.
Update the task index to status=failed with the blocking finding,
register a session-NNN progress entry covering the verdict and the
blocked state.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters.

## Step 7 — Write Process Reflection

Write a brief process reflection to `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction encountered reading prior handoffs and updating the indexes — not on the review content itself.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path.
- The final task status.
- Top-level index fields updated (current_phase, next_task).
- The commit message.
- Any follow-on tasks carried forward (none expected — Phase 8 already exists as the next pending task).
- Whether a re-review is recommended (yes for REQUEST_CHANGES outcomes with non-trivial remediation; no for clean APPROVE or trivial fixes).

The `audit_summary` block is `null` — this is a review task, not an audit-shaped deliverable.
