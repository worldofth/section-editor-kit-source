# Documentation — bsh-1-review: Phase 1, Pro-plugin REST boundary hardening

You are the documentation step of a **review task**. The review step produced `phase-1-review.md`,
the human-decision step recorded the human's verdicts, and (if REQUEST_CHANGES was chosen) the
review-fix step applied remediation. Record the outcome: a progress session, task-status updates, the
Assumption Validation Log audit, a commit message, and a process reflection. You do NOT modify source,
run tests, revisit findings, or run any state-changing git command (the orchestrator owns commits).

## Context from the orchestrator

`spec_path` (`.context/praxis/specs/boundary-safety-hardening`), `task_id` (`bsh-1-review`),
`task_title`, `task_complexity` (1hr), `review_handoff`, `human_decision_handoff`,
`review_fix_handoff` (absent/null on the APPROVE path), `task_status_intent` (`passed` for APPROVE or
successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings), `last_session`,
`review_type` (`phase-review`), `phase_number` (1), `lessons_applied` (any lessons the review-fix
cited).

## Step 1 — Read prior handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). Capture:
the review verdict and finding counts by severity; the A1 reality-test verdict; which findings the
human approved/skipped/deferred and the Decision 2/3 verdicts; what review-fix actually changed (by
area: code, tests, lessons, templates) with file references; and the final validation result. Do not
flatten these into a lossy summary.

## Step 2 — Write the progress session

Next session number = `last_session + 1`. Write `{spec_path}/progress/session-{NNN}.md` (zero-padded;
never `/tmp/`), using `.context/praxis/templates/session.md` populated with review-specific content:
Summary (verdict, whether remediation ran, whether Phase 1 is now clean), Review findings (by
severity, each fixed/deferred/skipped + why), Human decisions (code + lessons + templates), Remediation
applied (grouped by area, with file refs; include the A1 AVL outcome), Deferrals, Follow-on tasks,
Lessons applied, and Validation (final `make test` result reflecting both PHP suites). Flowing prose.

## Step 3 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, update `last_session`,
append an entry (`number`, `timestamp`, `task_id: bsh-1-review`, `task_title`, `status`, `type`
`review` for clean APPROVE / `review-fix` when remediation ran, `file`, `lessons_applied`). Write the
`.md` first, then edit the index.

## Step 4 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Update the `bsh-1-review` entry: `status` from
`task_status_intent` (`passed` for APPROVE / successful remediation; `failed` for BLOCK / unresolved);
`failure_count` (+1 if failed, unchanged if passed); `last_failure_reason` (brief if failed, cleared
if passed); append any lessons the review-fix cited to the entry's `lessons`. Top-level: raise
`current_phase` to 1 if lower (the phase boundary is crossed only when the phase review passes); set
`next_task` per the priority order — retry candidates (`failed`, `failure_count < 3`) → next pending
whose dependencies are all `passed`/`superseded` → else null. On a clean Phase 1 pass, the next
pending task whose dependencies are satisfied is the first Phase 2 / Phase 3 task (both have no
dependencies); pick the first by phase then position (`bsh-2-1`).

### Step 4a — Assumption Validation Log audit

`spec.md` has an Assumption Validation Log. Walk it as a checklist. **A1** (`error_log`/`[WCE]` is the
right diagnostic sink) is the row this phase reality-tests, and the review's A1 verdict is the
authoritative evidence: if the review confirmed it and the row is still `Pending`/`Assumed`, advance
it now (`Current Status: Confirmed`, `Validated When: Phase 1 (bsh-1-review)`, `Validation Method`
citing the review's A1 analysis + the green premium tests, `Outcome` one sentence). A2 and A3 are not
in this phase's scope (A3 is already `Confirmed` from spec authoring; leave it). After any narrated
row update, run `git diff -- {spec_path}/spec.md` and confirm the hunk exists before declaring this
step complete.

## Step 5 — Diagrams

Skip unless review-fix touched architectural code affecting a diagram. Phase 1 is additive logging +
args declarations; the plan's Diagram Impact section is an explicit no-touch verdict, so no diagram is
expected to be affected.

## Step 6 — Commit message

In most flows review-fix already committed its code changes as wave commit(s) before you run; your
commit then covers only the documentation artifacts (session, indexes, handoffs, and the review report
if still uncommitted) — do not re-commit code already in history. Use
`[bsh-1-review]: chore - Mark Phase 1 review {passed|failed}, record session-NNN`. For a clean APPROVE
use `…passed (clean)…`; for BLOCK use `…failed (blocked)…` naming the blocking finding. First line
< 72 chars; flowing-prose body. Use your actual model name in the Co-Authored-By line. Return it in
the handoff's `commit_message` field — do NOT run the commit.

## Step 7 — Process reflection

Write `{spec_path}/tasks/bsh-1-review/handoffs/process-reflection-documentation.md` per
`handoff/process-reflection.md`, focused on friction reading the prior handoffs and editing the
indexes — not on review content.

## Output

Return per `handoff/documentation-result.md`: the session path, final task status, top-level index
fields updated (`current_phase`, `next_task`), the commit message, the Assumption Log audit notes
(A1's disposition), any follow-on tasks carried forward, and whether a re-review is recommended
(usually yes for REQUEST_CHANGES with non-trivial remediation).
