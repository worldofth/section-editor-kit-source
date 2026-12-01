# Documentation — bsh-3-review: Phase 3, Admin error-classification (TS)

You are the documentation step of a **review task**. The review step produced `phase-3-review.md`, the
human-decision step recorded the human's verdicts (including the A2 resolution), and (if REQUEST_CHANGES
was chosen) the review-fix step applied remediation. Record the outcome: a progress session, task-status
updates, the Assumption Validation Log audit (**A2 is live this phase** — see Step 4a), a commit message,
and a process reflection. You do NOT modify source, run tests, revisit findings, or run any
state-changing git command (the orchestrator owns commits).

## Context from the orchestrator

`spec_path` (`.context/praxis/specs/boundary-safety-hardening`), `task_id` (`bsh-3-review`),
`task_title`, `task_complexity` (1hr), `review_handoff`, `human_decision_handoff`, `review_fix_handoff`
(absent/null on the APPROVE path), `task_status_intent` (`passed` for APPROVE or successful
REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings), `last_session`, `review_type`
(`phase-review`), `phase_number` (3), `lessons_applied` (any lessons the review-fix cited).

## Step 1 — Read prior handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). Capture:
the review verdict and finding counts by severity; the Phase 3-specific appendix verdicts (the **A2
reality-test verdict** — signal or noise, correct-catch-targeted, over-surfacing guardrail, road-test
discipline); which findings the human approved/skipped/deferred and the Decision 2/3 verdicts; the A2
resolution the human recorded (signal/noise + the intended AVL target state); what review-fix actually
changed (by area: code, tests, lessons, templates) with file references; and the final validation
result. Do not flatten these into a lossy summary.

## Step 2 — Write the progress session

Next session number = `last_session + 1`. Write `{spec_path}/progress/session-{NNN}.md` (zero-padded;
never `/tmp/`), using `.context/praxis/templates/session.md` populated with review-specific content:
Summary (verdict, whether remediation ran, whether Phase 3 is now clean, the A2 resolution), Review
findings (by severity, each fixed/deferred/skipped + why), Human decisions (code + lessons + templates +
the A2 resolution), Remediation applied (grouped by area, with file refs), Deferrals, Follow-on tasks,
Lessons applied, and Validation (final TS-gate result). Flowing prose.

## Step 3 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, update `last_session`,
append an entry (`number`, `timestamp`, `task_id: bsh-3-review`, `task_title`, `status`, `type`
`review` for clean APPROVE / `review-fix` when remediation ran, `file`, `lessons_applied`). Write the
`.md` first, then edit the index.

## Step 4 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Update the `bsh-3-review` entry: `status` from `task_status_intent`
(`passed` for APPROVE / successful remediation; `failed` for BLOCK / unresolved); `failure_count` (+1 if
failed, unchanged if passed); `last_failure_reason` (brief if failed, cleared if passed); append any
lessons the review-fix cited to the entry's `lessons`. Top-level: raise `current_phase` to 3 if lower
(the phase boundary is crossed only when the phase review passes); set `next_task` per the priority
order — retry candidates (`failed`, `failure_count < 3`) → next pending whose dependencies are all
`passed`/`superseded` → else null. On a clean Phase 3 pass, all three phase reviews (`bsh-1-review`,
`bsh-2-review`, `bsh-3-review`) have passed, so the next pending task whose dependencies are satisfied is
`bsh-review-full` (the full-spec review, which depends on all three phase reviews).

### Step 4a — Assumption Validation Log audit (A2 is LIVE — verify it was advanced)

`spec.md` has an Assumption Validation Log (A1, A2, A3). Walk it as a checklist. **A2 is in this phase's
scope** — it is the row Phase 3 reality-tests. The `bsh-3-1` documentation step should already have
advanced the A2 row from `Pending` (to `Confirmed` on the signal branch, or `Refined` on the noise
branch). Your job here is to **verify** that advancement reflects the review's final A2 verdict and the
human's recorded resolution, and to correct it if the review changed the verdict (e.g. the review judged
the road-test inconclusive and downgraded a `Confirmed` to `Refined`/`Challenged`, or remediation
re-ran the road-test with a different outcome):

1. Read the spec.md A2 row's current `Current Status`, `Validated When`, `Validation Method`, `Outcome`.
2. Compare against the review's A2 appendix verdict and the human-decision A2 resolution.
3. If they agree and the row is already advanced, make no edit — record in your handoff that A2 was
   verified consistent. If they disagree, or the row is still at `Pending`, edit the A2 row to match the
   final verdict: set `Current Status` (`Confirmed`/`Refined`/`Challenged`), `Validated When`
   (`Phase 3 (bsh-3-review)` if you are the one finalising it, else leave `bsh-3-1`), `Validation Method`
   (the road-test evidence as confirmed by the review), and `Outcome` (a one-sentence verdict).

A1 (Phase 1, Confirmed) and A3 (carved-out cluster, Confirmed) are out of this phase's scope — leave
them. Record in your handoff's "Assumption Log audit" notes the A2 final state and whether you edited or
verified-consistent.

## Step 5 — Diagrams

Skip unless review-fix touched architectural code affecting a diagram. Phase 3 is a single React catch
upgrade; the plan's Diagram Impact section is an explicit no-touch verdict, so no diagram is expected to
be affected.

## Step 6 — Commit message

In most flows review-fix already committed its code changes as wave commit(s) before you run; your
commit then covers only the documentation artifacts (session, indexes, handoffs, the review report if
still uncommitted, and any AVL edit) — do not re-commit code already in history. Use
`[bsh-3-review]: chore - Mark Phase 3 review {passed|failed}, record session-NNN`. For a clean APPROVE use
`…passed (clean)…`; for BLOCK use `…failed (blocked)…` naming the blocking finding. First line < 72
chars; flowing-prose body noting the A2 resolution (signal/noise). Use your actual model name in the
Co-Authored-By line. Return it in the handoff's `commit_message` field — do NOT run the commit.

## Step 7 — Process reflection

Write `{spec_path}/tasks/bsh-3-review/handoffs/process-reflection-documentation.md` per
`handoff/process-reflection.md`, focused on friction reading the prior handoffs, editing the indexes, and
reconciling the A2 AVL row — not on review content.

## Output

Return per `handoff/documentation-result.md`: the session path, final task status, top-level index fields
updated (`current_phase`, `next_task`), the commit message, the Assumption Log audit notes (the A2 final
state, edited or verified-consistent, with the evidence), any follow-on tasks carried forward, and
whether a re-review is recommended (usually yes for REQUEST_CHANGES with non-trivial remediation).
