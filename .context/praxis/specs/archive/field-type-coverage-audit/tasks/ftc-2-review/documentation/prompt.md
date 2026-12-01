# Documentation — ftc-2-review: Phase 2 review (Prevention Diagram + Template Update)

You are the documentation step in the ftc-2-review task pipeline. The review, human-decision, and (conditionally) review-fix steps have run. Your job: record the review outcome, update task index, evaluate diagrams if review-fix touched them, craft a commit message, write a process reflection.

This prompt adapts `.context/praxis/templates/documentation/review.md` — the canonical documentation template for **review tasks**, NOT `documentation/standard.md` or `documentation/deviation.md` (those assume a generator/evaluator pair).

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run state-changing git commands.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Context

The orchestrator provides:

- `spec_path`: `.context/praxis/specs/field-type-coverage-audit`
- `task_id`: `ftc-2-review`
- `task_title`: "Phase 2 review — Prevention Diagram + Template Update"
- `task_complexity`: `1hr`
- `review_handoff`: `tasks/ftc-2-review/handoffs/review-result-{N}.md`
- `human_decision_handoff`: `tasks/ftc-2-review/handoffs/human-decision-result-{N}.md`
- `review_fix_handoff`: `tasks/ftc-2-review/handoffs/review-fix-result-{N}.md` (absent or null on APPROVE path)
- `task_status_intent`: `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number
- `review_type`: `phase-review`
- `phase_number`: `2`
- `lessons_applied`: any lessons cited by the review-fix step (typically empty on the APPROVE path)

## Step 1: Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). Capture:

- **From the review handoff** (`reviews/phase-2-review.md`): overall verdict, finding counts by severity, lesson recommendations, template catalogue recommendations, Appendix A coherence audit verdicts (A1–A8 with MET/UNMET status).

- **From the human-decision handoff**: Decision 1 (Code Findings — APPROVE/REQUEST_CHANGES/BLOCK with scoping), Decision 2 (Lesson Recommendations — APPROVE/MODIFY/SKIP), Decision 3 (Template Catalogue Recommendations — APPROVE/MODIFY/SKIP), routing decision (skip / dispatch / pause).

- **From the review-fix handoff (if present)**: findings applied, findings deferred, lesson actions applied, template catalogue actions applied, wave commits made, follow-on tasks suggested.

Do not paraphrase these documents into a lossy summary. The session entry captures the concrete decisions and outcomes, including severity counts, deferred items, and wave splits if any.

## Step 2: Write the Progress Session File

Determine the next session number: `last_session + 1`. Write to `.context/praxis/specs/field-type-coverage-audit/progress/session-{NNN}.md` (zero-padded 3 digits).

CRITICAL: file MUST be in the spec's `progress/` directory.

Use `.context/praxis/templates/session.md` as the structural starting point. Populate with review-specific content:

- **Summary**: one or two sentences capturing the outcome (the review verdict, whether remediation was applied, whether Phase 2 is now closed). Mention Appendix A's headline verdict: did the diagram + pointer coherence audit hold all eight sub-checks?

- **Review findings**: organise by severity as in the review report. For each, state whether fixed, deferred, or skipped, and why.

- **Human decisions**: what the human approved / modified / skipped across the three Decisions.

- **Remediation applied** (if review-fix ran): what the review-fix step actually changed, grouped by area (diagram edits, template edits, lesson edits, catalogue edits). Cite file paths and `rg -F` audit results.

- **Deferrals**: any findings deferred to later phases or follow-on tasks. State where the deferral is recorded.

- **Lessons applied**: lessons cited by review-fix as influencing its approach (typically empty for Phase 2 — the review itself does not introduce new lesson disciplines on this phase).

- **Validation**: validations array `[]`. The `rg -F` audits in review-fix's Step 5 are the validation surface. State the audit results from the review-fix handoff.

Write the session as clear flowing prose. Use markdown for inline code; do not fragment into bullet lists unless structurally clearer.

## Step 3: Update the Progress Index

Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session`
3. Append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ftc-2-review
    task_title: "Phase 2 review — Prevention Diagram + Template Update"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [...]
