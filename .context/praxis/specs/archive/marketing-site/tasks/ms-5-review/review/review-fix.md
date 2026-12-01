# Review-Fix — ms-5-review (Phase 5: Legal / policy layer)

You remediate the approved findings from the Phase 5 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure — parse the review report, present findings, accept the human's scoping decisions, then execute the approved remediation inline or via task creation, applying lesson-index and template-catalogue changes inline regardless of the code-fix decision.

- Review report: `.context/praxis/specs/marketing-site/reviews/phase-5-review.md`
- Spec name: `marketing-site`
- Spec path: `.context/praxis/specs/marketing-site`

## Scope is already decided — honour the human-decision handoff

The scoping decisions were made at the preceding human-decision step, not here. Read the human-decision handoff (passed to you as dynamic context, at `handoffs/human-decision-result-*.md`) and treat its recorded decisions as the authoritative scope. Do NOT re-ask the human what to fix — apply exactly what Decision 1 (code findings, including any specific license/no-warranty wording the human asked to change), Decision 2 (lessons), and Decision 3 (template catalogue) recorded. (This compensates for the known drift between the review-fix template, which assumes it scopes interactively, and the actual pipeline, where the human-decision step already scoped.)

## Phase-5 remediation notes

- This is a **content-authoring** phase; fixes are legal-prose and footer edits, not structural refactors. Fixes must REPLACE the problem, not add a workaround alongside it:
  - A missing legal acceptance section (an absent processor name, legal basis, retention line, ICO-rights line, cookieless statement, external-link disclaimer, or maker identity) is **authored in**, not patched around.
  - A banned term in real legal/footer prose is **reworded**, not excused via an allowlist entry. Reserve allowlist entries for genuine proper-noun collisions ("Custom Post Type") or Tailwind-utility collisions, with an inline reason and a `context` anchor that is a stable substring of the line.
  - An MIT/GPL conflation is **corrected** so the MIT download license and the separately-distributed GPL plugin stay distinct (the kit does not bundle or auto-install the plugin — the open coordination note).
  - A hardcoded external URL is **threaded** through a `src/config/urls.ts` export, not left inline.
  - A specific license / no-warranty wording the human asked to change (Decision 1's legal-review point) is **rewritten to the human's instruction** verbatim where given.
  - A silent out-of-scope edit (an edit to another page, a component-library change, a `features.ts`/`SHOW_ARTICLES` touch, a `noindex` on a legal page) is **reverted**; Phase 5 adds two pages + a footer block (+ at most one additive `urls.ts` export).
- Validation after fixes uses the marketing-scoped tokens: `cd marketing-site && npm run type-check`, `npm run test`, `npm run build`. `marketing-test` (the voice gate) is the hard bar — a red gate is not a done state (`test-failures-never-out-of-scope`, weight 5). Read the live `.context/praxis/config/commands.json` (relative to the working directory) for the `marketing-*` tokens.
- **No browser re-test**: a legal-copy / footer fix introduces no interaction surface (ms-5-1 carried no `browser` validation). Do not stand up the preview server.
- If a fix touches the gate or the banned-term reconciliation, re-run the Appendix A verifications (the per-stem distinct-token sweep + the allowlist-anchor integrity check + the em-dash zero-sweep + the external-URL zero-sweep) so the phase's acceptance criteria remain MET after remediation.
- Working directory for all commands: `/data/projects/wp-component-editor/`.
- Do NOT run `git commit`/`git add` — the orchestrator owns commits (`agent-git-discipline`).

Output per the review-fix template's Output Format (findings-addressed table, deferred findings, lesson changes applied, template catalogue changes applied, validation results).
