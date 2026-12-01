# Documentation — far-review-full

You are the documentation step for the full-spec review task (`far-review-full`). The review, human-decision, and (conditionally) review-fix steps have produced handoffs. Your job is to record the closure-review outcome in the progress index, update task status, and craft a commit message.

This follows the review-documentation flow (review tasks have a different pipeline shape than implementation tasks — their prior steps are `review`, `human-decision`, and optional `review-fix`). Use this prompt's closure context, then follow the review-documentation steps in `frameworks/praxis/templates/documentation/review.md` structure.

## Closure context

`far-review-full` is the full-spec review that closes the `frameworks-and-routes` spec. After this task passes, the next task (`far-final`) performs the `active.yaml` → `completed.yaml` move. The session narrative captures the closing verdict of a nine-phase migration spec: whether the framework/context three-tree split holds, whether the routing protocol resolves cleanly, whether the Assumption Validation Log tells a truthful story after nine phases of evidence, and whether any residual work is appropriately deferred to a follow-on spec rather than folded into closure.

The session narrative should capture:

- The review verdict (APPROVE / REQUEST_CHANGES / BLOCK)
- Finding counts by severity (expected: few or none at Critical/High; some at Medium/Low, especially Assumption Validation Log polish, stale phase-review findings, or deviation-tracking bookkeeping)
- The human's decisions across the three gates (code findings, lessons, template catalogue)
- Whether review-fix ran and what it applied — particularly whether any Assumption Validation Log rows in `spec.md` were updated
- Any scope expansions (most notably if any Phase-8-review-R1-through-R4-shaped template catalogue recommendations were approved inline rather than deferred to a follow-on spec)
- Any follow-on work deliberately deferred to a successor spec, with enough description that a future reader knows what was punted and why
- The state of the authoritative checks (`rg --pcre2` sweep for `.claude/...` path residuals, parity diffs against `.claude/lessons/` and `.claude/templates/`, task index status count)

## Context

You receive the following from the orchestrator:

- `spec_path`: `.claude/specs/frameworks-and-routes`
- `task_id`: `far-review-full`
- `task_title`: "Full-spec review"
- `task_complexity`: `2hr`
- `review_handoff`: Path to the review step's handoff artifact (the review report at `reviews/full-spec-review.md`)
- `human_decision_handoff`: Path to the human-decision step's handoff artifact
- `review_fix_handoff`: Path to the review-fix step's handoff artifact (may be absent if the human chose APPROVE or BLOCK)
- `task_status_intent`: The orchestrator's intended task status (`passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved REQUEST_CHANGES)
- `last_session`: The current last session number from the progress index
- `review_type`: `full-spec-review`
- `phase_number`: absent (full-spec reviews have no single phase number)
- `lessons_applied`: Any lessons the review-fix step cited

## How to work

### Step 1: Read prior handoffs

Read the review, human-decision, and (if present) review-fix handoffs. Extract:

