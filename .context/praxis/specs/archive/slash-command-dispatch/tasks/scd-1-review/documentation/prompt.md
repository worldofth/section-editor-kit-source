# Documentation — scd-1-review: Phase 1 review documentation

You are the documentation step in the scd-1-review task pipeline. The
review step has produced a review report, the human-decision step has
recorded the human's decisions, and (if `REQUEST_CHANGES` was chosen)
the review-fix step has applied remediation. Your job is to write a
progress session recording what the review found and what the
review-fix step (if any) applied, update the review task's status,
advance the top-level `current_phase` to 2 on APPROVE, and craft a
commit message.

You do not modify source code. You do not run tests. You do not
revisit review findings or make remediation decisions. You do not run
state-changing git commands.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git
rebase`, or any other state-changing git command. The orchestrator owns
the commit step. Your `commit_message` field goes into the
documentation-result handoff; the orchestrator runs the actual commit
after you return.

Read-only git commands (`git status`, `git diff`, `git log`, `git
show`) ARE allowed.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/slash-command-dispatch`
- `task_id`: `scd-1-review`
- `task_title`: "Phase 1 review"
- `task_complexity`: `1hr`
- `review_handoff`: Path to the review step's handoff artefact
  (review report at
  `.context/praxis/specs/slash-command-dispatch/reviews/phase-1-review.md`)
- `human_decision_handoff`: Path to the human-decision step's handoff
  artefact (at
  `tasks/scd-1-review/handoffs/human-decision-result.md`)
- `review_fix_handoff`: Path to the review-fix step's handoff artefact
  (if review-fix ran; may be absent for APPROVE path)
- `task_status_intent`:
  - `passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number
- `review_type`: `phase-review`
- `phase_number`: `1`
- `lessons_applied`: lessons cited by the review-fix step

## How to Work

### Step 1: Read Prior Handoffs

Read all three handoffs (review, human-decision, and — if present —
review-fix). You need the following facts:

- **From the review handoff**: the overall verdict, finding counts by
  severity, the Appendix A behavioural-smoke-test test plan, the
  Appendix B parity re-audit result, any lesson or template catalogue
  recommendations.
- **From the human-decision handoff**: which findings the human
  approved for remediation, which were skipped, the human's actual
  smoke-test outcomes (the human ran the five invocations from fresh
  sessions and recorded outcomes in the Decision 1 response), the
  verdicts on Decisions 2 and 3.
- **From the review-fix handoff (if present)**: which findings were
  actually applied, post-fix smoke-test outcomes, cross-source parity
  status post-fix, any follow-on tasks suggested, validation results.

Do not paraphrase these documents into a lossy summary. The session
should capture the concrete decisions and outcomes.

### Step 2: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session file to
`.context/praxis/specs/slash-command-dispatch/progress/session-{NNN}.md`.

CRITICAL: The file MUST be written to the spec's `progress/` directory.

Use the structural shape from `.context/praxis/templates/session.md`,
populated with review-specific content:

- **Summary**: One or two sentences. Include the review verdict, the
  human's behavioural-smoke-test outcomes per the five invocations,
  whether remediation was applied, whether Phase 1 is now clean.
- **Review findings**: Organize by severity. For each, state whether
  fixed, deferred, or skipped, and why.
- **Human decisions**: What the human approved/modified/skipped for
  code findings, lesson recommendations, and template catalogue
  updates. Quote the smoke-test outcomes verbatim from the
  human-decision handoff — these are load-bearing for A1, A3, A5
  validation in spec.md's Assumption Log.
- **Remediation applied** (if review-fix ran): What the review-fix
  step actually changed, grouped by area. Cite specific file paths
  and the cross-source parity status post-fix.
- **Deferrals**: Any findings deferred to future phases. State where
  the deferral is recorded.
- **Follow-on tasks suggested**: Any follow-on work the review-fix
  step flagged but did not execute.
- **Lessons applied**: Any lessons cited by the review-fix step.
- **Validation**: Behavioural smoke-test outcomes per invocation (post
  fix if review-fix ran). For Phase 1 there is no type-check / lint /
  test / build — the smoke test IS the validation.

Write as flowing prose with complete sentences. Use markdown for inline
code, code blocks, and simple headings. The smoke-test outcomes warrant
a table given five discrete entries with status columns.

### Step 3: Update the Progress Index

Read `.context/praxis/specs/slash-command-dispatch/progress/index.yaml`,
then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: scd-1-review
    task_title: "Phase 1 review"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [{lessons cited by review-fix, or empty list}]
```

Choose `type`:
- `review` for clean APPROVE outcomes where no remediation was needed.
- `review-fix` when the review-fix step ran (most common for
  REQUEST_CHANGES).

Two-step order: write the `.md` file first, then Edit the index.

### Step 4: Update Task Status and Index Fields

Read `.context/praxis/specs/slash-command-dispatch/tasks/index.yaml`.
You own the following fields:

**Task-level fields** (find the entry whose `id` is `scd-1-review`):

1. **status**: Set based on `task_status_intent`:
   - `passed` for APPROVE or successful remediation.
   - `failed` for BLOCK or unresolved findings.
2. **failure_count**: If `failed`, increment by 1. If `passed`, leave
   unchanged.
3. **last_failure_reason**: If `failed`, write a brief reason. If
   `passed`, clear to empty.
4. **lessons** (on the task entry): Append any lesson IDs the
   review-fix step cited as applied.

**Top-level index fields**:

5. **current_phase**: If `status: passed`, ADVANCE from `1` to `2`.
   Phase 2 ("Delete routing protocol") is now the active phase. If
   `status: failed`, leave `current_phase` at `1`.

