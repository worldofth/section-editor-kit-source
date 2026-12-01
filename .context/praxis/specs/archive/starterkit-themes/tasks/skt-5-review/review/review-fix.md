# Review Fix — skt-5-review: Phase 5 (Sage/Blade starter kit)

You remediate the approved findings from the Phase 5 review. Follow `.context/praxis/templates/review/review-fix.md` in full. This prompt supplies the phase context and the one scoping note specific to this pipeline.

- Review report: `.context/praxis/specs/starterkit-themes/reviews/phase-5-review.md`.
- Spec name: `starterkit-themes`. Spec path: `.context/praxis/specs/starterkit-themes`. Phase: `5`.
- Config: `.context/praxis/config/commands.json`.

**Scope is already decided — do not re-ask the human.** The human-decision step ran before you and recorded the scoping (which code findings to fix, which lesson and template recommendations to Approve/Modify/Skip) in the human-decision handoff the orchestrator passes you alongside the review handoff. There is a known drift between this template's original assumption (that review-fix scopes with the human itself) and the actual pipeline (the human-decision step owns scoping). Honour the recorded decisions; do NOT re-run the "present findings / ask what to fix" dialogue. Present a brief confirmation of the recorded scope, then execute.

Choose the inline path vs task-creation path per the base template's complexity thresholds. Phase 5's findings, if any, are likely contained template/config edits — a stored-shape-access correction (a `values`/tabs nesting fix), a missing `{!! $sekAttr !!}` on a section root, a header-comment shape/terseness correction, a dangling icon `<use>` ref, an oembed resolution guard, a lint:config coverage gap for the new theme — which favours the inline path; defer to the template's thresholds if the scope is larger.

**This phase's deliverables are Blade templates / section YAML / theme config / helpers + a Vite/Tailwind toolchain — NOT the plugin's PHPUnit surface.** Scope the re-verification to the deliverable's own gates, not the PHPUnit suites and not a named-live-post reproduction:

- **Blade template / section-YAML / header-comment fix**: re-Read the file after editing; re-check any corrected stored-shape access against the vocabulary doc + the relevant React field component; if the fix is behavioural (a nesting access, a missing `$sekAttr`, an oembed guard), re-verify the section renders correctly via `agent-browser` on the free site (add the section, preview, render) — this is the same browser gate the section tasks used.
- **Theme icon-manifest / sprite fix**: if you extend the theme's icon manifest, regenerate the sprite by running the build (do NOT hand-edit the sprite artefact — `schema-generation-invariant`), then confirm the `<use href="...#icon-...">` refs resolve.
- **Scaffold / helper fix** (skt-5-1 surface): if a fix touches the scaffold's render loop or a helper, re-run `npm run lint:config` and, if the change could affect the plugin's Sage-path behaviour, `make test` (both suites) — but the scaffold should not be touching the plugin, so a `make test` re-run is a guard, not the expected surface.
- **lint:config coverage gap**: if the review found the new theme's `blocks/` tree is outside lint:config's scan path, the fix (extending the scan path or adding a covering check) is a config/tooling edit — re-run `npm run lint:config` and confirm it now validates the new theme's section YAMLs.

Apply approved lesson-index edits and template-catalogue edits inline regardless of the deliverable-fix path (they are metadata edits). If you add/rename/remove any file under `templates/`, update `templates/composition-diagram.md` in the same pass. Record a `type: review-fix` progress session. Recommend a re-review after fixes land.
