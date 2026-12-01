# Documentation: e2e-2-review — Phase 2 Review Closeout

You are the documentation step in the e2e-2-review pipeline. The review step has produced `reviews/phase-2-review.md`, the human-decision step has recorded the human's decisions, and (if `REQUEST_CHANGES` was chosen) the review-fix step has applied remediation. Your job is to record the outcome, update indexes, craft a commit message, and write a process reflection. This adapts `.context/praxis/templates/documentation/review.md`.

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run git commit / stage / push — the orchestrator owns commits after the documentation step returns. The review-fix step (if it ran) likely already committed its remediation as wave commits before you run; your commit covers documentation artefacts (the new session file, the updated indexes, the handoff artifacts, and the review report itself if not already committed).

## Context Provided by the Orchestrator

- `spec_path`: `.context/praxis/specs/automated-e2e-tests/`
- `task_id`: `e2e-2-review`
- `task_title`: `"Phase 2 review — auth setup + project topology"`
- `task_complexity`: `1hr`
- `review_handoff`: path to the review step's handoff (the report at `reviews/phase-2-review.md`, surfaced via `tasks/e2e-2-review/handoffs/review-result.md`)
- `human_decision_handoff`: path to `handoffs/human-decision-result.md`
- `review_fix_handoff`: path to `handoffs/review-fix-result.md`, if review-fix ran (absent or null for APPROVE / BLOCK paths)
- `task_status_intent`: the orchestrator's intended task status:
  - `passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number from `progress/index.yaml`
- `review_type`: `phase-review`
- `phase_number`: `2`
- `lessons_applied`: any lessons cited by the review-fix step as influencing its approach

## Step 1 — Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). You need:

- **From the review handoff**: overall recommendation (APPROVE / REQUEST_CHANGES / BLOCK), finding counts by severity, the four Phase-2-specific subsection findings (Auth-Flow API Correctness, Project Topology Integrity, Cross-Source Schema Parity Verification, No-Hardcoded-Credentials Audit), Section 2 lesson recommendations, Section 3 template catalogue recommendations, and the Phase 2-Specific Analyses appendix (Assumption Validation Log status for A5 / A1).
- **From the human-decision handoff**: the human's three responses (Decision 1 code findings, Decision 2 lessons, Decision 3 templates).
- **From the review-fix handoff (if present)**: which findings were applied, deviations from planned scope, validation results (test counts, type-check, lint), follow-on tasks suggested, whether the fix was split into multiple waves with separate commits.

Do not paraphrase these into a lossy summary. The session entry captures concrete decisions and outcomes including severity counts and any wave splits.

## Step 2 — Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write `<spec_path>/progress/session-{NNN}.md` (zero-padded to 3 digits). Do **not** write to `/tmp/` or any other location.

Use `.context/praxis/templates/session.md` as a structural starting point, populated with review-specific content:

**Required sections:**

- **Summary** — one or two sentences capturing the review verdict, whether remediation ran, and whether Phase 2 is now closed cleanly. Example: *"Phase 2 review APPROVE; no remediation needed; Phase 2 closed cleanly with auth setup specs producing valid storageState on both Docker sites."*
- **Review findings** — organise by severity as in the report, including the four Phase-2-specific subsections. For each finding, state whether it was fixed (cite the review-fix wave commit if so), deferred, or skipped, and why.
- **Human decisions** — what the human approved / modified / skipped across all three decisions.
- **Remediation applied** — what review-fix actually changed, grouped by area (code in `tests/e2e/auth/` or `playwright.config.ts`, lessons in `.context/praxis/lessons/`, templates in `.context/praxis/templates/`). Cite specific file paths and line refs where helpful. If the fix was split into waves, document each wave with its commit hash.
- **Deferrals** — any findings deferred to later phases or follow-on tasks, with the deferral location (a note in `project-plan.md`, a new pending task, etc.).
- **Follow-on tasks suggested** — any work review-fix flagged but did not execute.
- **Lessons applied** — any lessons review-fix cited as influencing its remediation (not the lesson reinforcements applied — those go under "Remediation applied").
- **Validation** — final test counts, type-check, lint, build outcomes for the review-fix wave(s). Browser re-verification is optional for review-fix; note "deferred to re-review" if applicable.
- **Phase 2 closeout** — explicitly state whether Phase 2 is now clean and Phase 3 (Fixture infrastructure) is unblocked. If a re-review is recommended, note that.

Write as flowing prose with complete sentences. Use markdown for inline code references and simple headings. Tables are appropriate for findings tables (severity columns); bullets are appropriate for remediation lists.

## Step 3 — Update the Progress Index

Read `<spec_path>/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: e2e-2-review
    task_title: "Phase 2 review — auth setup + project topology"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

