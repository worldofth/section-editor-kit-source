# Task Creation Result: psl-3-4

## Task overview

psl-3-4 has three deliverables. The first is `scripts/build-update-json.mjs`, chained into `release:free` after the `github` check, which writes the `update.json` release asset the updater reads (spec Data Models), validated with a JavaScript port of psl-3-3's validator over the shared fixture. The second is turning on the `github` channel's required updater path in `channelRules`, which psl-3-1 left empty. The third is the `operations/` edits that make the release runbook build, check and publish two channels and two assets: `release-free.md` Blocks F, G, I, N and P and its placeholder table, plus the build-path sweep in `release-pro.md`, `release-wporg-svn.md` and `operations/README.md`.

## Template catalogue patterns referenced

The script follows `generator/node-build-script.md` (disciplines 1, 2 and 4; the throwaway-build and input-set sections do not apply, because the script reads a finished artifact). The chapter edits follow the `operations/README.md` block contract, combined in one task as the plan says. The evaluator adapts `evaluator/prompt.md` (type-check and lint present), with the browser phase stripped. It adds `evaluator/prompt-markdown-only.md` Phase Rb (Runbook-Chapter Checks) on the edited blocks only: `bash -n`, the contract checks and the pipefail sweep, never executing a whole block.

## Validations rationale

`[type-check, lint, test, php-test, release-free]` (the plan's set). `test` runs the fixture parity cases on the JS side, and `php-test` keeps psl-3-3's PHPUnit side green on the same fixture. `release-free` proves the five-step chain. A new `build-update-json` token is added to `commands.json` by the generator, but not listed, because `release:free` runs it.

## Prompt design choices

The load-bearing choice is determinism. psl-3-6's rehearsal compares the `update.json` sha256 with the maker's real run, which can happen on another day, so `last_updated` comes from the committer date of the last commit touching the plugin, never the wall clock. The generated file is validated twice: by the JS port inside the script and by psl-3-3's PHP class inside the container. Block F's sha extraction is called out because "the first `sha256` line" becomes ambiguous with two channels. Every edited block re-enters `unrun_blocks` per the block contract, with `status` unchanged, and psl-3-6's run and documentation remove the letters. The stale archive path in the placeholder table is fixed, with `<LAST_RELEASE_COMMIT>`'s value (`d7d0ab72…`, gl-7-2's `release_commit:`).

Recorded in the manifest: the `requiredPaths` flip moved here from psl-3-3, and the chapter sweep widened to the three other chapters (maker-approved proposal).

## Concerns and risks

The readme-to-HTML converter is small but new. Its output is kses'd by the updater, so a converter gap degrades the "View details" text rather than breaking anything, and its tests cover the markup the readme uses. Block P's live checks cannot run until psl-3-6 publishes, so the evaluator runs them against the local `update.json` as a stand-in and says so.

## Revisions after review

Round 1 (`task-creation-review-1.md`; the maker said fix all): H3 the complete legacy-line list and the three `unzip -Z1` lines; H4 the sweeps corrected for fixed-string semantics; M4 the README Chapters table kept in step with the frontmatter and every stale `specs/go-live/` path fixed.

Round 2 (`task-creation-review-2.md`; fix all): R2-H1 the stale-path sweep scoped to `release-free.md`, with other chapters routed to psl-3-review instead of edited; R2-L9 the anchored legacy-path regex.

Round 3 (`task-creation-review-3.md`; fix all): R3-L2 the `For psl-3-review:` line is in the output list.

Round 4 (`task-creation-review-4.md`, delta): every round-3 item resolved; no High or Medium open in any Phase 3 task; recommendation APPROVE under the stop rule.

Review rounds: see `task-creation-review-<n>.md` in this folder.
