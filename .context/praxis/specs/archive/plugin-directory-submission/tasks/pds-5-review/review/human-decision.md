# Human Decision — pds-5-review (Phase 5: Plugin Check gate)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread, not in a subagent:

1. Read the Phase 5 review report at `.context/praxis/specs/plugin-directory-submission/reviews/phase-5-review.md` (or `phase-5-re-review.md`).
2. Present its three sections to the human across the three sequential decision gates below.
3. Record the human's answers in the human-decision handoff.

Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics and response formats; this file adapts it to Phase 5. Ask inline in the conversation (do not use a question-picker tool), and wait for each answer before moving to the next gate.

---

## Decision 1: Code Findings

Present Section 1's findings grouped by severity, plus the appendix verdicts:

- **Critical**: [list, or "None"]
- **High**: [list, or "None"]
- **Medium**: [list, or "None"]
- **Low**: [list, or "None"]
- **Appendix A (Plugin Check Gate Acceptance Closure)**: MET/UNMET for (a)–(e), with the provisional items stated (placeholder bypass until pds-6-1, A7's human-review dimension, WordPress currency)

Options:

- **APPROVE**: no code issues need fixing now. Whether Phase 6 may start is asked separately, under the "Readiness for Phase 6" sign-off point below.
- **REQUEST_CHANGES**: proceed to review-fix. "Fix all" means every severity, including Low.
- **BLOCK**: critical issues. The most relevant task is marked `failed`.

Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low:

- a non-zero `plugin_repo` ERROR count;
- a harness that leaks a database, user or path, or prints a secret;
- a `sek-core` partition (Pass V-repo) or stub pass (Pass K-repo) not shown to count a planted ERROR;
- an annotation whose reason is false;
- a red gate or a Playwright regression;
- a BYPASSED hit list other than `section-editor-kit.php:31`;
- a non-terminal A6 or A7;
- a Phase-5 note closed without evidence.

**Phase-5 sign-off points.** Present each one with the reviewer's read and record the human's answer:

- **The AC 6 reading.** Show the `accepted-warning` and `third-party` rows. Options:
  - accept them as meeting AC 6 (the documentation step records the reading in the session);
  - name rows that must be resolved (a review-fix item).
- **`composer.json` in the artifact.** Options:
  - confirm pds-5-2's recorded decision;
  - change it (a review-fix item that changes `package-free.mjs` / `check-package.mjs` and their tests, then re-runs the gates).
- **Third-party vendor findings.** Options:
  - accept the report's account for the human review;
  - replace or drop a vendor package (a Task Creation Path item: a fractional task 5.5).
- **A7's deferral wording.** Options:
  - accept it;
  - reword it (a review-fix item: a `spec.md` AVL edit).
- **WordPress currency** (only if the reviewer found a release whose major.minor is newer than the readme's `Tested up to`; a patch release is information only). Options:
  - proceed to Phase 6 on the current pin;
  - re-run the bump first (a Task Creation Path item: a fractional task 5.5 that repeats pds-4-1's procedure, updates `Tested up to`, and re-runs `make plugin-check`).
- **When the full-spec review runs** (a maker call the plan assigns to this review: `project-plan.md` § Phase 6 Gotchas, `tasks/index.yaml` notes). Options:
  - keep it as it is: `pds-review-full` depends on every phase review including `pds-6-review`, so it waits for the wp.org listing;
  - run it after the runbook, with pds-6-1, pds-6-3 and pds-6-4 closing afterwards.

  This point is **record-only** under either answer. It changes no file here, so it stays under `APPROVE`. A dependency edit alone would not move the review, because work-next picks lower-phase tasks first. And an early full-spec review would meet `Pending` A3 and A5 rows. The documentation step records the answer for whoever authors the full-spec review's task.
- **Readiness for Phase 6.** Options:
  - confirm Phase 6 may start;
  - hold for named **work**, such as a fix to land first. work-next has no hold state, so a hold must be real pipeline work. It is a task-creating answer: Decision 1 becomes `REQUEST_CHANGES` for it, and review-fix takes the Task Creation Path for a fractional phase 5.5 (its own tasks and its own review, per the template), whose review Phase 6 then depends on.
  - Waiting on an **outside event**, such as buying the domains, is not a hold option here. pds-6-1 already carries the domain block in its title, and its own prompts, authored when Phase 6 is created, handle it. Record the maker's note instead.

**Routing rule.** A sign-off answer that changes a file or creates a task makes Decision 1 `REQUEST_CHANGES` for that item, even if every code finding is approved. Examples are a packaging change, a re-worded AVL row, a 5.5 task for a vendor package, and a WordPress re-bump. Review-fix runs only on `REQUEST_CHANGES`, so an `APPROVE` plus such an answer would leave the item unrouted. Record it that way. Answers that need no change, or only a coordination note (which the documentation step emits), stay under `APPROVE`.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES: <which findings / which sign-off point>`, or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations, or "None".

Present only what the report's Section 2 contains. Do not add candidates of your own here; the review prompt already asked the reviewer to weigh the likely ones.

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations, or "None".

Present only what the report's Section 3 contains. Do not add candidates of your own here.

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

Record the decisions in the human-decision handoff. The orchestrator routes as follows:

- Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step.
- Decision 2 and Decision 3 Approve/Modify entries are applied inline by review-fix, regardless of the code-fix decision.
- The sign-off answers are recorded for the documentation step.
- The documentation step always runs afterwards.

"Fix all" in any decision means every item in that category.
