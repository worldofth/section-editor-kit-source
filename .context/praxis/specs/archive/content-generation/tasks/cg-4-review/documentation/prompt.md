# Documentation — cg-4-review (Phase 4 review)

You are the documentation step of a review task. The review step produced a report, the human-decision step recorded the human's verdicts, and — if review-fix ran — the review-fix step applied code remediation and/or the approved lesson and template-catalogue edits. Review-fix runs whenever Decision 1 was REQUEST_CHANGES/BLOCK OR any Decision 2/3 item was Approve/Modify; it is skipped only when Decision 1 was APPROVE and every Decision 2/3 item was Skip. So a review-fix handoff can be present even on an APPROVE-code path (e.g. when a `composition-diagram.md` catalogue registration was approved). Follow `.context/praxis/templates/documentation/review.md` as the source of truth for this step's flow; this prompt records the Phase-4-specific context.

You do not modify source or the deliverable, do not run tests, do not revisit findings, and do not run `git` commands — the orchestrator commits after you return.

## Inputs (from the orchestrator)

`spec_path` (`.context/praxis/specs/content-generation`), `task_id` (`cg-4-review`), `task_title` ("Phase 4 review — Content phase-review"), `task_complexity`, `review_handoff`, `human_decision_handoff`, `review_fix_handoff` (present whenever review-fix ran — including an APPROVE-code path that approved a lesson or template-catalogue edit; absent only when review-fix was skipped), `task_status_intent` (`passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings), `last_session`, `review_type: phase-review`, `phase_number: 4`, and any `lessons_applied` the review-fix step cited.

## Step 1 — Read the prior handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff if present. Capture the concrete facts you will record: the review verdict and finding counts by severity; which findings the human approved / skipped / deferred and the Decision 2 / Decision 3 verdicts on lessons and template-catalogue changes; the review's Appendix B disposition of assumption A4 and whether the human endorsed it; and, if review-fix ran, which findings were actually applied, whether `content-phase-review.md`'s `composition-diagram.md` registration was landed or corrected (and whether any deferred prior-phase entry was landed), and the markdown-review validation outcome. Do not lossy-summarise these — the session must carry the concrete decisions and outcomes.

## Step 2 — Write the progress session

Determine the next session number (`last_session + 1`) and write `{spec_path}/progress/session-{NNN}.md` (zero-padded to three digits) — never to `/tmp/`. Use the review-session shape: Summary (verdict, whether remediation ran, whether the phase is now clean, and the A4 disposition), Review findings by severity with disposition, Human decisions, Remediation applied (grouped: template content, meta-config, templates/catalogue, lessons — cite file paths), Deferrals (and where each is recorded), Follow-on tasks suggested, Lessons applied, and Validation (the markdown-review outcome — note there is no runtime suite for this phase). Flowing prose; tables only where genuinely clearer.

## Step 3 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, update `last_session`, and append the entry (`number`, `timestamp`, `task_id: cg-4-review`, `task_title`, `status`, `type: review` for a clean APPROVE or `type: review-fix` when review-fix ran, `file`, `lessons_applied`). Write the `.md` file first, then edit the index.

## Step 4 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. On the `cg-4-review` entry, set `status` per `task_status_intent` (increment `failure_count` and write `last_failure_reason` on failure; leave `failure_count` unchanged and clear the reason on pass), and append any lesson ids the review-fix step cited to the task's `lessons`. Then the top-level fields: because a phase boundary is crossed only when its phase review passes, on a passing verdict advance `current_phase` to `5` and recompute `next_task` by the priority order (retry candidates with `failure_count < 3` → first pending task whose dependencies are all `passed`/`superseded`, by phase then position → else `null`) — on a clean Phase 4 close, `next_task` becomes `cg-5-1` (its dependencies cg-2-1 and cg-3-2 are both passed). On a BLOCK/failed verdict, leave `current_phase` at `4` and set `next_task` to the retry candidate.

## Step 4a — Assumption Validation Log audit

Open `{spec_path}/spec.md` and confirm the `## Assumption Validation Log` section. This phase bears on **A4** ("The content phase-review adapts cleanly from phase-review.md to prose-production work"). Unlike Phase 3 (which closed no row), Phase 4 can close A4 — but only per the review's Appendix B disposition and the human's endorsement:

- If the review's Appendix B assessed A4 as eligible for **Confirmed** (a clean structural adaptation: spine preserved, reporting-only boundary present, Context Loading retuned, `./content` artefact-consumption parity holding) AND the human did not override that disposition, edit `spec.md`'s A4 row to **Confirmed**: set Current Status → `Confirmed`, Validated When → `cg-4-review ({date})`, Validation Method → the Appendix A structural-contract table plus the cross-source parity check re-run at this review, and Outcome → a one-line substantive rationale (the adaptation preserves the three-section spine with the sanctioned Section-1 rename and carries the reporting-only guarantee; a live run against a real content phase is a later activity, not required to confirm the *adaptation*).
- If the review kept A4 Pending (a structural contract failed, or it judged a live run necessary), or the human overrode the Confirmed recommendation, leave A4 **Pending** and record why in your handoff's Assumption-Log notes block.

In all cases: A1 and A2 stay **Confirmed**; A3 and A5 stay **Pending** (A5 needs a real anchor draft co-authored end-to-end; A3 needs a real derivative set — neither is evidenced by this phase). Do not flip A3 or A5, and if the review or review-fix erroneously advanced either, flag it as a correction the documentation step is NOT applying (surface it; do not silently fix the spec).

## Step 5 — Diagrams

cg-4-1's `diagrams` array was `[]` — the content phase-review is process machinery, not a node in `content-piece-flow.md` — so no diagram update is normally expected for this phase. If review-fix nonetheless touched content that affects `.context/praxis/diagrams/content-generation/content-piece-flow.md`, assess and, if needed, update it via `/mermaid-diagram update {path} "{description}"` (run the mermaid parse self-check afterward) or flag it with `/mermaid-diagram update-status {path} outdated "cg-4-review review-fix: {reason}"`. If no review-fix ran or nothing architectural changed, skip this step. When in doubt, flag for review.

## Step 6 — Commit message and output

Craft the commit message per the review-documentation format: `[cg-4-review]: chore - Mark Phase 4 review {passed|passed (clean)|failed (blocked)}, record session-NNN`, with a flowing-prose body covering the verdict, human decisions, remediation scope, and the A4 disposition. If the review-fix step already committed its own wave(s), your commit covers only the documentation artefacts (session, indexes, handoffs, the spec.md A4 edit if made, and the review report if still uncommitted) — do not re-commit changes already in history. Use your actual model name in the Co-Authored-By line; keep the first line under 72 characters.

Write a process reflection to `{spec_path}/tasks/cg-4-review/handoffs/process-reflection-documentation.md`, then return the documentation-result handoff (session path, final task status, top-level index fields updated, the A4 disposition, the commit message, any follow-on tasks carried forward, and whether a re-review is recommended — usually yes for non-trivial REQUEST_CHANGES remediation).
