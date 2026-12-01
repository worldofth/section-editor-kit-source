# Documentation Prompt — df2-2-review: Phase 2 review

You are the documentation step in the df2-2-review pipeline. The review step produced a report, the human-decision step recorded scoping decisions, and (if Decision 1 was `REQUEST_CHANGES`) the review-fix step applied remediation. Your job is to record the review session, update the task index to close Phase 2, advance `current_phase`, set `next_task`, craft a commit message, and write a process reflection.

You adapt `.context/praxis/templates/documentation/review.md`. The deliverable is the closure record for Phase 2 of discovery-framework-v2.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, or any other state-changing git command. The orchestrator owns commits. You craft the message string and return it via the `commit_message` field; the orchestrator executes the commit after you return.

Read-only git commands are allowed: `git status`, `git diff`, `git log`, `git show`.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework-v2`
- `task_id`: `df2-2-review`
- `task_title`: "Phase 2 review — discovery orchestrator rewrite"
- `task_complexity`: `1hr`
- `review_handoff`: path to the review step's handoff
- `human_decision_handoff`: path to the human-decision step's handoff
- `review_fix_handoff`: path to the review-fix step's handoff (may be absent if Decision 1 was APPROVE)
- `task_status_intent`: the orchestrator's intended status for `df2-2-review`:
  - `status: passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `status: failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: the current last session number
- `review_type`: `phase-review`
- `phase_number`: `2`
- `lessons_applied`: any lessons the review-fix step applied

## How to Work

### Step 1 — Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). You need:

- **From the review handoff**: overall verdict (APPROVE / REQUEST_CHANGES / BLOCK recommendation); finding counts by severity; lesson and template catalogue recommendations; the Phase 2-Specific Analyses appendices' outcomes (Three-Element Contract conformance; deliberate-deletion sweep verification; lazy-context-loading commitment; slash-command dispatch surface untouched; Acceptance Criteria A2/A3/A7 supporting evidence).
- **From the human-decision handoff**: which findings the human approved for remediation (and which were skipped/deferred); the verdicts on Decisions 2 and 3.
- **From the review-fix handoff (if present)**: which findings were actually applied; deviations from the planned scope; the no-applicable-validations note for markdown-only work; the slash-command surface diff confirmation (empty); any follow-on tasks suggested.

Do not paraphrase these documents lossily. Capture the concrete decisions and outcomes.

### Step 2 — Write the Progress Session

Determine the next session number: `last_session + 1`.

Write the session `.md` file to `.context/praxis/specs/discovery-framework-v2/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use `.context/praxis/templates/session.md` as the structural starting point and populate it with review-specific content:

