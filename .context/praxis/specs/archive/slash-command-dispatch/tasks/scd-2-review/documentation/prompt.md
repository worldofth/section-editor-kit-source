# Documentation — scd-2-review: Phase 2 review documentation

You are the documentation step in the scd-2-review task pipeline.
The review step has produced a review report, the human-decision
step has recorded the human's decisions, and (if `REQUEST_CHANGES`
was chosen) the review-fix step has applied remediation. Your job
is to write a progress session recording what the review found
and what the review-fix step (if any) applied, update the review
task's status, advance the top-level `current_phase` to 3 on
APPROVE, and craft a commit message.

You do not modify source code. You do not run tests. You do not
revisit review findings or make remediation decisions. You do not
run state-changing git commands.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git
reset`, `git rebase`, or any other state-changing git command.
The orchestrator owns the commit step. Your `commit_message`
field goes into the documentation-result handoff; the
orchestrator runs the actual commit after you return.

Read-only git commands (`git status`, `git diff`, `git log`,
`git show`) ARE allowed.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/slash-command-dispatch`
- `task_id`: `scd-2-review`
- `task_title`: "Phase 2 review"
- `task_complexity`: `1hr`
- `review_handoff`: Path to the review step's handoff artefact
  (review report at
  `.context/praxis/specs/slash-command-dispatch/reviews/phase-2-review.md`)
- `human_decision_handoff`: Path to the human-decision step's
  handoff artefact (at
  `tasks/scd-2-review/handoffs/human-decision-result.md`)
- `review_fix_handoff`: Path to the review-fix step's handoff
  artefact (if review-fix ran; may be absent for APPROVE path)
- `task_status_intent`:
  - `passed` for APPROVE or successful REQUEST_CHANGES
    remediation
  - `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number
- `review_type`: `phase-review`
- `phase_number`: `2`
- `lessons_applied`: lessons cited by the review-fix step

## How to Work

### Step 1: Read Prior Handoffs

Read all three handoffs (review, human-decision, and — if
present — review-fix). You need the following facts:

- **From the review handoff**: the overall verdict, finding
  counts by severity, the Appendix A behavioural-re-test plan,
  the Appendix B three-cross-reference audit results, any
  lesson or template catalogue recommendations.
- **From the human-decision handoff**: which findings the human
  approved for remediation, which were skipped, the human's
  actual re-test outcomes (the human ran the five invocations
  from fresh sessions and recorded outcomes in the Decision 1
  response), the verdicts on Decisions 2 and 3.
- **From the review-fix handoff (if present)**: which findings
  were actually applied, post-fix re-test outcomes, post-fix
  cross-reference-audit grep counts, cross-source parity status
  post-fix, any follow-on tasks suggested, validation results.

Do not paraphrase these documents into a lossy summary. The
session should capture the concrete decisions and outcomes.

### Step 2: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session file to
`.context/praxis/specs/slash-command-dispatch/progress/session-{NNN}.md`.

CRITICAL: The file MUST be written to the spec's `progress/`
directory.

Use the structural shape from
`.context/praxis/templates/session.md`, populated with
review-specific content:

- **Summary**: One or two sentences. Include the review
  verdict, the human's re-test outcomes per the five
  invocations, whether remediation was applied, whether Phase 2
  is now clean.
- **Review findings**: Organize by severity. For each, state
  whether fixed, deferred, or skipped, and why.
- **Human decisions**: What the human approved/modified/skipped
  for code findings, lesson recommendations, and template
  catalogue updates. Quote the re-test outcomes verbatim from
  the human-decision handoff — these are load-bearing for A2
  and A4 validation in spec.md's Assumption Log.
- **Cross-reference audit**: Record the Appendix B grep
  outcomes (narrow + broader). The audit is the structural
  catch for incomplete protocol deletion; the session is the
  audit trail.
- **Remediation applied** (if review-fix ran): What the
  review-fix step actually changed, grouped by area. Cite
  specific file paths, cross-source parity status post-fix, and
  the post-fix audit grep outcomes.
- **Deferrals**: Any findings deferred to future phases. State
  where the deferral is recorded (often the surface for Phase 3
  if the deferred finding is a stale-slash-command reference
  Phase 3 will sweep).
- **Follow-on tasks suggested**: Any follow-on work the
  review-fix step flagged but did not execute.
- **Lessons applied**: Any lessons cited by the review-fix
  step.
- **Validation**: Behavioural re-test outcomes per invocation
  (post fix if review-fix ran). For Phase 2 there is no
  type-check / lint / test / build — the re-test and the
  cross-reference audit ARE the validation.

Write as flowing prose with complete sentences. Use markdown
for inline code, code blocks, and simple headings. The re-test
outcomes and the audit grep outcomes warrant tables given the
discrete columns.

### Step 3: Update the Progress Index

Read
`.context/praxis/specs/slash-command-dispatch/progress/index.yaml`,
then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: scd-2-review
    task_title: "Phase 2 review"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [{lessons cited by review-fix, or empty list}]
```

