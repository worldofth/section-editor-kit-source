# Predecessor Briefing — e2e-4-1

This file is the canonical-source quoting layer for the `cross-source-schema-parity` discipline. The text below is quoted verbatim from the predecessor artefacts and the current state of the files this task references. Draft the SKILL.md against the quoted text, NOT against your memory of what those files probably look like — the discipline only works if the quoted source is what you read.

If any quoted text below disagrees with what you find when you Read the live file, the live file wins (it has been updated since this briefing was authored). Note the divergence in your handoff.

---

## e2e-1-1 (passed) — predecessor task

The only task this task declares as a dependency is `e2e-1-1`. Its execution outcome shapes what `playwright.config.ts`, `package.json`, and `tests/e2e/` actually contain.

### Files actually produced by e2e-1-1

- `package.json` — devDependencies extended with `@playwright/test`, `@wordpress/e2e-test-utils-playwright`, and `pwtrace`. Lockfile pinned via `package-lock.json`.
- `tests/e2e/{free,premium,shared,fixtures,auth,mu-plugin}/.gitkeep` — empty subdirectories (later phases populated `auth/`, `fixtures/`, `mu-plugin/`, `shared/`).
- `vite.config.ts` — Vitest `exclude` extended with `.claude/parallel-worktrees/**`.
- `playwright.config.ts` — new file at the project root.
- `.gitignore` — extended with `playwright/.auth/` and `tests/e2e/test-results/`.

### Deviations from e2e-1-1 (verbatim quotes — do not paraphrase)

> **Pre-approved deviation: `@playwright/test` instead of `playwright`** — The spec lists `playwright` in its DevDependencies requirement, but the plan deliberately substitutes `@playwright/test` because the architecture (four named projects, `dependencies:` chains, `storageState`) is Playwright Test functionality that ships exclusively in `@playwright/test`. The browser-binary cache at `~/.cache/ms-playwright/` is shared across all three Playwright packages, so spec assumption A1 holds either way. This divergence was approved by the human at task-creation time.
>
> **Additional deviation: `--legacy-peer-deps` required by `@wordpress/e2e-test-utils-playwright`** — `@wordpress/e2e-test-utils-playwright@1.45.0` has a peer dependency on `@types/node@^20.17.10`, but this project uses `@types/node@^24.10.1`. npm's strict dependency resolver rejects the installation without `--legacy-peer-deps`. The flag was required to install cleanly. This is a known upstream packaging issue — the package works with Node 18+ at runtime despite the stale peer dep declaration. The lockfile was written successfully and all three packages are pinned to specific resolved versions.

The first deviation matters for THIS task because the route's CLI examples must invoke `npx playwright test --project=...` against `@playwright/test` (the actual installed package), not against bare `playwright`. The second deviation does not directly affect the route's documented dispatch contract but is worth noting if the route includes a "first-time setup" example mentioning install steps.

---

## Current state — files the route documentation will reference

### `playwright.config.ts` (post-Phase-3 shape)

Top-level keys: `testIgnore`, `use`, `globalSetup`, `globalTeardown`, `projects`.

Project names verbatim (these are the values the route's CLI examples must pass to `--project=`):

- `setup-free`
- `setup-premium`
- `kitchen-sink-free`
- `kitchen-sink-premium`
- `spot-check-free`
- `spot-check-premium`

Lifecycle hooks: `globalSetup: './tests/e2e/shared/global-setup.ts'` and `globalTeardown: './tests/e2e/shared/global-teardown.ts'`.

Read the live `playwright.config.ts` before drafting any text that mentions a project name; the names above must agree byte-for-byte with the live file.

### `package.json` scripts relevant to E2E

| Script | Command |
|--------|---------|
| `build` | `tsc -b && vite build` |
| `build:free` | `WCE_BUILD_PROFILE=build-profiles/free.yaml npm run build` |
| `build:premium` | `WCE_BUILD_PROFILE=build-profiles/premium.yaml npm run build` |
| `test` | `vitest` |

There is NO existing `test:e2e` or `e2e` script in `package.json`. The route's documented invocation is `npx playwright test --project=...` directly. Do not invent a `npm run e2e` script that does not exist; if the route benefits from a script alias, flag it as a deferred follow-up rather than implementing it (Phase 4's task scope is the route documentation, not package.json edits).

### `tests/e2e/` tree (post-Phase-3)

```
tests/e2e/
├── auth/
│   ├── setup-free.setup.ts
│   └── setup-premium.setup.ts
├── fixtures/
│   ├── post-types/
│   │   └── wce_e2e_test.yaml
│   ├── sections/
│   │   ├── kitchen-sink-free.yaml
│   │   └── kitchen-sink-premium.yaml
│   └── views/blocks/
│       └── _test-data-dump.blade.php
├── free/
├── premium/
├── mu-plugin/
│   └── wce-e2e-fixtures.php
└── shared/
    ├── global-setup.ts
    └── global-teardown.ts
```

The route's CLI examples should reference paths under `tests/e2e/` and the project root (where `playwright.config.ts` lives) as appropriate. Do not invent files that don't exist.

### `tests/e2e/shared/global-setup.ts` — what it does

Verifies the Docker sites are accessible (`make isAccessible SITE=free`, `make isAccessible SITE=premium`), copies the mu-plugin from `tests/e2e/mu-plugin/wce-e2e-fixtures.php` to `site/web/app/mu-plugins/wce-e2e-fixtures.php`, sets env vars `WCE_E2E_FIXTURES=1` and `WCE_E2E_FIXTURES_PATH=<absolute path>` on the runner process. Includes try/catch rollback (file deletion) if copy fails, since Playwright does NOT invoke `globalTeardown` after `globalSetup` throws.

