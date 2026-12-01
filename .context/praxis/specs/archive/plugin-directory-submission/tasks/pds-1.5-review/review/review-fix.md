# Review-Fix — pds-1.5-review (Phase 1.5: Bootstrap-globals prefixing)

You remediate the approved findings from the Phase 1.5 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure. Parse the report, execute the approved remediation inline or via task creation, and apply lesson-index and template-catalogue changes inline regardless of the code-fix decision.

- Review report: `.context/praxis/specs/plugin-directory-submission/reviews/phase-1.5-review.md` (or `phase-1.5-re-review.md`)
- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Working directory for all commands: `/data/projects/wp-component-editor/`

## Scope is already decided: honour the human-decision handoff

Read the latest `handoffs/human-decision-result-*.md` and treat its recorded decisions as the authoritative scope (Decision 1 with its sign-off answers, Decision 2, Decision 3). **Do NOT re-ask the human what to fix.**

## Phase-1.5 remediation notes

Fixes must replace the problem, not add a workaround beside it:

- **A surviving reader of an old bootstrap-global name** is updated to the new shape (`sek()`, `sek_extension_registry()`, or a re-instantiated service). Never fix it by re-adding a compatibility global or alias.
- **A hook-registration difference** (dropped, duplicated or re-prioritised) is fixed in `sek_bootstrap()` so the registration matches the pre-refactor set.
- **The theme-facing `sek*` functions** are never renamed, aliased or suppressed here. They stay routed to the wp.org review.
- **A missing home for the theme-facing prefix rationale**, if the human approved a placement, is written as a `COORDINATION-NOTE (open):` token owned by the named task (pds-6-2 or pds-6-3). Record it in your handoff so the documentation step carries it.

## Validation after fixes

Run the full gate set and record each result:

- `make test`, after `make up SITE=free && make up SITE=premium && make isAccessible`, with the runtime-notice check on its log;
- `make check-pot`, `npm run type-check`, `npm run lint`, `npm run test`, `npm run build:free`, `npm run build:premium`;
- the wp-cli `sek()` probe on both sites;
- Plugin Check Pass S from `pcp-baseline.md`.

If a bootstrap fix landed, repeat the affected agent-browser rows with absolute screenshot paths (`agent-browser screenshot --full <absolute-path>`). Lesson `test-failures-never-out-of-scope` (weight 5) applies: every gate must be green.

Do NOT run `git add`, `git commit` or any other state-changing git command; the orchestrator owns commits.

Output per the review-fix template's Output Format: findings addressed, deferred findings, lesson changes applied, template catalogue changes applied, and validation results.
