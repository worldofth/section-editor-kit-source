# Task Creation Result: psl-3-5

## Task overview

psl-3-5 moves the free plugin to 1.0.1 (header, `SEKEDITOR_VERSION`, `readme.txt` `Stable tag` and a new changelog entry, `DocsLinksTest.php`) and Pro's minimum free version to 1.0.1 (`SEK requires at least`, `SEK tested up to`, `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION`, `VersionGateTest.php`), per D7 and D2. It also checks `Tested up to` against the current WordPress release, regenerates the `.pot` files and adds the docs-site changelog entry. Pro's own version stays 1.0.0.

## Template catalogue patterns referenced

The generator adapts `generator/general.md`, using `operations/release-free.md` Blocks B and C as the procedure and their fences as the proof, as go-live gl-1-1 did. That way the task and psl-3-6's run of the same blocks cannot disagree. The general.md release-gate exception applies, because a version change can deactivate Pro on a dev site. The evaluator is `evaluator/php-evaluator.md` by the selection rule, with the docs-site gates added under `evaluator/prompt.md`'s Isolated Sub-Package Phase Profile.

## Validations rationale

`[php-test, check-pot, release-free, plugin-check, docs-build, docs-test]`. The first four come from the plan. `docs-build` and `docs-test` were added at authoring, because the task edits `docs-site/src/content/docs/changelog.mdx`. The tokens exist in `commands.json`, and `docs-build` is not the root `build` token, so the evaluator stays the PHP variant.

## Prompt design choices

The edit order comes from lesson `wp-cross-plugin-hook-contract`'s fifth piece: raising both versions means free first, then Pro's minimum, with no dev-site request in between and `wp plugin list` before and after plus one real request. The evaluator repeats those requests, because PHPUnit cannot see a persisted deactivation. The live constant name (`SEKEDITORP_REQUIRES_SEKEDITOR_VERSION`) replaces the spec's older name. `Tested up to` is read from the version-check API at run time with its date. WordPress 7.2 is scheduled for 2026-12-08, so 7.1 is kept until then, with a hand-off note. The changelog must be true in both channels, because the same readme ships in the `wporg` build, so the updater is described as belonging to copies installed from the GitHub release. The entry includes psl-3-4a's sentence, carried by a note.

## Concerns and risks

If WordPress 7.2 is out when this runs, the scratch suite run against it is the riskiest step. The prompt makes it uncommitted and proven clean, and a red suite is a `decision: needed` stop. The changelog wording is maker-facing copy that reaches the release notes at psl-3-6's Block N, where the maker sees it before publishing.

## Revisions after review

Round 1 (`task-creation-review-1.md`; the maker said fix all): H5 literal premium URLs replace the object key path; H7 the conditional WordPress 7.2 check now restores core files, not just the Composer files, and proves it; M3 the `Tested up to` hand-off is addressed to psl-6-4 throughout.

Round 2 (`task-creation-review-2.md`; fix all): R2-L3 the core-version check reads the pin; R2-L4 the Composer files are restored by copy from a scratch backup.

Round 4 (`task-creation-review-4.md`, delta): every round-3 item resolved; no High or Medium open in any Phase 3 task; recommendation APPROVE under the stop rule.

Review rounds: see `task-creation-review-<n>.md` in this folder.
