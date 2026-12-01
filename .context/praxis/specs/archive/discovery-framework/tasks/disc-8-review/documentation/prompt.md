# Documentation: disc-8-review — Phase 8 Review Documentation

You are the documentation step for disc-8-review. The review step has produced a Phase 8 review report, the human-decision step has recorded the human's verdicts on code findings, lesson recommendations, and template catalogue recommendations, and (if the human chose REQUEST_CHANGES on Decision 1) the review-fix step has applied remediation. Your job is to write a progress session, update the review task's status in the task index, advance the top-level index fields, evaluate diagrams (none for this task), craft a commit message, write a process reflection, and report your results.

This task uses the **review** documentation template variant — `documentation/review.md`. Review tasks have a different pipeline shape than implementation tasks (review, human-decision, review-fix, documentation rather than generator, evaluator, documentation), and the context fields differ: you receive `review_handoff`, `human_decision_handoff`, `review_fix_handoff` (optional, present only if review-fix ran), and `task_status_intent`.

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run git commands (no `git add`, `git commit`, `git push`) — the orchestrator handles all commits after this step returns.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-8-review`
- `task_title`: "Phase 8 review"
- `task_complexity`: `1hr`
- `review_handoff`: path to `.context/praxis/specs/discovery-framework/tasks/disc-8-review/handoffs/review-result.md` (the review report's path within the handoff index, or the report at `.context/praxis/specs/discovery-framework/reviews/phase-8-review.md` directly)
- `human_decision_handoff`: path to `.context/praxis/specs/discovery-framework/tasks/disc-8-review/handoffs/human-decision-result.md`
- `review_fix_handoff`: path to `.context/praxis/specs/discovery-framework/tasks/disc-8-review/handoffs/review-fix-result.md`, if review-fix ran (absent or null for clean APPROVE path)
- `task_status_intent`: the orchestrator's intended task status:
  - `status: passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `status: failed` for BLOCK or unresolved REQUEST_CHANGES after iteration cap
- `last_session`: current last session number from progress index
- `is_retry`: whether this is a retry attempt (typically false for review tasks)
- `review_type`: `phase-review`
- `phase_number`: 8
- `lessons_applied`: lesson IDs the review-fix step cited as applied (empty for clean APPROVE path)

## Step 1 — Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). Capture the following facts:

- **From the review handoff**: overall verdict (APPROVE / REQUEST_CHANGES / BLOCK recommendation), finding counts by severity (Critical / High / Medium / Low), any lesson recommendations, any template catalogue recommendations.
- **From the human-decision handoff**: which findings the human approved for remediation, which were skipped or deferred; verdicts on each lesson recommendation (Approve / Modify / Skip); verdicts on each template catalogue recommendation.
- **From the review-fix handoff** (if present): which findings were actually applied; any deviations from the planned scope; validation results; lesson changes applied; template catalogue changes applied (with composition-diagram.md sync status).

Do not paraphrase these documents into a lossy summary. The session entry should capture the concrete decisions and outcomes, including severity counts, deferred items, and any review-fix wave details.

## Step 2 — Write the Progress Session File

Determine the next session number: `last_session + 1`. Write the session `.md` file to `.context/praxis/specs/discovery-framework/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: write to the spec's `progress/` directory, never to `/tmp/` or any other temporary location. The Phase 8 review report itself lives at `.context/praxis/specs/discovery-framework/reviews/phase-8-review.md` (or `phase-8-re-review.md` for a re-review) — the progress session file is separate from the review report.

Use `.context/praxis/templates/session.md` as the structural starting point, but populate it with review-specific content per `.context/praxis/templates/documentation/review.md`. Required sections:

- **Summary**: one or two sentences capturing the outcome — the review verdict, whether remediation was applied, and whether Phase 8 is now clean. Note that Phase 8 is the framework's terminal implementation phase; APPROVE here clears the framework for the Phase 999 full-spec review.
- **Review findings**: organize findings by severity as they appeared in the review report. For each, state whether it was fixed, deferred, or skipped, and if deferred or skipped, why. Include severity counts.
- **Human decisions**: what the human approved / modified / skipped for code findings, lesson recommendations, and template catalogue updates.
- **Remediation applied** (if review-fix ran): what was actually changed, grouped by area (code / SKILL.md / templates / lessons). Cite specific file paths and section names where helpful. If the review-fix surfaced any drift from disc-8-1's orchestrator structure or disc-8-2's audit deliverable, name it explicitly.
- **Deferrals**: any findings deferred to the full-spec review (Phase 999) or to follow-on tasks. State clearly where the deferral is recorded.
- **Lesson changes applied**: any weight adjustments, summary rewrites, new lessons, deprecations, or merges. Phase 8 is the last phase-scoped lesson-evolution opportunity, so this section may be richer than usual.
- **Template catalogue changes applied**: any pattern additions, modifications, or deprecations, with composition-diagram.md sync status. Phase 8 is the last phase-scoped template-catalogue-evolution opportunity.
- **Assumption Validation Log observations**: any rows refined or moved as a result of Phase 8's audit and review (rows A3 and A4 likely remain Pending since live evidence is still required).
- **Validation results**: final validation pass status if any commands were run during review-fix (most Phase 8 remediation will be markdown / lesson / template edits with no validation commands).

Write the session as clear flowing prose with complete sentences, following the prose-over-lists convention. Use markdown for inline code references and simple headings. Reserve lists or tables for genuinely discrete enumerations (a findings table with severity columns is genuinely clearer as a table).

## Step 3 — Update the Progress Index

Read `.context/praxis/specs/discovery-framework/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO-8601 timestamp}
    task_id: disc-8-review
    task_title: "Phase 8 review"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [list of lesson IDs the review-fix step cited as applied]
