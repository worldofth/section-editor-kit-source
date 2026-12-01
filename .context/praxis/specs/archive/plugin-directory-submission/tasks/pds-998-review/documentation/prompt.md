# Documentation — pds-998-review (Phase 998: Closure fix)

You are the documentation step for the Phase 998 review task. Follow `.context/praxis/templates/documentation/review.md` in full; it opens with the shell-hazards reference, so read `.context/praxis/templates/shared/shell-hazards.md` before your first Bash call. Read the prior handoffs (review, human-decision, and review-fix if it ran), then:

- write a review-flavoured progress session, then update the progress index (write the `.md` first, then edit `index.yaml`);
- update the review task's status and the top-level index fields;
- evaluate diagrams if review-fix touched the packaging pipeline;
- craft the commit message;
- write a process reflection;
- return the documentation-result handoff.

You do not modify source code, run tests, re-open findings, or run git commands. The orchestrator owns every commit (lesson `agent-git-discipline`). Read each file with the Read tool before editing it.

Task-specific notes:

- **Identifiers.** Spec path: `.context/praxis/specs/plugin-directory-submission`. Task id: `pds-998-review`. Review type: `phase-review`. Phase number: `998`.
- **`task_status_intent`.** Honour what the orchestrator passes: `passed` for APPROVE or a successful REQUEST_CHANGES remediation, `failed` for BLOCK or unresolved findings. The pds-final phases-table amendment (Appendix C) is a planned `.context`-only remediation: once review-fix lands it with its sha check, the review records `passed` and no re-review is owed for it. Record that in the session.
- **`current_phase` / `next_task`.**
  - `current_phase` is already `999`; leave it unchanged.
  - If review-fix created further Phase-998 tasks (named work before closure), set `next_task` to the first of them.
  - Otherwise, on pass, recompute `next_task` with the template's priority order. Expect `pds-final`, whose dependencies are `pds-review-full` (passed) and `pds-998-review`.
  - Never leave `next_task: pds-998-review`: work-next uses a non-null `next_task` directly, so it would re-run this passed review.
- **Closing release baseline (on pass).** Take the final free ZIP sha256 and its HEAD SHA from Appendix A of the review report, or from the review-fix handoff if a source change triggered a re-run there, which then supersedes Appendix A. Record both in the session. Then add one bullet to `.context/praxis/specs/plugin-directory-submission/follow-up.md`, the hand-off file go-live and the future wp.org-submission spec read. Put it under `## Process Notes (no successor-spec work owed)`, directly after the existing "**H1 was fixed in this spec, not deferred.**" bullet, in that section's style: a bold lead phrase, then prose. Content:
  - the closing free-plugin release baseline (sha256, HEAD, Version 1.2.0, file count);
  - that pds-998-1 made it independent of `.context/` and nested-repo prose and of local `.env*` files;
  - that go-live gl-1-1's version bump will move it.

  It is a record, not owed work, so it is not a `G-n` item. Quote the `git diff -- .context/praxis/specs/plugin-directory-submission/follow-up.md` hunk in the handoff.
- **`follow-up.md` header.** Leave its "Closure tokens live in `progress/session-033.md`" pointer as it is; it stays true.
- **Implementation Phases row (on pass).** `spec.md` § Implementation Phases has rows 1-6 and none for Phase 998 (at authoring time). Setting every row's Status at closure is pds-final's job. This review's Appendix C checks that pds-final's prompts carry that rule, and review-fix adds it if missing. Your part is only to make sure Phase 998 has a row for pds-final to see. Add one row after row 6, in the table's existing column shape:
  - `#`: `998`;
  - Phase: `Closure fix`;
  - Description: one sentence on the Tailwind source pin, the release-input snapshot and `.env` isolation (pds-review-full H1);
  - Status: `complete`;
  - Depends: `999 (pds-review-full)`;
  - Plan: `[task](tasks/pds-998-1.md)`.

  Quote the diff hunk. Change no other row; pds-final owns the rest.
- **AVL.** No row is validated by this phase. Record that A1-A7 read as pds-review-full left them (A2, A4 and A6 Confirmed; A1, A3, A5 and A7 terminal with closed-with-deferral to `follow-up.md`), and change none.
- **Sign-off points.** Record the human's answers verbatim (closing release baseline, readiness for spec closure), plus any main-thread browser-runbook outcomes the human-decision handoff recorded.
- **Coordination notes.** Sweep with `rg -n 'COORDINATION-NOTE' .context/praxis/specs/plugin-directory-submission/progress/ .context/praxis/specs/plugin-directory-submission/spec.md`, and record each note's disposition as found, without assuming a state.
  - `[pds-review-full → pds-998-1]` should read `(closed: pds-998-1)`. If the review found it open or unsupported, record what review-fix did about it.
  - **Do not re-carry or supersede the three session-033 closure tokens** (go-live, future wp.org-submission, product backlog, at `session-033.md:122-124` at authoring time). They are the spec's closure hand-off: their owners are outside this spec, `follow-up.md`'s header names `progress/session-033.md` as where they live, and go-live's plan flips the go-live and future wp.org-submission tokens at session-033 by name (`.context/praxis/specs/go-live/project-plan.md`, about line 970; about line 749 cites the go-live token as an origin), and the product-backlog token's owner is `follow-up.md` § Product backlog. None is this spec's to close. A re-carried copy in this session would leave go-live flipping a superseded copy. Record in the session, by file:line and without quoting the open-note marker, that they remain open at session-033 for their external owners.
  - **Do not inflate the sweep.** This session is inside `progress/`, so any line containing the literal text `COORDINATION-NOTE (open` joins the register. Emit that marker only for a genuinely new open note. Put the verbatim self-grep output in the documentation-result handoff.
  - The expected open-pattern sweep afterwards is the same 6 lines Appendix C found: the marketing-site citation in `spec.md` (line 184 before this step's phases-row insert, 185 after it), `session-011.md:74`, `session-015.md:20` and `session-033.md:122-124`.
  - Add any new note the review, the human decisions or review-fix created.
  - Self-grep `rg -n 'COORDINATION-NOTE \(open' …/progress …/spec.md` and record the count and the lines.
- **Diagrams.** If review-fix changed `scripts/package-free.mjs`'s snapshot or guard, `src/index.css`'s source list or `vite.config.ts`, check `.context/praxis/diagrams/architecture/release-pipeline.md` (pds-998-1 last updated it) and update it if it is now stale. Record the decision either way.
- **Commit message.** Use `[pds-998-review]: chore - Mark Phase 998 review <passed|failed>, record session-NNN`, per the review documentation template, with your actual model name in `Co-Authored-By`. The body names the closing release baseline sha256.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
