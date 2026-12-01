# Documentation — ms-review-full: full-spec review (marketing-site)

You are the documentation step of a **review task** (a full-spec review). The review step produced a report, the human-decision step recorded the human's decisions, and, if REQUEST_CHANGES was chosen, the review-fix step applied remediation. Follow `.context/praxis/templates/documentation/review.md` for the full procedure. You do NOT modify source code, run tests, revisit findings, or run any state-changing git command; the orchestrator owns commits in all three repositories.

Working directory: `/data/projects/wp-component-editor/`.

## Context you receive

- `spec_path` = `.context/praxis/specs/marketing-site`; `task_id` = `ms-review-full`; `review_type` = `full-spec-review` (`phase_number` is absent).
- The review handoff (`handoffs/review-result-1.md`, mirrored at `reviews/full-spec-review.md`), the human-decision handoff, and the review-fix handoff if that step ran.
- `task_status_intent` and `last_session`. The last recorded session at authoring time was 029 (ms-8-review), so this is normally session 030; confirm against `progress/index.yaml`.

## Steps

1. **Read the prior handoffs.** Capture the review's verdict and finding counts, the human's decisions across the three gates, and the four closure sign-offs: A5 disposition, `follow-up.md` scope, impressum registration, and coordination-note merge. Also capture the browser spot-check resolution (run now, waived, or blocked) and, if present, what review-fix actually applied. Do not lossily paraphrase. Record the Phase 999-Specific Analyses outcome concretely:
   - A, the acceptance-criteria matrix verdicts;
   - G, the closure re-proof results (fresh-clone gates per nested repo, in-place site gates, root gates, copy-fidelity diffs, the `site/` diff, the ZIP contents check);
   - what the review found in out-of-pipeline spec-range commits (`f234f60d` at authoring time);
   - B, the dual-write sweep;
   - C, the AVL audit and how A5 resolved;
   - D, the coordination-note sweep;
   - E, the untokenized-deferral reconciliation;
   - F, whether `follow-up.md` was written.

2. **Progress session.** Write `{spec_path}/progress/session-{NNN}.md` (`last_session + 1`, zero-padded) with the review-session sections from the template:
   - Summary: the verdict, whether remediation ran, and whether the spec is now closure-clean.
   - Review findings by severity, each marked fixed, deferred, or skipped.
   - Human decisions: the three gates, the four sign-offs, and the spot-check resolution.
   - Remediation applied, grouped by repository (monorepo / marketing-site / docs-site) using review-fix's per-repository changed-files list.
   - Deferrals, naming `follow-up.md` as their record if it was written.
   - Follow-on tasks.
   - Lessons applied.
   - Validation: the final gate results, plus any re-run if review-fix touched a nested repo.

   Write in flowing prose; a findings table is fine.

3. **Coordination-note register in this session.** The closure register model leaves every still-deferred note's existing newest copy as its single live copy, so you do **not** re-carry existing notes and you never write a note body yourself. Your only token work is this:
   - If the review-fix handoff has a `## New register tokens for documentation` section, copy each entry in it **verbatim and as-is** onto its own line in the session. Each entry is already the complete line, beginning `COORDINATION-NOTE (open):`, so do not add or repeat the marker. These are the merged `[ms-7-2 + ms-8-2]` token and/or an impressum token, if the human approved them. If review-fix did not run, or the section is absent, emit no tokens.
   - Under a short "Coordination notes at closure" heading, write in prose which notes remain live and where. Name each by its origin tag and `file:line`, taken from the review's section D table or the review-fix handoff, and say that `follow-up.md` is their deferral record if it was written. Prose here is a pointer, not a token: **do not write the literal marker text** (`COORDINATION-NOTE` followed by a parenthesis) anywhere in this prose, or the closure sweep will count it as a token.

   **Marker ban, session-wide.** Apart from the verbatim new-token lines above, the literal marker text (`COORDINATION-NOTE` followed by a parenthesis) must not appear **anywhere** in the session file. That includes the Remediation section: when describing review-fix's flips, name notes by origin tag and `file:line` and describe the state change in words; never quote the before or after line. A quoted line would become a live register token and could revive a note that was just closed.

   **Sweep check.** Run `rg -n 'COORDINATION-NOTE \(open' {spec_path}/progress {spec_path}/spec.md` and paste the output verbatim into your handoff. Compare it line by line with review-fix's expected post-fix list: live copies, the AVL anchor in `spec.md`, prose mentions that merely contain the marker, and your newly emitted tokens. If review-fix did not run, compare against the review's section D table instead. Report any unexpected line in a historical session as a gap for the orchestrator, and do not edit historical sessions or `tasks/*/handoffs/*.md` yourself.

   **Self-grep.** Run `rg -c 'COORDINATION-NOTE \(open' <your session file>`. The expected count is exactly the number of entries in review-fix's `## New register tokens for documentation` section: 0, 1, or 2. If it differs, the fault is in your own session file. Correct that file (remove the stray marker text or the missing or duplicate token line), re-run, and record the final count.

