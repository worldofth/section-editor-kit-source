# Human Decision — pds-review-full: full-spec review (plugin-directory-submission)

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. It adapts `.context/praxis/templates/review/human-decision.md`: present the full-spec review report's findings across three sequential decision gates and collect a verdict on each before the orchestrator routes onward. Read the review report at `.context/praxis/specs/plugin-directory-submission/reviews/full-spec-review.md` and fill the placeholders below from it. **Ask the human inline in plain conversation; do not use the AskUserQuestion tool.**

This is the spec's terminal review gate. The maker's standing "fix all, approve lessons and templates" preference (stated at the pds-1-review gate, recorded in pds-1.5-review's human decision) was given for the phase gates. Present every decision here in full rather than applying it automatically, because the closure sign-offs below settle accepted risk and ownership, not facts.

---

## Decision 1: Code Findings

Present the review's code findings grouped by severity (fill from the report):

- **Critical**: [list, or "None"]
- **High**: [list, or "None"]
- **Medium**: [list, or "None"]
- **Low**: [list, or "None"]

Also surface the **Phase 999-Specific Analyses** outcome prominently, because it is the spec's closure evidence:

- **A. Acceptance-criteria matrix.** Give each criterion's verdict. Call out any Unmet criterion, and every "Superseded → owner" clause, naming its owner. The expected superseded clauses are AC 2's docs domain, AC 5's Contributors value and AC 7's runbook and listed plugin.
- **G. Closure re-proof.** Report each gate's result at HEAD, the `package:free` ZIP sha against Phase 5's `ae9b91ab…ef71`, `make plugin-check`, both PHPUnit suites, the TS gates, the sequential Playwright projects and the docs gates. The flag-free `check:package` is expected red on `placeholder-urls` only, owned by go-live gl-1-2, unless go-live commits have landed (the review re-derives the expectations then). Any other red is a finding, never a baseline. **List every `UNRUN` row separately**, with the reviewer's reason; sign-off 7 resolves them.
- **H. Supersession integrity.** Report whether every Phase 6 item has a live owner (a go-live task, or this spec's `follow-up.md`) and whether the dependency correction is recorded.
- **Out-of-pipeline commits.** Report what the reviewer found in untagged spec-range commits. At authoring time the ones no review had seen were `31a93f9d` (`[gl]`, which recorded the supersession in this spec's tree) and `54182e62` (`[ce]`, the superseded pds-6-* folders). `docs-site` `b2f1d58` was already reviewed at pds-4-review, so the reviewer checks it only for drift against the later pds-4.5-1 docs.
- **B. Dual-write.** Confirm all ten canonical phase reviews are present.
- **C. AVL**, **D. Register**, **E. Untokenized caveats** and **F. `follow-up.md`**: present these through the sign-offs below.

### Closure sign-offs (record each answer in the Decision 1 rationale)

1. **AVL dispositions.** For each of A1, A3, A5 and A7, accept the reviewer's exact replacement text, modify it, or hold the spec open. A1 and A7 point at a superseded Phase 6, and A3 and A5 read `Pending`. The bare word `Pending` cannot remain in a status cell, because a non-terminal row cannot ship into a closed spec.
2. **The seven notes addressed to this review.** For each, choose close, defer, or fix now. The seven are: sub-object keys, form-handle-named keys, relative `svgPath`, the children Multiple switch display, the children-stub behaviour (already accepted at pds-4.5-re-review-2), hard-coded English labels, and file-mod consistency. **Close** flips every copy to `(closed: pds-review-full)`. **Defer** re-addresses the note into the product-backlog closure token and a `follow-up.md` item, because `pds-review-full` cannot own a note after it passes. **Fix now** is done inline by review-fix if trivial. Otherwise it goes down review-fix's Task Creation Path, creating a phase-998 closure-fix task (with its own review) that `pds-final` then depends on, which delays closure.
3. **Closure tokens.** Approve the reviewer's closure tokens (exact text) or modify them. There is one per successor owner: go-live, the future wp.org-submission spec and, if anything is deferred, the product backlog. Every copy of each re-addressed note flips to `(closed: merged into the session-NNN closure token)`, so no note leaves the spec `(open)` with an owner that cannot act. Also approve or modify the reviewer's ownership sentence to append to `spec.md`'s `[ms-6-2]` inbound entry. The entry's quoted marketing-site register line stays byte-for-byte, because it is a citation of that spec's live copy, not one of this spec's tokens.
4. **go-live inbound pointer.** Approve or decline adding one entry to `.context/praxis/specs/go-live/spec.md` that points at the merged go-live token. That spec is active, so only that one new entry would be touched. If declined, the merged token plus `follow-up.md` are the only record of the hand-off. The reviewer may also recommend that the pointer ask go-live's gl-final, which is planned to write the follow-up stub for the future wp.org-submission spec, to reference this spec's `follow-up.md` section, so the two records of that spec's inputs do not diverge. Approve or decline that line too.
5. **`follow-up.md` scope.** Approve the drafted deferral record, edit its items or owners, or decline it. If you decline it, say where the future-submission-spec items are recorded instead, because those items have no other home yet.
6. **Browser spot-check** (see the sidebar below).
7. **Unrun gates.** For every `UNRUN` row in appendix G, choose one: re-run it now from the main thread (record the command, exit code and key output in the handoff), have review-fix re-run it (which makes Decision 1 REQUEST_CHANGES with that scope), or waive it with a one-line rationale. A main-thread re-run that comes back red is a Decision 1 finding: the verdict becomes REQUEST_CHANGES, with the fix in review-fix scope. A row counts as resolved only with a recorded green result or a waiver. Review-fix records each waiver in `follow-up.md` § Process Notes, or in a "Closure gate waivers" note in `spec.md` § Supersession of Phase 6 if `follow-up.md` is declined (a waived closure gate is a certification decision and needs a durable home). An unresolved unrun row means the documentation step fails the task, so closure re-runs. Write "none" if every gate ran.

### Options

- **APPROVE**: the spec is coherent and complete. Proceed to documentation and record the clean pass, which sets `pds-review-full` passed and unblocks `pds-final`. Under APPROVE, review-fix runs only to apply the lesson and template edits approved at Decisions 2 and 3. It never applies a Decision 1 finding or a sign-off edit. **If any sign-off above needs an edit or a gate run** (an AVL row, a note flip, a closure token, `follow-up.md`, the go-live pointer, a review-fix re-run of an unrun gate), choose REQUEST_CHANGES scoped to those items, even with no code findings. That is always the case while A3 or A5 reads `Pending`, or while any of the 18 notes is still `(open)`.
- **REQUEST_CHANGES**: gaps must be resolved before the spec leaves `active.yaml`. Proceed to review-fix, then documentation. "Fix all" means every severity plus the approved sign-off actions, unless you scope it explicitly.
- **BLOCK**: a critical issue, for example a red gate review-fix cannot reasonably own, a premium identifier in the artifact, a `plugin_repo` error, or a Phase 6 deliverable with no owner anywhere. Review-fix is skipped entirely, including any lesson or template edits; those wait for the retry. The documentation step records the blocked state, and `pds-review-full` is marked `status: failed`. Human intervention is required.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally naming findings and sign-off actions), or `BLOCK` (with what must be resolved).

### Closure-phase browser spot-check (resolve before the Decision 1 verdict)

This adapts the template's Closure-Phase Live-Regression sidebar. The spec has two kinds of live browser evidence. The first is the Phase 2 agent-browser install matrix on the dev sites (pds-2-5: install, render, live preview, removal, read-only and block-theme degradation). The second is the Phase 4.5 live config-editor saves (pds-4.5-3 and the re-reviews, including `handoffs/live-config-editor-loaded.png`). Later source changes landed after those live runs. The main one is pds-5-2's file-mod fix in `AdminPages.php` (the manual setup form now refuses under `DISALLOW_FILE_MODS`, and the empty state and starter screen changed), which only PHPUnit and the Playwright spot-checks have exercised since. Subagent agent-browser permissions are unreliable, so the main thread owns this check. Choose one and record it in the Decision 1 rationale:

- **(a) Run a spot-check now from the main thread.** Use the free dev site (`https://free.sek.dev.tom-hopkins.com`, credentials from `.context/praxis/config/commands.json` → `wordpress.free`). With agent-browser, run `snapshot -i` first and click by `@ref`, never by label text. Screenshots use `--full` before an ABSOLUTE path. The free site runs `starterkit-classic`, which has a `.sek.yml`, so the admin empty state never renders there (`AdminPages.php` shows it only when the theme is unconfigured). PHPUnit and the Playwright spot-checks cover the empty state. Check these two things instead:
  - The starter install screen, opened by direct URL (`/wp/wp-admin/admin.php?page=sek-starter-install`), renders its blocker list and the manual-setup form with no PHP notice or warning. Do not confirm an install, because the dev sites must stay as they are.
  - The config editor loads a section config with no console error. Keep this check **load-only**: a save writes through `ConfigFileManager` into a git-tracked theme file. If a save is performed anyway, run `git status --porcelain -- site/web/app/themes/` afterwards. If it is dirty, restore the file with `git checkout -- <file>` (the orchestrator, not a subagent) and record that in the handoff.

  Record the outcome.
- **(b) Waive it with a one-line rationale** that accounts for the pds-5-2 change, for example that the closure re-proof's Playwright spot-checks passed and cover the changed screens. "Nothing changed since the live runs" is not true.
- **(c) Hold the Decision 1 verdict** until the spot-check has run within this gate, then return to (a). This is not a Decision 1 BLOCK, which would fail the task and force a full re-run of the review.

---

## Decision 2: Lessons

Present the report's Section 2 lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges), or "None". Present only what the report raises; do not introduce candidates of your own. For orientation only, and only if the report raises them: plausible full-spec candidates include a lesson about superseding a phase mid-spec (owner re-addressing at closure), or a weight change on `spec-trajectory-decisions-in-spec-durable-records` if the supersession record carried closure well. For each, reply Approve / Modify (say what) / Skip. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the report's Section 3 template catalogue recommendations, or "None". Present only what the report raises. For orientation only: closure-relevant candidates include a supersession step in `full-spec-review.md` (re-addressing notes whose owner phase was superseded), severity calibration for Lows given the "fix all" pattern, and something that cuts create-next-tasks review rounds. For each, reply Approve / Modify (say what) / Skip. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes as follows. This follows `templates/base/review-pipeline.yaml`, which overrides the base human-decision template's "BLOCK → review-fix" line. Decision 1 REQUEST_CHANGES goes to review-fix. Decision 2 and 3 Approve/Modify entries go to the same review-fix step, which applies the lesson-index and template-catalogue edits inline. On APPROVE with no lesson or template changes, review-fix is skipped. On BLOCK, review-fix is skipped and the pipeline goes straight to documentation, which marks the task failed. The documentation step then records the outcome. On pass it sets `next_task` to `pds-final`, or to the first phase-998 closure-fix task if review-fix created one (that task's review then points it at `pds-final`). `current_phase` is already 999. Read the review report from the highest-numbered `handoffs/review-result-*.md` (or `reviews/full-spec-review.md`).

Record the three decisions, the seven sign-offs (each verbatim, including the browser spot-check resolution and each unrun gate's resolution) in the human-decision handoff (`handoffs/human-decision-result-N.md`: use the path the orchestrator's iteration counter gives; if that file already exists, use the next free number and say so), so review-fix and documentation honour the recorded scope. Pass this handoff to review-fix at dispatch.
