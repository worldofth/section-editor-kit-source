# Generator: psl-4-1a — `npm ci` works from a clean clone (an `overrides` entry pins the e2e helpers' `@types/node` peer)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator making `npm ci` succeed from a clean clone of the monorepo, without `--legacy-peer-deps`. Follow `.context/praxis/templates/generator/general.md`: § How to Work (including § Verifying framework specifics: npm's behaviour is read from runs of the installed npm, never memory or a docs page), § Boundaries and § Output Format. The evaluator re-runs everything.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`. Shorthand: `FREE` = `site/web/app/plugins/section-editor-kit`.

## Why this task exists

psl-4-1's generator (`tasks/psl-4-1/handoffs/generator-result-1.md` § Blocker: decision needed) found that `npm ci` exits 1 with `ERESOLVE could not resolve` in the free-only clone **and** on the monorepo's own HEAD `package.json` and `package-lock.json` (npm 11.6.0, node 24.9.0). `@wordpress/e2e-test-utils-playwright@1.45.0` (a devDependency since e2e-1-1, 2026-05-07) declares peer `@types/node@^20.17.10`; the root declares `@types/node@^24.10.1` and the lockfile resolves 24.10.9. Earlier specs worked around it with `--legacy-peer-deps` at least four times (frontend-quality-floor-and-budgets qfb-2-1, frontend-flow-restructure ffr-1-1, and others), so no clean clone has been able to run `npm ci` since May. It blocks psl-4-1 Step 5.7 (the free-only clone check), psl-4-2's reproducibility gate (clone, `npm ci`, build) and psl-4-3's clean-clone README instructions.

**The maker chose the fix (2026-12-01): an `overrides` entry that pins the e2e helpers' `@types/node` peer to the root's own spec, and a regenerated lockfile.** Do not substitute another option (a tracked `.npmrc`, upgrading the e2e helpers, documenting `--legacy-peer-deps`). If the override cannot clear the error under the installed npm, stop and write a `decision: needed` paragraph with the evidence.

## Read first (runtime-read list)

- `tasks/psl-4-1/handoffs/generator-result-1.md` § Blocker (the reproduction and the four options).
- `package.json`: `devDependencies` (`@types/node`, `@wordpress/e2e-test-utils-playwright`), and the absence of an `overrides` key. **It already carries one uncommitted line from psl-4-1** (`"export:source": "node scripts/export-source.mjs"` in `scripts`). Leave that line byte-unchanged; it belongs to psl-4-1's commit. Record `git diff package.json` before you start.
- `package-lock.json` (lockfileVersion 3): every `packages` key that ends in `@types/node` (`jq -r '.packages | keys[] | select(endswith("@types/node"))' package-lock.json`), and the `node_modules/@wordpress/e2e-test-utils-playwright` entry's `peerDependencies`.
- `npm view @wordpress/e2e-test-utils-playwright@1.45.0 peerDependencies --json` (ground truth for the peer range; npm can hang after printing, so give it a timeout, e.g. `timeout 60 npm view …`).
- The working tree also carries psl-4-1's other uncommitted edits and untracked files (`scripts/export-source*`, `release-source/`, `scripts/check-prefix-sweep*`, `scripts/prefix-rename/allowlist.yaml`, `.context/praxis/config/commands.json`, psl-4-1's handoffs). Do not touch any of them.

## What to build

### 1. Reproduce on HEAD first

Make a scratch dir outside the repo (`mktemp -d`), export HEAD into it (`git archive HEAD | tar -x -C <scratchA>`), and run `npm ci --ignore-scripts --dry-run` there. Record the exit (expected 1) and the ERESOLVE lines that name the conflicting peer, written to a log file and read from it.

### 2. The override (`package.json`)

Add a top-level `"overrides"` object scoped to the e2e helpers, pinning their `@types/node` to the root's own spec by reference:

```json
"overrides": {
  "@wordpress/e2e-test-utils-playwright": {
    "@types/node": "$@types/node"
  }
}
```

Place it directly after `devDependencies`, matching the file's indentation and trailing-newline style. The scoped form (not a global `"@types/node"` override) keeps the pin to the one package with the conflict; the `$` reference keeps it in step when the root bumps `@types/node`. Confirm from a run, not from memory, that npm 11.6.0 accepts a `$` reference to a devDependency in this position.

### 3. Regenerate the lockfile

`npm install --package-lock-only --ignore-scripts` (it touches `package-lock.json` only, not `node_modules`). Then `git diff --stat package-lock.json` and the full diff to a file. **Expected: no `version`, `resolved` or `integrity` value changes for any package** (the lock already resolves `@types/node` 24.10.9 at the one location). List every hunk and say what it is. If any package's version, resolved URL or integrity changes, explain why from the diff, and if the change is not forced by the override, stop with `decision: needed`.

