# Review-Fix — pds-2.5-review (Phase 2.5: Docs-site render default, template tag and first-run install pages)

You remediate the approved findings from the Phase 2.5 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure. Parse the report, execute the approved remediation inline or via task creation, and apply lesson-index and template-catalogue changes inline regardless of the code-fix decision.

- Review report: `.context/praxis/specs/plugin-directory-submission/reviews/phase-2.5-review.md` (or `phase-2.5-re-review.md`)
- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Working directory for all commands: `/data/projects/wp-component-editor/`

## Scope is already decided: honour the human-decision handoff

Read the latest `handoffs/human-decision-result-*.md` and treat its recorded decisions as the authoritative scope (Decision 1 with its sign-off answers, Decision 2, Decision 3). **Do NOT re-ask the human what to fix.**

## Phase-2.5 remediation notes

Fixes must replace the problem, not add a workaround beside it:

- **A false docs claim** is corrected on the page to match live plugin source. Never change plugin code to make a docs claim true; if the code looks wrong, record it as a finding for the human instead.
- **A surviving `'sage'`-default statement** is rewritten to the shipped truth (default `'classic'`; Sage opts in with `fn () => 'sage'`).
- **Page edits land in the nested `docs-site/` repo.** Edit them there (this sub-phase owns those pages); record the docs-site paths in your handoff so the documentation step writes a docs-site commit message.
- **A register gap** (a routed note still `(open)` at any copy, or a token without a live owner) is fixed in place in `progress/`.

## Validation after fixes

Run and record: `docs-build`, `docs-test`, `docs-type-check` and `docs-check-field-reference` from `config/commands.json`; the stale-default sweep with its positive control; and a monorepo diff-name sweep showing no code change (if any plugin, theme or `src/` file changed, run the full monorepo gate set: `make test`, `make check-pot`, `npm run type-check`, `npm run lint`, `npm run test`, `npm run build:free`, `npm run build:premium`). Lesson `test-failures-never-out-of-scope` (weight 5) applies: every gate must be green.

Do NOT run `git add`, `git commit` or any other state-changing git command in either repo; the orchestrator owns commits.

Output per the review-fix template's Output Format: findings addressed, deferred findings, lesson changes applied, template catalogue changes applied, and validation results.
