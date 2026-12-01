# Documentation — ftc-5-review: Phase 5 review (Migrate Premium YAMLs Free → Pro)

You are the documentation step in the ftc-5-review task pipeline. The review step has produced a review report, the human-decision step has recorded the human's decisions, and (if `REQUEST_CHANGES` was chosen) the review-fix step has applied remediation. The base methodology is `templates/documentation/review.md`. Your job:

1. Write a progress session recording what the review found, what the human decided, and what the review-fix step (if any) applied.
2. Update the review task's status in the task index.
3. Update top-level task index fields (`current_phase`, `next_task`).
4. Evaluate and update any diagrams affected by review-fix changes.
5. Craft a commit message for any uncommitted review-related artefacts.
6. Write a process reflection.
7. Report your results.

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. Everything you need is in the prior handoffs.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator handles all commits after the documentation step returns. Read-only git commands ARE allowed: `git status`, `git diff`, `git diff --stat`, `git log`, `git show`.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/field-type-coverage-audit/`
- `task_id`: `ftc-5-review`
- `task_title`: "Phase 5 review — Migrate Premium YAMLs Free → Pro"
- `task_complexity`: `1hr`
- `review_handoff`: path to the review step's handoff artefact (the review report or its handoff record)
- `human_decision_handoff`: path to the human-decision step's handoff artefact
- `review_fix_handoff`: path to the review-fix step's handoff artefact, if that step ran (may be absent for APPROVE path)
- `task_status_intent`: orchestrator's intended task status:
  - `status: passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `status: failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number from the progress index
- `review_type`: `phase-review`
- `phase_number`: `5`
- `lessons_applied`: any lessons the review-fix step cited as applied (may be empty)

## How to Work

### Step 1: Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). Extract:

- **From the review handoff**: overall verdict (APPROVE / REQUEST_CHANGES / BLOCK), finding counts by severity, lesson recommendations, template catalogue recommendations, and the Appendix A.7 verdict (spec.md A4 + A7 assumption-row update status).
- **From the human-decision handoff**: which findings the human approved for remediation, which were skipped or deferred, verdicts on lesson and template catalogue changes.
- **From the review-fix handoff (if present)**: which findings were actually applied, deviations from planned scope, validation results, follow-on tasks suggested, whether the fix was split into waves.

Do not paraphrase these documents into a lossy summary. The session entry should capture concrete decisions and outcomes including severity counts, deferred items, and any wave split.

### Step 2: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to:

```
.context/praxis/specs/field-type-coverage-audit/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits. CRITICAL: write to the spec's `progress/` directory, never to `/tmp/`.

Use the session template from `.context/praxis/templates/session.md` as a structural starting point, populated with review-specific content. Required sections:

- **Summary**: one or two sentences capturing the outcome — review verdict, whether remediation was applied, whether the phase is now clean.
- **Review findings**: organize by severity as in the review report. For each, state whether fixed / deferred / skipped, and if deferred or skipped, why.
- **Human decisions**: what the human approved / modified / skipped for code findings, lesson recommendations, template catalogue updates.
- **Remediation applied**: what the review-fix step actually changed, grouped by area (code, tests, meta-config, templates, lessons). Cite specific file paths where helpful. If split into waves, document each.
- **Deferrals**: any findings deferred to future phases or follow-on tasks. State clearly where the deferral is recorded (e.g., a note in `project-plan.md`, a new pending task).
- **Follow-on tasks suggested**: any follow-on work the review-fix flagged but did not execute.
- **Lessons applied**: any lessons the review-fix cited as influencing its approach. The prescribed lessons on `ftc-5-1` were `refactors-replace`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`, `predecessor-scaffolding-cleanup-at-contract-shift`, and `live-user-reproductions-belong-to-agent-browser-not-playwright`; the review's lesson-alignment verification should have surfaced their application — copy those notes into the session if material.
- **Validation**: final test counts, type-check results, build results, lint:config:field-types results for the review-fix wave(s).

Write the session as flowing prose with complete sentences. Use markdown for inline code references, code blocks, simple headings. Use a table or list where genuinely clearer (e.g., a findings table with severity columns).

### Step 3: Update the Progress Index

Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`, then Edit it:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ftc-5-review
    task_title: "Phase 5 review — Migrate Premium YAMLs Free → Pro"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

Choose `type`:
- `review` for clean APPROVE outcomes where no remediation was needed.
- `review-fix` when the review-fix step ran (most common for REQUEST_CHANGES).

Two-step order matters: Write the `.md` file first, then Edit the index. Index must never reference a non-existent file.

`lessons_applied`: include lesson IDs the review-fix step cited as applied. Use `[]` if none were applied or none were prescribed.

### Step 4: Update Task Status and Index Fields

Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Update:

**Task-level fields** (find the entry with `id: ftc-5-review`):

1. **status**: set based on `task_status_intent.status`:
   - `passed` for APPROVE or successful remediation.
   - `failed` for BLOCK or unresolved findings.

2. **failure_count**: if `failed`, increment by 1. If `passed`, leave unchanged (history retained).

3. **last_failure_reason**: if `failed`, write a brief reason (e.g., "High finding H1 — refactors-replace discipline failure (post-object.yaml left in free dir) unresolved after one review-fix iteration"). If `passed`, clear to empty.

4. **lessons** (on the task entry): append any lesson IDs the review-fix step cited as applied. This reflects what actually influenced the work, not what was prescribed upfront. (`ftc-5-review` started with `lessons: []`; expect it to remain empty or grow by 0–2 IDs.)

**Top-level index fields** (root of the index, not inside any task entry):

5. **current_phase**: if the review task's phase (5) is higher than the existing `current_phase`, update to 5. Phase boundaries are crossed when the phase review itself passes — this is the place that advances `current_phase` for the completed Phase 5.

