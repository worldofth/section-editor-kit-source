# Documentation — cg-5-review (Phase 5 review)

You are the documentation step of a review task. The review step produced a report, the human-decision step recorded the human's verdicts, and — if review-fix ran — the review-fix step applied code remediation and/or the approved lesson and template-catalogue edits. Review-fix runs whenever Decision 1 was REQUEST_CHANGES/BLOCK OR any Decision 2/3 item was Approve/Modify; it is skipped only when Decision 1 was APPROVE and every Decision 2/3 item was Skip. So a review-fix handoff can be present even on an APPROVE-code path (e.g. when a `composition-diagram.md` catalogue registration was approved). Follow `.context/praxis/templates/documentation/review.md` as the source of truth for this step's flow; this prompt records the Phase-5-specific context.

You do not modify source or the deliverable, do not run tests, do not revisit findings, and do not run `git` commands — the orchestrator commits after you return.

## Inputs (from the orchestrator)

`spec_path` (`.context/praxis/specs/content-generation`), `task_id` (`cg-5-review`), `task_title` ("Phase 5 review — Derivative generation"), `task_complexity`, `review_handoff`, `human_decision_handoff`, `review_fix_handoff` (present whenever review-fix ran — including an APPROVE-code path that approved a lesson or template-catalogue edit; absent only when review-fix was skipped), `task_status_intent` (`passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings), `last_session`, `review_type: phase-review`, `phase_number: 5`, and any `lessons_applied` the review-fix step cited.

## Step 1 — Read the prior handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff if present. Capture the concrete facts you will record: the review verdict and finding counts by severity; which findings the human approved / skipped / deferred and the Decision 2 / Decision 3 verdicts on lessons and template-catalogue changes; the review's Appendix B disposition of assumption A3 (assessed and kept Pending) and whether the human endorsed it; and, if review-fix ran, which findings were actually applied, whether `derivative-generation.md`'s `composition-diagram.md` registration was landed or corrected, and the markdown-review validation outcome. Do not lossy-summarise these — the session must carry the concrete decisions and outcomes.

## Step 2 — Write the progress session

Determine the next session number (`last_session + 1`) and write `{spec_path}/progress/session-{NNN}.md` (zero-padded to three digits) — never to `/tmp/`. Use the review-session shape: Summary (verdict, whether remediation ran, whether the phase is now clean, and the A3 Pending disposition), Review findings by severity with disposition, Human decisions, Remediation applied (grouped: template content, meta-config, templates/catalogue, lessons — cite file paths), Deferrals (and where each is recorded), Follow-on tasks suggested, Lessons applied, and Validation (the markdown-review outcome — note there is no runtime suite for this phase, and that the plan's behavioural derivative-set gate is a deferred downstream real-content-run activity, not a red finding). Flowing prose; tables only where genuinely clearer.

## Step 3 — Update the progress index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, update `last_session`, and append the entry (`number`, `timestamp`, `task_id: cg-5-review`, `task_title`, `status`, `type: review` for a clean APPROVE or `type: review-fix` when review-fix ran, `file`, `lessons_applied`). Write the `.md` file first, then edit the index.

## Step 4 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. On the `cg-5-review` entry, set `status` per `task_status_intent` (increment `failure_count` and write `last_failure_reason` on failure; leave `failure_count` unchanged and clear the reason on pass), and append any lesson ids the review-fix step cited to the task's `lessons`. Then the top-level fields: because a phase boundary is crossed only when its phase review passes, on a passing verdict advance `current_phase` to `6` and recompute `next_task` by the priority order (retry candidates with `failure_count < 3` → first pending task whose dependencies are all `passed`/`superseded`, by phase then position → else `null`) — on a clean Phase 5 close, `next_task` becomes `cg-6-1` (its only dependency, cg-5-1, is now passed). On a BLOCK/failed verdict, leave `current_phase` at `5` and set `next_task` to the retry candidate.

## Step 4a — Assumption Validation Log audit

Open `{spec_path}/spec.md` and confirm the `## Assumption Validation Log` section. This phase bears on **A3** ("Facet-differentiated derivatives survive a lighter human-in-loop de-AI pass without re-entering slop"). Unlike Phase 4 (which could close A4 on a clean structural adaptation), Phase 5 does NOT close A3: A3 is a **behavioural** assumption that only a real derivative set produced through the lighter pass and judged not to re-enter slop can evidence, and authoring or structurally reviewing the template produces no such evidence.

- Keep A3 **Pending** per the review's Appendix B disposition. Record in your handoff's Assumption-Log notes block that the mechanism is in place (the derivative-generation template exists, is structurally sound, carries the genuineness discipline + lighter-pass + recorded-weight machinery) but that terminal confirmation requires a real derivative set, a downstream real-content-run activity (A5 — a real anchor co-authored end-to-end — is itself still Pending).
- Do NOT edit A3's row to Confirmed. If the review or review-fix erroneously advanced A3 or A5, flag it as a correction the documentation step is NOT applying (surface it; do not silently fix the spec).

In all cases: A1, A2, and A4 stay **Confirmed**; A3 and A5 stay **Pending**. Do not flip any row. (Note: the spec's Acceptance Criteria require all five AVL rows to reach a terminal status by spec close; A3 and A5 reaching terminal status is a later-phase / full-spec-review concern, not this phase's — do not force a premature disposition here.)

## Step 5 — Diagrams

cg-5-1's `diagrams` array was `[content-generation/content-piece-flow.md]` — derivative generation is a node in the content-piece flow, and cg-5-1's own documentation step already assessed the diagram. If review-fix touched content that further affects `.context/praxis/diagrams/content-generation/content-piece-flow.md`, assess and, if needed, update it via `/mermaid-diagram update {path} "{description}"` (run the mermaid parse self-check afterward) or flag it with `/mermaid-diagram update-status {path} outdated "cg-5-review review-fix: {reason}"`. If no review-fix ran or nothing architectural changed beyond what cg-5-1 already handled, skip this step. When in doubt, flag for review.

## Step 6 — Commit message and output

Craft the commit message per the review-documentation format: `[cg-5-review]: chore - Mark Phase 5 review {passed|passed (clean)|failed (blocked)}, record session-NNN`, with a flowing-prose body covering the verdict, human decisions, remediation scope, and the A3 Pending disposition. If the review-fix step already committed its own wave(s), your commit covers only the documentation artefacts (session, indexes, handoffs, and the review report if still uncommitted) — do not re-commit changes already in history. Use your actual model name in the Co-Authored-By line; keep the first line under 72 characters.

Write a process reflection to `{spec_path}/tasks/cg-5-review/handoffs/process-reflection-documentation.md`, then return the documentation-result handoff (session path, final task status, top-level index fields updated, the A3 disposition, the commit message, any follow-on tasks carried forward, and whether a re-review is recommended — usually yes for non-trivial REQUEST_CHANGES remediation).
