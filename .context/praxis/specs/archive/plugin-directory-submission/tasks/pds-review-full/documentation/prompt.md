# Documentation — pds-review-full: full-spec review (plugin-directory-submission)

You are the documentation step of a **review task** (a full-spec review). The review step produced a report. The human-decision step recorded the human's decisions. If REQUEST_CHANGES was chosen, the review-fix step applied remediation. Follow `.context/praxis/templates/documentation/review.md` for the full procedure; this prompt adds the closure specifics. You do NOT modify source code, run tests, revisit findings or run any state-changing git command. The orchestrator owns commits in both repositories. `cat`, `sed` and `rg` do not satisfy the Read-before-Edit precondition, so Read each file with the Read tool before editing it. Label shell output sections with `echo '--- name'`, never a `=====` separator.

Working directory: `/data/projects/wp-component-editor/`.

## Context you receive

- `spec_path` = `.context/praxis/specs/plugin-directory-submission`; `task_id` = `pds-review-full`; `review_type` = `full-spec-review`; `phase_number` = `999`.
- The review handoff, mirrored at `reviews/full-spec-review.md`, the human-decision handoff, and the review-fix handoff if that step ran. Always read the **highest-numbered** `handoffs/<step>-result-*.md` of each step. On a retry, earlier attempts' files also exist; they are history. **A review-fix handoff belongs to this attempt only if its entry in `handoffs/index.yaml` comes after the latest `step: review` entry.** If it does not (for example, a retry approved with review-fix skipped), treat review-fix as not run in this attempt: no tokens to emit, no unrun-gates section to act on, and an expected self-grep count of 0. Your own handoff is the path the orchestrator passes; if that file already exists, use the next free number and say so.
- `task_status_intent` and `last_session`. The last recorded session at authoring time was 032 (pds-5-review), so this is normally session 033. Confirm against `progress/index.yaml`.

## Steps

1. **Read the prior handoffs.** Capture the review's verdict and finding counts, the human's decisions across the three gates and the seven closure sign-offs, including the browser spot-check resolution (run, waived or blocked) and each unrun gate's resolution. Also capture what review-fix actually applied, if it ran. Do not lossily paraphrase. Record the Phase 999-Specific Analyses outcome concretely:
   - A, the acceptance-criteria verdicts, including each "Superseded → owner" clause;
   - G, the closure re-proof gate results (ZIP sha, `make plugin-check`, both PHPUnit suites, TS gates, Playwright, docs gates, and the expected-red flag-free `check:package`);
   - H, supersession integrity;
   - the out-of-pipeline commits the review classified;
   - B, the dual-write sweep;
   - C, the AVL audit and how A1, A3, A5 and A7 resolved;
   - D, the register sweep;
   - E, the untokenized caveats;
   - F, whether `follow-up.md` was written.

2. **Progress session.** Write `{spec_path}/progress/session-{NNN}.md` (`last_session + 1`, zero-padded) with the review-session sections from the template:
   - Summary: the verdict, whether remediation ran, and whether the spec is now closure-clean.
   - Review findings by severity, each marked fixed, deferred or skipped.
   - Human decisions: the three gates and the seven sign-offs.
   - Remediation applied, grouped by repository (monorepo / docs-site) using review-fix's per-repository changed-files list. Record a docs-site edit as "(nested repo, committed by the orchestrator as `[pds-review-full]: docs - <subject>`)", not as uncommitted.
   - Deferrals, naming `follow-up.md` as their record if it was written.
   - Follow-on tasks, including any closure-fix task review-fix created.
   - Lessons applied.
   - Validation: the closure re-proof results, plus any re-run review-fix made.

   Write in flowing prose per `.frameworks/praxis/references/communication-style.md`; a findings table is fine.

