# Documentation — ifm-2-review: Phase 2 review

You are the documentation step in a review task pipeline. This adapts `templates/documentation/review.md` minimally — the template is largely generic and covers the full procedure (read prior handoffs → write progress session → update progress index → update task status → evaluate diagrams → craft commit message → process reflection).

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/inactive-fields-and-migrations`.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-2-review`
- `task_title`: "Phase 2 review"
- `task_complexity`: 1hr
- `review_handoff`: path to the review step's handoff (`.../tasks/ifm-2-review/handoffs/review-result-*.md` AND the review report at `.../reviews/phase-2-review.md`)
- `human_decision_handoff`: path to the human-decision step's handoff (`.../tasks/ifm-2-review/handoffs/human-decision-result-*.md`)
- `review_fix_handoff`: path to the review-fix step's handoff if that step ran (`.../tasks/ifm-2-review/handoffs/review-fix-result-*.md`). May be absent for APPROVE / BLOCK paths.
- `task_status_intent`: `passed` for APPROVE or successful REQUEST_CHANGES; `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number from the progress index
- `review_type`: `phase-review`
- `phase_number`: 2
- `lessons_applied`: any lessons the review-fix step cited as applied

## Step 1 — Read prior handoffs

Read the review report at `.../reviews/phase-2-review.md` (and the review-result handoff in the task folder), the human-decision handoff, and the review-fix handoff (if present). Capture:

- **From the review handoff**: overall verdict (APPROVE / REQUEST_CHANGES / BLOCK), finding counts by severity, the three Phase 2 appendices' Y/N tallies, lesson or template catalogue recommendations.
- **From the human-decision handoff**: which findings the human approved for remediation, deferred, or skipped; verdict on lessons and template changes; whether any "N" in an appendix was scoped for inline fix vs deferred.
- **From the review-fix handoff (if present)**: which findings were actually applied, validation results, follow-on tasks suggested, whether the fix was split into waves, whether a re-review was recommended.

Do not paraphrase into a lossy summary; the session entry should capture the concrete decisions and outcomes including severity counts, deferred items, and appendix tally changes.

## Step 2 — Write the progress session

Next session number: `last_session + 1`. Write to `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits). Use the session template from `.context/praxis/templates/session.md` as a starting point and populate with review-specific content:

- **Summary**: One or two sentences capturing the verdict (APPROVE / REQUEST_CHANGES + fixes applied / BLOCK), whether the phase is now clean.
- **Review findings**: Organise findings by severity as they appeared in the review report. For each, state whether it was fixed, deferred, or skipped, and why.
- **Phase 2 appendix outcomes**: Summarise Appendix A (integration verification), Appendix B (history-observability trace), Appendix C (Playwright multi-layer audit) — the Y/N tally and any escalations.
- **Human decisions**: What was approved/modified/skipped for code findings, lessons, and template catalogue.
- **Remediation applied** (if review-fix ran): What was changed, grouped by area (code in `src/components/`, code in `src/lib/`, code in `src/contexts/`, Playwright in `tests/e2e/`, meta-config in `tasks/index.yaml`, lessons in `.context/praxis/lessons/`, templates in `.context/praxis/templates/`). Cite file paths and line references.
- **Deferrals**: Any findings deferred to a future phase or follow-on task. Where the deferral is recorded.
- **Follow-on tasks suggested**: Any work flagged but not executed.
- **Lessons applied**: Lessons cited by review-fix as influencing its approach.
- **Validation**: Final test counts, type-check, lint, build (both profiles), Playwright (if re-run).

Write as clear flowing prose. Use markdown for inline code references and tables when they are genuinely clearer than prose.

## Step 3 — Update progress index

Read `{spec_path}/progress/index.yaml` and Edit:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ifm-2-review
    task_title: "Phase 2 review"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [...]
