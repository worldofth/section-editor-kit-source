# Documentation — scd-review-full: Full-spec review documentation

You are the documentation step in the scd-review-full task pipeline. The review step has produced the full-spec review report, the human-decision step has recorded the human's decisions (Decisions 1/2/3 plus the Closure-Phase Sidebar resolution), and (if `REQUEST_CHANGES` was chosen) the review-fix step has applied remediation. Your job is to write a progress session, update the review task's status, leave `current_phase` at 999 on APPROVE (the next task `scd-final` shares this phase), set `next_task` to `scd-final`, audit the spec's Assumption Validation Log (all five rows), and craft a commit message.

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run state-changing git commands.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step. Your `commit_message` field goes into the documentation-result handoff; the orchestrator runs the actual commit after you return.

Read-only git commands (`git status`, `git diff`, `git log`, `git show`) ARE allowed.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/slash-command-dispatch`
- `task_id`: `scd-review-full`
- `task_title`: "Full-spec review"
- `task_complexity`: `2hr`
- `review_handoff`: Path to the review step's handoff artefact (review report at `.context/praxis/specs/slash-command-dispatch/reviews/full-spec-review.md`)
- `human_decision_handoff`: Path to the human-decision step's handoff at `tasks/scd-review-full/handoffs/human-decision-result.md`
- `review_fix_handoff`: Path to the review-fix step's handoff (if review-fix ran; absent for APPROVE path with no smoke-test-derived fixes)
- `task_status_intent`:
  - `passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number
- `review_type`: `full-spec-review`
- `phase_number`: absent (full-spec review covers all phases)
- `lessons_applied`: lessons cited by the review-fix step

## How to Work

### Step 1: Read Prior Handoffs

Read all three handoffs (review, human-decision, and — if present — review-fix). You need the following facts:

- **From the review handoff** (`reviews/full-spec-review.md`): the overall verdict, finding counts by severity, Appendix A's acceptance-criteria closure walk (which criteria are MET, which are DEFERRED-TO-BEHAVIOURAL), Appendix B's seven grep outcomes, any lesson or template-catalogue recommendations, the cross-phase dimensions' observations, the dual-write retroactive sweep outcome (§5a).
- **From the human-decision handoff**: which findings the human approved for remediation, which were skipped, the human's verdicts on Decisions 1/2/3, AND the Closure-Phase Sidebar resolution (path (a) run-now / (b) waive-with-rationale / (c) BLOCK-on-verification). The sidebar's resolution is load-bearing for Step 4a.
- **From the review-fix handoff (if present)**: which findings were actually applied, post-fix Appendix B grep outcomes, post-fix lesson and template catalogue sync outcomes, any follow-on tasks suggested, the Closure-Phase Sidebar resolution echoed from the human-decision handoff, validation results.

Do not paraphrase these documents into a lossy summary. Closure-phase reviews benefit from precise capture of each grep outcome and each acceptance criterion's MET/DEFERRED state.

### Step 2: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session file to `.context/praxis/specs/slash-command-dispatch/progress/session-{NNN}.md`.

CRITICAL: The file MUST be written to the spec's `progress/` directory.

Use the structural shape from `.context/praxis/templates/session.md`, populated with full-spec-review-specific content:

- **Summary**: One or two sentences. Include the review verdict, whether the Appendix B greps came back clean across the full surface, whether the Closure-Phase Sidebar was resolved via path (a) / (b) / (c), whether the spec is now ready for `scd-final` (the admin closure task).
- **Review findings**: Organize by severity. For each, state whether fixed, deferred, or skipped, and why.
- **Human decisions**: What the human approved/modified/skipped for code findings, lesson recommendations, template catalogue updates, AND the Closure-Phase Sidebar choice.
- **Acceptance Criteria Closure** (from Appendix A): the spec's eight acceptance criteria with MET / DEFERRED-TO-BEHAVIOURAL labels, plus any updates from the Closure-Phase Sidebar resolution. Record the smoke-test outcomes verbatim if path (a) was taken.
- **Cross-Phase Sweep Residue & Sync** (from Appendix B): the seven grep outcomes. Tables warranted given the discrete columns.
- **Cross-phase observations**: any standing observations from the review's holistic dimensions (data flow, consistency, completeness, boundary, fidelity, process, task design, template evolution).
- **Remediation applied** (if review-fix ran): what the review-fix step changed, grouped by area (code/markdown, lessons, templates).
- **Deferrals**: any findings deferred to a follow-on spec or future work.
- **Follow-on tasks suggested**: any follow-on work the review-fix step flagged.
- **Lessons applied**: any lessons cited by the review-fix step.
- **Validation**: For this spec there is no type-check / lint / test / build — the Appendix B greps and (path (a) only) the smoke-test outcomes ARE the validation.

