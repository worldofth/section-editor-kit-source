# Review-Fix — pds-5-review (Phase 5: Plugin Check gate)

You remediate the approved findings from the Phase 5 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure: parse the report, carry out the approved remediation inline or by creating tasks, and apply the lesson-index and template-catalogue changes inline whatever the code-fix decision was.

- Review report: `.context/praxis/specs/plugin-directory-submission/reviews/phase-5-review.md` (or `phase-5-re-review.md`)
- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Working directory for all commands: `/data/projects/wp-component-editor/`

## Scope is already decided: honour the human-decision handoff

Read the human-decision handoff (the latest `handoffs/human-decision-result-*.md`). Treat the decisions it records as the authoritative scope:

- Decision 1, including the sign-off answers on the AC 6 reading, `composer.json`, third-party vendor findings, A7's wording, WordPress currency, the full-spec review's timing (record-only: never edit `pds-review-full`'s dependencies) and readiness for Phase 6;
- Decision 2;
- Decision 3.

**Do NOT re-ask the human what to fix.**

## Phase-5 remediation notes

Each fix must replace the problem, not add a workaround next to it.

- **A Plugin Check finding, or a false or avoidable annotation.**
  - Fix it in plugin source (`site/web/app/plugins/section-editor-kit/`) or in `packages/sek-core/src/`, never in `build/`.
  - Prefer a fix the tool accepts over an annotation. Lesson `prefer-escaping-fix-over-annotation`.
  - An annotation that stays must name the exact reported sniff, sit on the reported line, and give a reason the code proves. Lesson `phpcs-ignore-on-the-reported-line`.
  - Then re-run `npm run package:free`, `npm run check:package -- --allow-placeholder-urls` and `make plugin-check`, one after the other.
  - Update every `pcp-report.md` section the change touches: § 4–6 for a fix or annotation, § 5 and § 9 after any re-run, and § 8 for an answer on the AC 6 reading (for example rows the maker said must be resolved). Leave its § 3 inventory frozen; record a review-fix addendum instead.
- **A harness defect**, such as a teardown leak, a printed secret, a hardcoded container name, a `sek-core` partition or stub pass that does not count a planted ERROR, or a smoke that cannot fail.
  - Fix `scripts/plugin-check.sh`.
  - Prove teardown from outside after the fix: the database, the user `pcp_harness`, the stock path and Pass K's stub `/tmp/pcp-sek-core-check` are all gone.
  - Re-prove the exit code that the fix touched, using a scratch mutant.
  - Keep `notes.plugin-check` in `commands.json` true.
- **A `composer.json` packaging change** (if the human chose it).
  - Change `scripts/package-free.mjs`, plus `scripts/check-package.mjs` and its test.
  - Run `npm run type-check`, `npm run lint` and `npm run test -- --run scripts/check-package.test.ts`.
  - Re-package, then re-run `check:package` and `make plugin-check`.
  - Never hand-edit `build/`.
  - Update `.context/praxis/diagrams/architecture/release-pipeline.md` if the pipeline's stages changed.
- **An AVL wording change** (if the human chose it). Edit only that row of `spec.md` § Assumption Validation Log. Keep A6 and A7 terminal, following lesson `flip-avl-row-at-validating-phase-not-closure`.
- **A WordPress re-bump, a vendor-package replacement or a hold for named work** (if the human chose it). Take the Task Creation Path for a fractional phase 5.5; do not do any of them inline. Every 5.5 task ends in a documentation step, and the phase ends with its own `pds-5.5-review`, as the template requires. Add that review to the `dependencies` of `pds-6-1` and `pds-6-2`, so Phase 6 cannot start before it passes. A re-bump repeats pds-4-1's procedure, updates `Tested up to` and the `.pot` if the readme changes, and ends with `make plugin-check`.
- **A note closed without evidence.** Find the evidence and record it, or reopen the note in place with the reviewer's reason. The documentation step records the final state.

## Validation after fixes

Run and record each check that applies to what you changed. At minimum:

- `make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium`, then `make test` and `make check-pot`;
- `npm run package:free`, `npm run check:package -- --allow-placeholder-urls` (exit 0; the BYPASSED list is exactly `section-editor-kit.php:31`) and `make plugin-check` (exit 0), one after the other;
- if TypeScript or `scripts/*.mjs` changed: `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run build:free` and `npm run build:premium`;
- if plugin runtime code changed: both Playwright spot-check projects, one after the other, never concurrently, each with its own `--output test-results/pds-5-review-fix/<project>`;
- the teardown proof after every harness run;
- `git status --porcelain`, which must show only your intended edits.

Lesson `test-failures-never-out-of-scope` (weight 5) applies: every gate must be green.

Do NOT run `git add`, `git commit` or any other state-changing git command; the orchestrator owns commits.

Output per the review-fix template's Output Format: findings addressed, deferred findings, lesson changes applied, template catalogue changes applied, and validation results.
