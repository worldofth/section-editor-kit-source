# Review Fix — skt-1-review: Phase 1 (Field re-tiering)

You remediate the approved findings from the Phase 1 review. Follow `.context/praxis/templates/review/review-fix.md` in full. This prompt supplies the phase context and the one scoping note specific to this pipeline.

- Review report: `.context/praxis/specs/starterkit-themes/reviews/phase-1-review.md`.
- Spec name: `starterkit-themes`. Spec path: `.context/praxis/specs/starterkit-themes`. Phase: `1`.
- Config: `.context/praxis/config/commands.json`.

**Scope is already decided — do not re-ask the human.** The human-decision step ran before you and recorded the scoping (which code findings to fix, which lesson and template recommendations to Approve/Modify/Skip) in the human-decision handoff the orchestrator passes you alongside the review handoff. There is a known drift between this template's original assumption (that review-fix scopes with the human itself) and the actual pipeline (the human-decision step owns scoping). Honour the recorded decisions from the human-decision handoff; do NOT re-run the "present findings / ask what to fix" dialogue. Present a brief confirmation of the recorded scope, then execute.

Choose the inline path vs task-creation path per the base template's complexity thresholds. Phase 1's findings, if any, are likely small and contained (a group-boolean flip, a missed `git mv`, a leftover pro registration), which favours the inline path — but defer to the template's thresholds if the scope is larger.

For any code fix, replace the problematic code rather than adding a workaround alongside it. After fixes, run the validation gates relevant to what you touched (from `config/commands.json`): a `build-profiles`/`feature-flags` fix needs `build:free` + `type-check` + `lint`; a field-types-YAML fix needs `lint:config:field-types`; a PHP fix needs `make test` (both suites). If your fix changes runtime PHP or build-profile source after the phase review already recorded gate results, re-run the affected gates (or hand the residual gate set to the full-spec review with an explicit named list) rather than assuming "green at HEAD" still holds.

Apply approved lesson-index edits and template-catalogue edits inline regardless of the code-fix path (they are metadata edits). If you add/rename/remove any file under `templates/`, update `templates/composition-diagram.md` in the same pass. Record a `type: review-fix` progress session. Recommend a re-review after fixes land.