6. **next_task**: Recompute using the priority order:
   - (a) Retry candidates (failed with failure_count < 3), by phase
     then position.
   - (b) Next pending task whose dependencies are all `passed` or
     `superseded`, by phase then position.
   - If none remain: `null`.

   For a clean APPROVE outcome, `next_task` should advance to
   `scd-2-1` (the first task in Phase 2, depends on
   `scd-1-review`).

### Step 4a: Assumption Validation Log Audit

Read
`.context/praxis/specs/slash-command-dispatch/spec.md`'s Assumption
Validation Log. The behavioural smoke test in the human-decision
handoff is the load-bearing evidence for Phase 1's three Pending
assumptions:

- **A1** (dispatch skills can be truly thin): the outcome of
  invocation 1 (`/praxis create-spec`) is the primary evidence. If
  the create-spec route's Phase 1 dialogue began without
  inference-layer interference, A1 is `Confirmed`. If interference
  was observed, A1 is `Invalidated` or `Refined`.
- **A3** (args-relay-verbatim works for discovery's multi-positional
  route arg shapes): the outcome of invocation 2 (`/discovery
  discovery wp-component-editor`) and any other multi-positional
  smoke test the human ran. If the subject-id arg was relayed
  correctly, A3 is `Confirmed`. If args were dropped or mis-handled,
  A3 is `Invalidated` or `Refined`.
- **A5** (empty-arg fallback does not interfere with frequent
  invocation patterns): the outcome of invocations 3 and 4 (`/praxis`
  and `/discovery` alone). If the catalogue was presented and Claude
  asked which route to invoke, A5 is `Confirmed`. If Claude guessed,
  A5 is `Invalidated` or `Refined`.

For each row where the evidence supports a status change, perform the
Edit on `spec.md`:

- Update `Current Status` from `Pending` to `Confirmed` /
  `Challenged` / `Invalidated` / `Refined`.
- Set `Validated When` to `Phase 1 (scd-1-review)`.
- Set `Validation Method` to a concrete description naming the
  invocation(s) and the file evidence (e.g., "End-of-Phase-1 manual
  behavioural smoke test; invocation `/praxis create-spec` from fresh
  session; recorded in tasks/scd-1-review/handoffs/human-decision-result.md").
- Set `Outcome` to a one-sentence confirmation incorporating
  load-bearing facts from the smoke-test outcomes.

If the evidence does NOT support a change (e.g., the human deferred
the smoke test or recorded ambiguous outcomes), note the override
decision in the documentation result handoff's "Assumption Log audit"
notes block: which rows were considered, which were updated, which
were left, and why.

A2 and A4 are Phase-2-bound. Leave them `Pending`.

### Step 4b: Deviation Meta-Counter Update

Check `tasks/index.yaml` for `meta.deviation_tracking`. If present and
this task's `deviations` array has entries with `budget_counted:
true`, increment `meta.deviation_tracking.current_count` by that count
and append `scd-1-review` to `tasks_with_deviations` if not already
present.

### Step 5: Evaluate Diagrams (Conditional)

Skip — `scd-1-review`'s `diagrams` array is empty. (If the review-fix
step touched any architecturally-significant code, evaluate the spec's
diagrams; for Phase 1 this is unlikely because the deliverables are
markdown.)

### Step 6: Craft the Commit Message

In the typical Phase 1 review flow, scd-1-1 and scd-1-2's commits
already landed. Any review-fix wave (if it ran) also already committed
its changes before this documentation step runs. Your commit covers
the documentation artefacts: the new session file, the updated progress
index, the updated task index, the handoff artefacts, the review report
itself (if not already committed by review-fix), and any spec.md
Assumption Log updates from Step 4a.

Use the format
`[scd-1-review]: chore - Mark Phase 1 review {passed|failed}, record session-NNN`:

```
[scd-1-review]: chore - Mark Phase 1 review passed, record session-NNN

Close out the scd-1-review task now that the Phase 1 review has
completed. Update the task index to status=passed with the applied
lessons, advance current_phase from 1 to 2, set next_task to scd-2-1,
and register a session-NNN progress entry covering the review verdict,
the human's behavioural-smoke-test outcomes (A1/A3/A5 evidence), and
the remediation scope. Update spec.md's Assumption Validation Log
where smoke-test evidence supports the row update.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For APPROVE without review-fix, the commit message body should still
mention the behavioural-smoke-test outcomes — they are Phase 1's
load-bearing validation surface and the audit trail should capture
them.

For REQUEST_CHANGES with successful review-fix, name the review-fix
wave commit and the remediation scope:

```
[scd-1-review]: chore - Mark Phase 1 review passed (post review-fix), record session-NNN
```

For BLOCK or unresolved REQUEST_CHANGES:

```
[scd-1-review]: chore - Mark Phase 1 review failed (blocked), record session-NNN
```

Leave the `Co-Authored-By` line as the literal placeholder.

### Step 7: Write Process Reflection

Write a brief process reflection to
`.context/praxis/specs/slash-command-dispatch/tasks/scd-1-review/handoffs/process-reflection-documentation.md`
using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on
friction patterns encountered while reading the prior handoffs and
updating the indexes — not on the review content itself.

## Output Format

Return your results using the documentation result handoff format
defined in
`.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path.
- The final task status.
- Top-level index fields updated (`current_phase` advanced to 2 on
  APPROVE, `next_task` set to `scd-2-1` or equivalent).
- The commit message.
- Spec-level edits applied (Assumption Log row updates).
- Whether a re-review is recommended (usually yes for REQUEST_CHANGES
  outcomes with non-trivial remediation).
