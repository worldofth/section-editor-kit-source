# Review Fix — skt-6.5-review: Phase 6.5 (teaching-voice header comments)

You remediate the approved findings from the Phase 6.5 review. Follow
`.context/praxis/templates/review/review-fix.md` in full. This prompt supplies the phase context and
the scoping notes specific to this pipeline.

- Review report: `.context/praxis/specs/starterkit-themes/reviews/phase-6.5-review.md`.
- Spec name: `starterkit-themes`. Spec path: `.context/praxis/specs/starterkit-themes`. Phase: `6.5`.
- Config: `.context/praxis/config/commands.json`.

**Scope is already decided — do not re-ask the human.** The human-decision step ran before you and
recorded the scoping (which code findings to fix, which lesson and template recommendations to
Approve/Modify/Skip) in the human-decision handoff the orchestrator passes you alongside the review
handoff. Honour the recorded decisions; do NOT re-run the "present findings / ask what to fix"
dialogue. Present a brief confirmation of the recorded scope, then execute.

Phase 6.5 findings are **theme-comment fixes only** — there is no plugin/bundle surface in this phase.
The families are:

- **Residual-narration survivor** — a build/decision-narration line the rewrite missed (a task-id,
  iteration note, `<Name>Field.tsx` citation, assumption note, contract-doc path, lesson-weight
  citation, `Parity source:` paragraph). Cut it, rephrasing into the teaching voice if it carried a
  load-bearing fact. Re-run the residual-narration grep over the corrected file to confirm zero hits.
- **Accuracy regression** — a rewritten comment that dropped/changed/mis-stated a field / type / stored
  shape / threading note. Correct the fact against the section `blocks/<handle>.yaml`, the vocabulary
  doc, and the template body. This is the sharpest fix family — a comment that misleads a copying
  developer is worse than one that is merely over-narrated.
- **Cut load-bearing note** — a teaching fact removed along with the voice (a values-nesting rule, the
  `$sekAttr` contract, the `</body>` anchor, oembed resolution). Restore it as a teaching note.
- **Blade/classic parity divergence** — the twin comments disagree in content. Converge them on
  identical field/shape/threading content, delimiter aside (`cross-source-schema-parity`).
- **CLEAN-surface scope creep** — a comment invented on a config-YAML surface that should stay bare.
  Remove it.
- **Rendered-output change** — a comment edit that touched markup / helper body / loop logic / YAML
  data. Revert the body change (the comment phase must not alter behaviour); keep only the comment
  edit.
- **Convention-doc gap** — a missing piece in skt-6.5-1's tightening (the rule, the razor, or the
  callout anti-example), or a callout rewrite that diverges from the doc's own after-target. Fix the
  doc and/or align the callout comment to it.

**Re-verification.** After any fix: re-run the residual-narration grep + `php -l` (via the free
php-cli container, `sek_free_php_cli`) on the corrected classic files; for a behavioural-adjacent fix
(a reverted body change, a restored load-bearing note that the render depends on), re-confirm the
section still renders at parity via **agent-browser** on the free site — the same narrow
render-regression guard the section tasks used. **agent-browser, NOT Playwright**
(`live-user-reproductions-belong-to-agent-browser-not-playwright`). There is no `make test` surface in
this phase (no plugin/bundle edits); do not run it unless a fix unexpectedly touched plugin code (which
would itself be an out-of-phase-scope finding to surface, not fix inline).

Apply approved lesson-index edits and template-catalogue edits inline regardless of the comment-fix
path (they are metadata edits). If you add/rename/remove any file under `templates/`, update
`templates/composition-diagram.md` in the same pass. Record a `type: review-fix` progress session.
Recommend a re-review after fixes land.
