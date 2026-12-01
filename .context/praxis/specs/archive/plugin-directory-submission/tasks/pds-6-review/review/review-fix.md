# Review-Fix — pds-6-review (Phase 6: Submission & SVN runbook)

You remediate the approved findings from the Phase 6 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure: parse the report, carry out the approved remediation inline or by creating tasks, and apply the lesson-index and template-catalogue changes inline whatever the code-fix decision was.

- Review report: `.context/praxis/specs/plugin-directory-submission/reviews/phase-6-review.md` (or `phase-6-re-review.md`)
- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Working directory for all commands: `/data/projects/wp-component-editor/`

## Scope is already decided: honour the human-decision handoff

Read the human-decision handoff (the latest `handoffs/human-decision-result-*.md`). Treat the decisions it records as the authoritative scope:

- Decision 1, including the sign-off answers on runbook corrections, the listing screenshots and readiness for the full-spec review;
- Decision 2;
- Decision 3.

**Do NOT re-ask the human what to fix.**

## Phase-6 remediation notes

Each fix must replace the problem, not add a workaround next to it.

- **A runbook error or gap.** Edit `RELEASING-WPORG.md` in place, keeping its block contract: the fixed headings, Block A (Prerequisites) to Block J (Reviewer notes) plus the commit sub-blocks H2 and I2, never renumbered or renamed because other tasks cite them by letter and name; shell blocks start `set -euo pipefail` then `cd` to the repo or to `<SVN_WC>`, with no later `cd` except inside a `( … )` subshell; `svn commit`/`svn cp` only in H2 and I2; pds-6-1-dependent wording (`pds-6-1`, `placeholder-urls`, `allow-placeholder`, `placeholder bypass`) only in Block E; SVN parts name monorepo files by absolute path; gate commands use the `rc=0; cmd > log || rc=$?` shape; `Who`/`Pass`/`Record` lines; `curl -g` for bracketed URLs; `set -euo pipefail`, if-then-exit hard stops, and cited wp.org rules (curl the handbook page; never from memory). Then run `bash -n` on every shell block, and check command parity against `package.json`, the `Makefile` and the scripts.
- **A plugin code finding** (in a sibling's change, or the domain swap). Fix it in source under `site/web/app/plugins/section-editor-kit/` or `packages/sek-core/src/`, never in `build/`. Regenerate the `.pot` if strings changed (`make make-pot`). Re-run `npm run release:free` and `bash scripts/plugin-check.sh`, one after the other. **A code change after the listing does not reach users until the maker releases it**: say so in your output and point at the runbook's Block I (Later releases). Never run `svn`.
- **A broken docs link.** If the plugin names a wrong path, fix the path in `includes/DocsLinks.php` or `readme.txt` and re-curl it. If the docs site lacks the page, that belongs to the docs-site repo: report it for a coordination note, and do not edit `docs-site/`.
- **An `[ms-6-2]` or other note left open without evidence.** Find the evidence and record it, or reopen the note in place with the reviewer's reason. The documentation step records the final state.
- **An AVL row that is not terminal or not true to the evidence.** Edit only that row of `spec.md` § Assumption Validation Log, following lesson `flip-avl-row-at-validating-phase-not-closure`, and cite pds-6-1's or pds-6-3's handoffs.
- **Replacing the listing screenshots, or a hold for named work** (if the human chose it). Take the Task Creation Path for a fractional phase 6.5. Do not do either inline. Each 6.5 task ends in a documentation step, and the phase ends with its own `pds-6.5-review`. Add that review to `pds-review-full`'s `dependencies`. A screenshot retake follows pds-4-3's capture rules (state-bracketed throwaway theme, reduced motion, fixed viewport, absolute `--full` paths, the Bedrock notice suppressed). The SVN `assets/` commit is a step for the maker, written as a runbook block.

## Validation after fixes

Run and record each check that applies to what you changed. At minimum:

- for plugin or packaging changes: `make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium`, then `make test`, `make check-pot`, `npm run release:free` (exit 0) and `bash scripts/plugin-check.sh` (exit 0), one after the other;
- if TypeScript or `scripts/*.mjs` changed: `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run build:free` and `npm run build:premium`;
- if plugin runtime code changed: both Playwright spot-check projects, one after the other, each with its own `--output test-results/pds-6-review-fix/<project>`;
- for runbook edits: `bash -n` per fenced block, on a copy with the placeholders replaced (`sed -E 's/<([A-Z_0-9]+)>/PH_\1/g' <file> | bash -n`), and the inventory command against the reviewer notes;
- `git status --porcelain` (and `git -C marketing-site status --porcelain` if you touched it), which must show only your intended edits.

Lesson `test-failures-never-out-of-scope` (weight 5) applies: every gate must be green.

Do NOT run `git add`, `git commit`, `svn` or any other state-changing version-control command; the orchestrator owns commits, and the maker owns SVN.

Output per the review-fix template's Output Format: findings addressed, deferred findings, lesson changes applied, template catalogue changes applied, and validation results.
