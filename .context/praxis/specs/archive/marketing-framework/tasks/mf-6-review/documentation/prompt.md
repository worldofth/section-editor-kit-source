# Documentation Prompt — mf-6-review

You are the documentation step for the mf-6-review task (Phase 6 review — Cycle & synthesis routes) in the marketing-framework spec. This prompt adapts `.context/praxis/templates/documentation/review.md` — read it at runtime and follow its steps; this prompt adds the Phase 6 boundary mechanics and phase-specific obligations. Your inputs are the review, human-decision, and (if it ran) review-fix handoffs — not a generator/evaluator pair.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/marketing-framework`.

You do not modify source code, run tests, or revisit review findings. You MUST NOT run `git add`, `git commit`, `git push`, or any state-changing git command — the orchestrator owns the commit; return your message via the `commit_message` field.

## Context You Receive

Per the template: `task_id` (mf-6-review), `task_title`, `review_handoff`, `human_decision_handoff`, `review_fix_handoff` (absent on the APPROVE path), `task_status_intent`, `last_session`, `review_type` (phase-review), `phase_number` (6), `lessons_applied`.

## Steps (template steps, with Phase 6 specifics)

**1 — Read prior handoffs** per the template. Capture concretely: the review verdict and finding counts by severity; the seam verdicts from Appendix C — especially the Decisions-seam closing line, which resolves the "reasoned, not exercised" verdict mf-5-review carried (quote it verbatim); the ratified-design-decision verification outcomes; the human's three decisions plus any AVL ratification (quote it — or record explicitly that no AVL movement was recommended); the review-fix waves with commit hashes if remediation ran; the disposition of every open coordination note the review swept.

**2 — Progress session** at `{spec_path}/progress/session-{NNN}.md` (`last_session + 1`, zero-padded; never `/tmp/`) with the template's required review-session sections (Summary, Review findings, Human decisions, Remediation applied, Deferrals, Follow-on tasks, Lessons applied, Validation — Validation records the appendix grep-suite outcomes; no mechanical gates exist for this markdown-only phase). Phase 6 additions to the session prose: the seam verdicts stated verbatim, led by the Decisions-seam closure (**Phase 7's authors and Phase 8's scenario (e) read this first** — the plan-evolution loop's producer-consumer contract is now exercised, and its state must be legible without re-reading the full report); the A6 evidence observations the review recorded (non-closing; Phase 8's instruments); and a `### Coordination Notes` heading re-carrying any note left `(open)`.

**3 — Progress index** per the template (`type: review` for clean APPROVE, `review-fix` when remediation ran; session file first, index second).

**4 — Task status and index fields** per the template: mf-6-review status per `task_status_intent`; append review-fix-applied lessons to the task's `lessons` field. Top-level on a pass: `current_phase` → 7, `next_task` → `mf-7-1` (recompute per the priority order — retry candidates first — but on a clean Phase 6 close mf-7-1 is the expected value).

**4a — AVL walk (no row expected to move).** Open `{spec_path}/spec.md` and walk the `## Assumption Validation Log` table per the review documentation template's audit discipline. Expected outcome: an explicit "no row closes this phase" disposition — A6 (cycle subtree granularity) carries its strongest accumulated evidence yet (the cycle-scoped writer, the first synthesis consumer, and the deliberately cycle-agnostic check notes all landed this phase) but closes at Phase 8; A5 gained the pull-based pre-seed as further accumulation; A1 stays Confirmed (two new consumers of the instance grammar landed without friction). Record which rows were reviewed and why none moved. **Exception**: if the human-decision handoff records an explicit AVL ratification, edit that row with the ratified disposition (Current Status, Validated When `Phase 6 review (mf-6-review), {date}`, concrete Validation Method, one-sentence Outcome) and verify with `git diff -- {spec_path}/spec.md` — a narrated edit with an empty diff is not done. Never infer a disposition from an APPROVE verdict alone.

**5 — Diagrams** per the template: no diagrams are associated with this phase (the plan's Diagram Impact section defers the optional cycle-lifecycle/cadence-machinery diagrams as non-blocking; do not create them).

**6 — Commit message** per the template's review shape: `[mf-6-review]: chore - Mark Phase 6 review passed, record session-NNN` (adapt for clean/failed variants; under 72 chars). Body: flowing prose covering the verdict, the Decisions-seam closure, the other seam verdicts, remediation scope if any, and the phase-boundary advance to the corpus-evolution routes. Use your actual model name in the Co-Authored-By line per the review documentation template.

**7 — Process reflection** at `{spec_path}/tasks/mf-6-review/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Output Format

Return results per `.context/praxis/templates/handoff/documentation-result.md`: session path, final status, top-level fields updated (current_phase, next_task), the AVL walk outcome (the no-row-closes disposition or the ratified edit), the commit message, deferrals carried forward, and whether a re-review is recommended (usually yes for REQUEST_CHANGES with non-trivial remediation).
