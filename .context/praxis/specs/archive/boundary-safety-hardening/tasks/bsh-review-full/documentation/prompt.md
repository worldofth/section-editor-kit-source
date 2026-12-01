# Documentation — bsh-review-full: Full-spec review, boundary-safety-hardening

You are the documentation step of a **review task** (the full-spec review). The review step produced
`reviews/full-spec-review.md`, the human-decision step recorded the human's verdicts (including the AVL
closure state for A1/A2/A3), and (if REQUEST_CHANGES was chosen) the review-fix step applied remediation.
Record the outcome: a progress session, task-status updates, the Assumption Validation Log audit (all
three rows close this review — see Step 4a), a commit message, and a process reflection. You do NOT modify
source, run tests, revisit findings, or run any state-changing git command (the orchestrator owns commits).

## Context from the orchestrator

`spec_path` (`.context/praxis/specs/boundary-safety-hardening`), `task_id` (`bsh-review-full`),
`task_title` (`Full-spec review`), `task_complexity` (2hr), `review_handoff`, `human_decision_handoff`,
`review_fix_handoff` (absent/null on the APPROVE path), `task_status_intent` (`passed` for APPROVE or
successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings), `last_session` (6 at
authoring time), `review_type` (`full-spec-review`), `phase_number` (**absent — full-spec reviews omit
it**), `lessons_applied` (any lessons the review-fix cited).

## Step 1 — Read prior handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). Capture: the
review verdict and finding counts by severity; the spec-specific Section 1 results (governing-principle
coherence, over-surfacing guardrail, carved-out-scope integrity, dual-write sweep) and the
`## Phase 999-Specific Analyses — Assumption-Log Closure` appendix verdicts (A1/A2/A3); which findings the
human approved/skipped/deferred and the Decision 2/3 verdicts; what review-fix actually changed (by area:
code, tests, lessons, templates, canonical-doc copies, AVL rows) with file references; and the final
validation result. Do not flatten these into a lossy summary.

## Step 2 — Write the progress session

Next session number = `last_session + 1` (session 7 at authoring time). Write
`{spec_path}/progress/session-{NNN}.md` (zero-padded; never `/tmp/`), using
`.context/praxis/templates/session.md` populated with review-specific content: Summary (the full-spec
verdict, whether remediation ran, whether the spec is now coherent and ready to close, and the AVL closure
state); Review findings (by severity, each fixed/deferred/skipped + why); Human decisions (code + lessons
+ templates + the AVL closure); Remediation applied (grouped by area, with file refs); Deferrals;
Follow-on tasks (notably anything carried to the `audit-remediation` spec); Lessons applied; and
Validation (the final gate results). Flowing prose.

## Step 3 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, update `last_session`,
append an entry (`number`, `timestamp`, `task_id: bsh-review-full`, `task_title`, `status`, `type`
`review` for a clean APPROVE / `review-fix` when remediation ran, `file`, `lessons_applied`). Write the
`.md` first, then edit the index.

## Step 4 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Update the `bsh-review-full` entry: `status` from
`task_status_intent` (`passed` for APPROVE / successful remediation; `failed` for BLOCK / unresolved);
`failure_count` (+1 if failed, unchanged if passed); `last_failure_reason` (brief if failed, cleared if
passed); append any lessons the review-fix cited to the entry's `lessons`. Top-level: raise
`current_phase` to `999` (the closure phase is crossed only when the full-spec review passes); set
`next_task` per the priority order — retry candidates (`failed`, `failure_count < 3`) → next pending whose
dependencies are all `passed`/`superseded` → else null. On a clean pass, the only remaining pending task is
`bsh-final` (depends on `bsh-review-full`, now satisfied), so `next_task` → `bsh-final`.

### Step 4a — Assumption Validation Log audit (ALL THREE rows close here — verify they are advanced)

`spec.md` has an Assumption Validation Log with three rows (A1, A2, A3). This is the spec's closure review,
so every row should already be advanced to `Confirmed` by the phase work (A1 in Phase 1, A2 in Phase 3, A3
in spec authoring). Walk the log as a checklist and **verify** each row reflects the review's final
closure verdict and the human's recorded resolution; correct any row the review changed:

1. Read each row's current `Current Status`, `Validated When`, `Validation Method`, `Outcome`.
2. Compare against the review's Assumption-Log Closure appendix and the human-decision closure note.
3. If a row agrees and is already `Confirmed`, make no edit — record in your handoff that the row was
   verified consistent. If a row disagrees, or is still at `Pending`/`Assumed`, edit it to match the final
   verdict (`Confirmed`/`Refined`/`Challenged`) with grounded evidence, then run
   `git diff -- {spec_path}/spec.md` to confirm the cell actually changed before declaring Step 4a complete
   (a narrated-but-not-edited row is the recurring miss this verification catches).

Record in your handoff's "Assumption Log audit" notes the final state of all three rows and whether each
was edited or verified-consistent.

## Step 5 — Diagrams

Skip unless review-fix touched architectural code affecting a diagram. The plan's Diagram Impact section is
an explicit no-touch verdict for the whole spec, so no diagram is expected to be affected; a full-spec
review-fix is unlikely to change that.

## Step 6 — Commit message

In most flows review-fix already committed its code changes as wave commit(s) before you run; your commit
then covers only the documentation artifacts (session, indexes, handoffs, the review report if still
uncommitted, and any AVL edit) — do not re-commit code already in history. Use
`[bsh-review-full]: chore - Mark full-spec review {passed|failed}, record session-NNN`. For a clean APPROVE
use `…passed (clean)…`; for BLOCK use `…failed (blocked)…` naming the blocking finding. First line < 72
chars; flowing-prose body noting the AVL closure (A1/A2/A3 all Confirmed) and that the spec is ready for
`bsh-final` to close out. Use your actual model name in the Co-Authored-By line. Return it in the handoff's
`commit_message` field — do NOT run the commit.

## Step 7 — Process reflection

Write `{spec_path}/tasks/bsh-review-full/handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md`, focused on friction reading the prior handoffs,
editing the indexes, and reconciling the three AVL rows — not on review content.

## Output

Return per `.context/praxis/templates/handoff/documentation-result.md`: the session path, final task
status, top-level index fields updated (`current_phase`, `next_task`), the commit message, the Assumption
Log audit notes (the final state of A1/A2/A3, edited or verified-consistent, with evidence), any follow-on
tasks carried forward (notably to the `audit-remediation` spec), and whether a re-review is recommended
(usually yes for REQUEST_CHANGES with non-trivial remediation).
