# Documentation: psl-4-1a — `npm ci` works from a clean clone (an `overrides` entry pins the e2e helpers' `@types/node` peer)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for task `psl-4-1a` in spec `public-source-launch`. Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch: read the Deviations section of every `handoffs/generator-result-*.md`, and if their union lists any `D{n}` line, follow `.context/praxis/templates/documentation/deviation.md` in full instead.

Spec path: `.context/praxis/specs/public-source-launch`. You do not modify source, run tests, or run state-changing git commands; read-only `git status` and `git diff` are expected. Read every file with the Read tool before editing it.

## Task specifics

- **Session.** The next number is `last_session + 1` from `progress/index.yaml`. Write the `.md` first, then register it.
- **Origin.** This task was inserted during psl-4-1's pipeline (2026-12-01, maker-approved) at the decision psl-4-1's generator raised (`tasks/psl-4-1/handoffs/generator-result-1.md` § Blocker: `npm ci` ERESOLVE on HEAD). The maker chose option 1 (a scoped `overrides` entry). Say so in the session, and note that the conflict had been worked around with `--legacy-peer-deps` in earlier specs since May 2026.
- **What to record.** The HEAD reproduction; the override as written; the lockfile diff (and that no package version, resolved URL or integrity changed, or what did and why); plain `npm ci` and `npm ls @types/node` in a clean tree; the `build:free` dist tree hashes (old lockfile vs new, identical); the monorepo `npm ci` and gates.
- **Lessons.** The task's `lessons` array is `[verify-framework-specifics-against-installed-source, build-input-set-is-what-the-toolchain-reads, out-of-scope-validation, agent-git-discipline]`. Set `lessons_applied` with a one-line evidence pointer each.
- **Status and index.** Set `psl-4-1a` to `passed` or `failed` per `overall_status`. **Do not change psl-4-1's status** (it stays `pending`; its pipeline resumes after this task). On pass, set `next_task: psl-4-1`. `current_phase` stays `4`.
- **AVL (Step 3a).** No row flips here. Record that.
- **Coordination notes (Step 3d).** Run `rg -n 'COORDINATION-NOTE \((open|closed)' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md` and record each note's disposition as found. Emit, each at the start of its line: `[psl-4-1a → psl-4-1]` (Step 5.7's `npm ci` runs without flags; re-run it), `[psl-4-1a → psl-4-2]` (the reproducibility gate's clone uses plain `npm ci`; the dist-hash evidence that the lockfile change does not move the free bundle), `[psl-4-1a → psl-4-3]` (the README's clean-clone instructions use plain `npm ci`). Carry any live `--legacy-peer-deps` instruction the evaluator found as a Low note to the task that owns that file. Re-carry every other open note addressed to a later task, citing its newest token. Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count.
- **Diagrams (Step 4).** The task's `diagrams` array is empty. Record no change.
- **Commit message.** `[psl-4-1a]: fix - Pin the e2e helpers' @types/node peer so npm ci works`.
- **Staging list (read this carefully).** The working tree also holds psl-4-1's uncommitted work, which must NOT be in this commit. Stage: `package.json` **(the `overrides` hunk only; the orchestrator stages it as a constructed index blob, because psl-4-1's uncommitted `export:source` line shares the file)**, `package-lock.json`, the spec's `tasks/index.yaml` and `progress/` files you wrote, and the whole `tasks/psl-4-1a/` directory. Exclude: `scripts/export-source*`, `release-source/`, `scripts/check-prefix-sweep*`, `scripts/prefix-rename/allowlist.yaml`, `.context/praxis/config/commands.json`, and everything under `tasks/psl-4-1/`. Confirm against `git status --porcelain` (excluding `dist/`, `build/`, `node_modules/` and `test-results/`) and list every path you excluded with its owner. Leave `Co-Authored-By` as the literal `{orchestrator will substitute}`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`; your handoff carries the commit message and staging list, and the orchestrator commits.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
