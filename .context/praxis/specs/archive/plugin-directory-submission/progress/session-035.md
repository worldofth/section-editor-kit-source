# Session 035: pds-998-review (Phase 998 review, Closure fix)

## Summary

The Phase 998 review returned REQUEST_CHANGES (0 Critical, 0 High, 2 Medium, 1 Low), the maker chose "fix all", and the review-fix landed all three items plus the approved lesson and template changes. The full closure re-proof re-ran green and the free ZIP sha256 is unchanged, so the review is recorded `passed`. No re-review is owed. `pds-final` is next.

## Review findings

The review (`reviews/phase-998-review.md`) found pds-998-1's fix for pds-review-full H1 sound: the selector set went from 1,216 to 621 with 595 removed and none added, free and premium CSS are byte-identical, no used class was lost, and the sha equals pds-998-1's S0 and E0 at HEAD `3db284bf`. All twelve closure re-proof steps (Appendix A) were green and both browser screens (Appendix B, run in the review subagent via agent-browser, not `PENDING-MAIN-THREAD`) passed.

| Finding | Severity | Outcome |
|---|---|---|
| M1: the root `.gitignore` and `.ignore` still filter Tailwind's `@source "../src"` walk but were not in `SOURCE_STATUS_PATHS` | Medium | Fixed. Both added to the list (now 15 paths), with a doc-comment reason, header, `src/index.css` comment, `commands.json` note, test and diagram updated. |
| M2: pds-final's prompts lacked the phases-table every-row rule (planned finding) | Medium | Fixed, `.context` only. New generator Step 4 and evaluator Phase S check 5; the pds-final documentation prompt was made consistent. |
| L1: discoverable-but-absent root config files can be watched through git pathspecs | Low | Fixed. New frozen export `DISCOVERABLE_CONFIG_PATHSPECS` (`vite.config.*`, `postcss.config.*`, `.postcssrc*`) joined into the one `git status --porcelain` call; four new Vitest locks. |

## Human decisions

The maker replied verbatim: "code fix all / lessons and templates approve" (`handoffs/human-decision-result-1.md`). Decision 1 was REQUEST_CHANGES with every numbered item fixed, including Low. Decision 2 approved the sharpening of lesson `build-input-set-is-what-the-toolchain-reads` (weight stays 4), no change to `verify-framework-specifics-against-installed-source`, and no new lessons. Decision 3 approved all four Specific Recommendations (node-build-script input-set section, the evaluator diagnostic-swap paragraph, shell-hazards hazard 8, and the create-next-tasks Step R1 negative-claim probe rule).

Sign-off points, as the human-decision handoff recorded them (the reply did not address them individually):

1. Closing release baseline: no objection raised; the reviewer's baseline stands, superseded by review-fix's option-(a) re-run value, which is authoritative. The re-run value is identical.
2. `[pds-998-1 → pds-998-review]` residuals: "fix all" means M1 and L1 are fixed; the module-graph half of residual (2), a gitignored file imported by tracked code (none exists), is accepted as a documented residual.
3. Readiness for spec closure: no further work named; `pds-final` may run once M2 lands and the option-(a) re-proof is green. Both hold.
4. Environment (information): the free dev site TLS certificate expired 2026-10-13 07:47 UTC; the maker is to renew it. No spec change.

No main-thread browser runbook was run, because Appendix B was not `PENDING-MAIN-THREAD`. The two screens passed in the review subagent: `sek-starter-install` loaded `admin-chrome.css` (200) with Bitter applied and zero console errors, and the section edit screen loaded `main-CPn6DZXP.css` (200) with utilities applying inside `.sek-editor`.

## Remediation applied

Build source and tests: `scripts/package-free.mjs` (the two ignore files in `SOURCE_STATUS_PATHS`; `DISCOVERABLE_CONFIG_PATHSPECS`; header and doc comments), `scripts/package-free.test.ts` (11 to 15 locks; the exists case now exempts the pathspecs), and `src/index.css` (comment only). Config and diagram: `.context/praxis/config/commands.json` (`notes.package-free`) and `diagrams/architecture/release-pipeline.md`. Register: the `[pds-998-1 → pds-998-review]` token in `session-034.md:67` was flipped to closed (`phase-998-review`) with the body verbatim. pds-final: `tasks/pds-final/{generator,evaluator,documentation}/prompt.md` and `handoffs/task-creation-result.md`. Lessons: `build-input-set-is-what-the-toolchain-reads` detail file and `lessons/index.yaml` (`total_lessons` stays 96). Templates: `generator/node-build-script.md`, `evaluator/prompt.md`, `shared/shell-hazards.md` (hazard 8, with the hazard-list sync in ten files), `composition-diagram.md`, and `.frameworks/praxis/routes/create-next-tasks/SKILL.md`.

