# Review Fix — skt-4-review: Phase 4 (Canonical vocabulary + shared assets)

You remediate the approved findings from the Phase 4 review. Follow `.context/praxis/templates/review/review-fix.md` in full. This prompt supplies the phase context and the one scoping note specific to this pipeline.

- Review report: `.context/praxis/specs/starterkit-themes/reviews/phase-4-review.md`.
- Spec name: `starterkit-themes`. Spec path: `.context/praxis/specs/starterkit-themes`. Phase: `4`.
- Config: `.context/praxis/config/commands.json`.

**Scope is already decided — do not re-ask the human.** The human-decision step ran before you and recorded the scoping (which code findings to fix, which lesson and template recommendations to Approve/Modify/Skip) in the human-decision handoff the orchestrator passes you alongside the review handoff. There is a known drift between this template's original assumption (that review-fix scopes with the human itself) and the actual pipeline (the human-decision step owns scoping). Honour the recorded decisions; do NOT re-run the "present findings / ask what to fix" dialogue. Present a brief confirmation of the recorded scope, then execute.

Choose the inline path vs task-creation path per the base template's complexity thresholds. Phase 4's findings, if any, are likely small and contained — a data-shape correction in the vocabulary doc, a block-12 exclusion-note or count fix, a `symbolAttrs` fill-fix that still flood-fills, an unpinned `@tabler/icons`, a non-`/id/` demo-image URL, a convention-doc parity gap, or a cross-deliverable inconsistency — which favours the inline path; defer to the template's thresholds if the scope is larger.

**This phase's deliverables are markdown / config / a build-script / assets — NOT PHP or React.** Scope the re-verification to the deliverable's own gate, not the PHPUnit suites or a browser leg (there is no live UI this phase; the shared surfaces are exercised live in Phases 5/6):

- **Vocabulary / convention / demo-image-manifest doc fix**: re-Read the file after editing; if a data shape was corrected, re-check it against `kitchen-sink.blade.php`. No mechanical gate to re-run (these tasks are `validations: []`).
- **Icon build-script fix** (skt-4-2, `validations: [lint]`): if you change `build-icons.mjs` / `manifest.json` / `package.json`, re-run `npm run lint` (the task's gate) AND re-run `npm run design:icons`, then re-grep the emitted sprite (`fill="currentColor"` absent on outline shapes, `<symbol>` count == manifest count) to confirm the outline fix holds. Do NOT hand-edit the sprite — regenerate it (`schema-generation-invariant`).
- **Demo-image fix** (skt-4-3): if a URL was non-`/id/`, re-fetch the corrected pinned URL and re-verify the file is a real JPEG; do not fabricate binaries.

Apply approved lesson-index edits and template-catalogue edits inline regardless of the deliverable-fix path (they are metadata edits). If you add/rename/remove any file under `templates/`, update `templates/composition-diagram.md` in the same pass. Record a `type: review-fix` progress session. Recommend a re-review after fixes land.