```

Choose `type` based on what happened:
- `review` for clean APPROVE outcomes where no remediation was needed
- `review-fix` when the review-fix step ran (most common for REQUEST_CHANGES)

The two-step order matters: Write the `.md` file first, then Edit the index.

Include `lessons_applied` with lesson IDs the review-fix step cited as applied. Use an empty array `[]` if review-fix did not run or no lessons influenced the work.

## Step 4 — Update Task Status and Index Fields

Read `.context/praxis/specs/discovery-framework/tasks/index.yaml`. Update the following fields explicitly:

**Task-level fields** (find the entry for `disc-8-review`):

1. **status**: set based on `task_status_intent.status`:
   - `passed` for APPROVE or successful remediation
   - `failed` for BLOCK or unresolved findings after the iteration cap
2. **failure_count**: if `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: if failed, write a brief reason (e.g., "Critical finding C1 unresolved after three review-fix iterations"). If passed, clear to an empty string.
4. **lessons** (on the task entry): append any lesson IDs the review-fix step cited as applied. This reflects what actually influenced the work, not what was prescribed upfront.

**Top-level index fields** (at the root of the index):

5. **current_phase**: Phase 8's review task closes Phase 8. If the disc-8-review's status is `passed`, advance `current_phase` to 999 (the next phase, which contains the full-spec review and final tasks). If status is `failed`, leave `current_phase` at 8 — Phase 8 is not yet complete.

6. **next_task**: recompute using the priority order — retry candidates first (failed with `failure_count < 3`), then next pending whose dependencies are all `passed` or `superseded`. Expected next pending task on a clean Phase 8 close: `disc-review-full` (the Phase 999 full-spec review). If disc-8-review failed, `next_task` may circle back to disc-8-review itself for retry.

After updating, check whether all tasks in Phase 8 now have `status: passed` or `status: superseded`. If yes, Phase 8 is complete and the framework's user-invocable surface is ready for the full-spec review. Note phase completion in your output.

## Step 5 — Evaluate Diagrams

Skip this step if review-fix did not touch any code that would affect diagrams (the typical Phase 8 case — most remediation is markdown / lesson / template edits with no diagram impact).

If review-fix touched architectural code (unusual for Phase 8, but possible if a SKILL.md was modified), check whether the spec's diagrams are affected. The spec.md notes "No existing diagrams are affected" for the discovery framework, so this step is almost certainly a no-op. If a future diagram is added during Phase 8 remediation (also unusual), evaluate per the standard documentation/review.md procedure.

## Step 6 — Craft the Commit Message

The review-fix step (if it ran) typically commits its changes as one or more wave commits before this documentation step runs. In that case, your commit covers only the documentation artifacts: the new session file, the updated progress index, the updated task index, the handoff artifacts, and (if still uncommitted) the review report.

Use the format `[disc-8-review]: chore - Mark Phase 8 review {passed|failed}, record session-NNN`:

```
[disc-8-review]: chore - Mark Phase 8 review passed, record session-NNN

Close out the disc-8-review task now that the review verdict has landed.
Update the task index to status=passed with the applied lessons,
advance current_phase to 999 and next_task to disc-review-full,
and register a session-NNN progress entry covering the review verdict,
human decisions, and any remediation scope. Phase 8 is complete; the
framework is ready for the Phase 999 full-spec review.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For APPROVE outcomes where no review-fix ran, the commit covers the review report + session + index updates together:

```
[disc-8-review]: chore - Mark Phase 8 review passed (clean), record session-NNN
```

For BLOCK outcomes, note the blocked status:

```
[disc-8-review]: chore - Mark Phase 8 review failed (blocked), record session-NNN
```

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters.

## Step 7 — Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/discovery-framework/tasks/disc-8-review/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns encountered while reading the prior handoffs and updating the indexes — not on the review content itself.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status
- Any top-level index fields updated (`current_phase`, `next_task`)
- The commit message
- Any follow-on tasks carried forward (deferrals to full-spec review)
- Whether a re-review is recommended (typically yes for non-trivial REQUEST_CHANGES outcomes; no for APPROVE)
- Whether Phase 8 is complete (yes if disc-8-review passed, advancing the spec to Phase 999)