Review-fix also ran behaviour proofs beyond the gates: an end-to-end M1/L1 run (a dirty `.ignore` and two untracked pathspec matches surfaced in the not-from-a-commit warning with the sha unchanged), three mutants of `package-free.mjs` that each failed the new locks, and the three environment routes re-proved with run-time values.

## Deferrals

None. The accepted residual (module-graph half of residual (2)) is documented in the `SOURCE_STATUS_PATHS` doc comment and the diagram's residual sentence. One unprobed question, outside the approved scope and not a finding, is recorded for go-live or a later spec: whether Tailwind's scanner also honours `.git/info/exclude` or a global `core.excludesFile`, which no git snapshot can watch.

## Follow-on tasks suggested

None. Review-fix created no task and opened no sub-phase. The orchestrator's note and the review report both say no re-review is owed: the change adds snapshot paths, a pathspec list and comments, and the full closure re-proof re-ran green with an unchanged sha. M2 owes none either (planned, `.context`-only, verified by pds-final's own evaluator).

## Lessons applied

Review-fix cited no lessons as influencing its approach beyond the one it sharpened. The tasks index entry for `pds-998-review` already lists its prescribed lessons, and none were added.

## Validation

Review-fix ran option (a), the full closure re-proof steps 1-12, strictly sequentially after all edits. Results: `package:free` exit 0 with 411 files, 474 zip entries, Version 1.2.0 and `php -l` 31/31; `check:package -- --allow-placeholder-urls` exit 0 (BYPASSED `placeholder-urls` at `section-editor-kit.php:31` only); `check:package` exit 1 with `placeholder-urls` the only failed rule (go-live gl-1-2); `make plugin-check` exit 0 with `plugin_repo_errors=0`, teardown clean; `make test` free 853 tests with 1 named skip and premium 317 tests; `make check-pot` up to date; type-check, lint and build free and premium exit 0, Vitest 138 files and 2287 tests (2283 plus the 4 new locks), with free and premium `main-CPn6DZXP.css` byte-identical; `check:wporg-assets` fresh (4 PNGs); Playwright free 25 passed with 2 skipped and premium 33 passed; docs-site build, 101 tests, type-check and field-reference check green. The pre-existing PHP notice count is 10, as in Appendix A.

## Closing release baseline

Free ZIP sha256 `2d40bc2761b73107b842c6f0905e931f5a5095422d5351391ec666c01fe61552`, HEAD `3db284bf3a63a06e6676da56c6ba22fdeef0665b` plus review-fix's then-uncommitted edits, 411 files, 474 entries, Version 1.2.0. It equals Appendix A, S0 and E0, because no shipped byte changed. It is recorded for go-live in `follow-up.md` § Process Notes.

## Assumption Validation Log

No AVL row is validated by this phase. A1-A7 read as pds-review-full left them and none was changed: A2, A4 and A6 are Confirmed; A1, A3, A5 and A7 are terminal with closed-with-deferral to `follow-up.md`.

## Implementation Phases table

`spec.md` § Implementation Phases had rows 1-6 and none for Phase 998. This step added row 998 (`Closure fix`, Status `complete`, Depends `999 (pds-review-full)`, Plan `[task](tasks/pds-998-1.md)`) so that pds-final's new evaluator check 5 finds it. No other row was changed; pds-final owns the rest.

## Coordination notes

Sweep at documentation time, as found. The H1 note at `session-033.md:125` reads `(closed: pds-998-1)`, as the review verified. The `[pds-998-1 → pds-998-review]` token at `session-034.md:67` reads closed (`phase-998-review`), flipped by review-fix. The three session-033 closure tokens at `session-033.md:122-124` remain open at session-033 for their external owners (go-live, the future wp.org-submission spec, and the product backlog in `follow-up.md`). They are not re-carried or superseded here, because go-live's plan flips two of them by name at session-033 and `follow-up.md`'s header names that file as where they live. The remaining pattern matches are the marketing-site citation at `spec.md` (now line 185 after the phases-row insert) and prose mentions at `session-011.md:74` and `session-015.md:20`. This session creates no new note.
