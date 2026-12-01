# Documentation — far-9-review

You are the documentation step for the Phase 9 review task (`far-9-review`). The review, human-decision, and (conditionally) review-fix steps have produced handoffs. Your job is to record the review outcome in the progress index, update task status, and craft a commit message.

This follows the review-documentation flow (review tasks have a different pipeline shape than implementation tasks — their prior steps are `review`, `human-decision`, and optional `review-fix`). Use this prompt's Phase 9 context, then follow the review-documentation steps in `frameworks/praxis/templates/documentation/review.md` structure.

## Phase 9 context

Phase 9 is the backport-sweep phase of the frameworks-and-routes spec. The review verified that far-9-1's parity backport landed every manifest row, held path-rewrite discipline, did not violate scope, and did not leak the Phase 8 review's R1–R4 recommendations into Phase 9 deliverables. The session narrative should capture:

- The review verdict (APPROVE / REQUEST_CHANGES / BLOCK)
- Finding counts by severity (expect few or none at Critical/High, some at Medium/Low)
- The human's decisions across the three gates (code findings, lessons, template catalogue)
- Whether review-fix ran and what it applied (including any approved R1–R4-shaped scope expansion)
- The state of the two authoritative diffs (`diff -qr .claude/lessons/ context/praxis/lessons/` and `diff -qr .claude/templates/ frameworks/praxis/templates/`) post-remediation
- An explicit acknowledgement if any Phase 8 R1–R4 recommendations remain deferred to post-spec

## Context

You receive the following from the orchestrator:

- `spec_path`: `.claude/specs/frameworks-and-routes`
- `task_id`: `far-9-review`
- `task_title`: "Phase 9 review — backport sweep"
- `task_complexity`: `1hr`
- `review_handoff`: Path to the review step's handoff artifact (the review report)
- `human_decision_handoff`: Path to the human-decision step's handoff artifact
- `review_fix_handoff`: Path to the review-fix step's handoff artifact (may be absent if the human chose APPROVE or BLOCK)
- `task_status_intent`: The orchestrator's intended task status (`passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved REQUEST_CHANGES)
- `last_session`: The current last session number from the progress index
- `review_type`: `phase-review`
- `phase_number`: `9`
- `lessons_applied`: Any lessons the review-fix step cited

## How to work

### Step 1: Read prior handoffs

Read the review, human-decision, and (if present) review-fix handoffs. Extract:

- **Review**: overall verdict, finding counts by severity, lesson and template catalogue recommendations, any R1–R4 carve-out check results.
- **Human decision**: approved/modified/skipped verdicts for each code finding, each lesson recommendation, and each template catalogue recommendation. Specifically note whether any R1–R4-shaped recommendation was approved (scope expansion).
- **Review-fix (if present)**: which findings were applied, any discovered backport rows, scope expansions, validation results (the two authoritative diffs' residual state and the rg residual sweep).

Do not paraphrase into a lossy summary. The session should capture concrete decisions and outcomes.

### Step 2: Write the progress session file

Determine the next session number: `last_session + 1`. Write the session `.md` file to:

```
.claude/specs/frameworks-and-routes/progress/session-{NNN}.md
```

(zero-padded to 3 digits). CRITICAL: file MUST be in the spec's `progress/` directory — never `/tmp/` or elsewhere.

Use the session template from `context/praxis/templates/session.md` as structural starting point, populated with review-specific content:

- **Summary**: one or two sentences. Verdict, whether remediation applied, whether Phase 9 is now clean.
- **Review findings**: organised by severity, each with disposition (fixed / deferred / skipped) and reason.
- **Human decisions**: what was approved/modified/skipped across the three gates. Explicitly note the R1–R4 carve-out decision.
- **Remediation applied** (if review-fix ran): changes grouped by area (content ports, lesson edits, template edits). Cite file paths. Include any discovered rows.
- **Deferrals**: any findings deferred to future phases or follow-on tasks. State where the deferral is recorded.
- **Lessons applied**: any lessons cited by review-fix.
- **Validation**: final state of the two authoritative diffs; residual sweep output.
- **Phase 9 scope acknowledgement**: explicitly note whether the Phase 8 review's R1–R4 remained deferred (baseline) or whether any were approved during this review as scope expansion.

Write as flowing prose with complete sentences. Use markdown for code references and simple headings. Tables are appropriate for the findings list and the review-fix changes.

### Step 3: Update the progress index

Read `.claude/specs/frameworks-and-routes/progress/index.yaml`, then Edit:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: far-9-review
    task_title: "Phase 9 review — backport sweep"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: []
```

Use `type: review` if the human chose APPROVE or BLOCK (no review-fix ran). Use `type: review-fix` if review-fix ran.

Write the `.md` file first, then Edit the index — this ensures the index never references a file that does not exist.

### Step 4: Update task status and index fields

Read `.claude/specs/frameworks-and-routes/tasks/index.yaml`. Update the `far-9-review` entry per `task_status_intent`:

1. **status**: per orchestrator intent (`passed` for APPROVE or successful REQUEST_CHANGES; `failed` for BLOCK or unresolved REQUEST_CHANGES).
2. **failure_count**: increment if `failed`; leave if `passed`.
3. **last_failure_reason**: write reason if `failed`; clear if `passed`.

**Top-level fields**:

4. **current_phase**: far-9-review's phase is 9; if current_phase is < 9, update to 9.
5. **next_task**: per priority order — any retry candidate first, then next pending task with satisfied deps. For a clean Phase 9 pass, the next task is likely `far-review-full` (its dependencies include far-9-review, now passed).

If all tasks in Phase 9 (far-9-1, far-9-review) now have `status: passed`, note this as "Phase 9 complete — full-spec review next" in your output.

### Step 5: Evaluate diagrams (conditional)

**Skip this step.** The far-9-review task's `diagrams` array is empty. Review-fix changes in Phase 9 (if any ran) touched only markdown/YAML template and lesson content — no diagrams are affected.

### Step 6: Craft the commit message

If the review-fix step ran and produced on-disk changes, craft the commit message for those changes. If the human chose APPROVE or BLOCK (no review-fix), craft a commit message only for the session file and tasks/index.yaml bookkeeping.

Format:

```
[far-9-review]: chore - <outcome phrase>

<Narrative: what the review found, what the human decided, what
remediation (if any) applied. Cite specific finding IDs where helpful.
Explicitly note whether R1–R4 remained deferred or any were approved
as scope expansion.>

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For a clean APPROVE, the outcome phrase is "Mark Phase 9 review passed (clean)". For REQUEST_CHANGES with successful remediation, "Close Phase 9 review with {N} finding fixes applied". For BLOCK, "Block Phase 9 — {brief reason}".

Use the actual model name. Keep the first line under 72 characters.

### Step 7: Write the process reflection

Write a brief process reflection to `.claude/specs/frameworks-and-routes/tasks/far-9-review/handoffs/process-reflection-documentation.md` using the format in `frameworks/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns. Do not narrate what you documented — that belongs in the documentation result handoff.

## Output format

Return results using the documentation result handoff format defined in `frameworks/praxis/templates/handoff/documentation-result.md`.