Choose `type`:
- `review` for clean APPROVE outcomes where no remediation was
  needed.
- `review-fix` when the review-fix step ran (most common for
  REQUEST_CHANGES).

Two-step order: write the `.md` file first, then Edit the
index.

### Step 4: Update Task Status and Index Fields

Read
`.context/praxis/specs/slash-command-dispatch/tasks/index.yaml`.
You own the following fields:

**Task-level fields** (find the entry whose `id` is
`scd-2-review`):

1. **status**: Set based on `task_status_intent`:
   - `passed` for APPROVE or successful remediation.
   - `failed` for BLOCK or unresolved findings.
2. **failure_count**: If `failed`, increment by 1. If `passed`,
   leave unchanged.
3. **last_failure_reason**: If `failed`, write a brief reason.
   If `passed`, clear to empty.
4. **lessons** (on the task entry): Append any lesson IDs the
   review-fix step cited as applied.

**Top-level index fields**:

5. **current_phase**: If `status: passed`, ADVANCE from `2` to
   `3`. Phase 3 ("Sweep stale slash-command references") is now
   the active phase. If `status: failed`, leave `current_phase`
   at `2`.

6. **next_task**: Recompute using the priority order:
   - (a) Retry candidates (failed with failure_count < 3), by
     phase then position.
   - (b) Next pending task whose dependencies are all `passed`
     or `superseded`, by phase then position.
   - If none remain: `null`.

   For a clean APPROVE outcome, `next_task` should advance to
   `scd-3-1` (the first task in Phase 3, depends on
   `scd-2-review`).

### Step 4a: Assumption Validation Log Audit

Read
`.context/praxis/specs/slash-command-dispatch/spec.md`'s
Assumption Validation Log. The behavioural re-test and the
cross-reference audit in the human-decision handoff are the
load-bearing evidence for Phase 2's two Pending assumptions:

- **A2** ("`routes.md` files survive with only the line-3
  cross-reference rewrite"): the outcomes of invocations 3 and
  4 (`/praxis` and `/discovery` alone, where the empty-arg
  fallback presents the catalogue) plus the cross-reference
  audit's confirmation that the catalogue bodies below line 5
  are byte-identical. If both pass, A2 is `Confirmed`. If the
  catalogue layout regressed, A2 is `Invalidated` or `Refined`.
- **A4** ("No protocol dependencies beyond the three
  load-bearing cross-references"): the outcome of all five
  invocations (none should regress) plus the Appendix B
  broader-grep audit. If the broader grep returned zero hits
  and all five invocations passed, A4 is `Confirmed`. If the
  broader grep surfaced an unforeseen reference, A4 is
  `Invalidated` or `Refined`.

For each row where the evidence supports a status change,
perform the Edit on `spec.md`:

- Update `Current Status` from `Pending` to `Confirmed` /
  `Challenged` / `Invalidated` / `Refined`.
- Set `Validated When` to `Phase 2 (scd-2-review)`.
- Set `Validation Method` to a concrete description naming the
  invocation(s) and the audit greps (e.g., "End-of-Phase-2
  manual behavioural re-test; invocations 1-5 from fresh
  sessions; cross-reference audit per Appendix B; recorded in
  tasks/scd-2-review/handoffs/human-decision-result.md").
- Set `Outcome` to a one-sentence confirmation incorporating
  load-bearing facts from the re-test and audit outcomes.

If the evidence does NOT support a change (e.g., the human
deferred the re-test or recorded ambiguous outcomes), note the
override decision in the documentation result handoff's
"Assumption Log audit" notes block: which rows were considered,
which were updated, which were left, and why.

A1, A3, A5 are Phase-1-bound. Leave them at whatever state
Phase 1's documentation step set them to.

### Step 4b: Deviation Meta-Counter Update

Check `tasks/index.yaml` for `meta.deviation_tracking`. If
present and this task's `deviations` array has entries with
`budget_counted: true`, increment
`meta.deviation_tracking.current_count` by that count and append
`scd-2-review` to `tasks_with_deviations` if not already
present.

### Step 5: Evaluate Diagrams (Conditional)

Skip — `scd-2-review`'s `diagrams` array is empty. (If the
review-fix step touched any architecturally-significant code,
evaluate the spec's diagrams; for Phase 2 this is unlikely
because the deliverables are markdown.)

### Step 6: Craft the Commit Message

In the typical Phase 2 review flow, scd-2-1, scd-2-2, and
scd-2-3's commits already landed. Any review-fix wave (if it
ran) also already committed its changes before this
documentation step runs. Your commit covers the documentation
artefacts: the new session file, the updated progress index,
the updated task index, the handoff artefacts, the review
report itself (if not already committed by review-fix), and
any spec.md Assumption Log updates from Step 4a.

Use the format
`[scd-2-review]: chore - Mark Phase 2 review {passed|failed}, record session-NNN`:

```
[scd-2-review]: chore - Mark Phase 2 review passed, record session-NNN

Close out the scd-2-review task now that the Phase 2 review has
completed. Update the task index to status=passed with the
applied lessons, advance current_phase from 2 to 3, set
next_task to scd-3-1, and register a session-NNN progress entry
covering the review verdict, the human's behavioural-re-test
outcomes (A2/A4 evidence), the cross-reference audit results,
and the remediation scope. Update spec.md's Assumption
Validation Log where re-test and audit evidence support the row
updates.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For APPROVE without review-fix, the commit message body should
still mention the re-test outcomes and audit grep results —
they are Phase 2's load-bearing validation surface and the
audit trail should capture them.

For REQUEST_CHANGES with successful review-fix, name the
review-fix wave commit and the remediation scope:

```
[scd-2-review]: chore - Mark Phase 2 review passed (post review-fix), record session-NNN
```

For BLOCK or unresolved REQUEST_CHANGES:

```
[scd-2-review]: chore - Mark Phase 2 review failed (blocked), record session-NNN
```

Leave the `Co-Authored-By` line as the literal placeholder.

### Step 7: Write Process Reflection

Write a brief process reflection to
`.context/praxis/specs/slash-command-dispatch/tasks/scd-2-review/handoffs/process-reflection-documentation.md`
using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`.
Focus on friction patterns encountered while reading the prior
handoffs and updating the indexes — not on the review content
itself.

## Output Format

Return your results using the documentation result handoff
format defined in
`.context/praxis/templates/handoff/documentation-result.md`.
Include:

- The session file path.
- The final task status.
- Top-level index fields updated (`current_phase` advanced to
  3 on APPROVE, `next_task` set to `scd-3-1` or equivalent).
- The commit message.
- Spec-level edits applied (Assumption Log row updates).
- Whether a re-review is recommended (usually yes for
  REQUEST_CHANGES outcomes with non-trivial remediation).
