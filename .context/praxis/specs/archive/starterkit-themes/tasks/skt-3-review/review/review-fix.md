# Review Fix — skt-3-review: Phase 3 (Theme-agnostic live preview)

You remediate the approved findings from the Phase 3 review. Follow `.context/praxis/templates/review/review-fix.md` in full. This prompt supplies the phase context and the one scoping note specific to this pipeline.

- Review report: `.context/praxis/specs/starterkit-themes/reviews/phase-3-review.md`.
- Spec name: `starterkit-themes`. Spec path: `.context/praxis/specs/starterkit-themes`. Phase: `3`.
- Config: `.context/praxis/config/commands.json`.

**Scope is already decided — do not re-ask the human.** The human-decision step ran before you and recorded the scoping (which code findings to fix, which lesson and template recommendations to Approve/Modify/Skip) in the human-decision handoff the orchestrator passes you alongside the review handoff. There is a known drift between this template's original assumption (that review-fix scopes with the human itself) and the actual pipeline (the human-decision step owns scoping). Honour the recorded decisions from the human-decision handoff; do NOT re-run the "present findings / ask what to fix" dialogue. Present a brief confirmation of the recorded scope, then execute.

Choose the inline path vs task-creation path per the base template's complexity thresholds. Phase 3's findings, if any, are likely small and contained — a missing traversal-rejection test, a `$sekAttr`/error-decoration parity gap between the classic and Sage branches, an uncovered blast-radius caller (REST `/render-content` or the popup path), a premium-suite gating slip, or an over-claimed assumption row — which favours the inline path; defer to the template's thresholds if the scope is larger.

For any code fix, replace the problematic code rather than adding a workaround alongside it (`refactors-replace`). This phase is PHP-only:

- **PHP fix** (resolver hardening, a render branch, a caller-side decoration, a test gap): run `make test` and confirm it exercises BOTH the free and premium PHPUnit suites (`premium-suite-default-test`, weight 2). PHP-FPM reads `.php` at request time, so no bundle rebuild is needed. There is NO browser leg this phase — live conformance is a Phase 6 concern; do not attempt to browser-verify a preview fix here.
- If a fix touches the traversal hardening or a render branch, re-run the relevant `--testdox` verification named in the review so the specific rejection/parity tests are confirmed by name, not just by aggregate count.

If your fix changes runtime source after the phase review already recorded gate results, re-run the affected gates (or hand the residual gate set to the full-spec review with an explicit named list) rather than assuming "green at HEAD" still holds.

Apply approved lesson-index edits and template-catalogue edits inline regardless of the code-fix path (they are metadata edits). If you add/rename/remove any file under `templates/`, update `templates/composition-diagram.md` in the same pass. Record a `type: review-fix` progress session. Recommend a re-review after fixes land.
