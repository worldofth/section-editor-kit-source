# Documentation Prompt — mf-5-review

You are the documentation step for the mf-5-review task (Phase 5 review — Living-document routes) in the marketing-framework spec. This prompt adapts `.context/praxis/templates/documentation/review.md` — read it at runtime and follow its steps; this prompt adds the Phase 5 boundary mechanics and phase-specific obligations. Your inputs are the review, human-decision, and (if it ran) review-fix handoffs — not a generator/evaluator pair.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/marketing-framework`.

You do not modify source code, run tests, or revisit review findings. You MUST NOT run `git add`, `git commit`, `git push`, or any state-changing git command — the orchestrator owns the commit; return your message via the `commit_message` field.

## Context You Receive

Per the template: `task_id` (mf-5-review), `task_title`, `review_handoff`, `human_decision_handoff`, `review_fix_handoff` (absent on the APPROVE path), `task_status_intent`, `last_session`, `review_type` (phase-review), `phase_number` (5), `lessons_applied`.

## Steps (template steps, with Phase 5 specifics)

**1 — Read prior handoffs** per the template. Capture concretely: the review verdict and finding counts by severity; the three seam verdicts from Appendix C (quote the seam-by-seam lines verbatim); the human's three decisions plus any AVL ratification (quote it — or record explicitly that no AVL movement was recommended); the review-fix waves with commit hashes if remediation ran; the disposition of every open coordination note the review swept.

**2 — Progress session** at `{spec_path}/progress/session-{NNN}.md` (`last_session + 1`, zero-padded; never `/tmp/`) with the template's required review-session sections (Summary, Review findings, Human decisions, Remediation applied, Deferrals, Follow-on tasks, Lessons applied, Validation — Validation records the appendix grep-suite outcomes; no mechanical gates exist for this markdown-only phase). Phase 5 additions to the session prose: the three seam verdicts stated verbatim (**Phase 6's authors read this first** — the review→new-cycle Decisions seam is their producer contract, and its state must be legible without re-reading the full report); the A4 and A5 evidence observations the review recorded (non-closing; Phase 8's instruments); and a `### Coordination Notes` heading re-carrying any note left `(open)`.

**3 — Progress index** per the template (`type: review` for clean APPROVE, `review-fix` when remediation ran; session file first, index second).

**4 — Task status and index fields** per the template: mf-5-review status per `task_status_intent`; append review-fix-applied lessons to the task's `lessons` field. Top-level on a pass: `current_phase` → 6, `next_task` → `mf-6-1` (recompute per the priority order — retry candidates first — but on a clean Phase 5 close mf-6-1 is the expected value).

**4a — AVL walk (no row expected to move).** Open `{spec_path}/spec.md` and walk the `## Assumption Validation Log` table per the review documentation template's audit discipline. Expected outcome: an explicit "no row closes this phase" disposition — A4 (commit-per-interaction) and A5 (pull-based awareness) carry accumulated structural evidence from the two routes but close at Phase 8; A6 (cycle subtree granularity) gained consumers, unchanged. Record which rows were reviewed and why none moved. **Exception**: if the human-decision handoff records an explicit AVL ratification, edit that row with the ratified disposition (Current Status, Validated When `Phase 5 review (mf-5-review), {date}`, concrete Validation Method, one-sentence Outcome) and verify with `git diff -- {spec_path}/spec.md` — a narrated edit with an empty diff is not done. Never infer a disposition from an APPROVE verdict alone.

**5 — Diagrams** per the template: no diagrams are associated with this phase (the plan's Diagram Impact section defers the optional cycle-lifecycle/cadence-machinery diagrams as non-blocking).

**6 — Commit message** per the template's review shape: `[mf-5-review]: chore - Mark Phase 5 review passed, record session-NNN` (adapt for clean/failed variants; under 72 chars). Body: flowing prose covering the verdict, the three seam verdicts, remediation scope if any, and the phase-boundary advance to the cycle routes. Use your actual model name in the Co-Authored-By line per the review documentation template.

**7 — Process reflection** at `{spec_path}/tasks/mf-5-review/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Output Format

Return results per `.context/praxis/templates/handoff/documentation-result.md`: session path, final status, top-level fields updated (current_phase, next_task), the AVL walk outcome (the no-row-closes disposition or the ratified edit), the commit message, deferrals carried forward, and whether a re-review is recommended (usually yes for REQUEST_CHANGES with non-trivial remediation).
