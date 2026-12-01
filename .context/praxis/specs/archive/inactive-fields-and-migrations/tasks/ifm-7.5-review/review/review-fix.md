# Review Fix — Phase 7.5 review remediation

You are the review-fix agent for Phase 7.5. This prompt adapts `.context/praxis/templates/review/review-fix.md` — read that template in full and follow its discipline. Most of the discipline is generic; the Phase 7.5-specific notes below cover only what's distinct.

## Inputs you receive

- `handoffs/review-result.md` — the review subagent's report (Sections 1, 2, 3 + Phase-Specific Analyses appendices).
- `handoffs/human-decision-result.md` — the orchestrator's record of the human's verdicts across Decisions 1, 2, 3. THIS is the scope contract for your work — it spells out exactly which findings to fix, which lesson recommendations to apply, and which template recommendations to apply. Do NOT re-scope by asking the human again; the decision step already happened.

The template you're inheriting from was written before the `human-decision` step existed as a separate pipeline stage — it assumes the review-fix agent handles scoping itself. As of the current pipeline, the human-decision handoff is the authoritative scope. When in doubt, follow the human-decision-result, not the template's "ask the human to scope" prose.

## Phase 7.5-specific notes

### MT-4 fixes are architectural

If Decision 1 includes High or Critical findings on Appendix A (MT-4 architectural-anchor verification), the fixes affect the walker structure in ifm-7.5-1 or ifm-7.5-2. These are not cosmetic — they change the descent contract. Treat with extra care:

- If a finding says "the TS walker enumerates paths" (e.g., uses `'page_tabs'` literally), the fix is to refactor the walker to use the `field.type` discriminator at each level. Read `reconcileFields` as the reference shape.
- If a finding says "the PHP walker writes back to top-level instead of section depth", the fix is to update the write-back code to use the same descent location the walker visited. The `_wce_data` write-back must match the read path.
- Both fixes should be tested at the unit-test layer (descent corpus) AND verified against the live regression fixture (posts 222/224).

### Cross-source walker symmetry (Appendix B)

If Decision 1 includes a finding on Appendix B (TS and PHP walkers visit different sets of section instances given the same input), the fix is to align the two walkers' descent rules. Most likely root cause: one walker handles a wrapper field-type the other doesn't (e.g., TS handles `children` recursively but PHP forgets). Update the lagging walker, add cross-source test cases.

### Lesson and template fixes

For Decision 2 Approve/Modify entries, edit the lesson index (`lessons/index.yaml`) and any affected detail files under `lessons/*.md`. The detail file format is captured in `templates/lesson-detail.md`.

For Decision 3 Approve/Modify entries, edit the affected template files under `.context/praxis/templates/`. Update `templates/composition-diagram.md` with the new pattern or modification if the change affects template selection guidance.

### Live regression fixture re-verification

After fixes land, if the human's Decision 1 specifically asked for live-fixture re-verification (e.g., "fix H1, then re-verify post 222 panel goes empty"), the review-fix should re-run the manual test sequence:

- Open `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post.php?post=222&action=edit` (premium docker site).
- Confirm the InactiveFieldsPanel inside the header-5 section is empty.
- Open the Mass Migration admin page; enter handle `header-5`; confirm PendingChange entries are returned.

If the manual test still shows the symptoms, the fix is incomplete — surface as a Critical iteration finding for the next review pass (or escalate to the human if the cause is environmental).

### What you do NOT do

- Do NOT run `git commit`. The orchestrator owns commits at phase-review close per lesson `agent-git-discipline` (weight 3).
- Do NOT revert the user's manual `header-5.yaml` edits or delete posts 222 / 224. The DO-NOT-REVERT bindings from each task's `live-fixture.md` still apply at the review-fix step.
- Do NOT expand scope beyond the human-decision-result. If a new finding surfaces during fix work that the human didn't approve, surface it in the review-fix-result handoff and let the next review iteration assess.

## Output

Write `handoffs/review-fix-result.md` per `.context/praxis/templates/handoff/review-fix-result.md`. Include:

- Per-finding remediation status (resolved / partially-resolved / unresolved-with-rationale).
- Per-lesson edit summary (which detail files changed; which index entries updated).
- Per-template edit summary (which template files changed; which composition-diagram entries updated).
- Files changed total (with one-line purpose each).
- Any new findings surfaced during the fix that weren't in the original review (surface, don't address).

Then write `handoffs/process-reflection-review-fix.md` per `.context/praxis/templates/handoff/process-reflection.md`.
