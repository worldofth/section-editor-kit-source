# Documentation — Phase 7 Review (far-7-review)

You are the documentation step in the review pipeline. The review step has produced a review report; the human-decision step has recorded the human's decisions; the review-fix step may or may not have run depending on Decision 1. Your job is to record the review outcome as a progress session, update the task index, craft the commit message for any uncommitted review artefacts, and write a process reflection.

You do not modify source code, run tests, revisit review findings, or make remediation decisions. You do not run git commands — the orchestrator handles the final commit. Everything you need is in the prior handoff artifacts.

Follow the full methodology in `.claude/templates/documentation/review.md`. The notes below specialise it for Phase 7.

## Context

Values the orchestrator provides:

- `spec_path`: `.claude/specs/frameworks-and-routes`
- `task_id`: `far-7-review`
- `task_title`: `Phase 7 review — CLAUDE.md and frameworks/README.md`
- `task_complexity`: `1hr`
- `review_handoff`: path to `handoffs/review-result-*.md`
- `human_decision_handoff`: path to `handoffs/human-decision-result.md`
- `review_fix_handoff`: path to `handoffs/review-fix-result-*.md` if review-fix ran; null/absent for APPROVE path
- `task_status_intent`: `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number from the progress index
- `review_type`: `phase-review`
- `phase_number`: `7`
- `lessons_applied`: any lessons the review-fix step applied during remediation (likely empty for a clean APPROVE)

## Step 1 — Read Prior Handoffs

Read the three handoffs. For each, extract:

- **Review handoff**: overall recommendation (APPROVE/REQUEST_CHANGES/BLOCK), finding counts by severity, lesson recommendations, template catalogue recommendations, and whether the review recommended updating spec.md's Assumption Validation Log rows A1 ("Natural-language routing resolves the chain reliably") or A8 ("frameworks/README.md carries the routing protocol; CLAUDE.md points at it").
- **Human-decision handoff**: Decision 1 verdict (APPROVE/REQUEST_CHANGES/BLOCK), Decision 2 per-recommendation verdicts (Approve/Modify/Skip), Decision 3 per-recommendation verdicts.
- **Review-fix handoff (if present)**: which findings were fixed vs deferred vs skipped, what lesson changes were applied (including source/destination mirroring to `context/praxis/lessons/`), what template catalogue changes were applied (including `frameworks/praxis/templates/` mirroring if a framework-generic template was added), validation results, and the spec.md Assumption Validation Log update (if applied).

Do not paraphrase into a lossy summary — the session entry should capture concrete outcomes.

## Step 2 — Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session file to `.claude/specs/frameworks-and-routes/progress/session-{NNN}.md` (zero-padded to 3 digits). Use `.claude/templates/session.md` as structural starting point; populate with review-specific content per `.claude/templates/documentation/review.md`'s guidance.

Required sections for this review session:

- **Summary**: one or two sentences covering the outcome. Example for a clean APPROVE: "Phase 7 review confirmed far-7-1 produced both routing-pivot deliverables: `frameworks/README.md` carries a routing protocol that survives all four cold-read traversal cases (framework-and-operation, operation-only, no-signal, framework-only) and `.claude/CLAUDE.md` is rewritten as a thin delegating pointer that preserves project identifier, validation-commands pointer (rewritten to `context/praxis/config/commands.json`), spec-index pointers, and Tools section. APPROVE — no findings to remediate; Phase 8 is now unblocked." Example for a remediation path: "Phase 7 review surfaced N findings across severities; human chose REQUEST_CHANGES; review-fix addressed all N via [routing-protocol prose sharpening / preservation restoration / path-pointer rewrites]. APPROVE on remediation; Phase 8 is now unblocked."
- **Review findings**: organize by severity as they appeared in the review report. For each, state fixed/deferred/skipped and why.
- **Human decisions**: what the human approved/modified/skipped for code findings, lesson recommendations, and template catalogue updates.
- **Remediation applied** (if review-fix ran): group by area. For Phase 7 this likely means: routing-protocol prose edits in `frameworks/README.md` (with section reference), preservation restorations in `.claude/CLAUDE.md` (with the section/content carried back), path-pointer rewrites (e.g., commands.json pointer corrected), lesson changes in `.claude/lessons/` mirrored to `context/praxis/lessons/`, template catalogue changes in `.claude/templates/` mirrored to `frameworks/praxis/templates/` where applicable, spec.md A1/A8 Assumption Validation Log updates.
- **Deferrals**: any findings deferred to future phases. State where the deferral is recorded.
- **Follow-on tasks suggested** (if any): any follow-on work review-fix flagged but did not execute.
- **Lessons applied**: any lessons cited by review-fix as influencing its approach.
- **Validation**: final type-check, lint, test, build results.

Write as clear flowing prose. Markdown headings and tables for findings; prose for narrative.

## Step 3 — Update the Progress Index

Read `.claude/specs/frameworks-and-routes/progress/index.yaml`. Edit to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: far-7-review
    task_title: "Phase 7 review — CLAUDE.md and frameworks/README.md"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

Choose `type`:
- `review` for clean APPROVE outcomes where no remediation was needed
- `review-fix` when the review-fix step ran (REQUEST_CHANGES path)

Write the `.md` file first, then Edit the index.

Include `lessons_applied` with lesson IDs the review-fix step cited as applied during remediation. Empty array `[]` if none.

## Step 4 — Update Task Status and Index Fields

Read `.claude/specs/frameworks-and-routes/tasks/index.yaml`.

**Task-level fields** (on the `far-7-review` entry):

1. **status**: `passed` for APPROVE or successful remediation; `failed` for BLOCK or unresolved findings.
2. **failure_count**: increment by 1 if failed; leave unchanged if passed.
3. **last_failure_reason**: on failed, brief reason (e.g., "Critical canonical-path violation: .claude/CLAUDE.md was moved off canonical path; restore required before Phase 8"). On passed, clear to empty string.
4. **lessons** (task entry): append any lesson IDs review-fix cited as applied. Reflects what actually influenced the work.

**Top-level index fields**:

5. **current_phase**: If 7 > existing value, update to 7. Phase 7 is only considered complete once this review passes, so this is typically where `current_phase` advances to 7.
6. **next_task**: recompute using the priority order:
   - (a) Retry candidates: any task with `status: failed` and `failure_count < 3`, ordered by phase then position
   - (b) Next pending task: first task with `status: pending` whose dependencies are all `passed` or `superseded`, ordered by phase then position
   - If none remain: `null`
   
   On a passed far-7-review, the next task is `far-8-1` (its dependency far-7-1 is now passed).

## Step 5 — Evaluate Diagrams

Skip. far-7-review has an empty `diagrams` array, and far-7-1 also has no associated diagrams (Phase 7 produces only the framework registry and the rewritten CLAUDE.md). If review-fix touched any diagram file under `context/praxis/diagrams/`, that would be a scope-containment finding the review-fix step itself should have flagged in its handoff — check and note in the session if so, but do not invoke `/mermaid-diagram` from this step.

## Step 6 — Craft the Commit Message

In most review flows, review-fix has already committed its wave(s) before your step runs. Your commit covers only the documentation artefacts: new session file, updated progress index, updated task index, handoff artefacts, and (if still uncommitted) the review report itself.

### For a clean APPROVE (no review-fix ran):

```
[far-7-review]: chore - Mark Phase 7 review passed (clean), record session-NNN

