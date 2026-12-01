# Documentation: Config Editor Phase 5 Review

You are the documentation step for `ce-5-review`, the phase-boundary review task for Phase 5 (JSON↔YAML transformation). The review step has produced a review report, the human-decision step has recorded the human's decisions, and — if `REQUEST_CHANGES` was chosen — the review-fix step has applied remediation. Your job is to close the task: write a progress session, update the task index, craft a commit message, and write a process reflection.

You do not modify source code. You do not re-run tests. You do not revisit review findings. Everything you need is already captured in the prior handoff artifacts.

## Context

You receive the following from the orchestrator:

- `spec_path`: Absolute path to `.claude/specs/config-editor`
- `task_id`: `ce-5-review`
- `task_title`: `Phase 5 review`
- `review_handoff`: Path to the review step's handoff artifact (latest iteration)
- `human_decision_handoff`: Path to the human-decision step's handoff artifact
- `review_fix_handoff`: Path to the review-fix step's handoff artifact (absent if the human chose APPROVE or BLOCK)
- `task_status_intent`: Object with `status` (passed/failed), `failure_count`, and `reason`
- `last_session`: Current last session number from `progress/index.yaml`
- `review_type`: `phase-review`
- `phase_number`: 5

## How to Work

### Step 1: Read Prior Handoffs

Read every prior handoff artifact listed above. You need the following concrete facts:

- **From the review handoff**: verdict recommendation (APPROVE / REQUEST_CHANGES / BLOCK), finding counts by severity (Critical / High / Medium / Low), any lesson or template catalogue recommendations, and the scope of what the reviewer assessed.
- **From the human-decision handoff**: which code findings were approved for fixing, which were modified, deferred, or skipped; the verdict on lesson recommendations (approve/modify/skip each); the verdict on template catalogue recommendations.
- **From the review-fix handoff (if present)**: which findings were actually applied, deviations from the approved scope, validation results (test counts before/after, type-check, lint, build), whether the fix was split into multiple waves, any follow-on tasks the review-fix step flagged.

Do not paraphrase these documents into a lossy summary. The session should capture the concrete decisions and outcomes, including severity counts, deferred items, and wave splits.

### Step 2: Write the Progress Session File

Determine the next session number as `last_session + 1` (zero-padded to 3 digits). Write the file at `{spec_path}/progress/session-{NNN}.md`. Do NOT write to `/tmp/` or any other location.

Use `.claude/templates/session.md` as a structural starting point, but populate it with review-specific content. Required sections:

- **Summary**: one or two sentences capturing the outcome — review verdict, whether remediation was applied, and whether Phase 5 is now clean.
- **Review findings**: organise findings by severity as they appeared in the review report. For each, state whether it was fixed, deferred, or skipped, and if deferred or skipped, why.
- **Human decisions**: what the human approved, modified, or skipped for code findings, lesson recommendations, and template catalogue updates.
- **Remediation applied**: what the review-fix step actually changed, grouped by area (code, tests, meta-config, templates, lessons). Cite specific file paths where helpful. If the fix was split into waves, document each wave separately including its commit hash.
- **Deferrals**: any findings deferred to future work. State clearly where the deferral is recorded.
- **Follow-on tasks suggested**: any follow-on work the review-fix step flagged but did not execute.
- **Lessons applied**: any lessons cited by the review-fix step as influencing its approach.
- **Validation**: final test counts, type-check results, build results for the review-fix wave(s).

Phase 5-specific considerations worth capturing explicitly:

- Whether the round-trip fidelity tests cover the cases the reviewer flagged.
- Whether assumption A2 ("Editor JSON maps cleanly to YAML config shape") and A5 ("Yaml::dump() produces readable output") were validated or falsified, and if falsified, what changed.
- Whether the JSON-YAML transformer handled the deferred H4 switch-field bool↔string coercion from Phase 4's review.
- Whether any cross-phase issues surfaced (Phase 3's section meta-config ↔ Phase 4's content-type meta-config ↔ Phase 5's transformer).

Write as flowing prose with complete sentences. Use markdown for inline code references, code blocks, and simple headings. Tables or lists are fine for findings tables.

### Step 3: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ce-5-review
    task_title: Phase 5 review
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

Write the `.md` file first, then edit the index. Choose `type: review` for a clean APPROVE outcome where no review-fix ran, or `type: review-fix` when review-fix did run.

### Step 4: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update the following:

**On the `ce-5-review` entry:**

1. **status**: set from `task_status_intent.status` (passed or failed)
2. **failure_count**: if failed, increment by 1; if passed, leave unchanged
3. **last_failure_reason**: if failed, a brief reason; if passed, an empty string
4. **lessons**: append any lesson IDs the review-fix cited

**Top-level index fields:**

5. **current_phase**: if `current_phase` is less than 5, update to 5 (or leave if already 999 from a prior full review)
6. **next_task**: recompute per the priority order — next retry candidate, then next pending whose dependencies are satisfied, then null if nothing remains. For Phase 5 passing cleanly, the next task is likely `ce-review-full` if its dependencies (all phase reviews passing) are met, otherwise the next phase's implementation task if any phases remain.

### Step 5: Evaluate Diagrams (Conditional)

Skip if no diagrams are in scope. Phase 5 touches the transformation layer — check whether `architecture/overall-architecture.md` or similar spec diagrams describe the transformer. If so, assess whether review-fix changes altered the described behaviour. When in doubt, flag as outdated rather than silently letting a diagram drift.

### Step 6: Craft the Commit Message

If review-fix already committed its code changes (likely — review-fix commits its own waves), your commit covers only the documentation bookkeeping: the new session file, the updated progress index, the updated task index, the handoff artifacts, and (if still uncommitted) the review report. Use:

```
[ce-5-review]: chore - Mark Phase 5 review {passed|failed}, record session-NNN

Close out ce-5-review. Update task index to status={passed|failed} and
advance top-level fields. Register session-NNN covering the review
verdict, human decisions, and remediation scope.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For APPROVE outcomes where no review-fix ran, the commit covers the review report + session + index updates together in one commit:

```
[ce-5-review]: chore - Mark Phase 5 review passed (clean), record session-NNN
```

Use your actual model name. Keep the first line under 72 characters.

### Step 7: Write Process Reflection

Write a brief process reflection to `{spec_path}/tasks/ce-5-review/handoffs/process-reflection-documentation.md` using the format in `.claude/templates/handoff/process-reflection.md`. Focus on friction patterns in reading the prior handoffs and updating indexes — not on the review content itself.

## Output Format

Return your results using the documentation result handoff format at `.claude/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status
- Top-level index fields updated
- The commit message
- Any follow-on tasks carried forward
- Whether a re-review is recommended (usually yes for non-trivial REQUEST_CHANGES remediation)
