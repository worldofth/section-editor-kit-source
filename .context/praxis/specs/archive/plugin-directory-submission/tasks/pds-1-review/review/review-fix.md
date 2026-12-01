# Review-Fix — pds-1-review (Phase 1: Compliance cleanup)

You remediate the approved findings from the Phase 1 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure: parse the report, execute the approved remediation inline or via task creation, and apply lesson-index and template-catalogue changes inline regardless of the code-fix decision.

- Review report: `.context/praxis/specs/plugin-directory-submission/reviews/phase-1-review.md` (or `phase-1-re-review.md`)
- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Working directory for all commands: `/data/projects/wp-component-editor/`

## Scope is already decided: honour the human-decision handoff

The scoping decisions were made at the preceding human-decision step. Read the human-decision handoff (latest `handoffs/human-decision-result-*.md`) and treat its recorded decisions as the authoritative scope: Decision 1 (code findings plus any sign-off-point changes, such as a rename task or source-side map cleanup), Decision 2 (lessons), and Decision 3 (template catalogue). **Do NOT re-ask the human what to fix.**

## Phase-1 remediation notes

Fixes must replace the problem, not add a workaround beside it:

- **A Pro mention surviving in the free compiled JS** is removed from the free build: gate it behind the relevant `__FEATURE_*__` compile-time flag, or move the string out of a shared strings object into a module only the gated branch imports. Never hide it at runtime or with CSS. Rebuild both profiles and re-run the four-token sweep plus the premium guard.
- **A CDN font request** is fixed at its enqueue site so it points at the bundled `assets/fonts/fonts.css`. A wrong `@font-face` family name is corrected to match `src/styles/tokens.generated.css`. Font files are only ever re-copied from the pinned Fontsource tarball, never hand-edited.
- **An unjustified or false `phpcs:ignore`** is resolved by making the code compliant (sanitise, escape, prepare). Write a new annotation only when the line is genuinely safe, and then name the reported sniff and the true reason.
- **A sanitisation or escaping error** is fixed at the boundary (`wp_unslash` → sanitiser on input; escaper at the echo site). Every such fix gets or keeps a PHPUnit test covering the negative case where one is practical.
- **A baseline row without an owner** is dispositioned in the review report and carried as a `COORDINATION-NOTE (open)` for the documentation step. Do not edit `pcp-baseline.md`; it is the frozen "before" record.
- **A theme-facing function rename** is never done inline. If the human approved one, take the Task Creation Path (a fractional-phase task with its own sweep), per the review-fix template.

## Validation after fixes

Run the full gate set and record each result: `make test` (after `make up SITE=free && make up SITE=premium && make isAccessible`), `make check-pot`, `npm run type-check`, `npm run lint`, `npm run test`, `npm run build:free`, `npm run build:premium`. Re-run the free-build four-token sweep and the Plugin Check static command from `pcp-baseline.md`. If a font or enqueue fix landed, repeat the affected agent-browser row(s) with absolute screenshot paths (`agent-browser screenshot --full <absolute-path>`). Lesson `test-failures-never-out-of-scope` (weight 5) applies: every gate must be green.

Do NOT run `git add`, `git commit` or any other state-changing git command; the orchestrator owns commits.

Output per the review-fix template's Output Format: findings addressed, deferred findings, lesson changes applied, template catalogue changes applied, and validation results.
