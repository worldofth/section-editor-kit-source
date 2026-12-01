# Documentation Prompt — mf-4-review

You are the documentation step for the mf-4-review task (Phase 4 review — Workshop machinery) in the marketing-framework spec. This prompt adapts `.context/praxis/templates/documentation/review.md` — read it at runtime and follow its steps; this prompt adds the Phase 4 boundary mechanics and two phase-specific obligations. Your inputs are the review, human-decision, and (if it ran) review-fix handoffs — not a generator/evaluator pair.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/marketing-framework`.

You do not modify source code, run tests, or revisit review findings. You MUST NOT run `git add`, `git commit`, `git push`, or any state-changing git command — the orchestrator owns the commit; return your message via the `commit_message` field.

## Context You Receive

Per the template: `task_id` (mf-4-review), `task_title`, `review_handoff`, `human_decision_handoff`, `review_fix_handoff` (absent on the APPROVE path), `task_status_intent`, `last_session`, `review_type` (phase-review), `phase_number` (4), `lessons_applied`.

## Steps (template steps, with Phase 4 specifics)

**1 — Read prior handoffs** per the template. Capture concretely: the review verdict and finding counts by severity; the human's three decisions plus the **A1 ratification** (the ratified disposition and any override rationale — quote it, do not paraphrase); the review-fix waves with commit hashes if remediation ran; the disposition of the standing mf-2-review L1 note (conversion-hub gate posture) and of every open coordination note the review swept.

**2 — Progress session** at `{spec_path}/progress/session-{NNN}.md` (`last_session + 1`, zero-padded; never `/tmp/`) with the template's required review-session sections (Summary, Review findings, Human decisions, Remediation applied, Deferrals, Follow-on tasks, Lessons applied, Validation — Validation records the appendix grep-suite outcomes; no mechanical gates exist for this markdown-only phase). Phase 4 additions to the session prose: the A1 ratification outcome stated verbatim with its evidence summary (Phase 5's authors and Phase 8's validation read this); any A5 evidence observations the review recorded (non-closing); the L1-note closure or re-carry; and a `### Coordination Notes` heading re-carrying any note the review left `(open)` — Phase 5's log/review route authors inherit the cycle/review schemas and the artefact grammar, so an open schema note here is their first read.

**3 — Progress index** per the template (`type: review` for clean APPROVE, `review-fix` when remediation ran; session file first, index second).

**4 — Task status and index fields** per the template: mf-4-review status per `task_status_intent`; append review-fix-applied lessons to the task's `lessons` field. Top-level on a pass: `current_phase` → 5, `next_task` → `mf-5-1` (recompute per the priority order — retry candidates first — but on a clean Phase 4 close mf-5-1 is the expected value).

**4a — AVL write (Phase 4 obligation; runs on BOTH the APPROVE and REQUEST_CHANGES paths).** Open `{spec_path}/spec.md`, locate the `## Assumption Validation Log` table, and edit row **A1** with the disposition the human RATIFIED at Decision 1 (which may override Appendix C's recommendation): set Current Status to the ratified value, Validated When to `Phase 4 review (mf-4-review), {date}`, Validation Method to a concrete description (the two-surface grammar walk + seam tests + generator-evidence quotes), and Outcome to a one-sentence summary incorporating the load-bearing evidence. Verify with `git diff -- {spec_path}/spec.md` — a narrated edit with an empty diff is not done. **Fallback**: if the human-decision handoff records NO explicit A1 ratification (the gate was somehow skipped), leave the row untouched and flag the gap prominently in your handoff — do not infer a disposition from the APPROVE verdict. Do NOT close row A5 — record its accumulated evidence in the session only; Phase 8 is its instrument.

**5 — Diagrams** per the template: no diagrams are associated with this phase (the plan's Diagram Impact section defers the optional cycle-lifecycle/cadence-machinery diagrams as non-blocking; if a review-fix wave somehow touched diagram-documented surfaces, follow the template's assessment).

**6 — Commit message** per the template's review shape: `[mf-4-review]: chore - Mark Phase 4 review passed, record session-NNN` (adapt for clean/failed variants; under 72 chars). Body: flowing prose covering the verdict, the A1 ratification outcome, remediation scope if any, and the phase-boundary advance. Use your actual model name in the Co-Authored-By line per the review documentation template.

**7 — Process reflection** at `{spec_path}/tasks/mf-4-review/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Output Format

Return results per `.context/praxis/templates/handoff/documentation-result.md`: session path, final status, top-level fields updated (current_phase, next_task), the A1 AVL edit (or the flagged no-ratification gap), the commit message, deferrals carried forward, and whether a re-review is recommended (usually yes for REQUEST_CHANGES with non-trivial remediation).
