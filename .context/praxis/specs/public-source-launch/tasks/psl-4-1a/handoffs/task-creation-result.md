# Task Creation Result: psl-4-1a

## Task overview

psl-4-1a was inserted on 2026-12-01, during psl-4-1's pipeline, after the maker approved it. It answers the decision psl-4-1's generator raised in iteration 1 (`tasks/psl-4-1/handoffs/generator-result-1.md` § Blocker: decision needed).

In the free-only clone, `npm ci` exits 1 with ERESOLVE. It fails the same way on the monorepo's own HEAD `package.json` and `package-lock.json`. The cause is a peer conflict: `@wordpress/e2e-test-utils-playwright@1.45.0` declares a peer of `@types/node@^20.17.10`, while the root declares `^24.10.1` (the lockfile resolves 24.10.9). The orchestrator confirmed the peer range with `npm view`.

Since May 2026, earlier specs have worked around this conflict with `--legacy-peer-deps`. Those runs include qfb-2-1 and ffr-1-1. The task makes plain `npm ci` work, which unblocks three things:

- psl-4-1 Step 5.7;
- psl-4-2's reproducibility gate;
- psl-4-3's clean-clone README.

## Why a sibling task

The fix changes `package.json` beyond psl-4-1's one script, and it changes `package-lock.json`. Both are outside psl-4-1's boundaries. So it is a sibling task under work-next § Inserted sibling task, not a widening of psl-4-1.

psl-4-1 stays `pending`, with psl-4-1a added as a dependency. Once psl-4-1a passes, psl-4-1's generator runs a second iteration to finish Step 5.7 on a plain `npm ci`. psl-4-review also gains psl-4-1a as a dependency.

## Binding decision

The maker chose option 1 on 2026-12-01: a scoped `overrides` entry (`"@wordpress/e2e-test-utils-playwright": { "@types/node": "$@types/node" }`) and a regenerated lockfile. The other three options were rejected:

| Rejected option | Reason |
|---|---|
| A tracked `.npmrc` with `legacy-peer-deps=true` | Masks every future peer conflict. |
| Upgrading the e2e helpers to 3.x | A two-major-version jump. |
| Passing the flag in psl-4-2 and psl-4-3 | Pushes the flag onto every public reader. |

If the override cannot clear the error, the generator stops with `decision: needed` and does not fall back to another option.

## Validations rationale

The validations are `[type-check, lint, test, build:free, check-prefix]`.

- `package.json` is in `check:prefix`'s domain (Phase 3 Rec 4).
- `build:free` is included because the lockfile is a free build input.

## Prompt design choices

The acceptance checks are all mechanical:

1. **The fix is real.** HEAD still fails in a scratch archive, and the new tree passes plain `npm ci` and `npm ls @types/node`.
2. **No package moved.** The lockfile diff changes no package's `version`, `resolved` or `integrity`.
3. **The free bundle is unchanged.** Two `build:free` dist tree hashes are compared: one built from the old lockfile with `--legacy-peer-deps`, one from the new lockfile with plain `npm ci`. They must be identical. This matters because psl-4-2's reproducibility gate compares against the published free 1.0.1 release (lesson `build-input-set-is-what-the-toolchain-reads`).

## Concerns and risks

- **Shared file.** `package.json` already holds psl-4-1's uncommitted `export:source` line. The generator must leave that line unchanged. The orchestrator stages only the `overrides` hunk, as an index blob constructed from HEAD plus the override, so psl-4-1's line stays unstaged for psl-4-1's own commit.
- **npm 11.6.0 behaviour.** Whether this npm version accepts a `$` reference to a devDependency inside a scoped override is checked by running it, not assumed.

## Review

There were no task-creation review rounds. The task was inserted mid-pipeline for a fix the maker chose, and its acceptance is fully mechanical: exit codes, a lockfile diff and a dist tree hash.
