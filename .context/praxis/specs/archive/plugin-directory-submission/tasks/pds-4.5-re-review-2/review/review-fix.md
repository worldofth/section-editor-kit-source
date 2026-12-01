# Review-Fix — pds-4.5-re-review-2 (Phase 4.5 second re-review: form-less field types and handle-reference children kept on save)

You remediate the approved findings from the Phase 4.5 second re-review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure. Parse the report, execute the approved remediation inline or via task creation, and apply lesson-index and template-catalogue changes inline regardless of the code-fix decision.

- Review report: `.context/praxis/specs/plugin-directory-submission/reviews/phase-4.5-re-review-2.md`
- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Working directory for all commands: `/data/projects/wp-component-editor/`

## Scope is already decided: honour the human-decision handoff

Read the latest `handoffs/human-decision-result-*.md` and treat its recorded decisions as the authoritative scope (Decision 1 with its sign-off answers, Decision 2, Decision 3). **Do NOT re-ask the human what to fix.**

## Remediation notes

Each fix must replace the problem, not add a workaround beside it (lesson `refactors-replace`):

- **A save-path defect** (a payload shape, depth or key class that still loses data, an editor-only handle that leaks, or a wrong precedence rule): fix it at the boundary pds-4.5-2 and pds-4.5-3 established (`ConfigTransformer::transformFieldEntryToConfig()` for the save, `reconcileFields()` / `reconcileSections()` in `src/lib/sectionsDataLayer.ts` for the client). Add a PHPUnit case (or a Vitest case for the client half) that fails without the fix, and record the reversion proof.
- **A live-behaviour fix:** re-prove it with a live save on the free site under pds-4-3's state bracket (throwaway `twentytwentyone`, starter install, seeded fields of the affected entry class, Save Config, YAML read-back; after Remove demo install run `wp option delete sek_starter_install`; the before and after dumps must be STATE-IDENTICAL). Run `agent-browser open about:blank` as a probe first. If the browser is denied, write the whole bracket as numbered self-contained blocks in `handoffs/review-fix-capture-runbook.md` (absolute paths, no cross-block variables, ending with an empty `## Main-thread output` heading) and mark the item `pending-main-thread`.
- **A docs-site claim about the save:** correct it in the nested `docs-site/` repo and run the four docs gates.
- **A register gap:** fix it in place in `progress/`.
- **Data-loss follow-up tasks:** if a fix goes the Task Creation Path, apply the template's "Data-loss tasks: probe both transform directions and every payload shape" rule to the task context, including its entry-class enumeration and real-client probe method.

## Validation after fixes

Run and record each gate that applies:

- `make test` and `make check-pot`;
- `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run build:free`, `npm run build:premium`;
- if plugin source changed: both Playwright projects, one after the other, never concurrently; then `npm run package:free` and `npm run check:package` (exit 1 on `SEK_DOCS_BASE_URL` only), and `-- --allow-placeholder-urls` (exit 0);
- if docs-site changed: the four docs gates from `docs-site/`;
- `git status --porcelain` and `git -C docs-site status --porcelain`, which must show only your intended edits.

Lesson `test-failures-never-out-of-scope` (weight 5) applies: every gate must be green.

Do NOT run `git add`, `git commit` or any other state-changing git command in either repo; the orchestrator owns commits. List proposed commit messages per repo, each with the `[pds-4.5-re-review-2]` prefix.

Output per the review-fix template's Output Format: findings addressed, deferred findings, lesson changes applied, template catalogue changes applied, and validation results.
