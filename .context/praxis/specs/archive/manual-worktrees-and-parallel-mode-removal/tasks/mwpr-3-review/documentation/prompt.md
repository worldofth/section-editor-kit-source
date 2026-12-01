# Documentation — mwpr-3-review: Phase 3 review

You are the documentation step for the Phase 3 review task. The review step produced a review report, the human-decision step recorded the human's decisions, and (if `REQUEST_CHANGES` was chosen at Decision 1, or any entry was approved at Decision 2 or 3) the review-fix step applied remediation. Your job is to (1) write a progress session, (2) update the review task's status in the task index, (3) update top-level index fields, (4) craft a commit message, (5) write a process reflection, (6) report your results.

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run `git add`, `git commit`, `git push`, or any state-changing git command — the orchestrator handles commits after you return.

## Working directory

`/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Context received from orchestrator

- `spec_path`: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/`
- `task_id`: `mwpr-3-review`
- `task_title`: "Phase 3 review"
- `task_complexity`: `1hr`
- `review_handoff`: path to `tasks/mwpr-3-review/handoffs/review-result-*.md` (latest iteration).
- `human_decision_handoff`: path to `tasks/mwpr-3-review/handoffs/human-decision-result-*.md` (latest iteration).
- `review_fix_handoff`: path to `tasks/mwpr-3-review/handoffs/review-fix-result-*.md` (if that step ran; may be absent or null for the APPROVE-clean path).
- `task_status_intent`: orchestrator-set intended status:
  - `passed` for APPROVE or successful REQUEST_CHANGES remediation.
  - `failed` for BLOCK or unresolved REQUEST_CHANGES findings.
- `last_session`, `review_type` (= `phase-review`), `phase_number` (= 3), `lessons_applied` — standard documentation-step context.

## Step 1 — Read prior handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). You need the following facts to write a meaningful session:

- **From the review handoff**: overall verdict (APPROVE / REQUEST_CHANGES / BLOCK recommendation), finding counts by severity, lesson and template catalogue recommendations.
- **From the human-decision handoff**: which findings the human approved for remediation, which were skipped or deferred, the verdict on lesson and template catalogue changes.
- **From the review-fix handoff (if present)**: which findings were actually applied, any deviations from the planned scope, validation results (type-check + lint), any follow-on tasks suggested.

Do not paraphrase these documents into a lossy summary. The session entry captures the concrete decisions and outcomes, including severity counts, deferred items, and any wave split if it happened.

## Step 2 — Write the progress session

Determine the next session number: `last_session + 1`. Write the file to `<spec_path>/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use the session template from `.context/praxis/templates/session.md` as a structural starting point, but populate with review-specific content:

**Required sections for review sessions:**

- **Summary**: One or two sentences capturing the outcome. Include the review verdict, whether remediation was applied, and whether Phase 3 is now clean.
- **Review findings**: Organise findings by severity as they appeared in the review report. For each, state whether it was fixed, deferred, or skipped, and the rationale.
- **Human decisions**: What the human approved/modified/skipped for code findings (Decision 1), lesson recommendations (Decision 2), and template catalogue updates (Decision 3).
- **Remediation applied**: What the review-fix step actually changed (if it ran), grouped by area (Makefile edits, Assumption Log updates, lesson index changes, template catalogue changes). Cite specific file paths and line references where helpful. If review-fix did NOT run (APPROVE-clean path), state that explicitly.
- **Deferrals**: Any findings deferred to future phases or follow-on tasks. State clearly where the deferral is recorded (a note in `project-plan.md`, a new pending task, etc.).
- **Follow-on tasks suggested**: Any follow-on work the review-fix step flagged but did not execute. For Phase 3, this is likely empty.
- **Lessons applied**: Any lessons cited by the review-fix step as influencing its approach. The task's `lessons` array is empty, so the expected outcome is "no lessons prescribed".
- **Validation**: Final type-check and lint results for the review-fix step (if it ran). For the APPROVE-clean path, the validation gates were already run by the review step itself; cite those results.

Write the session as clear flowing prose with complete sentences. Use markdown for inline code references, code blocks, and simple headings. Incorporate details naturally — except where a table is genuinely clearer (the review-findings table by severity is a good place for a table).

## Step 3 — Update the progress index

Read `<spec_path>/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: mwpr-3-review
    task_title: "Phase 3 review"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [{lesson-ids if any, else empty array}]