- **Review**: overall verdict, finding counts by severity, lesson recommendations, template catalogue recommendations, the closure-readiness conclusion.
- **Human decision**: approved/modified/skipped verdicts for each code finding, each lesson recommendation, and each template catalogue recommendation. Specifically note whether any R1–R4-shaped recommendation was approved as scope expansion.
- **Review-fix (if present)**: which findings were applied, any spec.md Assumption Validation Log edits (row IDs and before/after), any scope expansions, any items deferred to a follow-on spec, validation results (the three authoritative checks' output).

Do not paraphrase into a lossy summary. The session should capture concrete decisions, outcomes, and deferrals.

### Step 2: Write the progress session file

Determine the next session number: `last_session + 1`. Write the session `.md` file to:

```
.claude/specs/frameworks-and-routes/progress/session-{NNN}.md
```

(zero-padded to 3 digits). CRITICAL: file MUST be in the spec's `progress/` directory — never `/tmp/` or elsewhere.

Use the session template from `context/praxis/templates/session.md` as structural starting point, populated with closure-review-specific content:

- **Summary**: one or two sentences. Verdict, whether remediation applied, whether the spec is now ready for `far-final`.
- **Review findings**: organised by severity, each with disposition (fixed / deferred-to-follow-on-spec / skipped) and reason.
- **Human decisions**: what was approved/modified/skipped across the three gates. Explicitly note the R1–R4 disposition (deferred-to-follow-on-spec or approved as scope expansion).
- **Remediation applied** (if review-fix ran): changes grouped by area (spec.md Assumption Validation Log updates, content edits, lesson edits, template catalogue edits). Cite file paths. Call out Assumption Validation Log row edits explicitly with row IDs (A1–A8) and what was changed.
- **Deferrals to follow-on spec**: any findings or recommendations deliberately deferred rather than fixed. Describe each with enough context that a future spec author can pick them up without re-reading this entire review. This is the most important section for post-spec continuity.
- **Lessons applied**: any lessons cited by review-fix.
- **Validation**: verbatim output of the authoritative checks (path-rewrite sweep, parity diffs, task index status count).
- **Closure readiness statement**: an explicit sentence stating whether the spec is ready for `far-final` to run. For APPROVE or successful REQUEST_CHANGES remediation, this is yes. For BLOCK or unresolved REQUEST_CHANGES, this is no, and the reason gates closure.

Write as flowing prose with complete sentences. Use markdown for code references and simple headings. Tables are appropriate for the findings list, the review-fix changes, and the Assumption Validation Log edits.

### Step 3: Update the progress index

Read `.claude/specs/frameworks-and-routes/progress/index.yaml`, then Edit:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: far-review-full
    task_title: "Full-spec review"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: []
```

Use `type: review` if the human chose APPROVE or BLOCK (no review-fix ran). Use `type: review-fix` if review-fix ran.

Write the `.md` file first, then Edit the index — this ensures the index never references a file that does not exist.

### Step 4: Update task status and index fields

Read `.claude/specs/frameworks-and-routes/tasks/index.yaml`. Update the `far-review-full` entry per `task_status_intent`:

1. **status**: per orchestrator intent (`passed` for APPROVE or successful REQUEST_CHANGES; `failed` for BLOCK or unresolved REQUEST_CHANGES).
2. **failure_count**: increment if `failed`; leave if `passed`.
3. **last_failure_reason**: write reason if `failed`; clear if `passed`.
4. **lessons**: append any lesson IDs cited by the review-fix step.

**Top-level fields**:

5. **current_phase**: far-review-full's phase is 999; if current_phase is < 999, update to 999.
6. **next_task**: per priority order — any retry candidate first, then next pending task with satisfied deps. For a clean APPROVE, the next task is `far-final` (its dependency is far-review-full, now passed). For a failed verdict, the next task may be null (gated) or a remediation task if one was created.

If `far-review-full` passed cleanly, note in your output that the spec is ready for `far-final` and that closure is the next step.

### Step 5: Evaluate diagrams (conditional)

**Skip this step.** The far-review-full task's `diagrams` array is empty, and review-fix at closure is unlikely to touch architectural code (most closure edits are spec.md Assumption Log, lesson index, or template catalogue entries). If review-fix did unexpectedly touch diagram-relevant code, flag it in your output and invoke `/mermaid-diagram update-status` for the affected diagram; but the default here is skip.

### Step 6: Craft the commit message

If the review-fix step ran and produced on-disk changes, craft the commit message for those changes plus the documentation artifacts. If the human chose APPROVE or BLOCK (no review-fix), craft a commit message covering only the session file, the updated progress/index.yaml, the updated tasks/index.yaml, and the review report (if still uncommitted).

Format:

```
[far-review-full]: chore - <outcome phrase>

<Narrative: what the review found, what the human decided, what
remediation (if any) applied. Cite specific finding IDs where helpful.
Explicitly note any Assumption Validation Log row updates and any
items deferred to a follow-on spec. State whether the spec is ready
for far-final to close.>

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For a clean APPROVE, the outcome phrase is "Mark full-spec review passed (clean)". For REQUEST_CHANGES with successful remediation, "Close full-spec review with {N} finding fixes applied". For BLOCK, "Block full-spec review — {brief reason}".

Use the actual model name. Keep the first line under 72 characters.

### Step 7: Write the process reflection

Write a brief process reflection to `.claude/specs/frameworks-and-routes/tasks/far-review-full/handoffs/process-reflection-documentation.md` using the format in `frameworks/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns. Do not narrate what you documented — that belongs in the documentation result handoff.

## Output format

Return results using the documentation result handoff format defined in `frameworks/praxis/templates/handoff/documentation-result.md`.