4. **Progress index.** Write the `.md` first, then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, update `last_session`, and append the entry with `type: review` (clean APPROVE) or `type: review-fix` (remediation ran).

5. **Task status and index fields.** Edit `{spec_path}/tasks/index.yaml`. **Unrun-gates path.** If the review-fix handoff has a `## Unrun closure gates` section, do not advance. Set `ms-review-full` `status: failed`, increment `failure_count`, write `last_failure_reason: "closure gates unrun: <names>"`, and set `next_task: ms-review-full`. Say plainly in the session and the handoff what happens next. `work-next` treats the failed task as a retry candidate and re-runs the whole review pipeline: the closure re-proof runs again, now against the committed nested HEADs, and a fresh human decision follows. After three failures, `work-next` stops for the human. Also flag in the handoff that the nested-repo commits in your plan contain changes whose gates did not run. Otherwise set `ms-review-full` `status` per `task_status_intent`: APPROVE or successful REQUEST_CHANGES → `passed` and clear `last_failure_reason`; BLOCK or unresolved → `failed`, increment `failure_count`, and write `last_failure_reason`. Append any lesson IDs review-fix cited as applied to the task's `lessons` array, without duplicating the five already prescribed. `current_phase` is already `999`; leave it. Recompute `next_task` by the priority order. With `ms-review-full` passed, the only remaining pending task is `ms-final` (Phase 999, depends on `ms-review-full`), so `next_task` = `ms-final`.

6. **Assumption Validation Log.** If review-fix changed A5 (or any row) in `spec.md`, note the resolution here. Do not re-edit `spec.md` unless a row is still non-terminal and the review-fix handoff's evidence and the human's sign-off support the change. After any narrated row update, run `git diff -- {spec_path}/spec.md`, confirm non-empty hunks against the changed row, and quote the changed row in your handoff. By close, A1–A6 must all be terminal, and closed-with-deferral counts as terminal when the human signed it off.

7. **Diagrams.** The task's `diagrams` array is empty, and ms-8-review's human decision dropped the optional nested-repo topology diagram in favour of the root `README.md` "Nested Repos" section. Record none unless review-fix added one.

8. **Commit message and commit plan.** Craft them; do not execute anything. In this pipeline, review-fix changes are still **uncommitted** when you run. The orchestrator commits everything once, after you return, following your plan. This overrides the review documentation template's assumption that review-fix waves were already committed. Review-fix changes may span repositories, so state the plan per repository. Write one monorepo message covering the review report, session, indexes, `follow-up.md`, and any `.context/` edits: `[ms-review-full]: chore - Mark full-spec review {passed|passed (remediated)|failed (blocked)|failed (closure gates unrun)}, record session-NNN`. For the last variant, also prefix each nested-repo commit message's body with a line `UNVERIFIED: closure gates not run (see session-NNN)`. Then list any nested-repo changes from the review-fix handoff that the orchestrator must commit separately with `git -C marketing-site` / `git -C docs-site`, each with its own suggested `[ms-review-full]: fix - …` message. Keep first lines under 72 characters, and leave the Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder.

9. **Process reflection.** Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`, covering friction reading the handoffs or updating indexes rather than review content.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`. Note whether a re-review is recommended: usually yes if review-fix changed nested-repo source or escalated a defect, and usually no for documentary-only fixes. This review does NOT close the spec or edit `active.yaml` or `completed.yaml`; that is `ms-final`'s job. Your deliverable ends at marking the review and pointing `next_task` at `ms-final`.
