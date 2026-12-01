# Documentation — wpi-2-review: Phase 2 review documentation

You are the documentation step in the wpi-2-review task pipeline. The review step has produced a review report, the human-decision step has recorded the human's decisions, and (if `REQUEST_CHANGES` was chosen) the review-fix step has applied remediation. Your job is to write a progress session, update the review task's status, advance the top-level `current_phase` from 2 to 3 on APPROVE, set `next_task` to `wpi-3-1`, and craft a commit message.

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run state-changing git commands.

This documentation step adapts `.context/praxis/templates/documentation/review.md` — the review-pipeline variant whose context fields include `review_handoff`, `human_decision_handoff`, `review_fix_handoff`, and `task_status_intent`.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step.

Read-only git commands (`git status`, `git diff`, `git log`, `git show`) ARE allowed.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/wordpress-integrations`
- `task_id`: `wpi-2-review`
- `task_title`: "Phase 2 review — SectionRenderService extraction"
- `task_complexity`: `1hr`
- `review_handoff`: Path to the review step's handoff (review report at `.context/praxis/specs/wordpress-integrations/reviews/phase-2-review.md`)
- `human_decision_handoff`: Path to the human-decision step's handoff at `tasks/wpi-2-review/handoffs/human-decision-result.md`
- `review_fix_handoff`: Path to the review-fix step's handoff (if review-fix ran; absent for APPROVE / BLOCK paths)
- `task_status_intent`:
  - `passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number
- `review_type`: `phase-review`
- `phase_number`: `2`
- `lessons_applied`: lessons cited by the review-fix step

## How to Work

### Step 1: Read Prior Handoffs

Read all three handoffs (review, human-decision, and — if present — review-fix). You need the following facts:

- **From the review handoff**: the overall verdict, finding counts by severity, the Appendix A SectionRenderService extraction verification outcomes (refactors-replace three-grep results, walker shape audit, cross-source walker symmetry parity table, PreviewControllerTest parity check), the Appendix B REST route verification outcomes (route registration audit, permission strictness, error-code precision, constructor signature additive check, `make test` result, `--testdox` discovery), any lesson or template catalogue recommendations.
- **From the human-decision handoff**: which findings the human approved for remediation, which were skipped, the human's verdicts on Decisions 1, 2, and 3.
- **From the review-fix handoff (if present)**: which findings were actually applied, post-fix Appendix A + B re-runs, any follow-on tasks suggested, the post-fix `make test` result.

Do not paraphrase these documents into a lossy summary.

### Step 2: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session file to `.context/praxis/specs/wordpress-integrations/progress/session-{NNN}.md`.

CRITICAL: The file MUST be written to the spec's `progress/` directory.

Use the structural shape from `.context/praxis/templates/session.md`, populated with review-specific content:

- **Summary**: One or two sentences. Include the review verdict, whether Appendix A's refactors-replace + walker-symmetry checks came back clean, whether Appendix B's permission audit + `make test` re-run passed, whether remediation was applied, whether Phase 2 is now closed and the spec advances to Phase 3.
- **Review findings**: Organize by severity. For each, state whether fixed, deferred, or skipped, and why.
- **Human decisions**: What the human approved/modified/skipped for code findings, lesson recommendations, and template catalogue updates.
- **SectionRenderService extraction verification**: Record the Appendix A outcomes — the three refactors-replace greps (each zero hits or hit counts), the walker shape audit (config-driven vs path-and-loop), the cross-source walker symmetry parity table (per descent shape), the PreviewControllerTest parity (byte-identical or diff), the Bootstrap instantiation order. The audit IS Phase 2's load-bearing architectural validation; the session is the audit trail.
- **REST route verification**: Record the Appendix B outcomes — the route registration mechanical audit, the permission strictness audit, the error-code precision audit, the constructor signature additive check, the `make test` re-run result, the `--testdox` discovery for both new test classes, the A1 assumption-log audit, and (if run) the end-to-end smoke test result.
- **Remediation applied** (if review-fix ran): What the review-fix step actually changed, grouped by area (walker remediation / permission tightening / test method addition / etc.).
- **Deferrals**: Any findings deferred to `wpi-review-full` or to a follow-on task.
- **Follow-on tasks suggested**: Any follow-on work the review-fix step flagged but did not execute (the orchestrator may create separate task entries).
- **Lessons applied**: Any lessons cited by the review-fix step.
- **Validation**: For Phase 2 the canonical validation is `make test` (the full free + premium PHPUnit suite). Appendix B's re-run captures the live verdict.

Write as flowing prose with complete sentences. The cross-source walker symmetry parity table is a discrete-columns artefact that warrants a table reproduction in the session; the refactors-replace grep results are best as a small table or compact code block.

### Step 3: Update the Progress Index

Read `.context/praxis/specs/wordpress-integrations/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: wpi-2-review
    task_title: "Phase 2 review — SectionRenderService extraction"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: []
```

Two-step order: write the `.md` file first, then Edit the index.

`lessons_applied: []` is the default for the review task itself. If the review-fix step cited specific lessons (e.g., `refactors-replace` was the discipline behind a remediation), include them here.

`type: review` for an APPROVE-only path or a BLOCK; `type: review-fix` if review-fix ran and applied remediation.

