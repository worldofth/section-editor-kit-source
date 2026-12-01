# Review-Fix — pds-998-review (Phase 998: Closure fix)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` before your first Bash call.**

You remediate the approved findings from the Phase 998 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure: parse the report, carry out the approved remediation inline or by creating tasks, and apply the lesson-index and template-catalogue changes inline whatever the code-fix decision was.

- Review report: `.context/praxis/specs/plugin-directory-submission/reviews/phase-998-review.md` (or `phase-998-re-review.md`)
- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Working directory for all commands: `/data/projects/wp-component-editor/`

## Scope is already decided: honour the human-decision handoff

Read the human-decision handoff (the latest `handoffs/human-decision-result-*.md`). Treat the decisions it records as the authoritative scope: Decision 1, including the sign-off answers on the closing release baseline and readiness for spec closure; Decision 2; and Decision 3. **Do NOT re-ask the human what to fix.**

## Phase-998 remediation notes

Each fix must replace the problem, not add a workaround next to it (lesson `refactors-replace`).

- **A lost used class.** Restore it deliberately, with an `@source` for the product path that uses it or an `@source inline(…)`. Never widen the scan back to automatic detection or add a non-product path. Re-run the selector diff and record the counts.
- **A missing snapshot input or a stale comment.** Edit `SOURCE_STATUS_PATHS`, its doc and header comments, `notes.package-free` in `.context/praxis/config/commands.json`, and the Vitest lock together, so they agree.
- **`.env` isolation or the env guards.** Keep `envDir: false` build-only. Never print, copy or edit the real root `.env`, and never quote its value. Re-prove all three routes:
  - a throwaway `.env.local` with an invented `VITE_` value, deleted afterwards, leaves the `FREE/dist/assets/*` hashes unchanged;
  - `VITE_<x>=<n> npm run package:free` refuses before building;
  - `VITE_<x>=<n> npm run check:package -- --allow-placeholder-urls` exits 2 without rebuilding.
- **A determinism failure** (the sha moved with an empty product diff). Root-cause which input changed, pin it, and re-prove with a fresh run-time-invented probe in `.context/` and in a nested repo, plus a positive control in `src/`. No probe residue may remain in any repo.
- **pds-final's phases-table rule** (Appendix C). Add to `tasks/pds-final/generator/prompt.md` an instruction to set the Status cell of every row in `spec.md` § Implementation Phases to `complete` or `superseded (<successor>)`: rows 1-5 `complete`, row 6 `superseded (go-live)`, row 998 `complete` (added by this review's documentation step). Add to `tasks/pds-final/evaluator/prompt.md` a check that no row still reads `pending`. Add a line to `tasks/pds-final/handoffs/task-creation-result.md` recording the amendment and its origin (pds-998-review). Do not edit `spec.md`'s table yourself; pds-final owns it. These are `.context/` edits, so the sha check below applies, not a gate re-run. This is the planned remediation for an anticipated finding, so do **not** recommend a re-review for it: the sha check plus pds-final's own evaluator verify it. Recommend a re-review only if review-fix changed runtime or build source.
- **A template or lesson change** (Decisions 2 and 3). Apply it inline. Update `templates/composition-diagram.md` for any template file change, per the review-fix template.
- **Named work before closure** (if the human chose it). Take the Task Creation Path. Phase-998 tasks follow pds-998-1 (`pds-998-2`, …) and end with a re-review (`pds-998-re-review`). Add that re-review to `pds-final`'s `dependencies`, and set `next_task` to the first new task (the documentation step records it).

## Validation after fixes: the closure rule applies

This review re-ran the closure re-proof (Appendix A). Any review-fix change to runtime or build source makes that "green at HEAD" lapse again, and no later review will catch it: `pds-final` is an admin task. Runtime or build source means `src/`, `scripts/package-free.mjs`, `vite.config.ts`, either plugin's `includes/` or anything packaged. A change confined to `scripts/check-package.mjs` (the gate, not the artifact) re-runs Appendix A steps 3-4 plus `npm run test -- --run` instead of the full set. So follow the review-fix template's "Post-closure-audit source changes" rule, **option (a) only**: re-run the full closure re-proof gate set from `tasks/pds-review-full/review/prompt.md` § "Closure re-proof at HEAD", steps 1-12, in order and strictly sequentially, with `--output` dirs under `test-results/pds-998-review-fix/` (removed afterwards). Then re-baseline the ZIP sha256 and state it in your handoff as the new closing release baseline, replacing Appendix A's.

If review-fix changed only `.context/` files (lessons, templates, spec text), no gate re-run is needed. Instead, confirm the free ZIP sha is unchanged with one `npm run package:free` plus `sha256sum`, which is the H1 contract working.

Run each gate one at a time. Never run two of `package:free`, `check:package`, `make plugin-check` or a Playwright project concurrently (lesson `playwright-concurrent-dispatch-shared-docker-race`). Capture exit codes through a logfile and `$?`. Lesson `test-failures-never-out-of-scope` (weight 5) applies: every gate must be green.

Do NOT run `git add`, `git commit` or any other state-changing git command; the orchestrator owns commits (lesson `agent-git-discipline`).

Output per the review-fix template's Output Format: findings addressed, deferred findings, lesson changes applied, template catalogue changes applied, and validation results (including the re-baselined sha if a source change triggered the re-run).

## Reviewer notes (Low)

Reviewer notes (Low, from `handoffs/task-creation-review-3.md`, approved by the maker for delivery as notes rather than another revision round):

- **P3.** Read the checker-only exception as coming after the option-(a) rule, not as overruled by it. A change confined to `scripts/check-package.mjs` and its test (the gate, not the artifact) re-runs Appendix A steps 3-4 plus `npm run type-check`, `npm run lint` and `npm run test -- --run`, because the test file is type-checked and linted. Any other runtime or build source change re-runs the full set.
- **P4.** For the env re-proofs:
  - record `sha256sum site/web/app/plugins/section-editor-kit/dist/assets/*` right after a plain `npm run build:free`, immediately before the `.env.local` probe, and compare with `diff`;
  - prove "exits 2 without rebuilding" by an unchanged `stat -c %Y site/web/app/plugins/section-editor-kit/dist/.vite/manifest.json` across the `check:package` run.