### `tests/e2e/shared/global-teardown.ts` — what it does

Unmounts the mu-plugin via `fs.unlinkSync()` (graceful ENOENT handling — warns but does not throw if the file is already gone), then unconditionally clears env vars `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` in a `finally` block to guarantee env-var cleanup even when `unlink` fails. The two env vars and the mount target above are the cleanup-contract surface the route documentation must mention.

### Pre-existing Docker invocations (from `make` targets)

The `Makefile` ships the following multi-site targets (referenced in `tests/e2e/shared/global-setup.ts`):

- `make up SITE=free` / `make up SITE=premium` / `make up-all`
- `make down SITE=free` / `make down SITE=premium` / `make down-all`
- `make isAccessible SITE=free` / `make isAccessible SITE=premium`
- `make test` (runs both PHPUnit suites)

The route may reference these in a "Prerequisites" or "First-time setup" section but should NOT require the user to run them inline before every invocation — `globalSetup` already does the accessibility check. Reference, do not duplicate.

---

## Routes index — current shape and where to add `run-e2e`

`.frameworks/praxis/routes.md` is organised under six H2 groups: Authoring, Execution, Maintenance, Reflection, Diagrams, Bootstrap. The new `run-e2e` route belongs under `## Execution`, parallel to `work-next`. Reasoning: it is a command-execution route (orchestrates a pipeline like `work-next`), not a query/maintenance route or an authoring/reflection route. The Execution group currently has two entries: `create-next-task` and `work-next`.

### Existing Execution-group entry shape (verbatim — work-next entry)

> - [work-next](routes/work-next/SKILL.md) — Executes the next available task from the active spec's pipeline. Primary implementation command. Reads the task index, applies priority logic (retry candidates first, then blocked tasks, then next pending by phase), and dispatches the generator, evaluator, and documentation agents in sequence. Use after create-next-task has authored a phase's prompts, or whenever you want to advance the spec by one task. Trigger phrases: "work next", "run next task", "start working", "continue working", "pick up where we left off".

The new entry must match this shape:

- A bullet `- [run-e2e](routes/run-e2e/SKILL.md)` link
- An em-dashed one-paragraph description starting with a one-line summary, followed by a "Use when" clause, followed by a `Trigger phrases:` clause listing 4–6 distinct phrases.

Do NOT subordinate the new entry under work-next or create-next-task — it is a peer.

---

## SKILL.md frontmatter and role-statement shape

The route's frontmatter mirrors the Execution-group siblings.

### `routes/work-next/SKILL.md` frontmatter (verbatim)

```yaml
---
name: work-next
description: Execute the next available task from the active spec's pipeline. Primary implementation command. Use when the user says "work next", "run next task", "start working", "continue working", "pick up where we left off", "execute the next task", or any variation of wanting to proceed with implementation work on the current spec.
user-invocable: true
argument-hint: <spec-path>
---
```

### `routes/work-next/SKILL.md` opening role statement (verbatim)

> You are the orchestrator for task execution. You run in the main conversation context. You read task pipeline definitions and dispatch each step as a generic subagent via the Task tool. You do not write code, run tests, or modify source files yourself. Your role is to read project state, resolve context for each pipeline step, spawn the right agent at the right time, handle failures with retries, and narrate each step for visibility.

### `routes/create-plan/SKILL.md` frontmatter (verbatim)

```yaml
---
name: create-plan
description: Break down spec into detailed implementation plan with complexity estimates. Use after spec is created, or when the user says "create a plan", "plan the implementation", "break this down", "how should we build this", or wants to go from a specification to a concrete implementation plan with phases, complexity estimates, and codebase pattern references.
argument-hint: <spec-path>
user-invocable: true
model: opus
effort: max
---
```

### Frontmatter fields the new route must include

- `name`: `run-e2e`
- `description`: one-paragraph natural-language summary including trigger phrases (mirror work-next's density and length)
- `user-invocable`: `true`
- `argument-hint`: choose one. Recommended `[suite] [env]` or `<suite> <env>` to mirror the dispatch arguments — the existing routes use `<spec-path>`, so the angle/square choice is per-route. Pick the form that best fits the optionality semantics (square brackets for optional, angles for required) and document it in the SKILL body.

If you choose to add `model:` and `effort:` keys (create-plan does, work-next does not), justify the choice in your handoff. The route runs an orchestration loop, not heavy authoring; a `model:` field is not strictly required.

---

## Recent commit-message style (informational)

The project's recent commits use bracketed task-id prefixes followed by `type - description`:

```
[e2e-3-review]: chore - Mark Phase 3 review passed (post-review-fix), record session-009
[ce]: feat - Wire E2E setup/teardown lifecycle hooks (e2e-3-3)
[e2e-3-2]: feat - Seed test fixtures for E2E suite
[ce]: feat - Add test-only mu-plugin for fixture isolation (e2e-3-1)
[e2e-2-review]: chore - Mark Phase 2 review passed (post-review-fix), record session-005
[ce]: fix - Restore validation gates by installing missing @testing-library/dom peer dep
[e2e-2-1]: feat - Auth setup specs and per-environment storageState wiring
[e2e-1-review]: chore - Phase 1 review APPROVE (post-review-fix) + close-out
[e2e-1-1]: chore - Install Playwright deps and scaffold tests/e2e infrastructure
```

This is informational only — the documentation step composes the commit message; you (the generator) do not.
