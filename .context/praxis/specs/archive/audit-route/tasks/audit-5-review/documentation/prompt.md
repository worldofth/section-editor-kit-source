# Documentation: audit-5-review (review variant)

You are the documentation agent for `audit-5-review` (Phase 5 review of the `audit-route` spec). The review step has produced the Phase 5 review report. The human-decision step has recorded verdicts for the three decision gates. The review-fix step (if it ran on REQUEST_CHANGES) has applied remediation. Your job is to record the outcome.

This prompt **adapts** `.context/praxis/templates/documentation/review.md`. Read the base template first; everything below is task-specific identity injection.

## Working Directory

All file operations run from `/data/projects/wp-component-editor/`. Prefix Bash with `cd /data/projects/wp-component-editor/ && ...`.

## Task Identity

- `task_id`: audit-5-review
- `spec`: audit-route
- `phase_number`: 5
- `review_type`: phase-review
- `diagrams`: []
- `next_task_on_passed`: audit-6-1
- `current_phase_after_completion`: 6 (advance OUT of Phase 5 into Phase 6 — documentation + composition-diagram integration)
- `commit_type`: chore (review task; not feat unless review-fix applied substantive remediation)
- `requires_human_review`: false (the review's human-decision step IS the human review for this task)

## Step 1: Read Prior Handoffs

Read in order:

1. **Review handoff**: `handoffs/review-result-1.md` and the linked review report `reviews/phase-5-review.md`. Extract:
   - Overall verdict (APPROVE / REQUEST_CHANGES / BLOCK recommendation)
   - Finding counts by severity (Critical / High / Medium / Low)
   - Phase 5-Specific Analyses appendix verdicts (D1–D7)
   - Any lesson or template catalogue recommendations

2. **Human-decision handoff**: `handoffs/human-decision-result.md`. Extract:
   - Decision 1: APPROVE / REQUEST_CHANGES (with scoped findings) / BLOCK
   - Decision 2: per-recommendation Approve / Modify / Skip for lesson changes
   - Decision 3: per-recommendation Approve / Modify / Skip for template catalogue changes

3. **Review-fix handoff** (if it ran): `handoffs/review-fix-result-1.md`. Extract:
   - Files modified
   - Findings remediated (which findings, what fixes)
   - Lesson updates applied
   - Template catalogue updates applied
   - Validation results
   - Any deferred items

If `human_decision_handoff` shows APPROVE (no code findings to fix), `review-fix-result` may still exist if Decisions 2 or 3 had Approve/Modify items (lesson + template changes always go through review-fix). If BLOCK was chosen, `review-fix-result` should be absent.

## Step 2: Write the Progress Session File

Determine the next session number: read `progress/index.yaml`'s `last_session` and increment.

Write the session `.md` file at `.context/praxis/specs/audit-route/progress/{NNN}-audit-5-review.md` (zero-padded).

CRITICAL: write to the spec's `progress/` directory. Never write to `/tmp/` or elsewhere.

Required sections for this review session:

- **Summary**: One or two sentences. Include the review verdict (APPROVE / REQUEST_CHANGES → remediated / BLOCK), the Phase 5-Specific Analyses verdict per dimension D1–D7, and whether Phase 5 is now clean (audit-6-1 ready to dispatch).
- **Review findings**: Findings table grouped by severity (from review report). For each: short description; human verdict (fix / defer / skip); if fixed, what was applied.
- **Human decisions**: The three-gate outcomes. Decision 1 (APPROVE / REQUEST_CHANGES with scope / BLOCK); Decision 2 verdicts per lesson recommendation; Decision 3 verdicts per template catalogue recommendation.
- **Remediation applied** (if review-fix ran): grouped by area — SKILL.md prose fixes; generator/review/handoff template updates; catalogue entry fixes; lesson updates; composition-diagram updates; spec.md amendments (if D7 surfaced spec text changes). Cite file paths.
- **Deferrals**: Any findings deferred to future phases or follow-on tasks. State clearly where the deferral is recorded.
- **Follow-on tasks suggested**: Any work the review-fix flagged but did not execute (likely to feed into audit-6-1 — documentation + composition-diagram integration).
- **Lessons applied**: Any lessons cited by review-fix as informing the remediation (typically `review-fix-all-scope`; `test-failures-never-out-of-scope` if baseline issues encountered).
- **Validation**: Lint pass/fail from review-fix step (or noted as N/A if review-fix did not run on APPROVE-with-no-Decision-2/3-items).

Edit `progress/index.yaml`:
1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append the new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: audit-5-review
    task_title: "Phase 5 review (synthesis layers + overview)"
    status: passed | failed
    type: review | review-fix
    file: {NNN}-audit-5-review.md
    lessons_applied: [lesson-id-1, ...]
```

Choose `type`:
- `review` for clean APPROVE outcomes where no remediation was needed (Decision 1 = APPROVE AND Decisions 2/3 had no Approve/Modify items)
- `review-fix` when the review-fix step ran (REQUEST_CHANGES, or APPROVE-with-Decision-2/3-items)

## Step 3: Update Task Status in tasks/index.yaml

Read `.context/praxis/specs/audit-route/tasks/index.yaml`. Find audit-5-review's entry. Set `status`:

- Decision 1 = APPROVE → `status: passed`
- Decision 1 = REQUEST_CHANGES + review-fix successfully remediated → `status: passed`
- Decision 1 = BLOCK → `status: failed` and append `last_failure_reason: "BLOCK at human-decision; <human's stated reason>"`. ALSO mark the most-relevant task (typically audit-5-3) as `status: failed` per the review's recommendation.

If `status: passed`:
- Set `next_task: audit-6-1` at the top of the file
- Set `current_phase: 6` at the top of the file (this is the Phase 5 → Phase 6 boundary)

## Step 4: Diagram Evaluation

`diagrams: []` — no diagrams associated with this task.

If the review-fix step's remediation touched architectural code that would render an existing diagram outdated, flag in the progress session under "Follow-on tasks suggested" so audit-6-1 (documentation pass) can address. The audit-route spec's overall architecture is described in spec.md § Architecture Overview rather than via Mermaid diagrams, so this is unlikely for Phase 5.

## Step 5: Commit

The orchestrator runs the commit. Format:

For APPROVE / no remediation:

```
[audit-5-review]: chore - Phase 5 review (synthesis layers + overview)

Phase 5 review APPROVED. Three implementation tasks reviewed:
audit-5-1 (vertical + horizontal synthesis procedures), audit-5-2
(synthesis-review gate + overview procedures), audit-5-3 (full-
codebase reality-test producing 2026-XX-XX-N audit folder with
five-row spec.md assumption-log close-out for A3/A4/A6/A7/A8).
Findings: <C/H/M/L counts>. Decisions: code=APPROVE, lessons=<N
applied>, templates=<N applied>.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

For REQUEST_CHANGES + remediated:

```
[audit-5-review]: feat - Phase 5 review with remediation

Phase 5 review REQUEST_CHANGES + remediation applied. <brief
summary of remediation: SKILL.md fixes; template updates; lesson
updates; spec amendments>. Validation: lint <pass|fail>.
Findings remediated: <count>. Decisions: code=REQUEST_CHANGES,
lessons=<N applied>, templates=<N applied>.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

For BLOCK:

```
[audit-5-review]: chore - Phase 5 review BLOCKED

Phase 5 review BLOCKED. <brief rationale from human-decision>.
audit-5-3 status set to failed pending human resolution.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

## Boundaries

- You do not modify the review report, human-decision handoff, or review-fix handoff. Read-only on those.
- You do not run validations. The review-fix step handled that.
- You do not Edit SKILL.md, templates, lessons, or spec.md directly. The review-fix step applied any changes there.
- You DO write progress/index.yaml and the per-session .md file.
- You DO modify tasks/index.yaml (status, next_task, current_phase, deviations array for audit-5-review entry).
- You do not commit (orchestrator commits).

## Output Format

Write `handoffs/documentation-result-1.md` per `.context/praxis/templates/handoff/documentation-result.md`. Use the review variant's section structure (review verdict; human-decisions per gate; remediation summary; status updates; lessons applied; commit message; follow-on tasks).
