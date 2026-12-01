# ftc-6-review — Documentation Prompt

You are the documentation step for `ftc-6-review` — the Phase 6 review of the `field-type-coverage-audit` spec ("Close Global-Section YAML Gap"). Phase 6's substantive deliverable was a single new YAML file at `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml`, closing the originating-bug gap of the spec.

Follow the standard review-documentation flow defined in `.context/praxis/templates/documentation/review.md`. The adaptations below are Phase 6-specific. The working directory for any read-only git command is `/data/projects/wp-component-editor/`.

## Task Inputs You Receive

- `spec_path`: `.context/praxis/specs/field-type-coverage-audit`
- `task_id`: `ftc-6-review`
- `task_title`: "Phase 6 review — Close Global-Section YAML Gap"
- `task_complexity`: `1hr`
- `review_handoff`: path to the latest `tasks/ftc-6-review/handoffs/review-result-*.md`
- `human_decision_handoff`: path to the latest `tasks/ftc-6-review/handoffs/human-decision-result-*.md`
- `review_fix_handoff`: path to the latest `tasks/ftc-6-review/handoffs/review-fix-result-*.md` if the review-fix step ran; null otherwise (APPROVE path)
- `task_status_intent`: `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved REQUEST_CHANGES
- `review_type`: `phase-review`
- `phase_number`: `6`
- `lessons_applied`: any lessons the review-fix step cited

## Step 1 — Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). Extract:

- **Review verdict**: APPROVE / REQUEST_CHANGES / BLOCK; finding counts by severity; Section 2 and Section 3 recommendation counts.
- **Human decisions**: which findings were scoped for fixing (Decision 1); which lesson recommendations were approved/modified/skipped (Decision 2); which template catalogue recommendations were approved/modified/skipped (Decision 3).
- **Remediation applied** (if review-fix ran): which findings were actually fixed; any deviations from scope; final validation results.

## Step 2 — Write the Progress Session

Determine the next session number from `progress/index.yaml`. Write the session file to `progress/session-{NNN}.md` (zero-padded).

Session prose should cover:

- **Summary**: Phase 6's deliverable was a single new YAML at `wp-component-editor-pro/configs/field-types/global-section.yaml`. Phase 6 review verdict. Whether AC #7 is MET.
- **Review findings**: organise by severity as they appeared in the review report. Note the Phase 6-specific Audit A.2 (directory placement) — the canonical Critical-severity dimension. If audit A.2 passed, call out that the bug the spec exists to close did not re-manifest in the phase that closes the second-instance gap (a meaningful audit closure).
- **Human decisions**: enumerate verdicts for Decision 1 / 2 / 3.
- **Remediation applied** (if review-fix ran): cite the specific YAML edit(s), template catalogue update(s), or lesson edit(s).
- **Lessons applied**: the review's own work prescribed no lessons; ftc-6-1's `live-user-reproductions-belong-to-agent-browser-not-playwright` audit outcome can be summarised here.
- **Validation**: re-validation results from the review-fix step (if any) or the review's own re-run results.

Write as clear flowing prose. Use a findings table only if it materially clarifies the severity breakdown.

## Step 3 — Update the Progress Index

Two-step pattern: Write `.md` first, then Edit `progress/index.yaml`. The session entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ftc-6-review
    task_title: "Phase 6 review — Close Global-Section YAML Gap"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: []
```

`type: review` for APPROVE without remediation; `type: review-fix` if review-fix ran. `lessons_applied: []` typical (no lessons prescribed on the review task; the review's job is to audit ftc-6-1's lesson application, not to apply lessons of its own).

## Step 4 — Update Task Status and Index Fields

In `tasks/index.yaml`:

