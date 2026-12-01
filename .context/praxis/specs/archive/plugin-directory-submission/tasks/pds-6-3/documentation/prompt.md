# Documentation: pds-6-3 — wp.org submission and review loop

You are the documentation step for task `pds-6-3` in spec `plugin-directory-submission`, Phase 6. Follow `.context/praxis/templates/documentation/deviation.md` in full, reading it in ranges, with one adaptation: this task has no generator or evaluator. Its inputs are the main-thread `handoffs/submission-result-<n>.md` records, which the orchestrator wrote from the conversation with the maker, plus the results of any inserted sibling tasks (`pds-6-3a`, …). Where the template says "generator handoff", read the submission-results. Where it says "evaluator", read the read-only checks recorded in the final submission-result.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, run tests, or run any state-changing git command; the orchestrator owns the commit. Read each file with the Read tool before editing it.

**Precondition.** Proceed only if the latest submission-result's decision is `listed` or `abandon` and it carries a `task_status_intent`. Otherwise you were dispatched by mistake: write a documentation result with a `## Routing` section, change no file, and stop.

## What happened (for grounding)

The maker ran `RELEASING-WPORG.md`: created the wp.org account, confirmed `Contributors:`, ran the pre-submission checklist, uploaded the ZIP, and worked the review thread. Any change the reviewer asked for landed through an inserted sibling task. After approval the maker committed the first SVN release. Summarise the timeline from the submission-results, using their machine-readable header lines (`blocks_done`, `submitted_sha256`, `slug`, `listing_url`, `svn_revision`) and their prose: dates, the review rounds, the sibling tasks, any Contributors correction commit, and the SVN revision. Quote each reviewer email's requests, not the whole email; the handoffs hold the full text.

## Step specifics

- **Steps 1–2.** Session `type: deviation` if the maker departed from the runbook or a sibling task was needed, otherwise `standard`. `lessons_applied` names `conversational-vs-autonomous` (prescribed: the whole task ran in the main thread).
- **Step 3.** On `listed`: `pds-6-3` `status: passed`, `current_phase` stays 6, and `next_task` recomputed (expect `pds-6-4`). On `abandon`: `status: failed`, `failure_count: 3`, the maker's reason as `last_failure_reason`.
- **On `abandon`**: close no note, and re-carry every open note. Leave the terminal rows alone, but do not leave A3 as a bare `Pending` (lesson `flip-avl-row-at-validating-phase-not-closure`, counter-example). Edit its `Validated When` and `Outcome` to record the deferral explicitly: the submission was abandoned on <date> for <reason>, so the wp.org review that was to validate it never happened, and any later submission re-opens it. Record in the session what else the evidence would have supported.
- **Step 3a (AVL), on `listed` only.** Edit these rows of `spec.md` § Assumption Validation Log from the final submission-result's assumption entries. Each row ends terminal (lesson `flip-avl-row-at-validating-phase-not-closure`), with `Validated When` set to Phase 6 (pds-6-3) and the approval date:
  - **A3** (guarded `page.php` edit). If the plugin was approved with the edit still offered, `Confirmed`. If the reviewer required its removal and a sibling task removed it, `Refuted`, with an `Outcome` saying the plugin ships template-only and naming the sibling task. Either way the `Validation Method` is the wp.org human review, citing the submission-result.
  - **A7** (un-minified source satisfies guideline #4). From `Confirmed (code-side); closed-with-deferral (human review → Phase 6)` to `Confirmed` if the review accepted it, whether explicitly or through approval of the submitted code. Record which. If the reviewer demanded a public source repository or similar, `Refuted`, with what was done.
  - **A1** (theme writes via `WP_Filesystem` are directory-acceptable). The same move as A7, from the split-evidence state to `Confirmed`, or `Refuted` with what changed.
  - Leave A2, A4, A5 and A6 as they are. Quote `git diff -- .context/praxis/specs/plugin-directory-submission/spec.md` in the session.
- **Step 3b (coordination notes), on `listed` only.** Run `rg -n 'COORDINATION-NOTE \(open\): \[[^]]*→ pds-6-3' .context/praxis/specs/plugin-directory-submission/progress/` and record each note's disposition as found. At authoring time three were expected:
  - `[pds-2-5 → pds-6-3]` (A3);
  - `[pds-5-2 → pds-6-3]` (A7);
  - `[pds-6-2 → pds-6-3]` (Contributors, re-addressed by pds-6-2).

  Close each one the evidence supports by flipping **every copy** in place to `(closed: pds-6-3 …)` with a pointer to the submission-result. Re-carry every other open note as a literal line-start token, so this session is the live ledger. `[ms-6-2, re-carried → plugin-directory-submission]` and `[pds-2-2 → pds-6-4]` stay open for pds-6-4. Emit a new note for each runbook error the maker hit, addressed to `pds-6-review`. Run the owner self-check against `tasks/index.yaml`, self-grep, and record the count.
- **Step 4 (deviations).** Record departures from the runbook as deviations: `pre_approved: false`, `budget_counted: true` only if the maker's departure changed what shipped; otherwise `budget_counted: false`. Sibling tasks are their own records, not deviations of this task.
- **Step 5 (diagrams), on `listed` only.** On `abandon`, change no diagram and record that. `.context/praxis/diagrams/architecture/release-pipeline.md`: the first-release stages that pds-6-2 drew dashed (Block H, First SVN release, and Block H2, Commit and tag the first release) have now been executed. Make only those solid. The later-release stages (Block I, Later releases, and Block I2, Commit and tag a later release) have not run: keep them dashed, labelled as the documented ritual for later releases. Then add the SVN revision and the listing URL to the key points, bump `updated`, add a changelog entry, and add `pds-6-3` to `tasks:`.
- **Step 6 (commit message).** `[pds-6-3]: chore - Record the wp.org listing of section-editor-kit 1.2.0` on `listed`, or `[pds-6-3]: chore - Record the abandoned wp.org submission` on `abandon`. The body names, where applicable, the submission and approval dates, the number of review rounds and sibling tasks, the SVN revision and the AVL flips. On `abandon`, it names the reason and the blocks completed.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
