# Documentation — cg-7-review (Phase 7 review)

You are the documentation step of a review task. The review step produced a report, the human-decision step recorded the human's verdicts, and — if review-fix ran — the review-fix step applied code remediation and/or the approved lesson and template-catalogue edits. Review-fix runs whenever Decision 1 was REQUEST_CHANGES/BLOCK OR any Decision 2/3 item was Approve/Modify; it is skipped only when Decision 1 was APPROVE and every Decision 2/3 item was Skip. So a review-fix handoff can be present even on an APPROVE-code path (e.g. when a `composition-diagram.md` catalogue registration or a lesson promotion was approved). Follow `.context/praxis/templates/documentation/review.md` as the source of truth for this step's flow; this prompt records the Phase-7-specific context.

You do not modify source or the deliverable, do not run tests, do not revisit findings, and do not run `git` commands — the orchestrator commits after you return.

## Inputs (from the orchestrator)

`spec_path` (`.context/praxis/specs/content-generation`), `task_id` (`cg-7-review`), `task_title` ("Phase 7 review — Cross-posting"), `task_complexity`, `review_handoff`, `human_decision_handoff`, `review_fix_handoff` (present whenever review-fix ran — including an APPROVE-code path that approved a lesson or template-catalogue edit; absent only when review-fix was skipped), `task_status_intent` (`passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings), `last_session`, `review_type: phase-review`, `phase_number: 7`, and any `lessons_applied` the review-fix step cited.

## Step 1 — Read the prior handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff if present. Capture the concrete facts you will record: the review verdict and finding counts by severity; which findings the human approved / skipped / deferred and the Decision 2 / Decision 3 verdicts on lessons and template-catalogue changes; the review's Appendix B disposition (Phase 7 closes no AVL row, and A3/A5 terminal disposition is the full-spec review's concern) and whether the human endorsed it; and, if review-fix ran, which findings were actually applied, whether `cross-posting.md`'s `composition-diagram.md` registration was landed or corrected, whether any lesson was promoted, and the markdown-review validation outcome. Do not lossy-summarise these — the session must carry the concrete decisions and outcomes.

## Step 2 — Write the progress session

Determine the next session number (`last_session + 1`) and write `{spec_path}/progress/session-{NNN}.md` (zero-padded to three digits) — never to `/tmp/`. Use the review-session shape: Summary (verdict, whether remediation ran, whether the phase is now clean, and the no-AVL-row-closed disposition with the note that A3/A5 terminal disposition belongs to the full-spec review), Review findings by severity with disposition, Human decisions, Remediation applied (grouped: template content, meta-config, templates/catalogue, lessons — cite file paths), Deferrals (and where each is recorded), Follow-on tasks suggested, Lessons applied, and Validation (the markdown-review outcome — note there is no runtime suite for this phase, and that cross-posting's real-manifest landing is a deferred downstream real-content-run activity, not a red finding). Flowing prose; tables only where genuinely clearer.

## Step 3 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, update `last_session`, and append the entry (`number`, `timestamp`, `task_id: cg-7-review`, `task_title`, `status`, `type: review` for a clean APPROVE or `type: review-fix` when review-fix ran, `file`, `lessons_applied`). Write the `.md` file first, then edit the index.

## Step 4 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. On the `cg-7-review` entry, set `status` per `task_status_intent` (increment `failure_count` and write `last_failure_reason` on failure; leave `failure_count` unchanged and clear the reason on pass), and append any lesson ids the review-fix step cited to the task's `lessons`. Then the top-level fields: because a phase boundary is crossed only when its phase review passes, on a passing verdict advance `current_phase` to `999` (the next phase is the 999 spec-closure phase — there is no Phase 8) and recompute `next_task` by the priority order (retry candidates with `failure_count < 3` → first pending task whose dependencies are all `passed`/`superseded`, by phase then position → else `null`). On a clean Phase 7 close, every phase review (cg-1-review … cg-7-review) is now passed, so `cg-review-full`'s dependency set is fully satisfied and `next_task` becomes `cg-review-full`. On a BLOCK/failed verdict, leave `current_phase` at `7` and set `next_task` to the retry candidate.

## Step 4a — Assumption Validation Log audit

Open `{spec_path}/spec.md` and confirm the `## Assumption Validation Log` section. **Phase 7 (Cross-posting) bears on none of A1–A5 directly** — cross-posting's manual-assist manifest is not one of the five tracked assumptions. Record in your handoff's Assumption-Log notes block that this phase closes no AVL row.

- **A1, A2, and A4 stay Confirmed; A3 and A5 stay Pending.** Do NOT edit any row. If the review or review-fix erroneously advanced a row, flag it as a correction the documentation step is NOT applying (surface it; do not silently fix the spec).

Because cg-7-review is the last phase review before the full-spec review, record explicitly in the notes block that A3 (facet-differentiated derivatives survive a lighter de-AI pass) and A5 (human-judgement stopping condition) remain Pending and that their required terminal disposition by spec close is carried forward to the full-spec review (`cg-review-full`) — it is not this phase's to force.

## Step 5 — Diagrams

cg-7-1's `diagrams` array was `[]` — cross-posting is the lightest step and was not assigned a diagram to update. The through-line diagram `.context/praxis/diagrams/content-generation/content-piece-flow.md` carries the cross-posting node as part of the overall flow. If review-fix touched content that further affects the diagram, assess and, if needed, update it via `/mermaid-diagram update {path} "{description}"` (run the mermaid parse self-check afterward) or flag it with `/mermaid-diagram update-status {path} outdated "cg-7-review review-fix: {reason}"`. If no review-fix ran or nothing architectural changed, skip this step — the diagram's move from `prescriptive` to `implemented` and any final `update-status` is a spec-close concern. When in doubt, flag for review.

## Step 6 — Commit message and output

Craft the commit message per the review-documentation format: `[cg-7-review]: chore - Mark Phase 7 review {passed|passed (clean)|failed (blocked)}, record session-NNN`, with a flowing-prose body covering the verdict, human decisions, remediation scope, and the no-AVL-row-closed disposition (with the A3/A5-to-full-spec-review carry-forward). If the review-fix step already committed its own wave(s), your commit covers only the documentation artefacts (session, indexes, handoffs, and the review report if still uncommitted) — do not re-commit changes already in history. Use your actual model name in the Co-Authored-By line; keep the first line under 72 characters.

Write a process reflection to `{spec_path}/tasks/cg-7-review/handoffs/process-reflection-documentation.md`, then return the documentation-result handoff (session path, final task status, top-level index fields updated, the AVL disposition, the commit message, any follow-on tasks carried forward, and whether a re-review is recommended — usually yes for non-trivial REQUEST_CHANGES remediation).