3. **Coordination-note register in this session.** Under the closure register model, review-fix has already flipped every copy of the 18 notes to closed or merged, and only the new closure tokens will be live. The closure is real only once those tokens land in the greppable register, which is this session (the ds-9-review sharpening of `enumerate-then-reconcile-for-completeness-contracts`: land the reconciliation in the greppable register). You do **not** re-carry existing notes, and you never compose a note body. Your only token work is this:
   - If the review-fix handoff has a `## New register tokens for documentation` section, copy each line of its `### Tokens` sub-section **verbatim and as-is** onto its own line in the session. Do not copy the `### Expected post-fix sweep` sub-section; that is for your sweep check. These are the closure tokens: go-live, the future wp.org-submission spec, the product backlog if anything was deferred, and one per created phase-998 task. Each entry is already the complete line beginning `COORDINATION-NOTE (open):`, so do not add or repeat the marker. If review-fix did not run, or the section is absent, emit no tokens. Emit them even on the unrun-gates path (step 5), because review-fix's flips already point at this session. On a retry attempt, review-fix lists no tokens (the earlier attempt's session holds them), so you emit none. Your session is still `last_session + 1`, but in prose it names the earlier session as the one holding the closure tokens.
   - Under a short "Coordination notes at closure" heading, say in prose where each of the 18 notes went (closed, or carried by which closure token), naming them by origin tag and `file:line` from the review's appendix D table or the review-fix handoff. Say that `follow-up.md` is their deferral record if it was written. This prose is a pointer, not a token.

   **Marker ban, session-wide.** Apart from the verbatim new-token lines, the literal marker text (`COORDINATION-NOTE` followed by a parenthesis) must not appear **anywhere** in the session file. That includes the Remediation section: describe review-fix's flips by origin tag, `file:line` and the state change in words, and never quote a before or after line. A quoted line becomes a live register token and can revive a note that was just closed.

   **Sweep check.** Run `rg -n 'COORDINATION-NOTE \(open' {spec_path}/progress {spec_path}/spec.md` and paste the output verbatim into your handoff. Compare it line by line with review-fix's expected post-fix list (your newly emitted closure tokens, the `spec.md` inbound line labelled as a citation of marketing-site's live copy, and prose mentions). No `(open)` copy of the 18 notes may remain, whether at line start or embedded in a numbered list item. **On BLOCK** (review-fix skipped by the human's verdict), compare against the pre-closure state instead: the 18 live notes at `session-032.md` and their older copies are all expected, and nothing is a gap. This holds even if the unrun-gates path also applies in step 5. If review-fix did not run for any other reason (a clean APPROVE), compare against the review's appendix D table. On a retry, compare against this attempt's appendix D, which verifies the earlier session's closure tokens; the expected result is those tokens plus the citation and prose lines, with nothing new. Report any unexpected line as a gap for the orchestrator. Do not edit historical sessions or `tasks/*/handoffs/*.md` yourself.

   **Self-grep.** Run `rg -c 'COORDINATION-NOTE \(open' <your session file>`. The expected count is exactly the number of lines in review-fix's `### Tokens` sub-section (0 if absent). If it differs, the fault is in your own session file: correct it, re-run, and record the final count.

4. **Progress index.** Write the `.md` first, then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, update `last_session`, and append the entry with `type: review` (clean APPROVE, or BLOCK with `status: failed`) or `type: review-fix` (remediation ran).

5. **Task status and index fields.** Edit `{spec_path}/tasks/index.yaml`.
   - **Unrun-gates path.** Take this path if either of two things is true. This attempt's review-fix handoff has a `## Unrun closure gates` section that lists at least one gate (a heading followed only by "none" does not count). Or the review's appendix G has an `UNRUN` row that the human-decision handoff does not resolve (re-run from the main thread with a recorded result, or waived with a rationale) and the review-fix handoff does not record as run. In either case, do not advance. Set `pds-review-full` to `status: failed`, increment `failure_count`, write `last_failure_reason: "closure gates unrun: <names>"`, and set `next_task: pds-review-full`. Say plainly in the session and the handoff that `work-next` treats the failed task as a retry candidate and re-runs the whole review pipeline, including the closure re-proof and a fresh human decision. After three failures it stops for the human. Mark any product commit in your plan `UNVERIFIED: closure gates not run (see session-NNN)`.
   - **Closure-fix task path.** If review-fix created a phase-998 closure-fix task (and added its review to `pds-final`'s dependencies), set `pds-review-full` to `passed` and point `next_task` at that new task. Leave `current_phase` at 999.
   - **Otherwise**, set `pds-review-full` `status` per `task_status_intent`. APPROVE or successful REQUEST_CHANGES gives `passed`; clear `last_failure_reason`. BLOCK or unresolved gives `failed`; increment `failure_count`, write `last_failure_reason`, and set `next_task: pds-review-full` (never `pds-final`, whose dependency has failed). **On BLOCK, review-fix did not run**, so the register and the AVL are still in their pre-closure state. The sweep check uses the pre-closure baseline (step 3). In step 6, record A3 and A5 (and any other non-terminal row) as expected under BLOCK, not as gaps. Emit no tokens.
   - Append any lesson IDs review-fix cited as applied to the task's `lessons` array, without duplicating the six already prescribed.
   - `current_phase` is already `999`; leave it.
   - Recompute `next_task` by the priority order. With `pds-review-full` passed and no closure-fix task, the only remaining pending task is `pds-final` (Phase 999, depends on `pds-review-full`). All Phase 6 tasks are `superseded`, which counts as complete. So `next_task` = `pds-final`.

6. **Assumption Validation Log.** Run `rg -n 'Assumption Validation Log' {spec_path}/spec.md` and quote the result before saying anything about the AVL. **On BLOCK**, whichever step 5 path applied, review-fix did not run. The non-terminal rows (A3, A5) and the Phase 6 targets on A1 and A7 are therefore expected, not gaps; record them as such and skip the terminal-state checks below. Do not edit AVL rows yourself; the flips are review-fix's edits under the human's sign-off. Read the A1–A7 rows live and quote each changed row's `Current Status` cell in your handoff. Confirm that by close all seven are terminal, that no status cell carries the bare word `Pending`, and that A1 and A7 no longer name Phase 6 as their deferral target. One exemption: A7's `Outcome` cell keeps the backticked citation `` `COORDINATION-NOTE [pds-5-2 → pds-6-3]` `` byte-for-byte by design (token references are never rewritten). That citation is not a gap as long as the prose around it now says the dimension is carried by `follow-up.md` (or wherever the human's sign-off put it). Closed-with-deferral counts as terminal when the human signed it off. If a row is still non-terminal, flag it as a gap for the orchestrator; do not fix it here. If you narrate a row change, `git diff -- {spec_path}/spec.md` must show it.

7. **Diagrams.** The task's `diagrams` array is empty. `.context/praxis/diagrams/architecture/first-run-install-flow.md` and `.context/praxis/diagrams/architecture/release-pipeline.md` were authored during the spec. Flag either as possibly outdated only if review-fix changed the installer or the release scripts; otherwise record none.

8. **Commit message and commit plan.** Craft them; do not execute anything. Review-fix changes are still **uncommitted** when you run. The orchestrator commits once, after you return, following your plan. This overrides the review documentation template's assumption that review-fix waves were already committed. Write the plan per repository:
   - The monorepo message covers the review report, session, indexes, `follow-up.md`, any go-live inbound pointer and other `.context/` edits. Subject: `[pds-review-full]: chore - Full-spec review {passed|remediated|blocked|gates unrun}, session-NNN` (63–68 characters).
   - List any docs-site changes for a separate `git -C docs-site` commit, each with a suggested `[pds-review-full]: docs - …` message.

   Keep first lines under 72 characters. Write flowing-prose bodies covering the verdict, the re-proof at a glance, the AVL closure, the register hand-off to go-live and the future submission spec, and the `next_task` outcome (`pds-final` on pass, the first phase-998 task if review-fix created one, or `pds-review-full` on BLOCK or the unrun-gates path). Leave the Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder.

9. **Process reflection.** Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`, covering friction reading the handoffs or updating the indexes rather than review content.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`. Note whether a re-review is recommended: usually yes if review-fix changed product source or created a task, usually no for documentary-only fixes. This review does NOT close the spec or edit `active.yaml` or `completed.yaml`; that is `pds-final`'s job. Your deliverable ends at marking the review and pointing `next_task` onward.
