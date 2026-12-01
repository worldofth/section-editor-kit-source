# Review-Fix — ms-1-review (Phase 1: Self-contained skeleton)

You remediate the approved findings from the Phase 1 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure — parse the review report, present findings, accept the human's scoping decisions, then execute the approved remediation inline or via task creation, applying lesson-index and template-catalogue changes inline regardless of the code-fix decision.

- Review report: `.context/praxis/specs/marketing-site/reviews/phase-1-review.md`
- Spec name: `marketing-site`
- Spec path: `.context/praxis/specs/marketing-site`

## Scope is already decided — honour the human-decision handoff

The scoping decisions were made at the preceding human-decision step, not here. Read the human-decision handoff (passed to you as dynamic context, at `handoffs/human-decision-result-*.md`) and treat its recorded decisions as the authoritative scope. Do NOT re-ask the human what to fix — apply exactly what Decision 1 (code findings), Decision 2 (lessons), and Decision 3 (template catalogue) recorded. (This compensates for the known drift between the review-fix template, which assumes it scopes interactively, and the actual pipeline, where the human-decision step already scoped.)

## Phase-1 remediation notes

- Fixes must REPLACE the problem, not add a workaround alongside it (e.g. if a cross-tree token import is found, repoint it to the local copy and remove the cross-tree path — do not leave both).
- Validation after fixes uses the marketing-scoped tokens: `cd marketing-site && npm run type-check`, `npm run build`, `npm run test` (read the live `config/commands.json` for the `marketing-*` tokens). A red gate is not a done state (`test-failures-never-out-of-scope`, weight 5).
- If a fix touches fonts or the token layer, re-run the Appendix A/B verifications (self-containment grep, `dist/` Google-Fonts sweep + self-hosted-face confirmation) so the phase's acceptance criteria remain MET after remediation.
- Working directory for all commands: `/data/projects/wp-component-editor/`.
- Do NOT run `git commit`/`git add` — the orchestrator owns commits (`agent-git-discipline`).

Output per the review-fix template's Output Format (findings-addressed table, deferred findings, lesson changes applied, template catalogue changes applied, validation results).