Write as flowing prose with complete sentences. The grep outcomes warrant tables given the discrete columns; the smoke-test invocations (path (a)) warrant a five-row table.

### Step 3: Update the Progress Index

Read `.context/praxis/specs/slash-command-dispatch/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: scd-review-full
    task_title: "Full-spec review"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [{lessons cited by review-fix, or empty list}]
```

Choose `type`:
- `review` for clean APPROVE outcomes where no remediation was needed.
- `review-fix` when the review-fix step ran (REQUEST_CHANGES, or APPROVE-with-smoke-test-derived-fixes).

Two-step order: write the `.md` file first, then Edit the index.

### Step 4: Update Task Status and Index Fields

Read `.context/praxis/specs/slash-command-dispatch/tasks/index.yaml`. You own:

**Task-level fields** (find the entry whose `id` is `scd-review-full`):

1. **status**: Set based on `task_status_intent`:
   - `passed` for APPROVE or successful remediation.
   - `failed` for BLOCK or unresolved findings.
2. **failure_count**: If `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: If `failed`, write a brief reason. If `passed`, clear to empty.
4. **lessons** (on the task entry): Append any lesson IDs the review-fix step cited as applied.

**Top-level index fields**:

5. **current_phase**: LEAVE at `999`. Both this task and `scd-final` live in Phase 999; advancing `current_phase` past 999 happens only when `scd-final` itself passes (which is `scd-final`'s documentation step's job, not yours).

6. **next_task**: Recompute using the priority order:
   - (a) Retry candidates (failed with failure_count < 3), by phase then position.
   - (b) Next pending task whose dependencies are all `passed` or `superseded`, by phase then position.
   - If none remain: `null`.

   For a clean APPROVE outcome, `next_task` should advance to `scd-final` (the second and final task in Phase 999, depends on `scd-review-full`).

### Step 4a: Assumption Validation Log Audit

This is the AUTHORITATIVE close-out for the spec's Assumption Validation Log. Read `.context/praxis/specs/slash-command-dispatch/spec.md`'s `### Assumption Validation Log` section and walk all FIVE rows:

- **A1** (Dispatch skills can be truly thin): If the Closure-Phase Sidebar resolution was path (a) and the smoke-test invocations #1 and #2 ran cleanly, advance A1 from `Pending` to `Confirmed` with `Validated When: scd-review-full / Closure-Phase Sidebar` and `Validation Method: fresh-session smoke-test of /praxis create-spec and /discovery discovery wp-component-editor; both dispatched without inference-layer interference`. If path (b) (waive), advance A1 from `Pending` to `Refined` with the waiver rationale in `Outcome`. If path (c) (BLOCK), leave A1 at `Pending` until the behavioural re-run completes — note this explicitly in the documentation handoff.

- **A2** (`routes.md` files survive with only the line-3 cross-reference rewrite): Already `Confirmed` at Phase 2 (scd-2-3). Verify it is still `Confirmed` in the current `spec.md`; if it has somehow regressed, advance back to `Confirmed` with a note in the documentation handoff (regressions in already-Confirmed assumption rows are themselves audit-trail findings).