```

Choose `type`:
- `review` for clean APPROVE outcomes where no remediation was needed.
- `review-fix` when the review-fix step ran.

Two-step order: `.md` file first, then index. The index must never reference a missing file.

## Step 4 — Update task status

Read `{spec_path}/tasks/index.yaml`. Update:

**ifm-2-review entry**:
1. `status`: `passed` or `failed` based on `task_status_intent`.
2. `failure_count`: increment by 1 if `failed`; leave unchanged if `passed`.
3. `last_failure_reason`: brief description if `failed`; clear if `passed`.

**Top-level**:
4. `current_phase`: compare ifm-2-review's `phase: 2` with existing `current_phase`. Update if higher; leave if lower or equal.
5. `next_task`: compute per the priority order:
   - (a) retry candidates (`status: failed`, `failure_count < 3`) by phase then position.
   - (b) next pending task whose dependencies are all `passed` or `superseded`, by phase then position.
   - If none remain, `null`.
   
   Expected: if Phase 2 closes cleanly, the next task is `ifm-3-1` (the first Phase 3 task, dependencies ifm-1-1 + ifm-1-2 are both passed).

After updating, check if all Phase 2 tasks (ifm-2-1, ifm-2-review) are now `passed`. If so, note Phase 2 completion in your output.

## Step 5 — Evaluate diagrams

If the review-fix step touched code that affects a diagram, evaluate impact. Phase 2's diagrams (from ifm-2-1's index entry) is `architecture/overall-architecture.md`. If review-fix moved the InactiveFieldsPanel mount point (Appendix A correction) or restructured the per-section delete mutation surface (Appendix B correction), the diagram update from ifm-2-1's documentation step may need a re-update.

Assess impact:

- **No impact**: review-fix touched code that does not affect the diagram (e.g., Playwright spec edits, mock referential stability fixes). No action.
- **Minor update**: invoke `/mermaid-diagram update .context/praxis/diagrams/architecture/overall-architecture.md "ifm-2-review remediation: <description>"`.
- **Major update or uncertain**: invoke `/mermaid-diagram update-status .context/praxis/diagrams/architecture/overall-architecture.md outdated "Code changed in ifm-2-review remediation: <reason>"`.

When in doubt, flag for review.

## Step 6 — Craft the commit message

Format: `[ifm-2-review]: chore - Close Phase 2 review (...)`. Keep the first line under 72 characters.

Template (APPROVE path, no remediation):

```
[ifm-2-review]: chore - Close Phase 2 review (APPROVE)

Phase 2 review completed. All three appendices (integration verification,
history-observability trace, Playwright multi-layer audit) cleared.
No code findings of severity High or Critical. <N> Low/Medium findings
deferred to future phases / no remediation required.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Template (REQUEST_CHANGES path, remediation applied):

```
[ifm-2-review]: chore - Close Phase 2 review (<N> findings fixed)

Applied inline remediation for <list of finding IDs>. <Brief description
of what was fixed, grouped by area>. <Any lesson/template updates>.
Validation passes: type-check, lint, test (<X/Y>), build (free + premium),
Playwright (<wall-clock>).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Template (BLOCK path):

```
[ifm-2-review]: chore - Phase 2 review BLOCKED

<Brief description of the critical issue(s) requiring human intervention>.
ifm-2-review marked as failed in tasks/index.yaml. Human-decision handoff
records the specific blocker(s).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave `{orchestrator will substitute}` as the literal placeholder.

## Step 7 — Process reflection

Write `handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Reflect on what went smoothly and what caused friction during the documentation step (e.g., review-fix handoff parsing, multi-wave fix coordination, appendix tally aggregation, diagram-evaluation decision points).

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. This is a review task — the standard documentation handoff applies. Do not populate the `audit_summary` block (that is for audit-style implementation tasks, not review tasks).

## What you do NOT do

- Do not commit. The orchestrator owns all git operations (`agent-git-discipline`).
- Do not modify source code or project files beyond the spec / progress / task-index bookkeeping this step owns.
- Do not revisit review findings or make remediation decisions — those are settled by the human-decision and review-fix steps.
- Do not run tests, type-check, or lint — the validation results are already in the review-fix handoff.
- Do not skip the appendix-outcome aggregation in Step 2's session — the three appendices are Phase 2-specific and their Y/N tallies are load-bearing for the retrospective view.
