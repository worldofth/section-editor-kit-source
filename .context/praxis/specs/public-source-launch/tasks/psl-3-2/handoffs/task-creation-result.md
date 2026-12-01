# Task Creation Result: psl-3-2

## Task overview

psl-3-2 closes go-live follow-up W-4, folded into this spec by D16. It adds two rules to the free gate. `vendor-tree` judges the free `vendor/` file set and what Composer's loader loads. `inclusion` fails when a PHP file on disk in a shipped directory is missing from the artifact, so an untracked new class can no longer pass the gate, as `SvgPathResolver.php` did at go-live gl-4-6. Both rules run per channel and respect `channelRules`' exclusion of `includes/Updater/` from `wporg`.

## Template catalogue patterns referenced

The generator adapts `generator/node-build-script.md` § Paired Release-Gate Checker Shape. This is a checker-only task, so the build-only items of Acceptance Reasoning are marked not applicable. The reference rule is `check-package-pro.mjs`'s `ruleVendorTree` (gl-2-review M1), which the prompt says to read and never import. Pro's checker is a Pro script that D12 excludes from the public export, and the free checker must run in a checkout with Pro deleted. The maker approved that design in the proposal. The evaluator adapts `evaluator/prompt.md` (type-check and lint present), with the browser phase stripped and the paired-checker audit's unread-class probes added.

## Validations rationale

`[type-check, lint, test, release-free]`, all present in `commands.json`. The test file is TypeScript, and the checker is a linted `.mjs`. `release-free` proves both channels pass the new rules on the real artifacts. `plugin-check` is not included, because no shipped byte changes, and the prompt requires both ZIP sha256s to equal psl-3-1's.

## Prompt design choices

The prompt names three facts where the free vendor tree differs from Pro's: free ships `vendor/bin/yaml-lint`, it vendors the first-party `sek-core` whose classes the authoritative classmap must cover, and it has `files` autoloads. Expected sets are derived from `composer.lock`, never from today's artifact. The inclusion domain is derived from the rule's purpose: every on-disk PHP file under `KEEP_TOP_LEVEL` plus the main file, minus channel exclusions. That is wider than W-4's `includes/` and the plan's `starter/`, and any narrowing needs a reason. The live control is an untracked probe file with a run-time suffix, created and removed with the plugin status proven clean. The accepted gap (an `eval()` in Composer's own files) is stated and probed, as in Pro.

## Concerns and risks

`cleanTree()` in the test file must grow a realistic vendor tree, which touches every existing case that uses it. The prompt asks for edited existing cases to be justified, and the evaluator reads each one. The inclusion rule walks the real plugin directory, so a stray local PHP file on the maker's disk would fail a release. That is intended, and the release runbook's Block A stops on the same condition.

## Revisions after review

Round 1 (`task-creation-review-1.md`; the maker said fix all): L6 the evaluator judges pure-rule mutations through `inspectPackage` and keeps CLI runs for the CLI rules. No other finding named this task.

Round 4 (`task-creation-review-4.md`, delta): every round-3 item resolved; no High or Medium open in any Phase 3 task; recommendation APPROVE under the stop rule.

Review rounds: see `task-creation-review-<n>.md` in this folder.
