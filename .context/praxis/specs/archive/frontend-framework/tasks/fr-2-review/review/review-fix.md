# Review Fix — fr-2-review: Phase 2 (Playground infrastructure)

You remediate the approved findings from the Phase 2 review. Follow
`.context/praxis/templates/review/review-fix.md` in full — it is already generic and needs no
structural adaptation. This prompt adds only the Phase-2 specifics below.

- **Review report**: `.context/praxis/specs/frontend-framework/reviews/phase-2-review.md`. Spec path:
  `.context/praxis/specs/frontend-framework`.
- **Scope already decided.** The human-decision step has already recorded the scoping decisions (which
  code findings, which lesson recommendations, which template catalogue updates to apply, and the
  build-isolation + token-scoping + nav-dual-consumer resolutions). Read the human-decision handoff and
  honour those recorded decisions — do NOT re-ask the human to scope the work. (This compensates for
  the known template drift where review-fix.md assumes it handles scoping itself; here the
  human-decision step owns scoping.)
- **This is runtime code — verify by re-running gates, not by re-reading markdown.** Phase 2's
  deliverables are the `playground/` Vite surface (config, entry, unscoped stylesheet, sample target,
  nav shell, determinism config) plus the `design:dev` script in `package.json`. After any fix, re-run
  `npm run type-check`, `npm run lint`, `npm run build`, and `npm run build:free`, and re-road-test the
  affected surface with `agent-browser` (design:dev serves; the failing scenario passes). A markdown
  re-read is not sufficient evidence for a runtime fix.
- **Build-isolation fixes**: if the review found the playground perturbing the plugin build, the fix
  keeps the playground config fully separate and restores the root `vite.config.ts` build config;
  re-confirm both `npm run build` and `npm run build:free` pass.
- **Token-scoping fixes**: if the review found `src/index.css` imported or the body unstyled, replace
  the import with the unscoped stylesheet form (`@import "tailwindcss"` + `src/styles/tokens.generated.css`
  + `@theme` map) and re-verify `--sek-*` resolves on `<body>` and a raw utility applies via
  agent-browser.
- **Nav / determinism fixes**: if the nav index was scrape-only (A3 Challenge), make per-variant routes
  deterministically addressable and re-run the dual-path browser check.
- **Portability is NOT applicable** — `playground/` is project-local host infrastructure, not the
  portable `.frameworks/frontend/` tree; there is no subject-identifier sweep for Phase 2.
- **Lesson and template catalogue changes** are applied inline regardless of the code-fix path, per the
  base template.
- Do NOT run `git add`/`git commit` — the orchestrator commits after the documentation step.
