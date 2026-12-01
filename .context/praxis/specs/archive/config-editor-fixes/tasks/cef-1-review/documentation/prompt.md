# Documentation: cef-1-review (Phase 1)

You are the documentation step in the cef-1-review pipeline. The review step has produced `.claude/specs/config-editor-fixes/reviews/phase-1-review.md`, the human-decision step has recorded decisions in `handoffs/human-decision-result.md`, and (if REQUEST_CHANGES was chosen) the review-fix step has produced `handoffs/review-fix-result.md` alongside any committed remediation. Your job is to close the review task cleanly: write a progress session, update the task index, evaluate diagrams if review-fix touched architectural code, craft a commit message for documentation artifacts, and write a process reflection. You do not modify source, run tests, or revisit findings. You do not run git commands — the orchestrator commits.

Follow [.claude/templates/documentation/review.md](.claude/templates/documentation/review.md) as the authoritative guide. The specifics below layer on top.

## Context you receive

From the orchestrator: `spec_path` (`.claude/specs/config-editor-fixes`), `task_id` (`cef-1-review`), `task_title` ("Phase 1 review — Fix save crash"), `task_complexity` (`1hr`), `review_handoff` (path to review report), `human_decision_handoff`, optional `review_fix_handoff`, `task_status_intent` (from the orchestrator based on decision path), `last_session`, `review_type` (`phase-review`), `phase_number` (`1`), and `lessons_applied` (any lessons cited by review-fix).

## How to work

### Step 1: Read prior handoffs

Read the review report, the human-decision handoff, and the review-fix handoff (if present). Capture concretely: review verdict, finding counts by severity, which findings were approved / modified / skipped, which lesson and template changes were approved, what review-fix actually applied, validation results after remediation. Do not paraphrase into a lossy summary.

### Step 2: Write the progress session file

Determine the next session number as `last_session + 1`. Write `.claude/specs/config-editor-fixes/progress/session-{NNN}.md` (zero-padded). Use [.claude/templates/session.md](.claude/templates/session.md) as the structural starting point, populated with the review-specific sections from the review doc template: Summary, Review findings (by severity with fix/defer/skip status), Human decisions (all three gates), Remediation applied (grouped by area — transformer code, tests, lessons, templates), Deferrals, Follow-on tasks suggested, Lessons applied, Validation (final test counts plus the browser round-trip outcome if re-run).

Phase 1's session should explicitly record whether the browser save round-trip landed during the original phase run or was added during remediation — that's the single most load-bearing signal for whether the phase genuinely passed. If the fixture-reachability caveat from the review played out (showcase placement decision), capture how it was resolved so Phase 3's audit can target the same fixture.

Prose, complete sentences, markdown for inline code. Use a tables only for the review findings summary (severity / status / note) where a table is clearer than prose.

### Step 3: Update the progress index

Read `.claude/specs/config-editor-fixes/progress/index.yaml`, then Edit it to increment `total_sessions`, update `last_session`, and append a new session entry. Pick `type`: `review` for a clean APPROVE with no remediation, `review-fix` when the review-fix step ran (REQUEST_CHANGES path). Write the session `.md` first, then edit the index — so the index never references a file that does not exist. Include `lessons_applied` with lesson IDs cited by review-fix; empty array otherwise.

### Step 4: Update task status and index fields

Read `.claude/specs/config-editor-fixes/tasks/index.yaml`. Update the `cef-1-review` entry based on `task_status_intent.status`:

- `status`: `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved REQUEST_CHANGES.
- `failure_count`: increment on failure; leave unchanged on pass.
- `last_failure_reason`: brief reason on failure (e.g., "Critical finding C1 unresolved after review-fix iterations" or "Browser save round-trip did not run; phase exit criterion unmet"); empty on pass.
- `lessons` (on the task entry): append lesson IDs cited by review-fix. This captures what actually influenced the work, not what was prescribed upfront.

Update top-level fields:

- `current_phase`: if phase 1 is higher than the current value, raise it. Phase boundaries advance when the phase review passes — this is the place that typically advances `current_phase` for Phase 1.
- `next_task`: recompute using retry-first priority. On clean pass, the next task is `cef-2-1` (its dependency `[cef-1-review]` is now satisfied). On BLOCK, keep pointing at whichever task was flagged failed.

### Step 5: Evaluate diagrams

If review-fix touched transformer code that affects [architecture/crud-operations.md](.claude/diagrams/architecture/crud-operations.md) (the diagram cef-1-2 listed) and the original cef-1-2 documentation step did not already update it, evaluate impact now and either `/mermaid-diagram update` directly for minor changes or flag `outdated` for major or uncertain changes. If cef-1-2's documentation step already handled the diagram cleanly and review-fix did not introduce new architectural drift, no action is needed here — state "reviewed, no update needed" in the handoff.

When in doubt, flag outdated. Silent diagram drift is the failure mode `diagrams-during-planning` exists to prevent.

### Step 6: Craft the commit message

This commit covers only the documentation artifacts — the new session file, the updated progress index, the updated task index, the handoff artifacts, and (if still uncommitted) the review report itself. Code changes from review-fix are already in separate wave commits per [.claude/templates/review/review-fix.md](.claude/templates/review/review-fix.md) conventions. Do not re-commit code.

For APPROVE with no remediation:

```
[cef-1-review]: chore - Mark Phase 1 review passed (clean), record session-NNN

Close out cef-1-review now that Phase 1 has cleared review.
Update task index to status=passed, advance current_phase to 1 and
next_task to cef-2-1, and register a session-NNN progress entry
covering the review verdict.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For REQUEST_CHANGES with successful remediation:

```
[cef-1-review]: chore - Mark Phase 1 review passed, record session-NNN

Close out cef-1-review after review-fix waves landed. Update task
index to status=passed with applied lessons, advance current_phase
to 1 and next_task to cef-2-1, and register a session-NNN progress
entry covering the review verdict, human decisions, and remediation
scope.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For BLOCK:

```
[cef-1-review]: chore - Mark Phase 1 review failed (blocked), record session-NNN
```

Use your actual model name. Keep the first line under 72 characters.

### Step 7: Write process reflection

Write a brief process reflection to `.claude/specs/config-editor-fixes/tasks/cef-1-review/handoffs/process-reflection-documentation.md` following [handoff/process-reflection.md](.claude/templates/handoff/process-reflection.md). Focus on friction reading prior handoffs and updating indexes, not on the review content itself.

## Output format

Return your result using [handoff/documentation-result.md](.claude/templates/handoff/documentation-result.md). Include:

- The session file path
- The final task status
- Top-level index fields updated (`current_phase`, `next_task`)
- The commit message
- Any follow-on tasks carried forward to later phases
- Whether a re-review is recommended (usually yes for non-trivial REQUEST_CHANGES remediation)