### 4. Plain `npm ci` from a clean tree

In a second scratch dir (`<scratchB>`): `git archive HEAD | tar -x -C <scratchB>`, then copy in the working-tree `package.json` and `package-lock.json`. Run `npm ci` with **no** flags (scripts on, as a reader would). Record the exit (expected 0), then `npm ls @types/node` (exit 0, no `invalid`/`ERESOLVE`/`overridden`-conflict line; quote the tree) and `npm ls --all > <log>; echo $?` (record the exit; a non-zero exit from a pre-existing extraneous or missing package is reported with its lines, not hidden).

### 5. The free build is unchanged (lesson `build-input-set-is-what-the-toolchain-reads`)

`package-lock.json` is an input to psl-4-2's reproducibility gate, which compares a build of the export against the published free 1.0.1 release. Prove the change cannot move the free bundle:

- In `<scratchA>` (HEAD's lockfile): `npm ci --legacy-peer-deps` (the old route, labelled as such), then `npm run build:free`.
- In `<scratchB>` (the new lockfile, installed by plain `npm ci` in step 4): `npm run build:free`.
- Compute a tree hash of `FREE/dist/` in each (sha256 over sorted `<sha256>  <relative path>` lines of every file; write each list to a file) and compare. **Expected: identical.** If they differ, `diff` the two lists, find the cause, and stop with `decision: needed` unless the cause is shown to be unrelated to the lockfile (for example a timestamp the build embeds; then prove it with a second build of the same tree).

Also diff `npm ls --all --parseable` (or the installed `node_modules` package list) between the two scratch installs; record whether any installed package differs.

### 6. The monorepo

Run `npm ci` (no flags) in the monorepo so its `node_modules` matches the new lockfile exactly; record the exit. Then `git status --porcelain package-lock.json` must show only your step-3 change (`npm ci` must not rewrite the lockfile).

## Gates you run yourself (sequential, each output to a log first, exit read off the command)

1. `npm run type-check`, `npm run lint`, `npm run test -- --run` (the whole suite; it includes psl-4-1's uncommitted tests, which passed in its run).
2. `npm run build:free`.
3. `npm run check:prefix` (exit 0).
4. `git status --porcelain` and `git diff package.json`: the only changes beyond the state you recorded at the start are the `overrides` block in `package.json` and `package-lock.json`. psl-4-1's `export:source` line is still present and unchanged.
5. Remove both scratch dirs and confirm they are gone.

Use Bash timeouts of at least 900000 ms for each `npm ci` and the test suite.

## Boundaries

- Files you may change: `package.json` (the `overrides` block only), `package-lock.json` (regenerated by npm, never hand-edited), and this task's `handoffs/`.
- Do not touch psl-4-1's uncommitted or untracked files, `.npmrc`, any other dependency version, or the nested repos (`docs-site/`, `marketing-site/` have their own lockfiles and are out of scope).
- Do NOT run `git commit`, `git add`, `git stash`, `git rebase`, `git merge`, `git checkout` or `git restore`. The orchestrator owns all git operations, and it will stage only your `overrides` hunk of `package.json`. No sub-agents.

## Lessons to apply

The task's `lessons` array is `[verify-framework-specifics-against-installed-source, build-input-set-is-what-the-toolchain-reads, out-of-scope-validation, agent-git-discipline]`. Read each detail file. In this task: the peer range comes from `npm view` and the lockfile, and the override's acceptance from a run of npm 11.6.0; the lockfile is a free build input, so the dist hash comparison is the proof the release is unaffected; a failing check is FAILED with a `decision: needed`, never passed with a caveat; no git writes.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`. Open it with bare header lines:

head_npm_ci: <exit; ERESOLVE line>
override: <the block as written>
lockfile_diff: <hunks; any version/resolved/integrity change: none|list>
clean_npm_ci: <exit>; npm_ls_types_node: <exit>
dist_tree_old: <sha256>; dist_tree_new: <sha256>; identical: <yes|no>
monorepo_npm_ci: <exit>
gates: type-check <exit>; lint <exit>; test <exit, totals>; build:free <exit>; check:prefix <exit>

Then the evidence per step, `## Gates`, these lines for the documentation step:

- `For psl-4-1:` one sentence saying Step 5.7's `npm ci` now runs without flags.
- `For psl-4-2:` the dist-hash evidence and that the reproducibility gate's clone uses plain `npm ci`.
- `For psl-4-3:` the README's clean-clone instructions use plain `npm ci`.

A Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`), and Lessons applied, each lesson id verbatim with the concrete step that applied it.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
