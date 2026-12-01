# Documentation: ftc-7-review — Close out Phase 7 review

You are the documentation step for the Phase 7 review task. The review step produced a report, the human-decision step recorded the decisions, and (conditionally) the review-fix step applied remediation. Your job is to record the outcome in a progress session, update task-index fields, run the Assumption Validation Log integrity check, and craft a commit message — without running any state-changing git command.

Working directory for all file operations: `/data/projects/wp-component-editor/`.

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any state-changing git command — the orchestrator owns commits after this step returns.

## Context Inputs

- `spec_path`: `.context/praxis/specs/field-type-coverage-audit`
- `task_id`: `ftc-7-review`
- `task_title`: "Phase 7 review — Fix Dropdown Open-Fetch Behaviour"
- `task_complexity`: 1hr
- `review_handoff`: `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-review/handoffs/review-result.md`
- `human_decision_handoff`: `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-review/handoffs/human-decision-result.md`
- `review_fix_handoff`: `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-review/handoffs/review-fix-result.md` (may be a no-op if Decision 1 was APPROVE with empty Decision 2 + Decision 3)
- `task_status_intent`: derived from the human-decision verdict
  - `passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: read from `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`
- `review_type`: `phase-review`
- `phase_number`: `7`
- `lessons_applied`: any lessons the review-fix step applied (typically empty unless Decision 2 had Approve entries citing lessons)

## Step 1: Read Prior Handoffs

Read the review handoff, human-decision handoff, and review-fix handoff. Capture:

- From the review handoff: overall verdict, finding counts by severity, Section 2 / Section 3 recommendations, Appendix A subsection outcomes (A.1 through A.6 pass / fail)
- From the human-decision handoff: Decision 1 / 2 / 3 verdicts with their per-item resolutions
- From the review-fix handoff (if not a no-op): which findings were fixed, which were deferred, validation results, lesson and template changes applied

Do not paraphrase to a lossy summary — the session entry will quote the concrete decisions and outcomes including severity counts and per-decision verdicts.

## Step 2: Write the Progress Session File

Determine the next session number: `last_session + 1`. Write the session `.md` to:

```
.context/praxis/specs/field-type-coverage-audit/progress/session-NNN.md
```

(NNN zero-padded to three digits.)

Use `.context/praxis/templates/session.md` as the structural starting point, populated with review-specific content per `.context/praxis/templates/documentation/review.md`'s required sections.

Required sections:

- **Summary**: one or two sentences capturing the outcome. Include the review verdict (APPROVE / REQUEST_CHANGES / BLOCK), whether remediation was applied, and whether Phase 7 is now clean.
- **Review findings**: organize by severity as they appeared in the review report. For each, state whether fixed, deferred, or skipped, and the reason if deferred/skipped. Include Appendix A.1 through A.6 outcomes.
- **Human decisions**: Decision 1 / 2 / 3 verdicts with per-item resolutions.
- **Remediation applied**: what the review-fix step changed, grouped by area (code, tests, meta-config, templates, lessons). Cite specific file paths. If review-fix was a no-op, state explicitly.
- **Deferrals**: any findings deferred to future phases or follow-on tasks. State where the deferral is recorded.
- **Follow-on tasks suggested**: any follow-on work the review-fix step flagged but did not execute.
- **Lessons applied**: any lessons cited by the review-fix step as influencing its approach (separate from the lesson-index edits applied — those go under Remediation).
- **Validation**: final type-check, lint, test, build results from the review-fix step's post-remediation re-runs (or "not run — no remediation" if the review-fix was a no-op).

Write as clear flowing prose. Use markdown for inline code references and headings. Incorporate details naturally rather than fragmenting into bullet lists.

## Step 3: Update the Progress Index

Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp at task close}
    task_id: ftc-7-review
    task_title: "Phase 7 review — Fix Dropdown Open-Fetch Behaviour"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [...]
```

Choose `type`:
- `review` for clean APPROVE outcomes where no remediation was needed (review-fix was a no-op)
- `review-fix` when the review-fix step ran with actual remediation

Two-step order matters: write the `.md` file first, then Edit the index.

## Step 4: Update Task Status and Index Fields

Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Update:

**Task-level fields** (find entry with `id: ftc-7-review`):

1. **status**: based on `task_status_intent`:
   - `passed` for APPROVE or successful remediation
   - `failed` for BLOCK or unresolved REQUEST_CHANGES (e.g., review-fix could not complete the fix)

2. **failure_count**: if `failed`, increment by 1. If `passed`, leave unchanged.

3. **last_failure_reason**: if `failed`, write a brief description (e.g., "BLOCK: Critical finding C1 — Test Inversion silent-deletion not yet remediated"). If `passed`, clear to empty.

4. **lessons** (on the task entry): append any lesson IDs the review-fix step cited as applied (reflects what influenced the work, not what was prescribed upfront).

**Top-level index fields**:

5. **current_phase**: ftc-7-review's phase is 7. If `current_phase` is less than 7, update it. (At task-creation time it was 7 — confirm via Read.) Note that Phase boundaries are crossed when the phase review itself passes, so APPROVE here is the canonical moment to advance `current_phase`.

