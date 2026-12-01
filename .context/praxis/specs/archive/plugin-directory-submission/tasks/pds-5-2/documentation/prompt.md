# Documentation: pds-5-2 — Plugin Check gate on the packaged artifact

You are the documentation step for task `pds-5-2` in spec `plugin-directory-submission`, Phase 5 (Plugin Check gate). Follow `.context/praxis/templates/documentation/deviation.md` in full. Read it in ranges: its header has a section map. This prompt adds the task-specific notes.

**Precondition (check first).** Read `handoffs/index.yaml` and the latest results. Proceed only if one of these holds:

- the latest **non-Routing** evaluator result is a verification-mode `pass`, and every result after it is either a Routing result or the generator's nothing-to-do exit (`decision: none` with `next_step: documentation`);
- the orchestrator passed a `task_status_intent` of `failed` (the guardrail).

If instead the latest generator result starts with `decision: needed`, or the latest non-Routing evaluator result is the assessment or a verification `iterate`, you were dispatched by mistake. A Routing evaluator result on its own is not a reason to refuse; judge by the latest non-Routing one. Write a documentation result that says so under a `## Routing` heading, change no file, and stop. The orchestrator then runs the human decision or the verification evaluation first.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, run tests, or run any state-changing git command; the orchestrator owns the commit. Read each file with the Read tool before editing it.

## What happened (for grounding)

pds-5-2 ran on the evaluator-first pipeline:

- An assessment evaluation packaged the plugin, ran `check:package` with the placeholder bypass and `make plugin-check`, and inventoried every Plugin Check finding (`P001`…).
- The generator fixed findings in source, annotated the ones a fix would get wrong, escalated decision-class items to the human (see any `handoffs/decision-<n>.md`), made the decided `DISALLOW_FILE_MODS` fix to the manual setup form, and wrote `pcp-report.md`.
- Verification evaluations re-ran everything until the `plugin_repo` gate was green.

Ground the session in `git status` / `git diff --stat`. Quote from the final evaluator handoff:

- the gate block and the per-pass type counts;
- the BYPASSED hit list;
- the inventory's before/after counts;
- the `make test` and Playwright counts.

## Step specifics

- **Steps 1–2.** Session `type: deviation` if the generator reported deviations, otherwise `standard`; use `retry` on a retry.
  - Record every human decision from `handoffs/decision-*.md` verbatim in the session, under its own heading.
  - Note in the session that the first assessment evaluation was not counted toward the three-failure guardrail.
  - `lessons_applied` names `out-of-scope-validation` and `flip-avl-row-at-validating-phase-not-closure` (prescribed), plus any of `prefer-escaping-fix-over-annotation`, `phpcs-ignore-on-the-reported-line`, `sweep-table-in-handoff` and `test-failures-never-out-of-scope` that the generator genuinely applied.
- **Step 3.** On pass, set `pds-5-2` `status: passed`. `current_phase` stays 5. Recompute `next_task` with the template's priority order; expect `pds-5-review`.
- **Steps 3a and 3b on a guardrail failure.** If the task ended `failed`, flip no AVL row and close no coordination note. Record in the session which flips and closures the evidence would have supported, and leave them to the retry or the review.
- **Step 3a (AVL), on pass only.** Edit `spec.md` § Assumption Validation Log from the generator's `## AVL evidence` block, as the verification evaluator confirmed it. Change only these three rows:
  - **A6**: a terminal state, `Confirmed`, or `Revised` if the evidence narrows it. Never a bare `Refined`: that word is terminal only in the split-evidence form, and A6 has no deferred dimension. Fill in `Validated When` (Phase 5, pds-5-2, the date), `Validation Method` (the harness command and the passes) and `Outcome`. Remember that pds-1-4 fixed the table-name warnings in code with `%i` instead of annotating them.
  - **A7**: `Confirmed (code-side); closed-with-deferral (human review → Phase 6)`. `Validated When` says the code-side dimension was confirmed in Phase 5. `Outcome` must not say "stays Pending".
  - **A5**: keep its status `Pending`. That is correct here, because no A5 evidence has landed (the split-evidence rule applies only to rows with partial evidence). Fill in its empty `Validated When` and `Outcome` cells with an explicit deferral: validated by pds-6-1's live link check once the domains are bought (D1).

  Follow lesson `flip-avl-row-at-validating-phase-not-closure`, including the split-evidence wording. Quote the resulting `git diff -- .context/praxis/specs/plugin-directory-submission/spec.md` in the session.
- **Step 3b (coordination notes), on pass only.** Run the inbound sweep `rg -n 'COORDINATION-NOTE \(open\): \[[^]]*→ pds-5-2' .context/praxis/specs/plugin-directory-submission/progress/`. Record each note's disposition as found; never assume a state. At authoring time four notes were addressed here:
  - `[pds-3-1 → pds-5-2]`: third-party vendor file types, answered by Pass V (and Pass K for the `sek-core` code).
  - `[pds-1-4 → pds-5-2 / A6]`: annotations honoured on the artifact.
  - `[pds-3-review → pds-5-2]`: the BYPASSED hit list is exactly `section-editor-kit.php:31`.
  - `[pds-4-review → pds-5-2]`: WordPress currency.

  Close each one the evidence supports by flipping **every copy** in place to `(closed: pds-5-2 …)` with a one-line evidence pointer. Copies of these notes sit in many older sessions; find them all with `rg -n -F '<note tag>'` over `progress/`. Leave `[pds-3-2 → pds-6-1]` open: it belongs to pds-6-1. Emit the notes the generator proposed as literal line-start `COORDINATION-NOTE (open): [pds-5-2 → <owner>] …` tokens. Always emit a `[pds-5-2 → pds-6-3]` note for A7's deferred dimension (the wp.org human review confirms guideline #4 with un-minified source in the plugin). Lesson `flip-avl-row-at-validating-phase-not-closure` requires the deferred dimension of a split-evidence row to be routed to an open note, and the existing `[pds-2-5 → pds-6-3]` note covers A3, not A7. Also emit the labels note and any theme-write inconsistency to `pds-review-full`, plus any human-decided follow-up. Run the owner self-check against `tasks/index.yaml`. Self-grep and record the count.
- **Step 4 (deviations).** Record each deviation the generator reported, per the template.
  - A packaging-script change made after a recorded human decision is `pre_approved: true` (cite the decision file), `budget_counted: true`.
  - Fixes that Plugin Check findings require are in scope, not deviations.
- **Step 5 (diagrams).** `.context/praxis/diagrams/architecture/release-pipeline.md` should already show `make plugin-check` as implemented (pds-5-1). Update it only if this task changed the pipeline, for example by shipping `composer.json` after a human decision or changing a gate. Record the decision either way.
- **Step 6 (commit message).** Use commit type `fix` if plugin source changed, `chore` if only the report and annotations changed. Example: `[pds-5-2]: fix - Drive Plugin Check plugin_repo to zero errors on the packaged artifact`. The body gives the before/after ERROR counts, the number of annotations, the decided `DISALLOW_FILE_MODS` fix, and the AVL flips.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