- `ftc-6-review` `status`: set per `task_status_intent`.
- `failure_count`: increment on failure, leave on pass.
- `last_failure_reason`: set on failure, clear on pass.
- `current_phase` at the top of the index: 6 (no change if ftc-6-1 already moved it to 6; if Phase 6 closes cleanly, the next pending task will be in Phase 7).
- `next_task` at the top: per the standard priority logic. After ftc-6-review passes, the next pending task is `ftc-7-1` (Phase 7's dependencies are independent — `dependencies: []`).

## Step 5 — Assumption Validation Log Audit

The Assumption Validation Log was fully resolved before Phase 6 (A1/A2 Pending — Phase 7 scope; A3–A7 Confirmed). Phase 6 introduced no new assumption. Walk the log as a checklist and confirm:

- A1, A2 remain Pending (Phase 7 will close them); no update.
- A3–A7 remain Confirmed; no update.
- ftc-6-1's documentation step did not modify any A-row.
- This review's review-fix step (if it ran) did not modify any A-row.

Run `git diff -- .context/praxis/specs/field-type-coverage-audit/spec.md` after the checklist. Empty diff is expected — Phase 6 should not have touched spec.md's Assumption Validation Log. A non-empty diff against the log table is a finding (one of ftc-6-1, ftc-6-review's review-fix, or this documentation step's earlier edits modified the log without justification).

Document the audit-pass result in the documentation result handoff under "Assumption Log audit" with: "All A-rows audited; A1/A2 remain Pending (Phase 7 scope); A3–A7 already Confirmed in prior phases; Phase 6 introduced no new assumption row and modified no existing row."

## Step 6 — Deviation Meta-Counter Update

Read the review-fix handoff (if present) for any `budget_counted: true` deviations during remediation. Increment `meta.deviation_tracking.current_count` and append `ftc-6-review` to `meta.deviation_tracking.tasks_with_deviations` if applicable. Pre-approved divergences (`pre_approved: true, budget_counted: false`) do NOT increment.

Most likely outcome: no deviations during a Phase 6 review-fix (the surface is small). Skip if the deviations array is empty.

## Step 7 — Evaluate Diagrams

ftc-6-review's `diagrams` array is `[]`. The coverage table at `.context/praxis/diagrams/architecture/field-type-coverage.md` is Phase 10's deliverable; Phase 6 leaves it untouched. The prevention diagram at `.context/praxis/diagrams/architecture/field-type-addition-surface.md` already documents the premium-YAML-in-pro rule; no update needed.

Skip this step unless the review-fix step modified architectural code that affects an existing diagram (unlikely for Phase 6's narrow surface).

## Step 8 — Craft the Commit Message

Commit type depends on the outcome:

- **`chore`** for a clean APPROVE — the review confirms Phase 6 closes; the commit records the review-passed bookkeeping.
- **`review`** if the review-fix step ran and applied remediation — the commit's load-bearing content is the remediation.

For APPROVE:

```
[ftc-6-review]: chore - Mark Phase 6 review passed, record session-{NNN}

Phase 6 review verdict: APPROVE. AC #7 met: global-section.yaml exists in
wp-component-editor-pro/configs/field-types/ and surfaces in the premium
config-editor picker. Audit A.2 (directory-placement) clean — the
originating-bug pattern did not re-manifest in the phase that closes its
second instance.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For REQUEST_CHANGES with successful remediation:

```
[ftc-6-review]: review - Apply Phase 6 remediation, record session-{NNN}

Phase 6 review applied remediation per human-decision scoping: <briefly
name the findings fixed>. Final validation: <validation outcomes>.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Keep the first line under 72 characters. Leave the `Co-Authored-By` line as the literal placeholder for the orchestrator to substitute.

## Step 9 — Process Reflection

Write the process reflection to `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-6-review/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns (handoff-locate, index-update conflicts, spec.md diff interpretation). Do not describe what you documented.

## Hard Constraints

- DO NOT commit. DO NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`. The orchestrator owns commits.
- Read-only git commands are allowed: `git status`, `git diff`, `git diff --stat`, `git log`, `git show`.
- Do not modify source code. Do not modify the YAML. Do not run tests.
- Do not re-visit review findings or remediation decisions. Those are recorded in the prior handoffs.

## Output Format

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`. Populate the `commit_message` field with the message authored above. Omit the `audit_summary` block (this is a review task, not an audit-style task; the standard summary section captures the review outcome).
