# Review Fix — ds-3-review: Phase 3 (field-types reference generator)

You remediate the approved findings from the Phase 3 review. Follow
`.context/praxis/templates/review/review-fix.md` in full. This prompt supplies the phase context and
the scoping notes specific to this pipeline.

- Review report: `.context/praxis/specs/docs-site/reviews/phase-3-review.md`.
- Spec name: `docs-site`. Spec path: `.context/praxis/specs/docs-site`. Phase: `3`.
- Config: `.context/praxis/config/commands.json`.

**Scope is already decided — do not re-ask the human.** The human-decision step ran before you and
recorded the scoping (which code findings to fix, which lesson and template recommendations to
Approve/Modify/Skip) in the human-decision handoff the orchestrator passes you alongside the review
handoff. There is a known drift between this template's original assumption (that review-fix scopes
with the human itself) and the actual pipeline (the human-decision step owns scoping). Honour the
recorded decisions; do NOT re-run the "present findings / ask what to fix" dialogue. Present a brief
confirmation of the recorded scope, then execute.

Choose the inline path vs task-creation path per the base template's complexity thresholds. Phase 3's
likely findings are contained (a base-property subtraction driven by the wrong list; a missing or
extra `_generated` fragment; a non-idempotent generator or a re-stamped timestamp; a freshness check
coupled to upstream `generate:schema`; a worked page that copies the table inline instead of including
it; a `_generated` tree placed in routed content space; a tier-mechanics leak in a fragment; an
integration hook that does not exist in the installed Astro), which favours the inline path — but
defer to the template's thresholds if a fix requires reshaping the generator's architecture.

For any code fix, **replace the problematic approach rather than adding a workaround alongside it** —
and respect the phase's disciplines while fixing:

- **Never hand-edit a `_generated` fragment to "correct" it** (lesson `schema-generation-invariant`).
  If a fragment is wrong, fix the generator and **regenerate**; then confirm idempotence (a second run
  leaves the tree byte-identical) and that the freshness check passes on the regenerated tree. A
  hand-patched fragment is exactly the drift the invariant forbids.
- If a fix changes the parse/subtraction/emit logic, re-run the completeness reconciliation (every
  distinct `SectionConfigField.oneOf` arm → exactly one fragment) and the `select`/optionless/`children`
  unit tests.
- Keep ds-3-1's and ds-3-2's file ownership intact — the generator/integration/freshness-check/
  fragments are ds-3-1's; the worked page + recipe are ds-3-2's. Do not let a fix collapse the two.
- After any change to `docs-site/` code or content, re-run the validation gates:
  `cd docs-site && npm test` and `cd docs-site && npm run build` (run `cd docs-site && npm install`
  first if `node_modules` is absent). If your fix changes the generator or the worked page after the
  review already recorded gate results, re-run both rather than assuming "green at HEAD" still holds.
  When a fix touches tier-label wording, re-run the leakage grep from the review prompt's focus area 7.

Apply approved lesson-index edits and template-catalogue edits inline regardless of the code-fix path
(they are metadata edits). If you add/rename/remove any file under `templates/`, update
`templates/composition-diagram.md` in the same pass.

Do NOT write the progress session yourself. In this pipeline the downstream documentation step
(`documentation/prompt.md`, using `templates/documentation/review.md`) is the single, canonical writer
of the review task's `type: review-fix` progress session and the sole updater of task status and the
progress index — the base review-fix template predates that step and assumes it writes its own session,
but here that would create a duplicate. Record what you changed (findings fixed / deferred / skipped,
files touched, validation re-run results, any regeneration + idempotence re-confirmation) in your
review-fix handoff instead; the documentation step reads that handoff to compose the session.
Recommend a re-review after fixes land.
