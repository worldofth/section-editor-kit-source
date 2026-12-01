# Generator: e2e-1-1 — Playwright Deps + tests/e2e Scaffold + Vitest Exclude + Playwright Config + Gitignore

You are the generator implementing Phase 1 task `e2e-1-1` for the `automated-e2e-tests` spec. This is a Phase 1 task with no predecessors — you are laying down the infrastructure scaffold every later phase depends on.

## Working Directory

All file operations run against `/data/projects/wp-component-editor/`. Read and modify only files under that root.

## Context to Read Before Writing

1. `.context/praxis/specs/automated-e2e-tests/spec.md` — Infrastructure (Phase 1) requirements and the Architecture Overview's two-suite × two-environment topology.
2. `.context/praxis/specs/automated-e2e-tests/project-plan.md` — Phase 1 (Infrastructure scaffold) is the authoritative breakdown of what files this task touches.
3. `.context/praxis/lessons/parallel-mode-debt-vitest-globs.md` — explains why the Vitest exclude addition is mandatory and what discovery-multiplication symptom it prevents.
4. `vite.config.ts` — the existing Vitest config (line 124 currently reads `exclude: ['**/node_modules/**', '**/dist/**', '.claude/context/**']`). Your edit extends this list.
5. `package.json` — existing devDependencies layout to mirror.
6. `.gitignore` — existing root gitignore (the only file the new gitignored paths are added to, per gitignore-belongs-at-root convention).
7. `.context/praxis/config/commands.json` — canonical Docker site URLs (`wordpress.free.domain`, `wordpress.premium.domain`) the new `playwright.config.ts` projects must align with.

## Deliverable

Produce a working Phase 1 infrastructure scaffold that:

### 1. Adds three devDependencies

Run `npm install --save-dev @playwright/test @wordpress/e2e-test-utils-playwright pwtrace` from the project root. This writes both `package.json` and `package-lock.json`. Pin all three to specific resolved versions in the lockfile. Do not edit `package.json`'s `devDependencies` block by hand — let `npm install` write the entries so the lockfile resolves cleanly.

### 2. Scaffolds `tests/e2e/`

Create six subdirectories: `free/`, `premium/`, `shared/`, `fixtures/`, `auth/`, `mu-plugin/`. Place a `.gitkeep` placeholder file inside each so the empty directory tree commits cleanly before Phases 2–7 populate it. Empty directories without a tracked file are skipped by git, so the placeholders are load-bearing.

### 3. Extends `vite.config.ts:124`'s Vitest `test.exclude` array

Append `'.claude/parallel-worktrees/**'` to the existing array. Preserve the other entries verbatim. The path is mandatory per `parallel-mode-debt-vitest-globs` — without it, Vitest discovers test files inside `.claude/parallel-worktrees/wt-*/` and multiplies the test count ~Nx where N = active worktrees.

### 4. Creates a top-level `playwright.config.ts`

A new file at the project root. Define the four primary projects (`kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`). Each project has:

- `testDir` pointing at `tests/e2e/<env>/` (kitchen-sink and spot-check both read from the same per-env directory; later phases distinguish via filename glob inside that directory)
- `baseURL` resolved from `commands.json` — `https://free.wp-component-editor.dev.tom-hopkins.com` for free, `https://wp-component-editor.dev.tom-hopkins.com` for premium

The shared top-level config also includes `testIgnore: ['**/node_modules/**', '**/dist/**', '.claude/parallel-worktrees/**']`. The third entry is the canonical-source pin shared with `vite.config.ts`.

`storageState`, `dependencies: ['setup-<env>']`, and the two `setup-*` projects are explicitly **out of scope** for this task — Phase 2's `e2e-2-1` fleshes them out. Leave a brief one-line comment in the config noting that Phase 2 will add the setup projects + storageState wiring. A generator that pre-builds Phase 2's setup-* topology will be flagged by the evaluator and iterated.

### 5. Updates `.gitignore`

Append two new entries after the existing `.claude/parallel-worktrees/` line (currently at line 32):

- `playwright/.auth/`
- `tests/e2e/test-results/`

### 6. Installs the Chromium binary into the shared cache

Run `npx playwright install chromium` once after `npm install` completes. This populates `~/.cache/ms-playwright/`, shared with `agent-browser`. Verify with `npx playwright --version`. This is a side-effect step (no file change in the project tree) but it is required for the dev environment — note in your handoff whether the install ran cleanly.