Close out the Phase 7 review with no findings to remediate. Both routing-
pivot deliverables landed: frameworks/README.md carries a routing protocol
that survives all four cold-read traversal cases; .claude/CLAUDE.md is
rewritten as a thin delegating pointer that preserves project identifier,
validation-commands pointer (rewritten to context/praxis/config/commands.json),
spec-index pointers, and Tools section. APPROVE verdict; next_task advances
to far-8-1. Update the task index to status=passed, advance current_phase
to 7, register the session-NNN review progress entry.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

### For REQUEST_CHANGES where review-fix landed waves:

```
[far-7-review]: chore - Mark Phase 7 review passed, record session-NNN

Close out far-7-review now that the review-fix waves have landed. Update
the task index to status=passed with the applied lessons, advance
current_phase to 7 and next_task to far-8-1, and register a session-NNN
progress entry covering the review verdict, human decisions, and
remediation scope ({brief list of fixes}).

Co-Authored-By: {model name} <noreply@anthropic.com>
```

### For BLOCK:

```
[far-7-review]: chore - Phase 7 review blocked: {reason}, record session-NNN

{explanation — what is blocked, what must resolve before Phase 8}

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name. Keep first line under 72 characters.

## Step 7 — Write Process Reflection

Write `.claude/specs/frameworks-and-routes/tasks/far-7-review/handoffs/process-reflection-documentation.md` per `.claude/templates/handoff/process-reflection.md`. Focus on friction patterns while reading prior handoffs and updating the indexes. Not on review content itself.

## Output Format

Return your results using `.claude/templates/handoff/documentation-result.md`. Include:

- Session file path
- Final task status
- Top-level index fields updated (current_phase: 7, next_task: far-8-1 on pass)
- Commit message
- Any follow-on tasks carried forward
- Whether a re-review is recommended (usually yes for REQUEST_CHANGES with non-trivial remediation; no for clean APPROVE)