6. **next_task**: recompute per the priority order:
   - Retry candidates first
   - Next pending task with dependencies satisfied
   - Expected next task after ftc-7-review passes is `ftc-8-1` (per dependencies in tasks/index.yaml lines 320–339: `dependencies: [ftc-5-1, ftc-6-1, ftc-7-1]` — all should be passed by now)
   - Confirm by walking the dependencies

## Step 4a: Assumption Validation Log Integrity Check (Phase 7-Specific)

ftc-7-1's documentation step should have updated rows A1 and A2 in spec.md's Assumption Validation Log to `Confirmed` (or `Refined`). If ftc-7-1 missed the Edit (a known regression per ftc-4-review M2), the review-fix step is the recovery surface; this documentation step verifies the rows are now in the right state.

Read `.context/praxis/specs/field-type-coverage-audit/spec.md`'s Assumption Validation Log table. For rows A1 and A2:

- If both rows show `Confirmed` (or `Refined`) with `Validated When: Phase 7 (ftc-7-1)` and a substantive `Outcome` — no action needed; ftc-7-1's documentation step did its job.
- If either row is still `Pending` — Phase 7's audit trail is incomplete. The review-fix step may have already recovered it (read the review-fix-result handoff); if not, perform the Edit now using the evidence from the review handoff (A.4 verified A1 resolution; A.5 verified A2 resolution). If the evidence is insufficient, leave at `Pending` and note in the documentation result handoff under an "Assumption Log integrity" notes block.

After any Edit, run `git diff -- .context/praxis/specs/field-type-coverage-audit/spec.md` to confirm the diff shows concrete changes. If the diff is empty for spec.md but the narrative claims rows were updated, the Edit didn't land — re-do before Step 5.

## Step 5: Evaluate Diagrams (Skip)

ftc-7-review's `diagrams` array is empty. No diagram evaluation needed.

If the review-fix step touched architectural code (unlikely — Phase 7's remediation surface is narrow), check whether `.context/praxis/diagrams/architecture/field-type-coverage.md` or `field-type-addition-surface.md` are affected. The coverage table is Phase 10's deliverable; the prevention diagram is Phase 2's deliverable. Neither should be affected by Phase 7's surface (hook fixes don't touch the field-type touchpoint surface). If they ARE affected, flag as `outdated` via `/mermaid-diagram update-status` rather than editing directly.

## Step 6: Craft the Commit Message

**Reminder: you do NOT run `git commit`.** Return the message string in the `commit_message` field of your handoff. The orchestrator executes the commit.

Commit-type selection per `.context/praxis/templates/documentation/review.md`:

- **`chore`** for APPROVE outcomes with no remediation (review-fix was a no-op). The commit covers the review report + human-decision handoff + session + index updates.
- **`review`** for REQUEST_CHANGES outcomes with remediation applied. The commit may cover both the remediation diff and the bookkeeping artefacts, OR just the bookkeeping if the review-fix step already produced its own commit (depends on the orchestrator's strategy — the review-fix template forbids it from committing, so typically the documentation step's commit covers everything).
- **`chore`** with "failed (blocked)" framing for BLOCK outcomes.

### APPROVE-clean format

```
[ftc-7-review]: chore - Mark Phase 7 review passed, record session-NNN

Close out the ftc-7-review task now that ftc-7-1 (dropdown UX fix)
has landed cleanly. The review confirmed both hook edits dropped the
length-gate exactly, all four "empty-search gate" tests were inverted
(not deleted), the two new loading-state tests use the controlled-
promise pattern, SearchCombobox and the three caller components were
left untouched, and the agent-browser scenarios closed Acceptance
Criterion #8's agent-browser half on the premium docker site.
Update the task index to status=passed, advance current_phase to 8
and next_task to ftc-8-1, and register a session-NNN progress entry
covering the review verdict, human decisions, and (no) remediation
scope.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

### REQUEST_CHANGES-with-remediation format

```
[ftc-7-review]: review - Apply Phase 7 review-fix remediation, record session-NNN

Apply review-fix remediation for findings <list>. Update the task
index to status=passed once remediation is verified, advance
current_phase to 8 and next_task to ftc-8-1, and register a
session-NNN progress entry covering the review verdict, human
decisions, and remediation scope.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

### BLOCK format

```
[ftc-7-review]: chore - Mark Phase 7 review failed (blocked), record session-NNN

Close out the ftc-7-review task with status=failed pending human
remediation of <Critical finding>. The review identified <brief
description>; the human-decision step BLOCK verdict marks ftc-7-1
as status=failed in the tasks index for human intervention.
current_phase remains at 7 until remediation lands; next_task
points to ftc-7-1 for retry-after-remediation.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters.

## Step 7: Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-review/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns while reading the prior handoffs and updating the indexes — not on the review content itself.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status
- Top-level index fields updated (current_phase, next_task)
- The commit message
- Any A-row integrity recovery applied (if ftc-7-1's documentation step missed them)
- Any follow-on tasks carried forward to later phases
- Whether a re-review is recommended (usually no for clean APPROVE; usually yes for REQUEST_CHANGES with non-trivial remediation)