```

Choose `type`:
- `review` for clean APPROVE outcomes with no review-fix
- `review-fix` when the review-fix step ran (REQUEST_CHANGES path)

Two-step order: write the `.md` first, then Edit the index.

## Step 4: Update Task Status and Index Fields

Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Update:

**Task-level fields** (entry matching `task_id: ftc-2-review`):

1. **status**: `passed` for APPROVE or successful remediation; `failed` for BLOCK or unresolved findings (per `task_status_intent`).
2. **failure_count**: increment if `failed`; leave unchanged if `passed`.
3. **last_failure_reason**: brief reason if `failed`; clear if `passed`.
4. **lessons** (on the task entry): append any lesson IDs the review-fix step cited as applied. Typically empty.

**Top-level index fields**:

5. **current_phase**: when ftc-2-review passes, Phase 2 is closed. Advance `current_phase` from 2 to 3.
6. **next_task**: recompute via priority order. After Phase 2 closure, Phase 3's `ftc-3-1` (Author FieldTypeConfig type + extend schema pipeline + wire lint:config:field-types) has no dependencies and is the next pending task by phase-then-position ordering.

## Step 5: Evaluate Diagrams

Skip this step UNLESS review-fix touched architectural code that affects a diagram. For Phase 2:

- If review-fix edited `.context/praxis/diagrams/architecture/field-type-addition-surface.md` (the diagram itself), the edit is to the diagram, not adjacent code; no separate diagram-evaluation invocation is needed (the diagram IS the deliverable being remediated).
- If review-fix edited `.context/praxis/templates/generator/react-component.md`, that is a template, not architectural code; no diagram is affected.
- If review-fix did NOT run (APPROVE path), no diagrams are affected and this step is skipped entirely.

When in doubt, do nothing — the spec's diagrams are owned by their respective tasks, and a phase review that hand-touches a diagram is unusual.

## Step 6: Craft the Commit Message

In most review task flows, the review-fix step has already committed its changes as wave commits before the documentation step runs. The documentation commit covers only the documentation artifacts: the new session file, updated progress index, updated task index, the documentation handoff, and (if still uncommitted) the review report.

Choose the commit message form based on outcome:

**APPROVE outcome (no review-fix ran):**

```
[ftc-2-review]: chore - Mark Phase 2 review passed (clean), record session-NNN

Close out the ftc-2-review task with a clean APPROVE pass. Phase 2's
prevention diagram and template-pointer edit landed without
review-fix; Appendix A's eight coherence checks held. Advance
current_phase to 3 and next_task to ftc-3-1. Spec AC #2 closed.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

**REQUEST_CHANGES outcome (review-fix ran and remediated):**

```
[ftc-2-review]: chore - Mark Phase 2 review passed, record session-NNN

Close out the ftc-2-review task now that the review-fix wave has
landed. Findings: {summary of severity counts}. Remediation:
{summary of what review-fix changed}. Update the task index to
status=passed with any applied lessons, advance current_phase to 3
and next_task to ftc-3-1, and register a session-NNN progress entry
covering the review verdict, human decisions, and remediation scope.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

**BLOCK outcome:**

```
[ftc-2-review]: chore - Mark Phase 2 review failed (blocked), record session-NNN

Phase 2 review identified critical issues that block phase closure.
{Brief description of the blocker.} Marking {ftc-2-1 | ftc-2-2}
as status=failed; current_phase remains 2; next_task is the failed
task (retry candidate).

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Substitute your actual model name for `{model name}`. Keep the first line under 72 characters.

## Step 7: Write Process Reflection

Write `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-2-review/handoffs/process-reflection-documentation.md` using `handoff/process-reflection.md`. Focus on friction patterns encountered while reading prior handoffs and updating the indexes. Do not describe the review content.

## Output Format

Return results using `.context/praxis/templates/handoff/documentation-result.md`. Include:

- Session file path
- Final task status (`passed` or `failed`)
- Top-level index fields updated (`current_phase: 3`, `next_task: ftc-3-1` on the pass path)
- Commit message string
- Any follow-on tasks carried forward to later phases
- Whether a re-review is recommended (usually yes for REQUEST_CHANGES outcomes with non-trivial remediation; no for clean APPROVE)