`type` is `review` for clean APPROVE outcomes (no remediation), `review-fix` when review-fix ran (most common for REQUEST_CHANGES).

Two-step order matters: write the `.md` file first, then Edit the index. The index must never reference a non-existent file.

## Step 4 — Update Task Status and Index Fields

Read `<spec_path>/tasks/index.yaml`. Update each field explicitly.

**Task-level fields** (find the entry where `id: e2e-2-review`):

1. **status**: Set per `task_status_intent.status`:
   - `passed` for APPROVE or successful remediation
   - `failed` for BLOCK or unresolved findings
2. **failure_count**: Increment if `failed`; leave unchanged if `passed`.
3. **last_failure_reason**: Brief reason if failed (e.g., `"Critical finding C1 unresolved after one review-fix iteration"`); empty string if passed.
4. **lessons** (on the task entry): Append any lesson IDs review-fix cited as applied. Reflects what actually influenced the work.

**Top-level index fields** (root of the index, not inside any task entry):

5. **current_phase**: For an APPROVE / passed Phase 2 close-out, advance from 2 to 3. For BLOCK / failed, leave at 2 — Phase 3 is not unblocked.
6. **next_task**: Recompute using the priority order:
   - **(a) Retry candidates**: any task with `status: failed` and `failure_count < 3`, ordered by phase then position.
   - **(b) Next pending task**: the first task with `status: pending` whose dependencies are all `passed` or `superseded`, ordered by phase then position.
   - **None remain**: `null`.

   For a passed Phase 2 close-out, `next_task` is `e2e-3-1` (its dependency `e2e-1-2` is already passed). For a failed Phase 2 close-out where the orchestrator marked `e2e-2-1` failed (BLOCK path), `next_task` is `e2e-2-1` (retry candidate). For a passed-after-review-fix outcome, the review-fix step's commits are already on disk and `e2e-3-1` is unblocked.

## Step 5 — Evaluate Diagrams

The review-fix step (if it ran) likely touched config + setup specs only — no architectural diagrams are at risk. Skip this step unless review-fix touched a file under `.context/praxis/diagrams/` or the architecture/validation-flow diagram referenced by other phases.

The Phase 2 task entries do not reference any diagrams (`diagrams: []` in tasks/index.yaml). Skip diagram evaluation.

## Step 6 — Craft the Commit Message

The review-fix step (if it ran) has already committed its remediation as one or more wave commits. Your commit covers ONLY the documentation artefacts: the new session file, the updated progress index, the updated task index, the handoff artefacts, and (if still uncommitted) the review report itself. Do **not** re-commit code changes already in history.

Format `[task-id]: chore - Mark Phase N review {passed|failed}, record session-NNN`:

For APPROVE outcomes (no review-fix ran):

```
[e2e-2-review]: chore - Mark Phase 2 review passed (clean), record session-NNN

Close out the e2e-2-review task now that Phase 2 has been approved.
Update the task index to status=passed, advance current_phase to 3 and
next_task to e2e-3-1, and register a session-NNN progress entry covering
the review verdict and clean-pass rationale.

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

For REQUEST_CHANGES outcomes (review-fix ran successfully):

```
[e2e-2-review]: chore - Mark Phase 2 review passed (post-review-fix), record session-NNN

Close out the e2e-2-review task now that the review-fix waves have landed.
Update the task index to status=passed with the applied lessons, advance
current_phase to 3 and next_task to e2e-3-1, and register a session-NNN
progress entry covering the review verdict, human decisions, and
remediation scope.

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

For BLOCK outcomes:

```
[e2e-2-review]: chore - Mark Phase 2 review failed (blocked), record session-NNN

Note the BLOCK verdict and the blocking finding: {brief description of
the critical issue}. The e2e-2-1 task has been marked failed; Phase 3 is
not unblocked until remediation lands.

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

Use your actual model name in Co-Authored-By. Keep the first line under 72 characters.

## Step 7 — Write Process Reflection

Write a brief process reflection to `<spec_path>/tasks/e2e-2-review/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns reading prior handoffs and updating indexes — not on the review's content itself.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status (e2e-2-review status: passed | failed)
- Top-level index fields updated (current_phase advanced from 2 to 3 if passed; next_task set accordingly)
- The commit message
- Any follow-on tasks carried forward to later phases (e.g., a TR-style template recommendation deferred for Phase 3 review to validate)
- Whether a re-review is recommended (typically yes for REQUEST_CHANGES outcomes with non-trivial remediation; not applicable for clean APPROVE)

This is NOT an audit-style task. The optional `audit_summary` block in the documentation-result handoff should be `null` or omitted.