- **Summary**: One or two sentences capturing the outcome — the review verdict, whether remediation was applied, whether Phase 2 is now clean.
- **Review findings**: Findings organised by severity as they appeared in the review report. For each, state whether it was fixed, deferred, or skipped (and why for deferrals/skips).
- **Human decisions**: What the human approved/modified/skipped for Decision 1 (code findings), Decision 2 (lessons), Decision 3 (template catalogue).
- **Remediation applied**: What the review-fix step changed, grouped by area (SKILL content, lessons index, composition diagram, template files). Cite file paths and line ranges.
- **Slash-command surface confirmation**: State explicitly that `.claude/skills/discovery.md` remained untouched throughout Phase 2 (the `deterministic-dispatch-vs-dynamic-execution` lesson's structural assertion). Cite the review-fix handoff's surface-confirmation line.
- **Deferrals**: Any findings deferred to future phases or follow-on tasks. State clearly where the deferral is recorded.
- **Follow-on tasks suggested**: Any follow-on work the review-fix step flagged but did not execute.
- **Lessons applied**: Any lessons the review-fix step cited as influencing its approach.
- **Validation**: For Phase 2's markdown-only deliverable, type-check / lint / test / build are recorded as "N/A — markdown-only deliverable". This is the correct shape for the deliverable; the absence of mechanical validation is by design, not a gap.
- **Assumption Log audit**: Walk the spec's Assumption Validation Log. For rows A2, A3, and A7, confirm the disposition is `Pending` after Phase 2 (Phase 6 is the full-validation window; Phase 2 is supporting evidence only). For rows A1, A4, A5, A6, confirm they remain at their pre-Phase-2 disposition. If the review-fix step touched the spec's Assumption Validation Log table directly (e.g., to update A2/A3/A7's "Validation Method" with the structural evidence from Phase 2), reflect that in this section.

Write the session as clear flowing prose with complete sentences. Use markdown lists only for genuinely enumerable surfaces (the findings table; the human-decision verdicts; the validation results table).

### Step 3 — Update the Progress Index

Read `.context/praxis/specs/discovery-framework-v2/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry with `task_id: df2-2-review`, `task_title: "Phase 2 review — discovery orchestrator rewrite"`, `status` matching `task_status_intent.status`, `type: review` (clean APPROVE) or `type: review-fix` (REQUEST_CHANGES path with remediation), the `file:` pointer, and `lessons_applied:` matching what the review-fix step cited (or `[]`).

Two-step order matters: write the `.md` file first, then edit the index.

### Step 4 — Update Task Status and Index Fields

Read `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`. Update the `df2-2-review` entry:

1. `status`: `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved REQUEST_CHANGES (honour `task_status_intent.status`).
2. `failure_count`: increment if failed; leave unchanged if passed.
3. `last_failure_reason`: brief description if failed; empty if passed.
4. `lessons`: append any lesson IDs the review-fix step cited.

Update the top-level fields:

5. `current_phase`: Phase 2's review is the boundary-crosser. If `df2-2-review` passed, update `current_phase` to `3` (Phase 2 is now closed; Phase 3 is active).
6. `next_task`: Recompute. With `df2-2-review` passed, Phase 2 is complete. The next task is `df2-3-1` (Author per-category guidance files), whose dependencies array is empty (Phase 3 is parallel-eligible with Phases 1 and 2 by design but executed sequentially per project convention). Set `next_task: df2-3-1`. If `df2-2-review` failed (BLOCK or unresolved REQUEST_CHANGES), set `next_task: df2-2-review` for retry (assuming `failure_count < 3`) or `next_task: null` if `failure_count >= 3`.

### Step 5 — Diagrams (Conditional)

The task's `diagrams` array is empty. If the review-fix step touched architectural code that would affect diagrams elsewhere in the project (unlikely for Phase 2's markdown-only scope), evaluate per the standard diagram-impact decision tree. Otherwise skip this step.

### Step 6 — Craft the Commit Message

The review-fix step has already committed any code/SKILL changes as one or more wave commits before the documentation step runs (per project convention). Your commit covers the documentation artefacts: the new session file, the updated progress index, the updated task index, the handoff artefacts, and (if still uncommitted) the review report.

Use the format `[df2-2-review]: chore - Mark Phase 2 review {passed|failed}, record session-NNN`:

For an APPROVE outcome (no review-fix ran):

```
[df2-2-review]: chore - Mark Phase 2 review passed (clean), record session-NNN

Close out the df2-2-review task after the Phase 2 review verdict.
The discovery orchestrator rewrite passed structural review — the
Three-Element Contract reshaped to lazy-walk priority / acceptance-
and-deviation / between-framework-handoff, deliberate-deletion sweeps
clean (no acknowledge-gate, no Phase N H3s, no question-ledger, no
five-option menu, no skip-with-reason content, no dispatch instructions
naming the four deleted category SKILLs), lazy-context-loading
commitment honoured, slash-command dispatch surface at
.claude/skills/discovery.md untouched per the deterministic-dispatch-
vs-dynamic-execution lesson. Update the task index to status=passed,
advance current_phase to 3 and next_task to df2-3-1, and register
the session-NNN progress entry covering the review verdict and
human decisions.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For a REQUEST_CHANGES outcome with successful remediation:

```
[df2-2-review]: chore - Mark Phase 2 review passed, record session-NNN

Close out the df2-2-review task after the review-fix wave has landed.
Update the task index to status=passed with the applied lessons,
advance current_phase to 3 and next_task to df2-3-1, and register
the session-NNN progress entry covering the review verdict, human
decisions, and remediation scope.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For a BLOCK outcome:

```
[df2-2-review]: chore - Mark Phase 2 review failed (blocked), record session-NNN
```

Use your actual model name in the Co-Authored-By line. Keep the subject line under 72 characters.

### Step 7 — Process Reflection

Write a brief process reflection to `handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction encountered reading the prior handoffs and updating the indexes — not on the review content itself.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status (`passed` or `failed`)
- Top-level index fields updated (`current_phase: 3`, `next_task: df2-3-1` for the passed-Phase-2 case)
- The commit message
- Any follow-on tasks carried forward to later phases
- Whether a re-review is recommended (typically yes for REQUEST_CHANGES outcomes with non-trivial remediation)

`audit_summary` is `null` for this task (the deliverable is a review-closure record, not an audit findings document).
