# Documentation: far-8-review — Phase 8 (End-to-End Validation)

You are the documentation step in the far-8-review pipeline. The review step has produced a review report, the human-decision step has recorded the human's three-gate decisions, and (if REQUEST_CHANGES was chosen) the review-fix step has applied remediation. Your job is to record the review outcome and update the task index.

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run git commands (the orchestrator handles commits after you return).

## Context

You receive the following from the orchestrator:

- `spec_path`: `.claude/specs/frameworks-and-routes`
- `task_id`: `far-8-review`
- `task_title`: "Phase 8 review — end-to-end validation"
- `task_complexity`: 1hr
- `review_handoff`: path to the review step's handoff (likely `handoffs/review-result.md`, possibly the review report file at `reviews/phase-8-review.md`)
- `human_decision_handoff`: path to `handoffs/human-decision-result.md`
- `review_fix_handoff`: path to `handoffs/review-fix-result.md` if review-fix ran; null otherwise (APPROVE or BLOCK paths skip review-fix)
- `task_status_intent`: orchestrator's intended status:
  - `status: passed` for APPROVE, or REQUEST_CHANGES with successful remediation
  - `status: failed` for BLOCK, or REQUEST_CHANGES with unresolved findings
- `last_session`: current last session number from the progress index
- `review_type`: `phase-review`
- `phase_number`: 8
- `lessons_applied`: lessons cited by the review-fix step as applied (empty if review-fix did not run)

## How to Work

### Step 1: Read Prior Handoffs

Read the review handoff, the human-decision handoff, and (if present) the review-fix handoff. You need these facts to write a meaningful session:

- **From the review handoff** (or the review report at `reviews/phase-8-review.md`):
  - overall recommendation (APPROVE / REQUEST_CHANGES / BLOCK)
  - finding counts by severity
  - the four sub-phase outcomes (bootstrap cycle, grep sweep, routing exercise, decay audit) and specifically the counts from Phase 1b (sweep hits outside preserves) and Phase 1d (rewrite / decay / n/a)
  - lesson recommendations and template catalogue recommendations
  - whether Assumption A1's log row was updated and how
- **From the human-decision handoff**:
  - Decision 1 verdict and scoped findings
  - Decision 2 per-recommendation verdicts (lesson changes)
  - Decision 3 per-recommendation verdicts (template catalogue changes)
- **From the review-fix handoff (if present)**:
  - which findings were addressed, which were deferred
  - lesson changes applied
  - template catalogue changes applied, including composition-diagram.md sync status
  - validation results
  - re-review recommendation

Do not paraphrase these documents into a lossy summary. The session entry captures the concrete decisions and outcomes — severity counts, deferred items, sub-phase counts, assumption-log status.

### Step 2: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to `{spec_path}/progress/session-{NNN}.md` where `{NNN}` is zero-padded to 3 digits.

CRITICAL: write to the spec's `progress/` directory, never to `/tmp/`.

Use `.claude/templates/session.md` as a structural starting point with these Phase 8-review specific sections:

- **Summary**: one or two sentences. Include the review verdict, whether remediation was applied, and whether Phase 8 is now clean. Name explicitly whether Assumption A1's row was updated.
- **Sub-phase outcomes**: a table or short section naming each of Phase 8's four sub-phases (bootstrap cycle, grep sweep, routing exercise, slash-command decay audit) with the pass/fail result and key counts (sweep hits, decay classification breakdown).
- **Review findings**: organised by severity as they appeared in the review report. For each, state whether it was fixed, deferred, or skipped. For deferred or skipped findings, record the reason.
- **Human decisions**: what the human approved/modified/skipped across the three gates (code findings, lessons, template catalogue).
- **Remediation applied**: what the review-fix step actually changed, grouped by area (code, routing prose, init route, MEMORY.md / archived sessions, templates, lessons). Cite specific file paths. If fixes were split into waves, document each wave with its commit hash.
- **Assumption Validation Log**: state whether A1's row was updated during this review and what the current verdict is. Phase 8's evidence supports at most partial validation (the evidence-based trace passed; real-session proof is deferred to post-spec use). The session entry captures this state unambiguously.
- **Deferrals**: any findings deferred to Phase 9 (backport) or to the full-spec review. State clearly where the deferral is recorded — a note in `project-plan.md`, a new pending task, or the full-spec review's incoming scope.
- **Follow-on tasks suggested**: any follow-on work review-fix flagged but did not execute.
- **Lessons applied**: any lessons cited by review-fix as influencing its approach.
- **Validation**: final type-check, lint, test, build results from review-fix (if it ran).

Write as clear flowing prose with complete sentences. Use tables for the sub-phase outcomes and the findings-by-severity summary if they aid scanning; incorporate most content into complete sentences rather than fragmenting into bullets.

### Step 3: Update the Progress Index