### Step 4: Update Task Status and Index Fields

Read `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`. You own:

**Task-level fields** (entry whose `id` is `wpi-2-review`):

1. **status**: Set per `task_status_intent` (`passed` for APPROVE / successful REQUEST_CHANGES; `failed` for BLOCK).
2. **failure_count**: increment on `failed`, leave unchanged on `passed`.
3. **last_failure_reason**: brief reason on `failed`, empty on `passed`.

**Top-level index fields**:

4. **current_phase**: On APPROVE (status: passed), advance from `2` to `3` (Phase 3 is shortcode pass-through in text-typed fields). On BLOCK (status: failed), leave at `2`.
5. **next_task**: Compute using the priority order:
   - (a) Retry candidates (failed with failure_count < 3), by phase then position.
   - (b) Next pending task whose dependencies are all `passed` or `superseded`, by phase then position.
   - If none remain, `null`.
   
   On APPROVE, `next_task` should advance to `wpi-3-1` (Phase 3's first task; its dependencies are `[wpi-2-2]`, now passed via Phase 2 closure).

**On BLOCK**: also mark the most relevant Phase 2 implementation task (`wpi-2-1` or `wpi-2-2`, per the human-decision handoff's BLOCK rationale) with `status: failed` and increment its `failure_count`. The human will resume from there.

### Step 5: Assumption Validation Log Audit

The Phase 2 review's expected audit:

- A1 should have been updated to `Confirmed` (or `Invalidated`/`Refined`) by `wpi-2-1`'s documentation step. The review re-verified the row's state. If the review found A1 still `Pending` (i.e., the wpi-2-1 documentation step missed the audit), and the review-fix step (or this documentation step) is now correcting it: Edit `spec.md`'s A1 row to set:
  - `Current Status`: `Confirmed` (or `Invalidated`/`Refined` per the review's finding)
  - `Validated When`: `Phase 2 (wpi-2-1)` (the original validation source) or `Phase 2 (wpi-2-review)` (if the review surfaced new evidence)
  - `Validation Method`: cite the codebase-grep evidence (`rg -Fn "view($templatePath" outside SectionRenderService.php returned zero hits`)
  - `Outcome`: a one-sentence confirmation incorporating load-bearing facts

If A1 is already correctly updated, leave it. The other six rows (A2-A7) are owned by downstream phases and should remain untouched.

### Step 6: Craft the Commit Message

Commit type: `review` — the deliverable is a phase-review closure record (review report + human-decision handoff + optional review-fix remediation + this documentation step's session). Per the documentation/standard.md commit-type selector, `review` covers review-fix work regardless of whether the underlying remediation is production code (`fix`-shaped) or test additions (`test`-shaped).

For the APPROVE path:

```
[wpi-2-review]: chore - Phase 2 review approved (SectionRenderService extraction)

Reviewer's verdict: APPROVE. SectionRenderService extraction primitive is sound;
refactors-replace adherence is clean (three independent greps return zero hits);
the recursive-descent walker is config-driven and visit-set-symmetric with the
premium plugin's SectionDescent across all five canonical descent shapes; the
new REST route uses the per-post current_user_can('edit_post', $postId) form;
make test passes the full free + premium suite. Phase 2 closed; current_phase
advances to 3.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For the REQUEST_CHANGES path (after successful review-fix):

```
[wpi-2-review]: review - Phase 2 review remediation applied

Reviewer's verdict: REQUEST_CHANGES. Findings remediated inline:
<list each finding ID and one-line summary>. Post-fix re-runs of Appendix A
and Appendix B verifications all pass; make test green. Phase 2 closed;
current_phase advances to 3.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For the BLOCK path:

```
[wpi-2-review]: review - Phase 2 review blocked (<critical finding summary>)

Reviewer's verdict: BLOCK. Critical finding: <verbatim from human-decision
handoff>. The most relevant Phase 2 task (wpi-2-1 / wpi-2-2) is marked
status: failed. Human intervention required before Phase 3 can begin.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave `Co-Authored-By` as the literal placeholder. Keep the first line under 72 characters.

### Step 7: Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/wordpress-integrations/tasks/wpi-2-review/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (review-report parsing anomalies, human-decision handoff format surprises, `next_task` computation ambiguities). Do not describe what you documented.

## Output Format

Return per `.context/praxis/templates/handoff/documentation-result.md`. Include:

- `commit_message`: from Step 6.
- `progress_session`: path to the session file.
- `task_status_update`: new `status` for `wpi-2-review`, `failure_count`, `last_failure_reason`, `current_phase` (advanced to 3 on APPROVE), `next_task` (advanced to `wpi-3-1` on APPROVE).
- `phase_2_task_status` (on BLOCK): the Phase 2 task marked `failed`.
- `assumption_log_audit`: A1's final state.
- `diagram_evaluation`: not applicable for the review task itself (the implementation tasks already evaluated their diagrams; this documentation step does not re-evaluate).
- `notes`: any anomalies or findings worth surfacing for future review tasks (e.g., the review-fix loop iterated more than once; a finding was deferred to wpi-review-full; the human-decision handoff was ambiguous on a specific scope question).