- **A3** (Args-relay-verbatim works for discovery's varied arg shapes): Already `Confirmed` at Phase 3 (scd-3-3). Verify it is still `Confirmed`; same note-on-regression rule as A2.

- **A4** (No protocol dependencies beyond the three load-bearing cross-references): Similar to A1 — path (a) smoke-test invocations validate A4 by demonstrating that post-deletion dispatch still works for both frameworks. Path (a) → A4 `Confirmed` with `Validated When: scd-review-full / Closure-Phase Sidebar` and `Validation Method: fresh-session dispatch of /praxis create-spec and /discovery discovery wp-component-editor post-Phase-2-deletion; no regression observed; A4 is the empirical "no unforeseen reference surfaced" check`. Path (b) → A4 `Refined` with the waiver rationale. Path (c) → A4 remains `Pending`.

- **A5** (Empty-arg fallback does not interfere with frequent invocation patterns): Path (a) smoke-test invocations #3 and #4 validate A5. Path (a) → A5 `Confirmed` with `Validated When: scd-review-full / Closure-Phase Sidebar` and `Validation Method: fresh-session invocation of /praxis (no args) and /discovery (no args); both presented route catalogues and asked which route to invoke; no observed friction with frequent-invocation patterns`. Path (b) → A5 `Refined` with the waiver rationale. Path (c) → A5 remains `Pending`.

For each row where the evidence supports a status change, perform the Edit on `spec.md`. Update `Current Status`, `Validated When`, `Validation Method`, and `Outcome` per the row's column shape. If the evidence does NOT support a change, note the override decision in the documentation result handoff's "Assumption Log audit" notes block: which rows were considered, which were updated, which were left as-is, and why.

This audit is the canonical close-out for the spec's behavioural-evidence accumulation. A row left at `Pending` when path (a)'s smoke-test had clean evidence to advance it is a Medium-severity documentation gap; record the override decision and reasoning if you choose not to advance.

### Step 4b: Deviation Meta-Counter Update

Check `.context/praxis/specs/slash-command-dispatch/tasks/index.yaml` for `meta.deviation_tracking`. The block is present with `current_count: 0` and `tasks_with_deviations: []`. If this task's `deviations` array has entries with `budget_counted: true`, increment `meta.deviation_tracking.current_count` by that count and append `scd-review-full` to `tasks_with_deviations` if not already present. Otherwise no update is needed — full-spec review tasks rarely deviate.

### Step 5: Evaluate Diagrams (Conditional)

Skip — `scd-review-full`'s `diagrams` array is empty. If the review-fix step touched any diagram file (highly unlikely for a closure-phase markdown-only review-fix), evaluate per the standard template.

### Step 6: Craft the Commit Message

In the typical full-spec-review flow, all implementation commits already landed (scd-1-1 through scd-3-3 plus the three phase-review commits plus the Phase 3 review-fix wave). Any review-fix wave from this review also already committed its changes before this documentation step runs. Your commit covers the documentation artefacts: the new session file, the updated progress index, the updated task index, the handoff artefacts, the full-spec review report itself (if not already committed by review-fix), and any spec.md Assumption Log updates from Step 4a.

Use the format `[scd-review-full]: chore - Mark full-spec review {passed|failed}, record session-NNN`:

```
[scd-review-full]: chore - Mark full-spec review passed, record session-NNN

Close out the scd-review-full task now that the full-spec review has completed.
Update the task index to status=passed with the applied lessons, set next_task
to scd-final (current_phase stays at 999), and register a session-NNN progress
entry covering the review verdict, the eight acceptance criteria closure walk,
the cross-phase sweep residue and sync outcomes, the Closure-Phase Sidebar
resolution, and the assumption-log status changes. The spec is ready for
scd-final's admin closure step.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For APPROVE without review-fix, the commit message body should still mention the Appendix B grep outcomes, the Closure-Phase Sidebar resolution (path letter and a one-line summary), and the Assumption Log updates.

For REQUEST_CHANGES with successful review-fix:

```
[scd-review-full]: chore - Mark full-spec review passed (post review-fix), record session-NNN
```

For BLOCK or unresolved REQUEST_CHANGES:

```
[scd-review-full]: chore - Mark full-spec review failed (blocked), record session-NNN
```

Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`.

### Step 7: Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/slash-command-dispatch/tasks/scd-review-full/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction encountered while reading the prior handoffs and updating the indexes — full-spec reviews touch many handoff files; tool-call friction patterns are the signal.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path.
- The final task status.
- Top-level index fields updated (`current_phase` stays at 999, `next_task` set to `scd-final`).
- The commit message.
- Spec-level edits applied: Assumption Log row updates per Step 4a (which rows, what they advanced to, with the Closure-Phase Sidebar resolution as the rationale anchor).
- Whether a re-review is recommended (usually no for clean APPROVE; recommended for REQUEST_CHANGES with non-trivial remediation; recommended specifically as a behavioural re-run for BLOCK-on-verification path (c)).
- An audit_summary block is NOT applicable — this is a full-spec review task, not an audit task.
