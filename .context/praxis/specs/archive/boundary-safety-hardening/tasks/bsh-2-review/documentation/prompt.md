# Documentation — bsh-2-review: Phase 2, Free-plugin config-load surfacing

You are the documentation step of a **review task**. The review step produced `phase-2-review.md`, the
human-decision step recorded the human's verdicts, and (if REQUEST_CHANGES was chosen) the review-fix
step applied remediation. Record the outcome: a progress session, task-status updates, the Assumption
Validation Log audit, a commit message, and a process reflection. You do NOT modify source, run tests,
revisit findings, or run any state-changing git command (the orchestrator owns commits).

## Context from the orchestrator

`spec_path` (`.context/praxis/specs/boundary-safety-hardening`), `task_id` (`bsh-2-review`),
`task_title`, `task_complexity` (1hr), `review_handoff`, `human_decision_handoff`, `review_fix_handoff`
(absent/null on the APPROVE path), `task_status_intent` (`passed` for APPROVE or successful
REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings), `last_session`, `review_type`
(`phase-review`), `phase_number` (2), `lessons_applied` (any lessons the review-fix cited).

## Step 1 — Read prior handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). Capture:
the review verdict and finding counts by severity; the Phase 2-specific appendix verdicts (mirror
fidelity, over-surfacing guardrail, three-site completeness); which findings the human
approved/skipped/deferred and the Decision 2/3 verdicts; what review-fix actually changed (by area:
code, tests, lessons, templates) with file references; and the final validation result. Do not flatten
these into a lossy summary.

## Step 2 — Write the progress session

Next session number = `last_session + 1`. Write `{spec_path}/progress/session-{NNN}.md` (zero-padded;
never `/tmp/`), using `.context/praxis/templates/session.md` populated with review-specific content:
Summary (verdict, whether remediation ran, whether Phase 2 is now clean), Review findings (by severity,
each fixed/deferred/skipped + why), Human decisions (code + lessons + templates), Remediation applied
(grouped by area, with file refs), Deferrals, Follow-on tasks, Lessons applied, and Validation (final
`make test` result reflecting both PHP suites). Flowing prose.

## Step 3 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, update `last_session`,
append an entry (`number`, `timestamp`, `task_id: bsh-2-review`, `task_title`, `status`, `type`
`review` for clean APPROVE / `review-fix` when remediation ran, `file`, `lessons_applied`). Write the
`.md` first, then edit the index.

## Step 4 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Update the `bsh-2-review` entry: `status` from
`task_status_intent` (`passed` for APPROVE / successful remediation; `failed` for BLOCK / unresolved);
`failure_count` (+1 if failed, unchanged if passed); `last_failure_reason` (brief if failed, cleared if
passed); append any lessons the review-fix cited to the entry's `lessons`. Top-level: raise
`current_phase` to 2 if lower (the phase boundary is crossed only when the phase review passes); set
`next_task` per the priority order — retry candidates (`failed`, `failure_count < 3`) → next pending
whose dependencies are all `passed`/`superseded` → else null. On a clean Phase 2 pass, the next pending
task whose dependencies are satisfied is the first Phase 3 task (`bsh-3-1`, which has no dependencies);
if Phase 3 is already complete, it is `bsh-review-full` once all three phase reviews have passed.

### Step 4a — Assumption Validation Log audit

`spec.md` has an Assumption Validation Log (A1, A2, A3). Walk it as a checklist. **No row is in this
phase's scope**: A1 (`error_log`/`[WCE]` sink) is Phase 1's, A2 (H4 log signal/noise) is Phase 3's, and
A3 (the carved-out `sectionPath`/`PreviewFailure` cluster) is already `Confirmed` from spec authoring.
Make no AVL edit; record in your handoff's "Assumption Log audit" notes that the log was walked and no
row applies to Phase 2.

## Step 5 — Diagrams

Skip unless review-fix touched architectural code affecting a diagram. Phase 2 is an additive
config-load-time admin notice; the plan's Diagram Impact section is an explicit no-touch verdict, so no
diagram is expected to be affected.

## Step 6 — Commit message

In most flows review-fix already committed its code changes as wave commit(s) before you run; your
commit then covers only the documentation artifacts (session, indexes, handoffs, and the review report
if still uncommitted) — do not re-commit code already in history. Use
`[bsh-2-review]: chore - Mark Phase 2 review {passed|failed}, record session-NNN`. For a clean APPROVE
use `…passed (clean)…`; for BLOCK use `…failed (blocked)…` naming the blocking finding. First line < 72
chars; flowing-prose body. Use your actual model name in the Co-Authored-By line. Return it in the
handoff's `commit_message` field — do NOT run the commit.

## Step 7 — Process reflection

Write `{spec_path}/tasks/bsh-2-review/handoffs/process-reflection-documentation.md` per
`handoff/process-reflection.md`, focused on friction reading the prior handoffs and editing the indexes
— not on review content.

## Output

Return per `handoff/documentation-result.md`: the session path, final task status, top-level index
fields updated (`current_phase`, `next_task`), the commit message, the Assumption Log audit notes (the
no-applicable-row finding), any follow-on tasks carried forward, and whether a re-review is recommended
(usually yes for REQUEST_CHANGES with non-trivial remediation).
