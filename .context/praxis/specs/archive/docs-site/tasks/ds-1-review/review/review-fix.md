# Review Fix — ds-1-review: Phase 1 (Scaffold + skin + deploy)

You remediate the approved findings from the Phase 1 review. Follow `.context/praxis/templates/review/review-fix.md` in full. This prompt supplies the phase context and the one scoping note specific to this pipeline.

- Review report: `.context/praxis/specs/docs-site/reviews/phase-1-review.md`.
- Spec name: `docs-site`. Spec path: `.context/praxis/specs/docs-site`. Phase: `1`.
- Config: `.context/praxis/config/commands.json`.

**Scope is already decided — do not re-ask the human.** The human-decision step ran before you and recorded the scoping (which code findings to fix, which lesson and template recommendations to Approve/Modify/Skip) in the human-decision handoff the orchestrator passes you alongside the review handoff. There is a known drift between this template's original assumption (that review-fix scopes with the human itself) and the actual pipeline (the human-decision step owns scoping). Honour the recorded decisions from the human-decision handoff; do NOT re-run the "present findings / ask what to fix" dialogue. Present a brief confirmation of the recorded scope, then execute.

Choose the inline path vs task-creation path per the base template's complexity thresholds. Phase 1's findings, if any, are likely small and contained (a missing `docs-build`/`docs-test` token, a committed `node_modules` needing a `.gitignore`, a double-nested Netlify publish path, a `--sl-*` name that does not exist in the resolved Starlight version, a committed token mirror to delete), which favours the inline path — but defer to the template's thresholds if the scope is larger.

For any code fix, replace the problematic code rather than adding a workaround alongside it. After fixes, re-run the validation gate relevant to what you touched: any change to `docs-site/` source, the skin, or the netlify.toml needs `cd docs-site && npm run build` (and `cd docs-site && npm test` if you touched the vitest harness). If your fix changes the scaffold, skin, or deploy config after the phase review already recorded gate results, re-run `docs-build` (or hand the residual gate to the full-spec review with an explicit named list) rather than assuming "green at HEAD" still holds.

Apply approved lesson-index edits and template-catalogue edits inline regardless of the code-fix path (they are metadata edits). If you add/rename/remove any file under `templates/`, update `templates/composition-diagram.md` in the same pass. Record a `type: review-fix` progress session. Recommend a re-review after fixes land.
