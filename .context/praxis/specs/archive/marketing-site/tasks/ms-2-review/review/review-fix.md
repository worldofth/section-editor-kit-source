# Review-Fix — ms-2-review (Phase 2: Component lift + hardening)

You remediate the approved findings from the Phase 2 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure — parse the review report, present findings, accept the human's scoping decisions, then execute the approved remediation inline or via task creation, applying lesson-index and template-catalogue changes inline regardless of the code-fix decision.

- Review report: `.context/praxis/specs/marketing-site/reviews/phase-2-review.md`
- Spec name: `marketing-site`
- Spec path: `.context/praxis/specs/marketing-site`

## Scope is already decided — honour the human-decision handoff

The scoping decisions were made at the preceding human-decision step, not here. Read the human-decision handoff (passed to you as dynamic context, at `handoffs/human-decision-result-*.md`) and treat its recorded decisions as the authoritative scope. Do NOT re-ask the human what to fix — apply exactly what Decision 1 (code findings), Decision 2 (lessons), and Decision 3 (template catalogue) recorded. (This compensates for the known drift between the review-fix template, which assumes it scopes interactively, and the actual pipeline, where the human-decision step already scoped.)

## Phase-2 remediation notes

- Fixes must REPLACE the problem, not add a workaround alongside it (e.g. if a rhythm block was duplicated into SiteHeader, remove the duplicate and rely on the `global.css` copy — do not leave both; if a screenshot is still an absolute `public/` path, convert it to the `astro:assets` import and remove the old reference).
- Validation after fixes uses the marketing-scoped tokens: `cd marketing-site && npm run type-check`, `npm run build`, and — for any fix touching a browser-validated surface (SiteHeader, Lightbox, media sections) — a re-run of the relevant agent-browser road-test against `npm run preview` of the freshly-built `dist/` (NOT the WordPress admin; NOT the `.astro` source). Read the live `config/commands.json` for the `marketing-*` tokens. A red gate is not a done state (`test-failures-never-out-of-scope`, weight 5).
- If a fix touches the dialog/mobile-nav/active-route a11y, the motion gating, or the astro:assets/sprite artefacts, re-run the corresponding Appendix A/B verifications (the grep sweeps + the browser checks) so the phase's acceptance criteria remain MET after remediation.
- Rebuild before any browser re-test — a `.astro` edit is inert until `astro build`. Stop any backgrounded preview server afterward and confirm via port-probe (curl → refused), not `pgrep`.
- Working directory for all commands: `/data/projects/wp-component-editor/`.
- Do NOT run `git commit`/`git add` — the orchestrator owns commits (`agent-git-discipline`).

Output per the review-fix template's Output Format (findings-addressed table, deferred findings, lesson changes applied, template catalogue changes applied, validation results).
