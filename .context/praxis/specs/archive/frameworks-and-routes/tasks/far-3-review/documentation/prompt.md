# Documentation Prompt — far-3-review

You are the documentation step of the far-3-review pipeline. The review step produced a report at `.claude/specs/frameworks-and-routes/reviews/phase-3-review.md`. The human-decision step recorded the human's verdict at `handoffs/human-decision-result-{iteration}.md`. If the human chose REQUEST_CHANGES, the review-fix step applied remediation and produced `handoffs/review-fix-result-{iteration}.md`. Your job is to record the full outcome, update task status, evaluate diagrams, craft a commit message, and write a process reflection.

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run git commands (no `git add`, `git commit`, `git push`) — the orchestrator handles commits after you return.

## Context You Receive

From the orchestrator:

- `spec_path`: `.claude/specs/frameworks-and-routes`
- `task_id`: `far-3-review`
- `task_title`: "Phase 3 review — routes.md authoring"
- `task_complexity`: `1hr`
- `review_handoff`: path to `handoffs/review-result-{iteration}.md`
- `human_decision_handoff`: path to `handoffs/human-decision-result-{iteration}.md`
- `review_fix_handoff`: path to `handoffs/review-fix-result-{iteration}.md` if that step ran; may be absent/null for APPROVE path
- `task_status_intent`:
  - `status: passed` for APPROVE, or successful REQUEST_CHANGES remediation
  - `status: failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number from the progress index
- `review_type`: `phase-review`
- `phase_number`: `3`
- `lessons_applied`: any lessons the review-fix step applied during remediation

## Step 1: Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff if present. You need concrete facts, not paraphrases:

- **Review handoff**: overall verdict (APPROVE / REQUEST_CHANGES / BLOCK recommendation), finding counts by severity (Critical / High / Medium / Low), lesson recommendations, template catalogue recommendations, carry-over verification result for Phase 1 and Phase 2 patterns.
- **Human-decision handoff**: which findings the human approved for remediation, which were skipped or deferred, the verdict on lesson changes, the verdict on template catalogue changes. Quote the human's response text where useful.
- **Review-fix handoff (if present)**: which findings were actually applied, any deviations from the planned scope, validation results, follow-on tasks suggested, whether the fix was split into waves (rare for markdown-only Phase 3 remediation, but possible).

Do not lose fidelity by collapsing these into a lossy summary. The session entry must capture concrete decisions and outcomes — severity counts, deferred items, per-finding remediation, and wave splits if any.

## Step 2: Write the Progress Session File

Determine the next session number: `last_session + 1`. Write to `.claude/specs/frameworks-and-routes/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: write to the spec's `progress/` directory. Never to `/tmp/` or any other location.

Use `.claude/templates/session.md` as a structural starting point but populate with review-specific content. Required sections:

- **Summary**: one or two sentences — the review verdict (APPROVE / REQUEST_CHANGES / BLOCK), whether remediation applied, whether Phase 3 is now clean.
- **Review findings**: findings by severity as they appeared in the review report. For each, state whether it was fixed, deferred, or skipped, and if deferred/skipped, why.
- **Human decisions**: what the human approved, modified, or skipped across the three gates (code findings, lessons, template catalogue). Quote the response text where concise.
- **Remediation applied**: what review-fix actually changed. Group by area (code, lessons, templates). Cite specific file paths. If remediation was split into waves, document each wave with its commit hash (if known at time of writing).
- **Deferrals**: findings deferred to future phases or follow-on tasks. State where each deferral is recorded.
- **Follow-on tasks suggested**: any follow-on work review-fix flagged but did not execute.
- **Phase 1 and Phase 2 carry-over verification**: what the review reported about carry-over from prior phases (did Phase 3 repeat M1/M2/M3 patterns? did Phase 3 strengthen earlier template catalogue recommendations to third confirmation?).
- **Lessons applied**: any lessons review-fix cited as influencing its approach.
- **Validation**: any test / type-check / build / lint output from review-fix. For markdown-only Phase 3 remediation, this is typically "not applicable — markdown changes only".

Write as clear flowing prose with complete sentences per `.claude/references/communication-style.md`. Use markdown sparingly — inline code for paths, code blocks for literal structural examples, a table only where it is genuinely the clearest form (e.g., a findings table with severity columns).

## Step 3: Update the Progress Index

Read `.claude/specs/frameworks-and-routes/progress/index.yaml`. Edit to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry to `sessions`:
   - `number`: new session number
   - `timestamp`: ISO timestamp
   - `task_id`: `far-3-review`
   - `task_title`: "Phase 3 review — routes.md authoring"
   - `status`: `passed` or `failed` per `task_status_intent`
   - `type`: `review` for APPROVE, or `review-fix` if review-fix ran
   - `file`: `session-{NNN}.md`
   - `lessons_applied`: list of lesson IDs genuinely applied by review-fix, or `[]`

Two-step order: write the `.md` file first, then Edit the index.

## Step 4: Update Task Status and Index Fields

Read `.claude/specs/frameworks-and-routes/tasks/index.yaml`. Update the far-3-review entry:

1. **status**: `passed` or `failed` per `task_status_intent`.
2. **failure_count**: if `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: if `failed`, write a brief reason. If `passed`, clear to empty.

Update top-level index fields:

4. **current_phase**: compare far-3-review's phase (3) with current `current_phase`. If higher, update.
5. **next_task**: compute using priority (retry candidates → next pending with satisfied dependencies → null). If far-3-review passed, the next task is likely `far-4-1` (its dependency is far-1-1 which is already passed). Verify by reading the tasks list.

If all Phase 3 tasks are now `passed` or `superseded`, note the Phase 3 → Phase 4 transition in your output.

## Step 5: Evaluate Diagrams

The task's `diagrams` array is empty. Skip this step.

However, if the review-fix step touched any file referenced by the diagrams listed in other Phase 3 tasks (unlikely for routes.md authoring but possible if review-fix extended into architectural-diagram territory), flag this in your output and invoke `/mermaid-diagram update-status <path> outdated "Review-fix touched referenced code"` as a precaution. For the default Phase 3 remediation shape, skip this step entirely.

## Step 6: Craft the Commit Message

Format: `[far-3-review]: type - message`. Choose `type`:

- `review` if the review approved cleanly (APPROVE path)
- `review` if REQUEST_CHANGES remediation was applied
- `chore` if BLOCK or unresolved REQUEST_CHANGES

```
[far-3-review]: review - Phase 3 review <APPROVED | remediation applied | blocked>

Brief description of the review outcome, the human's decisions, and any
remediation applied. Written as flowing prose. Reference specific findings
where helpful. Note any deferred items and their disposition.

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

Use your actual model name. Keep the first line under 72 characters.

**Post-Review Checklist reminder** (from `MEMORY.md`): after the review completes and findings are addressed, the review report file at `.claude/specs/frameworks-and-routes/reviews/phase-3-review.md` must be part of the commit. This gets forgotten often — make sure your commit message describes it and that your output flags it for the orchestrator's staging step.

## Step 7: Write Process Reflection

Write a brief process reflection to `.claude/specs/frameworks-and-routes/tasks/far-3-review/handoffs/process-reflection-documentation.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns. Do not describe what you documented — that belongs in the documentation result handoff.

## Output Format

Return your results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`. Include an explicit note flagging the review report file for the orchestrator's staging step.
