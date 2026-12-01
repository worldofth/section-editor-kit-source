# Review Fix — skt-7-review: Phase 7 (demo-content importer)

You remediate the approved findings from the Phase 7 review. Follow
`.context/praxis/templates/review/review-fix.md` in full. This prompt supplies the phase context and the
scoping notes specific to this pipeline.

- Review report: `.context/praxis/specs/starterkit-themes/reviews/phase-7-review.md`.
- Spec name: `starterkit-themes`. Spec path: `.context/praxis/specs/starterkit-themes`. Phase: `7`.
- Config: `.context/praxis/config/commands.json`.

**Scope is already decided — do not re-ask the human.** The human-decision step ran before you and
recorded the scoping (which code findings to fix, which lesson and template recommendations to
Approve/Modify/Skip) in the human-decision handoff the orchestrator passes you alongside the review
handoff. Honour the recorded decisions; do NOT re-run the "present findings / ask what to fix" dialogue.
Present a brief confirmation of the recorded scope, then execute.

Phase 7 findings are **importer plugin-PHP + fixture fixes**. The families are:

- **Non-recursive remap** — the token→ID remap flat-scans the top level instead of recursing the
  `_sek_data` tree by its discriminators. Make it recurse (mirror `descendFields`' visited-set: descend
  `sections`/`children`/`tabs`, act on token-bearing leaves at every level). Re-verify: seed, then grep
  the written `_sek_data` for residual `@@…` tokens at any depth (expect zero), confirming a nested token
  (block-12 `embeddedCta`) remapped. This is the sharpest fix family.
- **Broken canonical write** — a missing `wp_slash`, a per-entity write loop, or a stored PHP array
  instead of a JSON string. Correct to the single `update_post_meta($id, '_sek_data',
  wp_slash(wp_json_encode($remapped)))` shape, written once after remap.
- **Missing capability/nonce guard** — a state-changing handler (`sek_import_demo` / `sek_remove_demo`)
  reachable without a verified nonce and an enforced capability. Add both guards; apply the capability
  consistently across handlers; add/extend the PHPUnit rejection-path coverage.
- **Unscoped or auto-firing remove** — the remove action deletes more than `_sek_demo_content`-marked
  entities, or fires on a hook other than the explicit admin action. Scope it to marked entities and
  make it opt-in only.
- **Non-idempotent re-run** — a re-import duplicates entities. Add the slug-lookup-before-create / marker
  guard so `import()` is safe to re-run; make the button reflect `isImported()`.
- **Fixture / determinism drift** — a token fixture that diverges from the vocabulary doc (wrong shape,
  `cta-1` instead of `cta`, wrong envelope), or a media dependency on the spec-assets path rather than
  the plugin's own bundled `demo-content/images/` copy. Correct against the vocabulary doc + the copied
  image set.
- **Residual token / static-map key leak** — a surviving `@@…` token in the seeded output, or a
  Google-Maps-key/JS path introduced into the seeded `find-us` render (A4 regression). Remove.

**Re-verification.** After any fix: re-run `make test` (BOTH suites — `premium-suite-default-test`;
Docker preflight `make up SITE=free`, `make up SITE=premium`, `make isAccessible` first) and, for any
behavioural fix, re-run the live import / (idempotent re-import) / remove round-trip via **agent-browser**
on the free site (skt-7-2's admin button for the operator-surface fixes; `wp eval` for a service-only
fix). agent-browser, NOT Playwright (`live-user-reproductions-belong-to-agent-browser-not-playwright`).
Leave the site as found — end by removing the seeded content (fixture isolation). The importer is
**PHP-only**: there is no TypeScript/bundle surface in this phase, so do not run type-check/lint/build
unless a fix unexpectedly touched `.ts`/`.tsx` (which would itself be an out-of-phase-scope surprise to
surface, not fix inline).

Apply approved lesson-index edits and template-catalogue edits inline regardless of the code-fix path
(they are metadata edits). If you add/rename/remove any file under `templates/`, update
`templates/composition-diagram.md` in the same pass. Record a `type: review-fix` progress session.
Recommend a re-review after fixes land.