## Planner-Flagged Divergence: `@playwright/test` vs `playwright`

The spec literally says "DevDependencies: `playwright`". The plan deliberately substitutes `@playwright/test` because Playwright **Test** (the test runner with projects, dependencies, storageState, fixtures) ships in `@playwright/test`, while bare `playwright` is just the browser-automation library. The architecture this spec describes — six projects, per-project `dependencies`, storageState — is `@playwright/test` functionality. The browser-binary cache at `~/.cache/ms-playwright/` is shared across all three packages (`playwright`, `@playwright/test`, `playwright-core`), so spec assumption A1 ("Installing Playwright fresh as a sibling of agent-browser shares Chromium binaries via ~/.cache/ms-playwright/") holds either way.

The human approved this divergence at task-creation time. Install `@playwright/test`. Note the divergence in your generator-result handoff under **Deviations** so future readers (and the evaluator's pattern-parity check) see it explicitly.

## Lesson to Apply: `parallel-mode-debt-vitest-globs`

Read the lesson detail file before writing the Vitest and Playwright config edits. The trap: **without the new exclude in BOTH configs**, any worktree present on disk under `.claude/parallel-worktrees/wt-*/` will be walked by either test runner, triggering test-file rediscovery and ~Nx duplication. The symptom is invisible when no worktrees exist — validation passes green even with the exclude omitted, because there is nothing to discover.

In your handoff, record explicitly that you added the exclude to both `vite.config.ts` `test.exclude` AND `playwright.config.ts` `testIgnore`, and **quote both lines verbatim** so the evaluator's grep can confirm without re-reading the files.

## How to Work

Read context files first, in parallel. Then make edits in this order so each step's preconditions hold:

1. `npm install --save-dev @playwright/test @wordpress/e2e-test-utils-playwright pwtrace` (writes both `package.json` and `package-lock.json`).
2. Create the six `.gitkeep` files (one Bash invocation: `mkdir -p tests/e2e/{free,premium,shared,fixtures,auth,mu-plugin} && touch tests/e2e/{free,premium,shared,fixtures,auth,mu-plugin}/.gitkeep`).
3. Edit `vite.config.ts:124` to extend `test.exclude`.
4. Write `playwright.config.ts` at project root.
5. Edit `.gitignore` to append the two new ignore entries.
6. `npx playwright install chromium`.
7. Verify with `npx playwright --version`.

Do not run `npm run type-check`, `npm run lint`, `npm run test`, or `npm run build` yourself — those are the evaluator's job. You may run `npx playwright --version` as the side-effect verification because it is part of your deliverable.

### Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood) or call `rg` directly. Use `-g '*.ext'` for glob filtering (not `--include=`); use `rg -F` for literal-string searches.

### Keep It Minimal

Only make changes directly listed in the Deliverable above. Do not add error-handling helpers, do not refactor the existing Vitest config, do not add comments to lines you did not change.

## Boundaries

- You do not run validation commands — the evaluator does that.
- You do not write progress entries or update the task index — the documentation step does that.
- You do not run git commands that modify state — the orchestrator commits after the pipeline finishes.
- You do not spawn sub-agents.

## Output Format

When you finish, write a summary to `handoffs/generator-result-{iteration}.md` following the format defined in `.context/praxis/templates/handoff/generator-result.md`. Use these exact `### ` headings (the evaluator's lesson-application check and the documentation step's deviation-variant decision both grep against these heading names):

1. `### What was implemented` — concise description of the scaffold.
2. `### Files changed` — list of file paths with brief descriptions of each change. Quote the new `vite.config.ts` `test.exclude` line and the `playwright.config.ts` `testIgnore` line verbatim so the evaluator's grep is satisfied without re-reading the files.
3. `### Deviations` — record the `@playwright/test` vs `playwright` divergence here even though it is pre-approved. If no further deviations occurred, write "None beyond the pre-approved `@playwright/test` substitution noted above"; do not omit the heading.
4. `### Lessons applied` — for `parallel-mode-debt-vitest-globs`, describe how it influenced your decisions (which two configs got the exclude, why both were needed).

After the handoff, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns (failed Edit/Read/Bash calls, retries, CLI discovery loops) — do not describe what you implemented.
