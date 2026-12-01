# Documentation — Phase 4 review

You are the documentation step for `far-4-review`. The review step produced a review report; the human-decision step recorded the human's decisions; the review-fix step (if it ran) applied remediation. Your job is to record the review outcome end-to-end, update the task index, advance phase boundaries, craft a commit message, and write a process reflection.

You do not modify source code, revisit review findings, or run git commands — the orchestrator handles all commits.

Follow the review documentation flow defined in `frameworks/praxis/templates/documentation/review.md`. The notes below specialise it for this spec and this task.

## Spec-Specific Paths

- Spec path: `.claude/specs/frameworks-and-routes/`
- Progress directory: `.claude/specs/frameworks-and-routes/progress/`
- Progress index: `.claude/specs/frameworks-and-routes/progress/index.yaml`
- Tasks index: `.claude/specs/frameworks-and-routes/tasks/index.yaml`
- This task's handoffs: `.claude/specs/frameworks-and-routes/tasks/far-4-review/handoffs/`
- Review report (input): `.claude/specs/frameworks-and-routes/reviews/phase-4-review.md`

## Inputs from Prior Steps

The orchestrator passes you these handoff paths from prior steps:

- `review_handoff`: `handoffs/review-result.md` — the AI-driven review verdict and findings.
- `human_decision_handoff`: `handoffs/human-decision-result.md` — the human's decisions on code findings, lessons, and template catalogue.
- `review_fix_handoff`: `handoffs/review-fix-result.md` — only present if the human chose REQUEST_CHANGES and the review-fix step ran. May be absent or null for APPROVE / BLOCK paths.
- `task_status_intent`: the orchestrator's status verdict (`passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved REQUEST_CHANGES).
- `review_type`: `phase-review`.
- `phase_number`: `4`.

Read all three handoffs (where present) before writing the session.

## Step 1 — Read Prior Handoffs

Capture the following without paraphrasing into a lossy summary:

- **From the review report** (`reviews/phase-4-review.md`): overall verdict (APPROVE / REQUEST_CHANGES / BLOCK), finding counts by severity, lesson recommendations, template catalogue recommendations.
- **From the human-decision handoff**: which findings the human approved for remediation, which were skipped or deferred, the verdicts on lesson and template recommendations.
- **From the review-fix handoff (if present)**: which findings were actually applied, validation results, deviations from the planned scope, follow-on tasks suggested.

## Step 2 — Write the Progress Session File

Determine the next session number from `progress/index.yaml`'s `last_session` field. Write to `progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: write to the spec's `progress/` directory, never to `/tmp/`.

Use `.claude/templates/session.md` as the structural starting point, but populate with review-specific content:

- **Summary**: Review outcome (verdict, whether remediation was applied, whether Phase 4 is now clean and ready for Phase 5).
- **Review findings**: Findings by severity, with status (fixed / deferred / skipped / acknowledged).
- **Human decisions**: Verbatim or close-to-verbatim from the human-decision handoff.
- **Remediation applied** (if review-fix ran): What changed, grouped by area (init SKILL.md changes, routes.md changes, lesson edits, template catalogue updates). Cite specific files and line areas.
- **Deferrals**: Findings deferred to future phases or follow-on tasks.
- **Follow-on tasks suggested**: Anything the review-fix step flagged but did not execute.
- **Lessons applied**: Any lessons cited by review-fix as influencing its approach.
- **Validation**: Final test counts, type-check, lint, build (or "n/a — markdown-only changes" if the review-fix did not touch anything runtime).

Write as flowing prose with complete sentences. Use markdown for inline code, code blocks, and headings. Tables are appropriate where they aid scanning (findings table with severity columns, for example).

## Step 3 — Update the Progress Index

Edit `progress/index.yaml`:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new number.
3. Append entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: far-4-review
    task_title: "Phase 4 review — init route"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

Choose `type`:
- `review` for clean APPROVE outcomes (no review-fix ran).
- `review-fix` when the review-fix step ran (most common for REQUEST_CHANGES).

Two-step order: write the `.md` first, then Edit the index.

## Step 4 — Update Task Status and Index Fields

Edit `.claude/specs/frameworks-and-routes/tasks/index.yaml`:

**Task-level fields** (find the `far-4-review` entry):

1. `status`: `passed` for APPROVE or successful remediation; `failed` for BLOCK or unresolved findings.
2. `failure_count`: increment by 1 if failed; leave unchanged if passed.
3. `last_failure_reason`: if failed, brief reason (e.g., "Critical finding C1 unresolved after three review-fix iterations"); if passed, clear to empty.
4. `lessons` (on the task entry): append any lesson IDs the review-fix step cited as applied.

**Top-level fields**:

5. `current_phase`: if `4` is higher than the existing value, update to `4`. Phase 4 review passing is what advances the phase boundary.
6. `next_task`: recompute. After Phase 4 review passes, the next pending task should be `far-5-1` (depends on far-4-1 and far-4-2, both passed).

## Step 5 — Diagrams

Skip this step. The task's `diagrams` array is empty, and the review-fix (if any) almost certainly did not touch architectural code that would invalidate diagrams. If review-fix did touch architectural code unexpectedly, follow the diagram evaluation flow in `frameworks/praxis/templates/documentation/review.md` Step 5.

## Step 6 — Commit Message

Most Phase 4 review outcomes will fall into one of three commit-message shapes:

**APPROVE (clean, no review-fix)**:

```
[far-4-review]: chore - Mark Phase 4 review passed (clean), record session-NNN

Close out the far-4-review task with the review verdict and human approval.
Update the task index to status=passed, advance current_phase to 4 and
next_task to far-5-1, and register a session-NNN progress entry covering
the review verdict and human decisions.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

**REQUEST_CHANGES with successful review-fix**:

```
[far-4-review]: chore - Mark Phase 4 review passed, record session-NNN

Close out the far-4-review task now that the review-fix landed (commit
{review-fix-commit-hash}). Update the task index to status=passed with
applied lessons, advance current_phase to 4 and next_task to far-5-1,
and register a session-NNN progress entry covering the review verdict,
human decisions, and remediation scope.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

**BLOCK**:

```
[far-4-review]: chore - Mark Phase 4 review failed (blocked), record session-NNN

Phase 4 review surfaced critical issues that must be resolved before
proceeding. The far-4-1 task is marked failed; init route requires
human intervention. Register a session-NNN progress entry capturing
the blocking finding(s).

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name. First line under 72 characters. Note that for REQUEST_CHANGES outcomes where review-fix already committed its changes, your commit covers only the documentation artifacts (session, indexes, handoffs, possibly the review report itself if not yet committed). Do not re-commit code changes already in history.

## Step 7 — Process Reflection

Write a brief process reflection to `handoffs/process-reflection-documentation.md` using the format in `frameworks/praxis/templates/handoff/process-reflection.md`. Focus on friction encountered while reading the prior handoffs and updating indexes — not on review content itself.

## Output Format

Return your results using the documentation-result handoff format defined in `frameworks/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status
- Top-level index fields updated (current_phase, next_task)
- The commit message
- Any follow-on tasks carried forward
- Whether a re-review is recommended (typically yes for REQUEST_CHANGES outcomes with non-trivial remediation)
