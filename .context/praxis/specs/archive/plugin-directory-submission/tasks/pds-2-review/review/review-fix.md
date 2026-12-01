# Review-Fix — pds-2-review (Phase 2: First-run install)

You remediate the approved findings from the Phase 2 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure: parse the report, execute the approved remediation inline or via task creation, and apply lesson-index and template-catalogue changes inline regardless of the code-fix decision.

- Review report: `.context/praxis/specs/plugin-directory-submission/reviews/phase-2-review.md` (or `phase-2-re-review.md`)
- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Working directory for all commands: `/data/projects/wp-component-editor/`

## Scope is already decided: honour the human-decision handoff

Read the human-decision handoff (latest `handoffs/human-decision-result-*.md`) and treat its recorded decisions as the authoritative scope. That means Decision 1, including the four sign-off answers (A4 aesthetic, A3 `page.php` path, child themes, docs-site notes), plus Decision 2 and Decision 3. **Do NOT re-ask the human what to fix.**

## Phase-2 remediation notes

Fixes must replace the problem, not add a workaround beside it:

- **A theme write outside `WP_Filesystem`, or a containment gap**: fix it in `StarterInstaller`'s single write/delete path, so every target passes the same containment check. Add a `StarterInstallerTest` case for the escape it allowed, using a throwaway temp theme only. Never point a test at a committed theme.
- **A `renderPage()` contract divergence** (Appendix B): fix `renderPage()` or its private walker to match the theme loops. `render()`, `renderSectionInstance()` and `descendFields()` stay byte-identical. Extend `TemplateTagTest` for the corrected row.
- **A leftover `sage`-default assumption**: fix it at its source (code, docblock or test). A test still relying on the implicit default registers the filter explicitly. Never re-introduce a `sage` default.
- **A demo-scoping leak**: fix the query to filter on marker key **and** value. The two existing importer test files stay unchanged. Add the isolation case to `StarterDemoImporterTest`.
- **An admin-security finding** (nonce, capability, sanitise, escape, redirect): fix it at the boundary, keep or add the handler test for the negative case, and re-run Plugin Check.
- **A4 restyle** (if the human asked): edit only the scoped `sek-starter-` CSS and markup in `FREE/starter/sections/*.php`. Keep every class prefixed and add no theme dependency. Re-run `StarterSourceRenderTest` and the starter browser render with screenshots.
- **Template-only (A3)** (if the human chose it): remove the `page.php` offer from `StarterInstaller::plan()` along with its detection, edit and restore code and their tests (lesson `refactors-replace`: no dormant branch). Remove the checkbox and its strings from the screen, run `make make-pot`, and record the A3 disposition change for the documentation step.
- **A child-theme blocker** (if the human asked): add a `child-theme` blocker code in `plan()` (with `is_child_theme()` or an injected-dir equivalent that is testable), a `Strings` message and a test.
- **A docs-site task** (if the human asked): take the Task Creation Path. Never edit the nested `docs-site/` repo inline from this monorepo step.

## Validation after fixes

Run the full gate set and record each result: `make test` (after `make up SITE=free && make up SITE=premium && make isAccessible`), `make check-pot`, `npm run type-check`, `npm run lint`, `npm run test`, `npm run build:free` and `npm run build:premium`. Run both Playwright spot-check projects sequentially with separate `--output` dirs under `test-results/`. Run Plugin Check Pass S from `pcp-baseline.md` § 2, which must give exactly B004/B005/B043/B044. If an installer, screen, handler or starter-template fix landed, repeat the affected first-run browser steps on `twentytwentyone`. Use the setup and teardown recorded in pds-2-5's evaluator prompt (active theme, permissions and DB counts restored exactly), with absolute screenshot paths (`agent-browser screenshot --full <absolute-path>`). Lesson `test-failures-never-out-of-scope` (weight 5) applies: every gate must be green.

Do NOT run `git add`, `git commit` or any other state-changing git command; the orchestrator owns commits.

Output per the review-fix template's Output Format: findings addressed, deferred findings, lesson changes applied, template catalogue changes applied, and validation results.
