# Review Fix — skt-6-review: Phase 6 (classic PHP starter kit + preview conformance)

You remediate the approved findings from the Phase 6 review. Follow
`.context/praxis/templates/review/review-fix.md` in full. This prompt supplies the phase context
and the scoping notes specific to this pipeline.

- Review report: `.context/praxis/specs/starterkit-themes/reviews/phase-6-review.md`.
- Spec name: `starterkit-themes`. Spec path: `.context/praxis/specs/starterkit-themes`. Phase:
  `6`.
- Config: `.context/praxis/config/commands.json`.

**Scope is already decided — do not re-ask the human.** The human-decision step ran before you
and recorded the scoping (which code findings to fix, which lesson and template recommendations
to Approve/Modify/Skip) in the human-decision handoff the orchestrator passes you alongside the
review handoff. There is a known drift between this template's original assumption (that
review-fix scopes with the human itself) and the actual pipeline (the human-decision step owns
scoping). Honour the recorded decisions; do NOT re-run the "present findings / ask what to fix"
dialogue. Present a brief confirmation of the recorded scope, then execute.

Choose the inline path vs task-creation path per the base template's complexity thresholds. Phase
6's findings fall into two families with different re-verification surfaces:

- **Theme deliverable fixes (the common case)** — a cross-source parity correction (a wrong
  field key / nesting level in a classic `blocks/<handle>.php` vs its Sage twin), a missing
  `<?= $sekAttr ?>` on a section root, a header-comment shape/accuracy correction, a
  recursive-descent fix in the classic render loop, a dangling icon `<use>` ref, the
  callout→cta embed, or a shipped-assets/`.gitignore` gap. Re-Read the file after editing;
  re-check any corrected stored-shape access against the Sage twin + the relevant React field
  component; if the fix is behavioural (a nesting access, a missing `$sekAttr`, a descent fix, the
  embed), re-verify the section renders at parity via **agent-browser** on the free site (add the
  section, preview, render) — the same browser gate the section tasks used. **agent-browser, NOT
  Playwright** (`live-user-reproductions-belong-to-agent-browser-not-playwright`).

- **Plugin fixes (possible — this was the live crucible)** — if a finding requires a plugin
  preview-path correction, it touches `site/web/app/plugins/...`. Re-run `make test` (both suites,
  `premium-suite-default-test`) after the edit; a red gate is never a pass
  (`test-failures-never-out-of-scope`). **If the fix touches `.ts`/`.tsx`**, rebuild the bundle
  (`build:free && build:premium`) BEFORE any agent-browser re-check
  (`bundle-rebuild-precondition-for-typescript-regressions`) and confirm the freshness signal
  (hash transition, or the deterministic-hash content-grep sub-case); the browser executes the
  compiled bundle, not the source. An architectural plugin reshape is beyond review-fix's inline
  scope — carve it to a task per the base template's thresholds and surface it.

**Theme icon-manifest / sprite fix:** if you extend the classic theme's icon manifest, regenerate
the sprite by running the build (do NOT hand-edit the sprite artefact — `schema-generation-
invariant`), then confirm the `<use href="…#icon-…">` refs resolve.

Apply approved lesson-index edits and template-catalogue edits inline regardless of the
deliverable-fix path (they are metadata edits). If you add/rename/remove any file under
`templates/`, update `templates/composition-diagram.md` in the same pass. Record a
`type: review-fix` progress session. Recommend a re-review after fixes land.