```

Choose `type` based on what happened:

- `review` for clean APPROVE outcomes where no remediation was needed.
- `review-fix` when the review-fix step ran (REQUEST_CHANGES path).

The two-step order matters: Write the `.md` file first, then Edit the index. Never let the index reference a file that does not yet exist.

## Step 4 — Update task status and top-level index fields

Read `<spec_path>/tasks/index.yaml`. Locate the `mwpr-3-review` entry. Update:

1. **status** — set based on `task_status_intent.status`:
   - `passed` for APPROVE or successful remediation.
   - `failed` for BLOCK or unresolved findings after review-fix.
2. **failure_count** — if `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason** — if `failed`, write a brief reason. If `passed`, clear to empty.
4. **lessons** (on the task entry) — append any lesson IDs the review-fix step cited as applied.

Top-level fields at the root of the index:

5. **current_phase** — Phase 3 is now complete (review task passing closes the phase). Update `current_phase` to `4` if `mwpr-3-review.status` is `passed`. Leave unchanged on `failed`.
6. **next_task** — recompute using the priority order:
   - **(a) Retry candidates**: any task with `status: failed` and `failure_count < 3`, ordered by phase then position.
   - **(b) Next pending task**: the first task with `status: pending` whose dependencies are all `passed` or `superseded`.
   - **If no tasks remain**: set to `null`.

   For the expected `passed` outcome of `mwpr-3-review`, Phase 4's `mwpr-4-1` is the next task (its dependencies array is empty — Phase 4 is independent of Phase 3 per `project-plan.md`).

## Step 5 — Evaluate diagrams

Skip if the review-fix step did not touch any code affecting diagrams. Phase 3's `mwpr-3-1` task has an empty `diagrams` array, so the most likely outcome is no diagrams affected.

If review-fix did touch architectural code (extraordinarily unlikely for a Phase 3 review), use the review-fix handoff's file list to identify changed areas. For each potentially affected diagram:

1. Read the diagram file.
2. Assess impact (No impact / Minor update / Major update / Uncertain).
3. Invoke the appropriate `/mermaid-diagram` action.

When in doubt, flag for review. A false positive is better than a silently drifting diagram.

## Step 6 — Craft the commit message

You do NOT run `git commit`. Craft the message string and return it in the documentation-result handoff's `commit_message` field; the orchestrator executes the commit after you return.

Use the format `[task-id]: chore - Mark Phase N review {passed|failed}, record session-NNN`:

```
[mwpr-3-review]: chore - Mark Phase 3 review passed, record session-NNN

Close out the mwpr-3-review task. Update the task index to
status=passed (or failed, with the relevant reason), advance
current_phase to 4 and next_task to mwpr-4-1, and register a
session-NNN progress entry covering the review verdict, the
human's decisions across the three gates, and any remediation
applied.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Variants by outcome:

- **APPROVE-clean (no review-fix ran)**: title is `[mwpr-3-review]: chore - Mark Phase 3 review passed (clean), record session-NNN`.
- **REQUEST_CHANGES with successful remediation**: title is `[mwpr-3-review]: chore - Mark Phase 3 review passed, record session-NNN`. Body mentions the review-fix wave(s).
- **BLOCK or unresolved REQUEST_CHANGES**: title is `[mwpr-3-review]: chore - Mark Phase 3 review failed (blocked), record session-NNN`. Body names the blocking finding.

Use your actual model name in the Co-Authored-By line (review documentation steps follow the `documentation/review.md` convention of substituting the actual identity, distinct from the implementation-task convention which leaves a placeholder). Keep the first line under 72 characters.

## Step 7 — Write the process reflection

Write a brief process reflection to `<spec_path>/tasks/mwpr-3-review/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns encountered while reading the prior handoffs and updating the indexes — not on the review content itself.

## Output Format

Return your results using the documentation-result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path.
- The final review task status (`passed` or `failed`).
- Top-level index fields updated (`current_phase` advanced to 4 on pass; `next_task` set to `mwpr-4-1` on pass).
- The `commit_message` string.
- Any follow-on tasks carried forward to later phases (likely empty for Phase 3 review).
- Whether a re-review is recommended (usually no for APPROVE-clean; yes for non-trivial REQUEST_CHANGES remediation; not-applicable for BLOCK).
