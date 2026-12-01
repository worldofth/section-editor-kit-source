## Session 1 - 2026-05-07T12:54:15Z

### Task: e2e-1-1 - Install Playwright deps + scaffold tests/e2e tree + Vitest exclude + base playwright.config.ts + gitignore
**Status**: passed
**Complexity**: 2hr

### What was done

The generator installed three devDependencies (`@playwright/test`, `@wordpress/e2e-test-utils-playwright`, and `pwtrace`) and scaffolded the complete Phase 1 infrastructure for the automated E2E test suite. The `tests/e2e/` directory tree was created with six subdirectories (free, premium, shared, fixtures, auth, mu-plugin), each containing a `.gitkeep` placeholder to ensure the empty structure commits before later phases populate it.

Two critical configuration files were created to prevent test-discovery pollution in parallel worktree environments. The `vite.config.ts` file had its `test.exclude` array extended to include `.claude/parallel-worktrees/**` alongside existing node_modules, dist, and context exclusions. Similarly, a new `playwright.config.ts` was created at the project root defining four primary projects (kitchen-sink-free, kitchen-sink-premium, spot-check-free, spot-check-premium) with per-project testDir and baseURL configuration, plus a matching `testIgnore` pattern. The `.gitignore` file was updated with two new entries: `playwright/.auth/` and `tests/e2e/test-results/`.

The npm installation required the `--legacy-peer-deps` flag because `@wordpress/e2e-test-utils-playwright@1.45.0` declares a peer dependency on `@types/node@^20`, but the project uses `@types/node@^24`. This is a known upstream packaging issue; the package functions correctly at runtime. The Chromium browser binary was installed to `~/.cache/ms-playwright/` via `npx playwright install chromium` (version 147.0.7727.15, Playwright v1217).

The generator made a deliberate architectural choice to use `@playwright/test` rather than the bare `playwright` package, as the multi-project configuration with named projects, dependency chains, and storageState is exclusive to the Test framework. This divergence from the spec was pre-approved at task creation time.

### Decisions Made

The decision to use `@playwright/test` over bare `playwright` was driven by architectural requirements for project isolation and configuration chains, which are Test framework features. The `--legacy-peer-deps` flag was accepted as necessary to unblock installation despite the upstream dependency mismatch. Both the Vitest and Playwright configurations were updated together to ensure parallel worktree exclusions protect both test runners, which independently walk the project tree during discovery.

### Validations

The evaluator confirmed that the infrastructure scaffold passes on all structural and configuration fronts:
- Type-check: Pre-existing baseline failures (unrelated to this task's changes)
- Lint: PASS
- Test: Pre-existing baseline failures (unrelated to this task's changes)
- Build: Pre-existing baseline failures (unrelated to this task's changes)
- Phase 2 cross-config verification: PASS (both vite.config.ts and playwright.config.ts contain `.claude/parallel-worktrees/**`)

The mechanical failures in type-check, test, and build stem from a pre-existing missing `@testing-library/dom` peer dependency that breaks `@testing-library/react` imports across 99 test files in the src/ directory. The evaluator stash-tested the baseline commit (37cf861d) and confirmed these identical errors exist prior to any of this task's changes. The generator's diff touches only package.json, package-lock.json, vite.config.ts, playwright.config.ts, the tests/e2e/ tree, and .gitignore — none of which are among the failing test files. This confirms the failures are pre-existing and independent of the Phase 1 scaffold.

### Lessons Applied

**`parallel-mode-debt-vitest-globs`** — This lesson directly influenced two concrete changes in this task:

1. The `vite.config.ts` test.exclude extension: The lesson taught that Vitest independently walks the project tree during test discovery, and the presence of worktrees under `.claude/parallel-worktrees/` can multiply test counts by ~N (where N = active worktrees). Without the exclude, no visible symptom appears when worktrees are absent, but the symptom becomes critical as soon as worktrees are created. Adding `.claude/parallel-worktrees/**` to the exclude array prevents this multiplication.

2. The `playwright.config.ts` testIgnore entry: The same principle applies to Playwright's test discovery. The lesson emphasized that both runners must exclude the same path — adding it to only one would still leave the other vulnerable to discovery pollution. Both configurations were updated together to ensure symmetrical protection.

The generator's handoff correctly named both touchpoints and quoted the exclude/testIgnore lines verbatim, confirming the lesson directly shaped the implementation approach.

### Next action

The Phase 1 infrastructure scaffold is complete. Task e2e-1-2 (wpce/theme_directory filter) is now eligible for execution, as it has no dependencies and its prerequisite Phase 1 foundation is in place.
