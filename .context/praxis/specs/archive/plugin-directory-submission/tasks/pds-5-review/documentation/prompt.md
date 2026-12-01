# Documentation — pds-5-review (Phase 5: Plugin Check gate)

You are the documentation step for the Phase 5 review task. Follow `.context/praxis/templates/documentation/review.md` in full. Read the prior handoffs (review, human-decision, and review-fix if it ran), then:

- write a review-flavoured progress session, then update the progress index (write the `.md` first, then edit `index.yaml`);
- update the review task's status and the top-level index fields;
- evaluate diagrams if review-fix touched the harness or the packaging pipeline;
- craft the commit message;
- write a process reflection;
- return the documentation-result handoff.

You do not modify source code, run tests, re-open findings, or run git commands. The orchestrator owns every commit. Read each file with the Read tool before editing it.

Task-specific notes:

- **Identifiers.** Spec path: `.context/praxis/specs/plugin-directory-submission`. Task id: `pds-5-review`. Review type: `phase-review`. Phase number: `5`.
- **`task_status_intent`.** Honour what the orchestrator passes: `passed` for APPROVE or a successful REQUEST_CHANGES remediation, `failed` for BLOCK or unresolved findings.
- **`current_phase` / `next_task`.** If review-fix created a fractional phase 5.5, for a re-bump, a vendor change or a hold for named work, set `current_phase` to `5.5` and `next_task` to that phase's first task. Otherwise, on pass, advance `current_phase` to `6` and recompute `next_task` with the template's priority order rather than assuming it. Never leave `next_task: pds-5-review`: work-next uses a non-null `next_task` directly, so it would re-run this passed review.
  - Without a 5.5 phase, `pds-6-1` and `pds-6-2` both depend only on `pds-5-review`. `pds-6-1` is blocked in practice until the production domains are bought (D1), so set `next_task: pds-6-2` while that holds. Choose `pds-6-1` only if the human-decision handoff or the spec records that the domains now exist.
  - Do not start Phase 6 here.
- **AVL.**
  - A6 and A7 should read as pds-5-2 left them: A6 terminal, and A7 `Confirmed (code-side); closed-with-deferral (human review → Phase 6)`.
  - A5 should be `Pending`, deferred to pds-6-1.
  - A3 should be as Phase 2 left it. A1, A2 and A4 should be unchanged.
  - Record a per-row disposition. If review-fix changed a row, quote the `git diff -- .context/praxis/specs/plugin-directory-submission/spec.md` hunk.
- **Sign-off points.** Record the human's answers verbatim in the session for every Decision-1 sign-off point (the AC 6 reading, `composer.json`, third-party vendor findings, A7's wording, WordPress currency if raised, when the full-spec review runs, readiness for Phase 6). The full-spec timing answer is record-only. Write it under its own heading as "maker's answer for whoever authors `pds-review-full`", and change no dependency. Also record, as an observation for that author, that `pds-review-full`'s `dependencies` in `tasks/index.yaml` do not list `pds-2.5-review` (this predates Phase 5) and will not list any `pds-5.5-review`. Do not edit them here. For every other answer, record any follow-up it created.
- **Coordination notes.** Sweep with `rg -n 'COORDINATION-NOTE' .context/praxis/specs/plugin-directory-submission/progress/ .context/praxis/specs/plugin-directory-submission/spec.md`, and record each note's disposition as found, without assuming a state.
  - **Phase-5 notes.** Record the state of each one **across every copy**: `[pds-3-1 → pds-5-2]`, `[pds-1-4 → pds-5-2 / A6]`, `[pds-3-review → pds-5-2]` and `[pds-4-review → pds-5-2]`. Find the copies with `rg -n -F '<tag>'` over `progress/`. A stale `(open)` copy of a note that pds-5-2 closed is a finding: flip it in place to the same `(closed: …)` value and record the flip. If the review found a closure unsupported, record that the note was reopened.
  - **Still-open notes.** Re-carry every still-open note as a literal line-start `COORDINATION-NOTE (open):` token in this session. At authoring time there were fifteen notes beyond Phase 5:
    - `[pds-3-2 → pds-6-1]`
    - `[pds-4-2 → pds-6-1]`
    - `[pds-4-2 → pds-6-2]`
    - `[pds-2-2 → pds-6-4]`
    - `[pds-2-2 → pds-6-2]`
    - `[pds-2-5 → pds-6-3]`
    - `[ms-6-2, re-carried → plugin-directory-submission]`
    - `[pds-1-review → pds-6-2]`
    - `[pds-3-review → pds-6-1]`
    - `[pds-3-review → pds-6-2]`
    - two `[pds-4.5-2 → pds-review-full]`
    - `[pds-4-review → pds-review-full]`
    - two `[pds-4.5-3 → pds-review-full]`

    Add whatever Phase 5 emitted. `[pds-5-2 → pds-6-3]` (A7's deferred human-review dimension) is expected; a `[pds-5-2 → pds-review-full]` note is possible. If `[pds-5-2 → pds-6-3]` is missing, emit it now and record the gap.
  - **Line format.** Do not number the re-carried notes as a list: the token must begin the line.
  - **New notes.** Add any new note the review, the human decisions or review-fix created.
  - **Count.** Self-grep and record the count.
- **Diagrams.** If review-fix changed `scripts/plugin-check.sh`'s stages or the packaging pipeline (for example by shipping `composer.json`), check whether `.context/praxis/diagrams/architecture/release-pipeline.md` is now outdated. If it is, update its `updated` date and changelog. Record the decision either way.
- **Commit message.** Use `[pds-5-review]: chore - Mark Phase 5 review <passed|failed>, record session-NNN`, per the review documentation template, with your actual model name in `Co-Authored-By`.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
