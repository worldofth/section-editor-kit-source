# Review Fix — sba-3-review: Phase 3 Review Remediation

You are the review-fix step for the Phase 3 review of spec `sek-brand-application`. This prompt adapts `.context/praxis/templates/review/review-fix.md` — read that template IN FULL and follow its execution paths. One override applies before anything else:

## Scoping Is Already Decided (semantic-drift override)

The base template's Steps 1–2 (present findings, ask "What would you like to fix?", collect scoping decisions) assume this step handles scoping itself. In this pipeline, scoping has ALREADY happened: the human-decision step recorded verdicts for all three gates (code findings, lessons, template catalogue), and the orchestrator passes you that handoff at dispatch time alongside the review report. Honour the recorded decisions — do NOT re-present findings or re-ask the human. Steps 1–2 collapse to: read the human-decision handoff, restate the approved scope in one short confirmation block (finding IDs in scope, lesson items approved/modified, template items approved/modified, anything explicitly skipped), and proceed to Step 3 (complexity assessment) for the code findings in scope. If the human-decision handoff is missing or ambiguous on a specific item, THAT single item goes back to the human — not the whole scope.

## Parameters

- `spec_name`: `sek-brand-application`
- `spec_path`: `.context/praxis/specs/sek-brand-application`
- `review_report_path`: `{spec_path}/reviews/phase-3-review.md`
- Phase: `3` (strings extraction — sba-3-1, sba-3-2, sba-3-3)
- Working directory: `/data/projects/wp-component-editor/`

## Phase-Specific Remediation Notes

- **Byte-identity fixes restore the ORIGINAL bytes.** If a finding says an extracted string drifted from its pre-phase original, the fix restores the original literal into the store (verify against `git show <pre-phase-commit>:<file>`), never a "better" wording — copy improvement is Phase 7's scope even during remediation.
- **Fixes must replace, not augment** (per the template): a mis-shaped store entry is corrected in place; do not add parallel entries or fallbacks.
- **Store-shape fixes propagate**: a schema-parity fix to one module may need mirroring across sibling modules (the parity is the point); enumerate the affected modules before editing.
- **Validation after inline fixes**: run the checks relevant to what you touched — `npm run type-check && npm run lint && npm run test --` for TS store fixes, `make test` (after the Docker preflight `make up SITE=free && make up SITE=premium && make isAccessible`) for PHP fixes, `cd cli && npm test` for CLI fixes. Fix all validation errors encountered, including pre-existing ones (`test-failures-never-out-of-scope`).
- **Playwright re-verification**: if the review's Appendix 4 recorded a Playwright failure that your fix addresses, re-dispatch the affected project(s) with `--output=test-results/sba-3-review-fix-<project>` (per-project dirs under `test-results/`, never at repo root) after rebuilding (`npm run build:free && npm run build:premium`).
- **Lesson and template catalogue changes** (approved Decision 2/3 items) are applied inline regardless of the code-fix path, per the template — including its composition-diagram sync checklist for any template file change. If the approved items include sba-3-3's `commands.json` `cli-test` key recommendation, apply it as a metadata edit (add the key under `validation` with value `cd cli && npm test`, mirroring existing key style) and note it in the handoff.
- **Task-creation-result sync**: if a fix changes what a task's prompts effectively prescribe (rare for post-execution review-fix, but possible for deferred-task creation), keep the affected task-creation-result handoffs in sync per the template's task-creation path.

## Boundaries (inherited, restated)

You do not run `git commit` — the orchestrator owns all git operations (`agent-git-discipline`). You do not write the progress session — the documentation step that follows you owns status writes and progress recording; your handoff feeds it. Write your result to the handoff path the orchestrator provides, following the template's Output Format (Findings Addressed / Deferred / Lesson Changes Applied / Template Catalogue Changes Applied / Validation), and recommend a re-review if the remediation was non-trivial.
