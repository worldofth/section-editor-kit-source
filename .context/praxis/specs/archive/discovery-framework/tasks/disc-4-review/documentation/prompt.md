# Documentation Prompt: disc-4-review

You are the documentation step for disc-4-review — the Phase 4 review task. The review, human-decision, and (conditionally) review-fix steps have completed. Your job is to write a progress session recording the review outcome, update the task and progress indexes, craft a commit message, write a process reflection, and report your results.

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run git commands. Everything you need is already captured in the prior handoff artifacts.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-4-review`
- `task_title`: Phase 4 review
- `task_complexity`: 1hr
- `review_handoff`: path to `handoffs/review-result-*.md` (the Phase 4 review report at `reviews/phase-4-review.md` will also be referenced)
- `human_decision_handoff`: path to `handoffs/human-decision-result-*.md`
- `review_fix_handoff`: path to `handoffs/review-fix-result-*.md` if review-fix ran; may be absent for APPROVE path
- `task_status_intent`: the orchestrator's intended status — `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number
- `review_type`: `phase-review`
- `phase_number`: 4
- `lessons_applied`: lessons the review-fix step applied (if it ran)
- `diagrams`: `[]`

## How to Work

### Step 1 — Read Prior Handoffs

Read the three prior handoffs to gather facts for the session entry:

- **review handoff** (`handoffs/review-result-*.md`) — overall verdict (APPROVE / REQUEST_CHANGES / BLOCK recommendation), severity counts, lesson recommendations, template-catalogue recommendations, Phase 4-specific findings under the F1-F6 focus areas, and the F6 Phase 5 replication readiness verdict
- **human-decision handoff** (`handoffs/human-decision-result-*.md`) — what the human approved for remediation in each of the three decisions, and any explicit Phase 5 readiness signal
- **review-fix handoff** (if present) — what was actually applied, any deviations from planned scope, re-validation results, any follow-on tasks suggested, whether the fix was split into multiple waves

Do not paraphrase these into a lossy summary. The session entry captures concrete decisions and outcomes.

### Step 2 — Write the Progress Session File

Determine next session number (`last_session + 1`). Write `session-{NNN}.md` (zero-padded to 3 digits) inside `{spec_path}/progress/`.

Structure the session as a review-session:

- **Summary** — one or two sentences capturing the outcome: the review verdict, whether remediation ran, whether Phase 4 is now clean, and whether Phase 5 replication is green-lit
- **Review findings** — organise by severity with the F1-F6 focus-area tagging (e.g., "H1 (F1) — missing main-thread Boundaries statement"). For each, state whether it was fixed, deferred, or skipped, and why if deferred/skipped
- **Human decisions** — what the human approved/modified/skipped across the three gates (code findings, lesson recommendations, template catalogue)
- **Remediation applied** — if review-fix ran, what it actually changed, grouped by area (SKILL.md edits, findings.md edits, lesson-index updates, template-catalogue updates, composition-diagram sync). Cite specific file paths where helpful.
- **Phase 5 replication readiness** — explicit statement of the F6 verdict at close of the review: green-lit (Phase 5 may proceed to replicate), needs-remediation-first (remediation applied, now clean), or blocked (the SKILL.md needs re-authoring or a more substantial follow-on before Phase 5 starts)
- **Deferrals** — any findings deferred to future phases or follow-on tasks. State where the deferral is recorded.
- **Follow-on tasks suggested** — any work the review-fix step flagged but did not execute
- **Lessons applied** — any lessons cited by review-fix as influencing its approach
- **Validation** — Phase 4 has no mechanical validations; record the re-validation outcomes from the review-fix handoff (portability grep, phase-gate count, main-thread check, inline YAML parseability, working-tree cleanliness)

Write as clear flowing prose with complete sentences. Use markdown for inline code, code blocks, and simple headings. Use tables or lists only where genuinely clearer.

### Step 3 — Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: disc-4-review
    task_title: Phase 4 review
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

Choose `type`:
- `review` for clean APPROVE outcomes where no remediation ran
- `review-fix` when review-fix ran (most common for REQUEST_CHANGES)

Include lesson IDs cited by review-fix as applied. Use `[]` if none.

Write the session file first, then Edit the index. The index must never point at a missing file.

### Step 4 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update disc-4-review's entry and top-level fields.

Task-level:

1. **status** — set based on `task_status_intent.status`: `passed` for APPROVE or successful remediation, `failed` for BLOCK or unresolved findings
2. **failure_count** — increment if failed; unchanged if passed
3. **last_failure_reason** — brief reason if failed (e.g., "Critical F4 no-fix-discipline violation unresolved after review-fix iterations"); empty if passed
4. **lessons** — append any lesson IDs the review-fix step cited as applied

Top-level:

5. **current_phase** — if disc-4-review's phase (4) exceeds stored `current_phase`, update. On passing disc-4-review, advance `current_phase` to 5 because the phase is now complete.
6. **next_task** — recompute:
   - (a) retry candidates: tasks with `status: failed` and `failure_count < 3`, ordered by phase then position
   - (b) next pending: first task with `status: pending` whose dependencies are all passed/superseded, ordered by phase then position
   - If none: `null`

   For disc-4-review passing, the next task is `disc-5-1` (start of Phase 5).

### Step 5 — Evaluate Diagrams

Skip. The `diagrams` array is empty. Phase 4 did not add diagrams; if review-fix touched any architectural content (e.g., discovery-identity's phase structure), check whether any spec-level diagrams are affected. In this spec, no diagrams exist at present, so no action.

### Step 6 — Craft the Commit Message

Review-fix will have committed its changes as one or more wave commits before documentation runs. Your commit covers only the documentation artifacts: the new session file, updated progress index, updated task index, handoff artifacts, and (if still uncommitted) the review report.

Use `[task-id]: chore - Mark Phase N review {passed|failed}, record session-NNN`:

```
[disc-4-review]: chore - Mark Phase 4 review passed, record session-NNN

Close out the disc-4-review task now that the review-fix wave has
landed. Update the task index to status=passed with applied lessons,
advance current_phase to 5 and next_task to disc-5-1, and register a
session-NNN progress entry covering the review verdict, human
decisions, remediation scope, and Phase 5 replication readiness
verdict.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For APPROVE outcomes where no review-fix ran, use:

```
[disc-4-review]: chore - Mark Phase 4 review passed (clean), record session-NNN
```

For BLOCK outcomes, note the blocking finding:

```
[disc-4-review]: chore - Mark Phase 4 review failed (blocked), record session-NNN
```

Use your actual model name in the Co-Authored-By line. First line under 72 characters.

### Step 7 — Write Process Reflection

Write a brief process reflection to `{spec_path}/tasks/disc-4-review/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction encountered while reading the prior handoffs and updating indexes — not on the review content itself.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include:

- session file path
- final task status
- any top-level index fields updated (`current_phase`, `next_task`)
- the commit message
- any follow-on tasks carried forward to later phases
- whether a re-review is recommended (usually yes for non-trivial REQUEST_CHANGES remediation)
- the Phase 5 replication readiness verdict (green-lit / remediation-applied / blocked)