6. **next_task**: recompute using priority order:
   - **(a) Retry candidates**: any task with `status: failed` and `failure_count < 3`, ordered by phase then position.
   - **(b) Next pending task**: first task with `status: pending` whose dependencies are all `passed` or `superseded`, ordered by phase then position. After ftc-5-review passes, this should be `ftc-6-1` (Phase 6: Close Global-Section YAML Gap).
   - **If no tasks remain**: set `next_task` to `null`.

### Step 4a: Spec Assumptions A4 + A7 Status Audit

The spec at `.context/praxis/specs/field-type-coverage-audit/spec.md` has an Assumption Validation Log. Phase 5 is positioned to validate rows **A4** ("No test/fixture hardcodes the 11 misplaced premium YAML paths") and **A7** ("No React-side feature-flag filter surfaces premium field types beyond YAML discovery").

The ftc-5-1 documentation step (which ran before this review) should have updated A4 and A7 from `Pending` to `Confirmed` or `Refined`. The review's Appendix A.7 verdict is the source of truth for whether the update landed correctly:

- If Appendix A.7 verdict is PASS and the review's recommendation is APPROVE / REQUEST_CHANGES with no A4 or A7-specific finding: no action — both rows are already correctly recorded.
- If Appendix A.7 verdict is FAIL (either A4 or A7 was left as Pending or the update was incorrect): the review-fix step should have applied the correction. Cross-check the current state of spec.md rows A4 and A7 via Read; if still not updated correctly, note this as a documentation-step finding in your handoff and update the rows here as a corrective action (per the discipline of treating the assumption-log audit as a mechanical pass, not a contemplative one).

For the other A-rows (A1, A2, A3, A5, A6): out-of-scope for ftc-5-review. Note in the documentation result handoff's "Assumption Log audit notes" block. A3 was resolved by Phase 4; A5 and A6 by Phases 1 and 3 respectively; A1 and A2 are Phase 7's responsibility.

### Step 5: Evaluate Diagrams (Conditional)

If the review-fix step touched code that would affect architectural diagrams, check whether the spec's diagrams are affected. The review-fix handoff's file list identifies changed areas.

For Phase 5, the relevant diagrams:
- `.context/praxis/diagrams/architecture/field-type-coverage.md` (the coverage table) — touched only if the review-fix migrated additional YAMLs or otherwise altered the touchpoint compliance for the 11 migrated files. Possible but uncommon; the table's full re-walk is scheduled for Phase 10.
- `.context/praxis/diagrams/architecture/field-type-addition-surface.md` (the prevention diagram) — touched only if review-fix introduced a new touchpoint not previously documented (uncommon — Phase 5's review-fix is most likely YAML re-moves and package.json corrections, neither of which adds a new touchpoint).

For each potentially affected diagram:

1. Read the diagram file.
2. Assess impact:
   - **No impact**: no action.
   - **Minor update needed**: invoke `/mermaid-diagram update {path} "{description}"`.
   - **Major update needed**: invoke `/mermaid-diagram update-status {path} outdated "Review-fix ftc-5-review: {brief reason}"`.
   - **Uncertain**: flag as `outdated` with a brief explanation.

When in doubt, flag for review.

### Step 6: Craft the Commit Message

You do NOT run `git commit`. Craft the message string and return it in the handoff's `commit_message` field.

**Important**: in most review task flows, the review-fix step has already committed its changes as one or more wave commits before this documentation step runs. Your commit covers only the documentation artefacts: the new session file, the updated progress index, the updated task index, the handoff artefacts, and (if still uncommitted) the review report. Do not re-commit code changes already in history.

Use the format `[ftc-5-review]: chore - Mark Phase 5 review {passed|failed}, record session-NNN`:

For APPROVE outcomes with no review-fix:
```
[ftc-5-review]: chore - Mark Phase 5 review passed (clean), record session-NNN

Close out the ftc-5-review task with a clean APPROVE verdict. No code remediation
was needed; the 11-YAML migration landed cleanly with the refactors-replace
discipline applied verbatim, the free build's config-editor no longer surfaces
premium field types, and the premium build continues to surface all 12 pro-tier
YAMLs (11 newly migrated + shortcode). Update the task index to status=passed
with the applied lessons, advance current_phase to 5 (the phase review's pass
is the phase-boundary crossing) and next_task to ftc-6-1, and register a
session-NNN progress entry covering the review verdict and human decisions.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For REQUEST_CHANGES outcomes with successful review-fix:
```
[ftc-5-review]: chore - Mark Phase 5 review passed, record session-NNN

Close out the ftc-5-review task now that the review-fix waves have landed.
Update the task index to status=passed with the applied lessons, advance
current_phase to 5 and next_task to ftc-6-1, and register a session-NNN
progress entry covering the review verdict, human decisions, and remediation
scope.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For BLOCK outcomes:
```
[ftc-5-review]: chore - Mark Phase 5 review failed (blocked), record session-NNN

Phase 5 review surfaced critical findings that require human intervention before
proceeding. Mark ftc-5-1 as status=failed and ftc-5-review as status=failed
with the blocking findings cited. Register a session-NNN progress entry
covering the blocked state.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}` — do NOT fill in your own model identity. The orchestrator's commit step substitutes the committing model's name at commit time.

Keep the first line under 72 characters.

### Step 7: Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-5-review/handoffs/process-reflection-documentation.md` using the format from `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns encountered while reading the prior handoffs and updating the indexes — not on the review content itself.

## Output Format

Return results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status
- Any top-level index fields updated (current_phase, next_task)
- The commit message
- Any follow-on tasks carried forward to later phases
- Whether a re-review is recommended (usually yes for REQUEST_CHANGES outcomes with non-trivial remediation)