Read `{spec_path}/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: far-8-review
    task_title: "Phase 8 review — end-to-end validation"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

Choose `type`:
- `review` for APPROVE outcomes where no remediation was needed
- `review-fix` when the review-fix step ran (most common for REQUEST_CHANGES)

Two-step order: write the `.md` file first, then edit the index.

### Step 4: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update:

**Task-level fields** (find the far-8-review entry):

1. `status`: per `task_status_intent.status`:
   - `passed` for APPROVE or successful remediation
   - `failed` for BLOCK or unresolved findings
2. `failure_count`: increment if failed; leave unchanged if passed.
3. `last_failure_reason`: brief reason if failed (e.g., "Critical finding C1 unresolved after review-fix"); empty string if passed.
4. `lessons` (on the task entry): append any lesson IDs the review-fix step cited as applied.

**Top-level fields**:

5. `current_phase`: Phase 8 is the last substantive phase. If far-8-review passed, update `current_phase` to 8 (if it was not already). The next substantive phase is 9 (backport).
6. `next_task`: recompute. With far-8-review passed, the next pending task with satisfied dependencies is `far-9-1`. Write `far-9-1` to the top-level `next_task` field. If far-8-review failed with `failure_count < 3`, it becomes the retry candidate and `next_task` stays `far-8-review`.

### Step 5: Evaluate Diagrams

far-8-review has an empty `diagrams` array. Skip diagram evaluation.

However, if the review-fix step touched files under `frameworks/praxis/diagrams/` or `context/praxis/diagrams/` (unlikely but possible), assess whether any praxis-pipeline or project diagram was affected. For each potentially affected diagram:

- Read the diagram file
- Assess impact: no impact → no action; minor update → `/mermaid-diagram update {path} "{description}"`; major update or uncertain → `/mermaid-diagram update-status {path} outdated "Review-fix far-8-review: {brief reason}"`.

When in doubt, flag for review. Do not silently let a diagram drift.

### Step 6: Craft the Commit Message

**Important**: Most review task flows have review-fix committing its changes as wave commits before documentation runs. Your commit covers the documentation artifacts only: the session file, the progress index, the task index, the handoff artifacts, and the review report file (from `reviews/phase-8-review.md`) if it is still uncommitted.

**Commit the review report explicitly**. A project-memory note reminds that the review report file gets forgotten in ~80% of commits — include it by name when staging. If the review report was already committed in a prior step, state this in the handoff; otherwise, the documentation commit is the right place to bring it in.

Use `[task-id]: chore - Mark Phase N review {verdict}, record session-NNN`:

For APPROVE outcomes:
```
[far-8-review]: chore - Mark Phase 8 review passed (clean), record session-NNN

Close out the far-8-review task with APPROVE. Phase 8's end-to-end
validation passed cleanly: bootstrap cycle produced the expected
seed-set, grep sweep returned zero hits outside documented preserves,
routing traversal resolved via the four-case protocol, and the decay
audit {describe classification outcome}. Update the task index to
status=passed, advance current_phase to 8 and next_task to far-9-1,
commit reviews/phase-8-review.md alongside the session file, and
register the session-NNN progress entry.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For REQUEST_CHANGES outcomes with successful remediation:
```
[far-8-review]: chore - Mark Phase 8 review passed, record session-NNN

Close out the far-8-review task after review-fix waves landed. {one
sentence naming what was remediated — routing prose, sweep leak, init
bug, decay rewrites, etc.}. Update the task index to status=passed,
advance current_phase to 8 and next_task to far-9-1, and register the
session-NNN progress entry covering the review verdict, human
decisions, and remediation scope.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For BLOCK outcomes:
```
[far-8-review]: chore - Mark Phase 8 review failed (blocked), record session-NNN

far-8-review returned BLOCK. Mark the task failed with
last_failure_reason naming the critical finding. Keep next_task as
far-8-review for human intervention. Register session-NNN progress
entry covering the blocked state.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Keep the first line under 72 characters. Use your actual model name in the Co-Authored-By line.

### Step 7: Write Process Reflection

Write a brief process reflection to `.claude/specs/frameworks-and-routes/tasks/far-8-review/handoffs/process-reflection-documentation.md` using the format in `.claude/templates/handoff/process-reflection.md`. Focus on friction patterns in reading the prior handoffs, updating the progress and task indexes, and preparing the commit manifest. Do not describe the review content itself.

## Output Format

Return results using the documentation-result handoff format at `.claude/templates/handoff/documentation-result.md`. Include:

- Session file path
- Final task status
- Top-level index fields updated (`current_phase`, `next_task`)
- Commit message
- Files to stage for the commit — explicitly naming the review report file at `reviews/phase-8-review.md` if it is still uncommitted, alongside the session file, progress index, task index, and handoff artifacts
- Follow-on tasks carried forward to Phase 9 or the full-spec review
- Whether a re-review is recommended (usually yes for REQUEST_CHANGES outcomes with non-trivial remediation; no for APPROVE; n/a for BLOCK until human intervention resolves)
