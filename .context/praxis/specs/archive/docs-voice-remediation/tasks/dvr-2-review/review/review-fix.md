# Review Fix: Phase 2 review remediation

You are the review-fix step for the Phase 2 review of the `docs-voice-remediation` spec. You run only when the human-decision step chose `REQUEST_CHANGES` (or when Decision 2 / Decision 3 carried Approve/Modify entries to apply). Remediate the approved findings, then hand off.

Follow `.context/praxis/templates/review/review-fix.md` for the full remediation procedure. This prompt carries the Phase-2 specifics and the scope-source note.

## Scope is already decided — honour the human-decision handoff

There is a known semantic drift between the base review-fix template (which assumes it scopes findings itself with the human) and this pipeline (where the separate human-decision step already recorded the scope). Read the human-decision handoff (`handoffs/human-decision-result.md`) and apply exactly the findings it approved, at the severities it approved, plus any Decision 2 (lesson) and Decision 3 (template catalogue) entries marked Approve/Modify. Do NOT re-ask the human what to fix — the decision is made. If the human said "fix all", that means every severity including low.

## Phase-2 remediation surface

The deliverable is a generator-source + config change, so remediation edits are to:
- `docs-site/src/lib/field-reference/generate.mjs` (a missed emit site, or a comment em dash left behind), and/or
- `docs-site/src/lib/field-reference/generate.test.ts` (a describe-title em dash, a broken or missing lock assertion, or reverting an assertion the sweep wrongly changed), and/or
- `docs-site/scripts/check-field-reference.mjs` (a comment em dash), and/or
- `.context/praxis/config/commands.json` (a malformed or missing `docs-check-field-reference` token), and/or
- lesson-index / composition-diagram edits if Decision 2 / Decision 3 entries were approved.

**The schema-generation invariant is a hard boundary of this step too.** Never hand-edit a file under `docs-site/src/lib/field-reference/_generated/`. If a fragment is wrong, fix the generator source and re-run `cd docs-site && npm run generate:field-reference`, then `npm run check:field-reference` to confirm freshness and idempotence. Re-run the review's Appendix A greppable checks and confirm each approved finding is resolved (zero em dashes in `_generated/` and in the subsystem source; all three docs-* gates green). If you resolve any open coordination note, flip its `(open)` token to `(closed: dvr-2-review)` in its source session file.

## Boundaries

You do not update task status or write the progress session — the documentation step owns that. You do not run state-changing git commands and you do not commit — the orchestrator owns git. You do not spawn sub-agents. Return the review-fix handoff describing which findings were applied, which were deferred (with reason), and the re-run gate + conformance evidence, so the documentation step and the recommended re-review can verify the fixes landed.
