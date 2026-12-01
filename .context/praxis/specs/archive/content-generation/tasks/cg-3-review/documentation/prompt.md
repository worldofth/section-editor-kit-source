# Documentation — cg-3-review (Phase 3 review)

You are the documentation step of a review task. The review step produced a report, the human-decision step recorded the human's verdicts, and — if review-fix ran — the review-fix step applied code remediation and/or the approved lesson and template-catalogue edits. Review-fix runs whenever Decision 1 was REQUEST_CHANGES/BLOCK OR any Decision 2/3 item was Approve/Modify; it is skipped only when Decision 1 was APPROVE and every Decision 2/3 item was Skip. So a review-fix handoff can be present even on an APPROVE-code path (e.g. when a `composition-diagram.md` catalogue registration was approved). Follow `.context/praxis/templates/documentation/review.md` as the source of truth for this step's flow; this prompt records the Phase-3-specific context.

You do not modify source or the deliverable, do not run tests, do not revisit findings, and do not run `git` commands — the orchestrator commits after you return.

## Inputs (from the orchestrator)

`spec_path` (`.context/praxis/specs/content-generation`), `task_id` (`cg-3-review`), `task_title` ("Phase 3 review — draft-de-AI loop"), `task_complexity`, `review_handoff`, `human_decision_handoff`, `review_fix_handoff` (present whenever review-fix ran — including an APPROVE-code path that approved a lesson or template-catalogue edit; absent only when review-fix was skipped), `task_status_intent` (`passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings), `last_session`, `review_type: phase-review`, `phase_number: 3`, and any `lessons_applied` the review-fix step cited.

## Step 1 — Read the prior handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff if present. Capture the concrete facts you will record: the review verdict and finding counts by severity; which findings the human approved / skipped / deferred and the Decision 2 / Decision 3 verdicts on lessons and template-catalogue changes; and, if review-fix ran, which findings were actually applied, whether `draft-de-ai.md` gained or corrected its `composition-diagram.md` catalogue entry (and whether cg-2-1's deferred `translate-to-angle.md` entry was landed), and the markdown-review validation outcome. Do not lossy-summarise these — the session must carry the concrete decisions and outcomes.

## Step 2 — Write the progress session

Determine the next session number (`last_session + 1`) and write `{spec_path}/progress/session-{NNN}.md` (zero-padded to three digits) — never to `/tmp/`. Use the review-session shape: Summary (verdict, whether remediation ran, whether the phase is now clean), Review findings by severity with disposition, Human decisions, Remediation applied (grouped: template content, meta-config, templates/catalogue, lessons — cite file paths), Deferrals (and where each is recorded), Follow-on tasks suggested, Lessons applied, and Validation (the markdown-review outcome — note there is no runtime suite for this phase). Flowing prose; tables only where genuinely clearer.

## Step 3 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, update `last_session`, and append the entry (`number`, `timestamp`, `task_id: cg-3-review`, `task_title`, `status`, `type: review` for a clean APPROVE or `type: review-fix` when review-fix ran, `file`, `lessons_applied`). Write the `.md` file first, then edit the index.

## Step 4 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. On the `cg-3-review` entry, set `status` per `task_status_intent` (increment `failure_count` and write `last_failure_reason` on failure; leave `failure_count` unchanged and clear the reason on pass), and append any lesson ids the review-fix step cited to the task's `lessons`. Then the top-level fields: because a phase boundary is crossed only when its phase review passes, on a passing verdict advance `current_phase` to `4` and recompute `next_task` by the priority order (retry candidates with `failure_count < 3` → first pending task whose dependencies are all `passed`/`superseded`, by phase then position → else `null`) — on a clean Phase 3 close, `next_task` becomes `cg-4-1`. On a BLOCK/failed verdict, leave `current_phase` at `3` and set `next_task` to the retry candidate.

## Step 4a — Assumption Validation Log audit

Open `{spec_path}/spec.md` and confirm the `## Assumption Validation Log` section. This phase does NOT close any row. Record explicitly in your handoff's Assumption-Log notes block: A3 and A5 remain **Pending** — A5 ("a human-judgement stopping condition works as acceptance for a co-authoring step with no auto-evaluator") is validated by driving a real anchor draft through the loop (the spec's second review trigger), not by authoring the template; A3 is a Phase-5 derivative instrument. A1 and A2 stay Confirmed; A4 stays Pending. Do not flip any row, and if the review or review-fix erroneously advanced A3/A5, flag it as a correction the documentation step is NOT applying (surface it; do not silently fix the spec).

## Step 5 — Diagrams

If review-fix touched content that affects `.context/praxis/diagrams/content-generation/content-piece-flow.md` (the spec's through-line diagram), assess and, if needed, update it via `/mermaid-diagram update {path} "{description}"` (run the mermaid parse self-check afterward) or flag it with `/mermaid-diagram update-status {path} outdated "cg-3-review review-fix: {reason}"`. Note that cg-3-2's documentation step may already have refreshed the draft-de-ai node; do not double-update. If no review-fix ran or nothing architectural changed, skip this step. When in doubt, flag for review.

## Step 6 — Commit message and output

Craft the commit message per the review-documentation format: `[cg-3-review]: chore - Mark Phase 3 review {passed|passed (clean)|failed (blocked)}, record session-NNN`, with a flowing-prose body covering the verdict, human decisions, and remediation scope. If the review-fix step already committed its own wave(s), your commit covers only the documentation artefacts (session, indexes, handoffs, and the review report if still uncommitted) — do not re-commit changes already in history. Use your actual model name in the Co-Authored-By line; keep the first line under 72 characters.

Write a process reflection to `{spec_path}/tasks/cg-3-review/handoffs/process-reflection-documentation.md`, then return the documentation-result handoff (session path, final task status, top-level index fields updated, the commit message, any follow-on tasks carried forward, and whether a re-review is recommended — usually yes for non-trivial REQUEST_CHANGES remediation).
