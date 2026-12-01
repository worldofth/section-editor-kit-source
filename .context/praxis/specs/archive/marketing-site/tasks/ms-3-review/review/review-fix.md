# Review-Fix — ms-3-review (Phase 3: Page assembly + routing)

You remediate the approved findings from the Phase 3 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure — parse the review report, present findings, accept the human's scoping decisions, then execute the approved remediation inline or via task creation, applying lesson-index and template-catalogue changes inline regardless of the code-fix decision.

- Review report: `.context/praxis/specs/marketing-site/reviews/phase-3-review.md`
- Spec name: `marketing-site`
- Spec path: `.context/praxis/specs/marketing-site`

## Scope is already decided — honour the human-decision handoff

The scoping decisions were made at the preceding human-decision step, not here. Read the human-decision handoff (passed to you as dynamic context, at `handoffs/human-decision-result-*.md`) and treat its recorded decisions as the authoritative scope. Do NOT re-ask the human what to fix — apply exactly what Decision 1 (code findings), Decision 2 (lessons), and Decision 3 (template catalogue) recorded. (This compensates for the known drift between the review-fix template, which assumes it scopes interactively, and the actual pipeline, where the human-decision step already scoped.)

## Phase-3 remediation notes

- Fixes must REPLACE the problem, not add a workaround alongside it (e.g. if a page mounts a second `Lightbox`, remove it and rely on BaseLayout's; if a destination is still a hardcoded external host, route it through `urls.ts` and delete the literal; if the article-hide needs a second edit to launch, refactor to the single `SHOW_ARTICLES` flag rather than adding another guard; if static-subset shell residue survived in a page, strip it).
- Validation after fixes uses the marketing-scoped tokens: `cd marketing-site && npm run type-check`, `npm run test`, `npm run build`, and — for any fix touching a browser-validated surface (a page, the lightbox wiring, the mobile nav, the article-hide, a threaded CTA) — a re-run of the relevant agent-browser road-test against `npm run preview` of the freshly-built `dist/` (NOT the WordPress admin; NOT the `.astro` source). Read the live `.context/praxis/config/commands.json` (relative to the working directory) for the `marketing-*` tokens. A red gate is not a done state (`test-failures-never-out-of-scope`, weight 5).
- If a fix touches a11y/motion, the article-hide flag, or the URL threading, re-run the corresponding Appendix A/B verifications (the grep sweeps + the browser checks) so the phase's acceptance criteria remain MET after remediation.
- Rebuild before any browser re-test — a `.astro` edit is inert until `astro build`. Stop any backgrounded preview server afterward and confirm via port-probe (curl → connection refused), not `pgrep`.
- Working directory for all commands: `/data/projects/wp-component-editor/`.
- Do NOT run `git commit`/`git add` — the orchestrator owns commits (`agent-git-discipline`).

Output per the review-fix template's Output Format (findings-addressed table, deferred findings, lesson changes applied, template catalogue changes applied, validation results).
