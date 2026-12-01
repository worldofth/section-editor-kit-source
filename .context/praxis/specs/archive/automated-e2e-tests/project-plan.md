# Implementation Plan: Automated End-to-End Tests

**Spec**: `.context/praxis/specs/automated-e2e-tests/spec.md`
**Created**: 2026-05-07T12:54:15Z
**Complexity (whole spec)**: ~50–70hr across 14 tasks in 9 phases (sequential, no parallel in v1)

## Approach

Build an additive Playwright-based end-to-end testing surface that exercises the full PHP→JSON→React→PHP cycle against both the free and premium Docker sites, owned by a new `run-e2e` praxis route. The infrastructure is laid down phase by phase: dependencies and the filter that allows fixture-isolation override land first ([Phase 1](#phase-1-infrastructure-scaffold)); REST-based authentication and the four-project topology second ([Phase 2](#phase-2-auth-setup--project-topology)); the test-only mu-plugin and Blade fixture tree third ([Phase 3](#phase-3-fixture-infrastructure)); the praxis route fourth ([Phase 4](#phase-4-praxis-route-authoring)); the `pwtrace`-backed triage summariser fifth ([Phase 5](#phase-5-triage-summariser)); the spot-check suite sixth ([Phase 6](#phase-6-spot-check-suite-v1)); the kitchen-sink scenario plus a deliberate-regression sanity test seventh ([Phase 7](#phase-7-kitchen-sink-scenario-v1)); documentation/lesson capture eighth ([Phase 8](#phase-8-documentation--lessons-capture)); full-spec review ninth ([Phase 9](#phase-9-full-spec-review)).

We're using `@wordpress/e2e-test-utils-playwright` plus `pwtrace` plus a new `wpce/theme_directory` filter because:
- The `@wordpress/...-playwright` package is the gold-standard Gutenberg-canonical pattern: REST-based admin login is faster and more reliable than UI login, and the bundled `admin`/`editor`/`requestUtils` fixtures match the WordPress idioms the rest of the project already uses.
- `pwtrace` is purpose-built for LLM consumption of Playwright trace.zip artefacts (JSON output, security hardening, trace-format upgrade tracking) — using it avoids duplicating the security and format-tracking work in our own parser.
- A WordPress filter on the free plugin entry, defaulting to `get_template_directory()`, is the cleanest way to make the `.wce.yml` discovery directory overridable without changing production behaviour or polluting the shipping theme — it becomes a documented public API surface that tests gate on via a separate environment variable.

### Alternatives Considered

The spec already enumerates and rejects the four headline alternatives: reusing `agent-browser` as the test runner via subprocess (rejected — CLI translation overhead and protocol coupling), a custom `unzip` + `jq` trace parser (rejected — duplicates `pwtrace`'s security hardening), single-environment feature-flag toggling (rejected — doesn't match how free vs. premium ships), per-plugin `tests/e2e/` directories (rejected — E2E spans both plugins by design), and a child theme for tests (rejected — phantom child theme in production violates the "don't pollute the shipping theme" requirement). See `spec.md` Architecture Overview > Alternatives considered for full reasoning.

A planner-introduced clarification on the spec's stated dependency name: the spec lists `playwright` but the architecture (projects, dependencies, storageState) is Playwright **Test** functionality, which ships in `@playwright/test`. The plan installs `@playwright/test` instead of `playwright`. The browser-binary cache at `~/.cache/ms-playwright/` is shared across `playwright`, `@playwright/test`, and `playwright-core`, so the spec's cache-sharing premise (assumption A1) holds either way. Flag and confirm with the human at Phase 1 task hand-off; revert if the spec's literal-`playwright` choice was deliberate.

## Implementation Phases

### Phase 1: Infrastructure scaffold

**Goal**: Install Playwright Test, scaffold the `tests/e2e/` directory tree, fix the Vitest exclude debt, configure a shell `playwright.config.ts`, and introduce the `wpce/theme_directory` filter — the prerequisites every later phase depends on.
**Complexity**: 4hr
**Dependencies**: None

**Tasks**:

1. **e2e-1-1**: Install `@playwright/test`, `@wordpress/e2e-test-utils-playwright`, and `pwtrace` as devDependencies; scaffold the `tests/e2e/{free,premium,shared,fixtures,auth,mu-plugin}/` tree; add `.claude/parallel-worktrees/**` to the existing `vite.config.ts:124` `test.exclude` list; create top-level `playwright.config.ts` with the four-project topology stub (`kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`) and the same `testIgnore` exclude; update root `.gitignore` to add `playwright/.auth/` and `tests/e2e/test-results/`. Also install Playwright's Chromium binary into the shared cache via `npx playwright install chromium`.
   - Files:
     - `package.json` (add devDependencies; pin to lockfile)
     - `package-lock.json` (regenerated)
     - `vite.config.ts:124` (extend `test.exclude` to include `'.claude/parallel-worktrees/**'`)
     - `playwright.config.ts` (new at project root)
     - `.gitignore:32` (add two new excludes after the existing `.claude/parallel-worktrees/` entry)
     - `tests/e2e/free/.gitkeep`, `tests/e2e/premium/.gitkeep`, `tests/e2e/shared/.gitkeep`, `tests/e2e/fixtures/.gitkeep`, `tests/e2e/auth/.gitkeep`, `tests/e2e/mu-plugin/.gitkeep` (placeholder files so the directory tree commits cleanly before later tasks populate them)
   - Pattern: Follow `vite.config.ts:119-125` for the Vitest test config exclude shape; the new `testIgnore` in `playwright.config.ts` mirrors the same path.
   - Validation: `npm run type-check && npm run lint && npm run test -- && npm run build && npx playwright --version`
   - Generator template: `coding/general.md` -- TypeScript / config / shell scaffold; not React, not a refactor, not a praxis skill.
   - Evaluator template: `evaluator/prompt.md` -- touches `.ts`/`.json`, runs full mechanical suite (type-check, lint, test, build).
   - Context files:
     - `.context/praxis/specs/automated-e2e-tests/spec.md` -- requirements for Phase 1 (Infrastructure section)
     - `vite.config.ts` -- existing Vitest config showing the exclude list to extend
     - `package.json` -- existing devDependencies layout to mirror
     - `.context/praxis/lessons/parallel-mode-debt-vitest-globs.md` -- explains why the new exclude is mandatory and what discovery-multiplication symptom it prevents
     - `.gitignore` -- existing root gitignore, the only file the new gitignored paths should be added to (per gitignore-belongs-at-root convention)
   - Notes: pwtrace requires Node 18+ — verify by running `node --version` ≥ 18. The shared `~/.cache/ms-playwright/` cache is populated by `npx playwright install chromium`; confirm `agent-browser`'s daemon still launches cleanly afterwards (it should, since both rely on the same browser binaries via `playwright-core`).

2. **e2e-1-2**: Add `apply_filters('wpce/theme_directory', get_template_directory())` in the free plugin entry; thread the filtered value through both the `\WCE\ConfigLoader` and `\WCE\ConfigFileManager` constructors at lines 24 and 30 of `wp-component-editor.php`. Default-preserves-behaviour invariant: the filter's default value MUST equal `get_template_directory()` exactly.
   - Files:
     - `site/web/app/plugins/wp-component-editor/wp-component-editor.php:24,30` (update `new \WCE\ConfigLoader(...)` and `new \WCE\ConfigFileManager(...)` instantiations to consume `apply_filters('wpce/theme_directory', get_template_directory())`)
     - `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` (no change expected; verify no regression after invariant check)
   - Pattern: Mirror the WordPress filter convention used elsewhere in this codebase — single arg, default value as second `apply_filters` argument. The duplicate-by-design priority pattern in `wp-component-editor-pro.php:64-105` is unrelated and not relevant here.
   - Validation: `make up && make isAccessible && make test`
   - Generator template: `coding/general.md` -- PHP filter and constructor wiring; not React, not a praxis skill.
   - Evaluator template: `evaluator/php-evaluator.md` -- PHP-only changes; runs the dual-suite `make test` invocation that exercises both free and premium PHPUnit suites.
   - Context files:
     - `.context/praxis/specs/automated-e2e-tests/spec.md` -- Infrastructure / Architecture Overview sections naming the filter
     - `site/web/app/plugins/wp-component-editor/wp-component-editor.php` -- file the filter is added to
     - `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` -- consumer of the filtered value (constructor signature unchanged; only the value passed in changes)
     - `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` -- second consumer (constructor signature unchanged)
     - `.context/praxis/lessons/premium-suite-default-test.md` -- reminder that `make test` MUST run both PHPUnit suites, not just free
   - Notes: Production code paths must show no observable change when no override is registered; the `make test` PHPUnit suite exercises this implicitly via existing `AdminPagesTest` cases that instantiate both classes against the real theme directory. Acceptance criterion A3 from `spec.md` is the formal bar.

**Gotchas**:
- Installing `@playwright/test` rather than `playwright` (the spec literal) is a deliberate planner-flagged divergence — see Approach > Alternatives Considered. Confirm with human before commit.
- `npx playwright install chromium` writes to `~/.cache/ms-playwright/`; in a Docker-bound environment the host user's cache is the right target. Run from the host shell, not inside any container.
- The Vitest exclude addition takes effect only when worktrees exist on disk; absence of worktrees masks the bug (see `parallel-mode-debt-vitest-globs`). Validation should still pass green with no worktrees present.

### Phase 2: Auth setup + project topology

**Goal**: Author REST-based login setup specs for both environments, write per-environment storageState files, and define the four primary Playwright projects with explicit dependencies on the matching setup project.
**Complexity**: 3hr
**Dependencies**: Phase 1

**Tasks**:

1. **e2e-2-1**: Author `tests/e2e/auth/setup-free.setup.ts` and `tests/e2e/auth/setup-premium.setup.ts` using `@wordpress/e2e-test-utils-playwright`'s `RequestUtils.setupRest()`; write per-environment storageState to `playwright/.auth/free.json` and `playwright/.auth/premium.json`; flesh out `playwright.config.ts` to define the six projects (`setup-free`, `setup-premium`, `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`) with per-project `baseURL`, `testDir`, `storageState`, and `dependencies: ['setup-<env>']`. Read `WP_USER` / `WP_PASS` from environment (fallback to the project's standard `admin`/`admin` for local dev as documented in `.context/praxis/config/commands.json:20-21`).
   - Files:
     - `tests/e2e/auth/setup-free.setup.ts` (new)
     - `tests/e2e/auth/setup-premium.setup.ts` (new)
     - `playwright.config.ts` (extend the project list created in e2e-1-1)
   - Pattern: Mirror Gutenberg's canonical setup spec shape (the `@wordpress/e2e-test-utils-playwright` README + Gutenberg's `test/e2e/playwright.config.ts` show the storageState write pattern). `baseURL` resolution comes from `.context/praxis/config/commands.json` (`wordpress.free.domain`, `wordpress.premium.domain`).
   - Validation: `npm run type-check && npm run lint && npm run test -- && npm run build && make up-all && make isAccessible SITE=free && make isAccessible SITE=premium && npx playwright test --project=setup-free && npx playwright test --project=setup-premium`
   - Generator template: `coding/general.md` -- TypeScript Playwright config and setup specs; not a React component.
   - Evaluator template: `evaluator/prompt.md` -- TypeScript changes plus `browser` validation (login produces valid storageState in both Docker sites).
   - Context files:
     - `.context/praxis/specs/automated-e2e-tests/spec.md` -- Auth + Topology requirements
     - `playwright.config.ts` -- skeleton from e2e-1-1
     - `.context/praxis/config/commands.json` -- canonical baseURL, login credentials, and Docker invocations (do not hardcode in TS files; read from env or config)
     - `.context/praxis/lessons/wp-apifetch-parse-false-rejects.md` -- defensive rejection-shape handling discipline (relevant if any setup-spec assertion handles non-2xx REST responses)
   - Notes: storageState files are gitignored (added in e2e-1-1) — never commit them. The `dependencies: ['setup-<env>']` array is what makes Playwright Test run setup before the named project; verify it in the runtime output (`Project setup-free passed before kitchen-sink-free started`).

**Gotchas**:
- Both Docker sites must be up before validation runs (`make up-all`). The premium and free sites listen on different traefik routers (see `docker/premium-site/docker-compose.yml:23-25`, `docker/free-site/docker-compose.yml`), so authentication mechanically isolates per environment.
- `RequestUtils.setupRest()` requires a working REST API endpoint; if `make isAccessible` returns 5xx the setup spec will hang. Validation order matters: site reachability check first, then setup spec.
- WordPress login state is cookie + nonce based; `storageState` captures both. The nonce expires daily — don't write tests that span more than a few hours of clock drift in CI; for local dev this is invisible.

### Phase 3: Fixture infrastructure

**Goal**: Author the test-only mu-plugin, the fixture tree it points at, and the suite-start copy-mount setup script — the three artefacts that make fixture isolation work without polluting the shipping theme.
**Complexity**: 6hr
**Dependencies**: Phase 1

**Tasks**:

1. **e2e-3-1**: Author the test-only mu-plugin `tests/e2e/mu-plugin/wce-e2e-fixtures.php` gated on `getenv('WCE_E2E_FIXTURES') === '1'` (early return otherwise). Inside the gated block: register a `wce_e2e_test` post type with `'public' => false, 'show_in_rest' => true`; add a filter to `wpce/theme_directory` returning `dirname(__FILE__) . '/../fixtures'`; hook `wp_loaded` to call `app('view.finder')->addLocation($fixturesDir . '/views')` on Acorn's `FileViewFinder` (the public method inherited from `Illuminate\View\FileViewFinder`).
   - Files:
     - `tests/e2e/mu-plugin/wce-e2e-fixtures.php` (new — the actual mu-plugin)
   - Pattern: Mirror the mu-plugin shape used by `site/web/app/mu-plugins/bedrock-disallow-indexing/bedrock-disallow-indexing.php` (env-gated guard, single-file mu-plugin, no namespace). The filter shape follows the WordPress filter convention used in `wp-component-editor.php` post-Phase-1.
   - Validation: `make up && make isAccessible && make test` (PHP suite covers no-env-var inert case via existing `AdminPagesTest` invariant; run a manual `make wp eval-file ./tests/e2e/mu-plugin/probe.php` if a smoke probe is added)
   - Generator template: `coding/general.md` -- PHP file, not a praxis skill, not a refactor.
   - Evaluator template: `evaluator/php-evaluator.md` -- PHP-only changes; explicit Docker preflight; verifies inert-without-env-var invariant.
   - Context files:
     - `.context/praxis/specs/automated-e2e-tests/spec.md` -- Fixture Infrastructure requirements
     - `site/web/app/mu-plugins/bedrock-disallow-indexing/bedrock-disallow-indexing.php` -- existing mu-plugin shape to mirror
     - `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (post-Phase-1) -- the filter the mu-plugin overrides
     - `site/web/app/themes/sage/vendor/roots/acorn/src/Roots/Acorn/View/FileViewFinder.php` -- view-finder class with `addLocation` inherited from base
     - `.context/praxis/lessons/fixture-isolation-for-round-trip-tests.md` -- the discipline this entire phase exists to encode
   - Notes: The post type's REST visibility is intentional — kitchen-sink scenarios may need REST access via `RequestUtils`. Acceptance criterion A4 (`mu-plugin loads inert in production environments`) is verified by ensuring `make test` passes with no env var set; this is implicit because PHPUnit runs without `WCE_E2E_FIXTURES`.

2. **e2e-3-2**: Create the fixture tree under `tests/e2e/fixtures/` mirroring production `.wce.yml` shape: `.wce.yml` with single-path keys `sections: sections` and `postTypes: post-types` (the `sections:` value is the directory `ConfigLoader` discovers section YAML configs in, NOT the directory Blade views live in — Blade view roots are registered separately via `addLocation` in the mu-plugin); one starter section YAML per environment under `sections/` (`kitchen-sink-free.yaml`, `kitchen-sink-premium.yaml`); `post-types/wce_e2e_test.yaml` with allowed-section references; the generic `views/blocks/_test-data-dump.blade.php` rendering `<div class="test-data-dump" data-test-data="{{ json_encode($data) }}"></div>` so per-test section templates can `@include` it for assertion-friendly output.
   - Files:
     - `tests/e2e/fixtures/.wce.yml` (new; mirrors `site/web/app/themes/sage/.wce.yml` shape exactly)
     - `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` (new; minimal section with handle `kitchen-sink-free`)
     - `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` (new; same shape, premium-only fields included)
     - `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` (new; allowed_sections referencing the two starter sections)
     - `tests/e2e/fixtures/views/blocks/_test-data-dump.blade.php` (new; the generic data-dump partial)
   - Pattern: Section YAML structure follows the production sections under `site/web/app/themes/sage/resources/views/blocks/*.yaml` (paired with each `.blade.php`). Look at `site/web/app/themes/sage/resources/views/blocks/cta-1.yaml` (and equivalent) for shape.
   - Validation: `npm run type-check && npm run lint && npm run lint:config tests/e2e/fixtures/views/blocks` (extending or invoking the existing `lint-config.js` against the new fixtures directory; if the script doesn't accept the new path, `npm run test --` covers the schema invariant indirectly via `check:schema`)
   - Generator template: `coding/general.md` -- YAML and Blade partials, not React, not a praxis skill.
   - Evaluator template: `evaluator/prompt.md` -- TypeScript-suite checks suffice (lint config validation, schema parity); no PHP test changes.
   - Context files:
     - `.context/praxis/specs/automated-e2e-tests/spec.md` -- Fixture Infrastructure requirements (data-dump template shape, fixtures tree)
     - `site/web/app/themes/sage/.wce.yml` -- shape mirror for fixture `.wce.yml`
     - `site/web/app/themes/sage/resources/views/blocks/cta-1.yaml` (and its blade) -- example real section YAML + blade pair to mirror
     - `scripts/lint-config.js` -- the linter that validates section/post-type YAML shape; ensure the fixture YAML passes
   - Notes: The data-dump template uses `json_encode($data)` rather than `wp_json_encode` because Sage Blade contexts pass through Laravel's view system — both work in WP, but `json_encode` matches the framework convention more closely. Per-test section templates added in Phase 7 will `@include('blocks._test-data-dump', ['data' => $data])`.

3. **e2e-3-3**: Author a TypeScript setup script (`tests/e2e/shared/global-setup.ts`) and matching teardown (`tests/e2e/shared/global-teardown.ts`) that copy-mount `tests/e2e/mu-plugin/wce-e2e-fixtures.php` into the WP `mu-plugins/` directory at suite start (and its symlink path under both Docker sites' shared `site/web/app/mu-plugins/` mount) and remove it at suite teardown. Wire both into `playwright.config.ts` via `globalSetup` / `globalTeardown`. Set `process.env.WCE_E2E_FIXTURES = '1'` at setup time and clear at teardown. The PHP environment-variable propagation happens via the Docker container's already-shared environment block — verify in the setup script that both Docker sites are up before mounting.
   - Files:
     - `tests/e2e/shared/global-setup.ts` (new)
     - `tests/e2e/shared/global-teardown.ts` (new)
     - `playwright.config.ts` (add `globalSetup` + `globalTeardown` keys)
   - Pattern: Playwright globalSetup/globalTeardown shape (single async function default-export accepting `FullConfig`). The mu-plugin copy is `fs.copyFileSync` from the source path to `site/web/app/mu-plugins/wce-e2e-fixtures.php` (the WordPress mu-plugins directory the Docker sites mount).
   - Validation: `npm run type-check && npm run lint && npm run test -- && make up-all && WCE_E2E_FIXTURES=1 npx playwright test --project=setup-free` (verify the mu-plugin appears under `site/web/app/mu-plugins/` during the run and is removed after)
   - Generator template: `coding/general.md` -- TypeScript file-system manipulation script; not React.
   - Evaluator template: `evaluator/prompt.md` -- TypeScript changes plus `browser` validation (verify lifecycle and cleanup).
   - Context files:
     - `.context/praxis/specs/automated-e2e-tests/spec.md` -- Fixture Infrastructure setup-script requirements
     - `playwright.config.ts` (post-Phase-2) -- to extend with globalSetup/globalTeardown
     - `tests/e2e/mu-plugin/wce-e2e-fixtures.php` -- the file being copy-mounted (post-e2e-3-1)
     - `Makefile:109-115` -- the `make up-all` target that brings both sites up
     - `.context/praxis/lessons/fixture-isolation-for-round-trip-tests.md` -- discipline reminder: never leave the mu-plugin in `mu-plugins/` after a test run
   - Notes: The teardown MUST run even if the suite crashes — Playwright will fire it on `process.exit` registration as long as Node terminates cleanly. For unexpected crashes (SIGKILL), the AI cleanup contract from Phase 4's route handles `git status` inspection and removal.

**Gotchas**:
- `app('view.finder')` requires Acorn's view bindings to be registered before `wp_loaded` — they are, because Sage's `ThemeServiceProvider` boots earlier. The `wp_loaded` hook is the safe re-entry point per spec.
- The mu-plugin's `WCE_E2E_FIXTURES` gate must use `getenv()` not `$_ENV` — Docker's PHP-FPM doesn't always populate `$_ENV` reliably.
- `_test-data-dump.blade.php`'s leading underscore matters: Blade convention treats leading-underscore views as partials — they're not registered as a top-level template path, only as `@include` targets.

### Phase 4: Praxis route authoring

**Goal**: Author the `run-e2e` route prompt that the praxis pipeline invokes, plus register it in the routes index, so subsequent phases can dispatch the suite from any task or phase boundary.
**Complexity**: 3hr
**Dependencies**: Phase 1

**Tasks**:

1. **e2e-4-1**: Author `.frameworks/praxis/routes/run-e2e/SKILL.md` documenting: the dispatch arguments (suite: `kitchen-sink|spot-check|all`; env: `free|premium|both`); the seven-section summariser report shape (header, failed step, recent actions, console, network, screenshots, DOM snippet); the scope-change-vs-regression heuristic (compare failing assertion against active spec/task scope when present; escalate to human if heuristic cannot decide); the cleanup contract (the `tests-never-commit` invariant; AI git-state inspection on crash). Register the route in `.frameworks/praxis/routes.md` under a new "Testing" group (or under "Maintenance" if the heading is reused).
   - Files:
     - `.frameworks/praxis/routes/run-e2e/SKILL.md` (new)
     - `.frameworks/praxis/routes.md` (extend with the new route entry)
   - Pattern: Mirror `.frameworks/praxis/routes/work-next/SKILL.md` for skill-shape (YAML frontmatter, top-level Goal/Process/Output sections, Communication Style reference). Use `.frameworks/praxis/routes/create-plan/SKILL.md` (the route currently being executed) as a YAML frontmatter shape reference.
   - Validation: `npm run type-check && npm run lint` (markdown-only; lint runs only on TS/JS via eslint config, so pass-through. No mechanical test exists for SKILL.md content beyond manual structural review.)
   - Generator template: `generator/skill-implementation.md` -- task creates a praxis route SKILL.md; this template's prompt-structure-and-self-containment guidance applies directly.
   - Evaluator template: `evaluator/prompt-markdown-only.md` -- markdown-only deliverable with `validations: []`; runs Structural / Pattern-Parity / Portability Grep / Qualitative review and the Two-Pass Acceptance Audit (because `acceptance-criteria` is prescribed for this phase).
   - Context files:
     - `.context/praxis/specs/automated-e2e-tests/spec.md` -- Praxis Route requirements (Phase 4)
     - `.frameworks/praxis/routes.md` -- existing routes index for placement and shape
     - `.frameworks/praxis/routes/work-next/SKILL.md` -- shape and frontmatter mirror
     - `.frameworks/praxis/routes/create-plan/SKILL.md` -- shape mirror, Process / Output Files structure
     - `.frameworks/praxis/references/communication-style.md` -- communication style the route's prose must follow
   - Notes: The dispatch contract must enumerate exact CLI commands (`npx playwright test --project=...`) so a fresh agent invoking the route does not have to derive them. The route must NOT include a Phase 5 implementation hook (the actual `pwtrace` wrapper); it documents the contract only. Validations array is `[]`.

**Gotchas**:
- The route file lives under `.frameworks/praxis/routes/run-e2e/SKILL.md` (singular path) per the praxis routing protocol in `.frameworks/README.md:23` — the registry expects each route as a self-contained subdirectory.
- The route's CLI examples should reference the actual project's `npm` / `npx` commands — do NOT propagate test framework-internal terms like `Playwright Test` as if they were generic synonyms.

### Phase 5: Triage summariser

**Goal**: Implement the `pwtrace` shell wrapper, its committed failing-trace fixture for validation, and update the route prompt to integrate the wrapper and the scope-change-vs-regression heuristic into its dispatch flow.
**Complexity**: 5hr
**Dependencies**: Phase 4

**Tasks**:

1. **e2e-5-1**: Implement `tests/e2e/shared/triage-summariser.ts` as a Node module shelling to `pwtrace summary|show|step --format json` to compose the seven-section report from a `trace.zip` path; commit a known-failing trace under `tests/e2e/shared/fixtures/sample-failure.zip` (~50–200 KB; record from a deliberately-failing assertion); add Vitest tests that feed the fixture trace and assert the report shape (all seven keys present, expected types, screenshot refs resolvable).
   - Files:
     - `tests/e2e/shared/triage-summariser.ts` (new — shell wrapper + report composition logic)
     - `tests/e2e/shared/triage-summariser.test.ts` (new — Vitest tests asserting report shape)
     - `tests/e2e/shared/fixtures/sample-failure.zip` (new — committed failing trace, ~tens of KB)
   - Pattern: TypeScript module exporting an async `summarise(tracePath: string): Promise<TriageReport>` function. Use Node's `child_process.execFile` (not `exec`) to invoke `pwtrace`. Schema for `TriageReport` exported as a named TypeScript interface so consumers (route invocations) can typecheck output.
   - Validation: `npm run type-check && npm run lint && npm run test -- tests/e2e/shared/triage-summariser.test.ts && npm run build`
   - Generator template: `coding/general.md` -- TypeScript utility module + Vitest tests; not React, not a praxis skill.
   - Evaluator template: `evaluator/prompt.md` -- TypeScript changes; runs full mechanical suite.
   - Context files:
     - `.context/praxis/specs/automated-e2e-tests/spec.md` -- Triage Summariser requirements (Phase 5; seven-section shape detail in Data Models section)
     - `.frameworks/praxis/routes/run-e2e/SKILL.md` (post-Phase-4) -- the route prompt the summariser is integrated into (Phase 5 task 2)
     - `src/test/setup.ts` -- existing Vitest setup hooks the new tests must coexist with
     - `package.json` -- existing `npm run test` invocation pattern
   - Notes: `pwtrace` is invoked as a subprocess — verify it resolves from PATH (added by Phase 1 install). Avoid shell-injection: never construct command strings via concatenation; pass `tracePath` as an args array. Acceptance criterion ("triage summariser produces the seven-section report within five seconds of trace.zip availability") is exercised by the Vitest test asserting `Date.now()` delta < 5000ms.

2. **e2e-5-2**: Update `.frameworks/praxis/routes/run-e2e/SKILL.md` to integrate the `triage-summariser.ts` invocation into the dispatch flow (after `npx playwright test` exits with non-zero, the route reads `test-results/.../trace.zip`, calls the summariser, composes the fix-actionable report); add the scope-change-vs-regression heuristic content (compare failing assertion against active spec/task scope when route invoked from a task context; escalate to human if heuristic cannot decide).
   - Files:
     - `.frameworks/praxis/routes/run-e2e/SKILL.md` (extend Process and Output sections with summariser hook + heuristic prose)
   - Pattern: Mirror prose-style for heuristic-decision-with-escalation from `.frameworks/praxis/routes/work-next/SKILL.md` (its priority-logic section names the heuristic, the escalation path, and what evidence triggers each branch).
   - Validation: `npm run type-check && npm run lint` (no mechanical check beyond markdown structural review)
   - Generator template: `generator/skill-implementation.md` -- skill update; predecessor-output runtime-read discipline applies (the generator must runtime-read e2e-5-1's emitted handoff to align summariser interface contracts with the route's documented dispatch flow).
   - Evaluator template: `evaluator/prompt-markdown-only.md` -- markdown-only with `validations: []`.
   - Context files:
     - `.context/praxis/specs/automated-e2e-tests/spec.md` -- Triage Summariser scope-change-vs-regression heuristic detail
     - `.frameworks/praxis/routes/run-e2e/SKILL.md` (post-e2e-4-1) -- file being updated
     - `tests/e2e/shared/triage-summariser.ts` (post-e2e-5-1) -- the actual implementation the route prompt links to
     - `.context/praxis/lessons/handoff-runtime-read.md` -- runtime-read of predecessor's handoff for line-pointer accuracy
   - Notes: The heuristic prose must give concrete examples of the two branches (intentional spec change → pass; genuine regression → fail) so a fresh agent invoking the route can discriminate without re-deriving the rubric. Acceptance criterion A8 (assumption-validation log) tracks whether prompt-level heuristics suffice.

**Gotchas**:
- `pwtrace`'s output schema may shift between versions; pin the devDep version in package.json and add a comment in the wrapper noting the pinned version. If the schema shifts on upgrade, the Vitest test catches it.
- The committed failing trace fixture must be deterministic — record once, commit, never overwrite. Storing under `shared/fixtures/` (gitignored is a separate path; this fixture IS committed to history) keeps it stable across clones.
- The seven-section report shape includes `screenshots` as references (paths or base64); committing the trace fixture commits the screenshots inside it. Verify the trace fixture doesn't contain credentials, tokens, or PII.

### Phase 6: Spot-check suite v1

**Goal**: Author 4–6 surgical spot-checks across free + premium that pin contracts the historical failures revealed (config-editor save round-trip on both environments, premium-only live preview, clipboard between pages).
**Complexity**: 6hr
**Dependencies**: Phase 2, Phase 3, Phase 5

**Tasks**:

1. **e2e-6-1**: Author 4–6 independent spot-check specs distributed across `tests/e2e/free/` and `tests/e2e/premium/`. Initial set per spec:
   - `tests/e2e/free/spot-check-section-yaml-save.spec.ts`: config-editor saves valid section YAML when section is created and saved; multi-layer assertion (UI Save click → on-disk YAML valid → re-read produces same fields).
   - `tests/e2e/premium/spot-check-section-yaml-save.spec.ts`: same as free but premium build; premium-only fields preserved through round-trip.
   - `tests/e2e/free/spot-check-post-type-yaml-save.spec.ts`: config-editor saves valid post-type YAML when content type is created and saved (multi-layer: UI → on-disk YAML).
   - `tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts`: same as free; premium build.
   - `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts`: live preview emits fragment update on field change (premium-only feature; `__FEATURE_LIVE_PREVIEW__` is true on premium).
   - `tests/e2e/free/spot-check-clipboard-between-pages.spec.ts`: clipboard copy between pages persists section data correctly.
   Each spec is independent (no `describe.serial`); each is parallel-safe within its project.
   - Files:
     - `tests/e2e/free/spot-check-section-yaml-save.spec.ts` (new)
     - `tests/e2e/premium/spot-check-section-yaml-save.spec.ts` (new)
     - `tests/e2e/free/spot-check-post-type-yaml-save.spec.ts` (new)
     - `tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts` (new)
     - `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` (new)
     - `tests/e2e/free/spot-check-clipboard-between-pages.spec.ts` (new)
   - Pattern: Playwright Test specs using `@wordpress/e2e-test-utils-playwright`'s `admin` fixture for navigation + `requestUtils` for direct REST. Reference shape from Gutenberg's `test/e2e/specs/`. Each spec uses the per-project `storageState` from Phase 2 — no per-test login.
   - Validation: `npm run type-check && npm run lint && npm run test -- && npm run build && make up-all && npm run build:free && npm run build:premium && npx playwright test --project=spot-check-free && npx playwright test --project=spot-check-premium`
   - Generator template: `coding/general.md` -- TypeScript Playwright specs; not React, not praxis.
   - Evaluator template: `evaluator/prompt.md` -- TypeScript changes plus `browser` validation (run all spot-checks green).
   - Context files:
     - `.context/praxis/specs/automated-e2e-tests/spec.md` -- Spot-Check Suite v1 requirements
     - `tests/e2e/auth/setup-free.setup.ts`, `tests/e2e/auth/setup-premium.setup.ts` (post-Phase-2) -- the storageState writers each spec depends on
     - `tests/e2e/fixtures/.wce.yml`, `tests/e2e/fixtures/sections/kitchen-sink-free.yaml`, `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` (post-e2e-3-2) -- fixtures the specs author against
     - `.context/praxis/lessons/fixture-isolation-for-round-trip-tests.md` -- save-path scenarios MUST clone or use throwaway paths; never write to a shipped fixture
     - `.context/praxis/lessons/data-layer-context-flow.md` -- the regression pattern the spot-checks are pinning
     - `.context/praxis/lessons/wp-apifetch-parse-false-rejects.md` -- if any spec reads non-2xx REST responses, the rejection-shape discipline applies
     - `vite.config.ts:62` -- `__FEATURE_LIVE_PREVIEW__` flag confirming premium-only premise for the live-preview spot-check
   - Notes: Acceptance criterion ("spot-check suite runs in under two minutes per environment") implies parallel execution within each project — verify via Playwright's `--workers` default. Each spec runs under 30s; six specs at ~30s with parallel-2 ≈ 90s.

**Gotchas**:
- The premium-only live-preview spot-check must NOT run against the free build — the project topology (`spot-check-free` vs `spot-check-premium`) ensures this, but the spec file's location under `tests/e2e/premium/` is what makes it project-resolved. Don't put cross-environment tests under `tests/e2e/shared/`.
- Spot-checks are independent — each must clean up its own fixture state via `requestUtils` REST teardown, not rely on suite-level cleanup.
- Multi-layer assertions: UI action (Page Object Model preferred) → on-disk YAML (`fs.readFileSync` against `site/web/app/themes/sage/resources/views/blocks/<handle>.yaml`) → optional stored meta (via `requestUtils` REST `GET /wp-json/wp/v2/...`). Each layer is a separate Playwright `expect()`.

### Phase 7: Kitchen-sink scenario v1

**Goal**: Author the long sequential-coupled scenario covering the full PHP→JSON→React→PHP cycle, run it green against both environments, and confirm the suite catches a deliberately introduced regression.
**Complexity**: 16hr (largest single phase; possible split inline below)
**Dependencies**: Phase 2, Phase 3, Phase 5

**Tasks**:

1. **e2e-7-1**: Author the kitchen-sink scenario across six `describe.serial` chains in `tests/e2e/free/kitchen-sink.spec.ts` and `tests/e2e/premium/kitchen-sink.spec.ts` (some chains free-only, some premium-only, most cross-environment). Use `test.describe.configure({ mode: 'serial' })` per chain. Multi-layer assertions throughout (UI-driven action → on-disk YAML → stored post meta → rendered HTML via fixture data-dump template):
   - Chain 1 (Section authoring): create kitchen-sink-free + kitchen-sink-premium sections via config editor; verify YAML output on disk.
   - Chain 2 (Post-type authoring): create the test post-type via config editor; generate section templates from the data-dump base.
   - Chain 3 (Page authoring with live preview): create page using test post type; edit fields; verify live preview reflects edits.
   - Chain 4 (Publish + render): publish page; verify all data saved to post meta; verify rendered HTML matches stored data via data-dump templates.
   - Chain 5 (Global section creation + reference): create single + multi-section globals; add to test page; verify live preview and rendered output.
   - Chain 6 (Clipboard variants): copy block page-to-page, page-to-global, global-to-page-as-section.
   Run green against both environments before handoff.
   - Files:
     - `tests/e2e/free/kitchen-sink.spec.ts` (new — chains where the scenario runs in the free build)
     - `tests/e2e/premium/kitchen-sink.spec.ts` (new — chains where the scenario runs in the premium build)
     - `tests/e2e/fixtures/views/blocks/kitchen-sink-free.blade.php` (new — section template `@include`-ing data-dump partial)
     - `tests/e2e/fixtures/views/blocks/kitchen-sink-premium.blade.php` (new — premium variant)
   - Pattern: Page Object Model split into helpers under `tests/e2e/shared/pages/` (e.g., `ConfigEditorPage.ts`, `PostEditorPage.ts`) so the kitchen-sink spec stays readable and the spot-check suite can reuse them. Multi-layer assertion shape proven in Phase 6 carries forward.
   - Validation: `npm run type-check && npm run lint && npm run test -- && npm run build && npm run build:free && npm run build:premium && make up-all && npx playwright test --project=kitchen-sink-free && npx playwright test --project=kitchen-sink-premium`
   - Generator template: `coding/general.md` -- TypeScript Playwright specs at scale; not React, not praxis.
   - Evaluator template: `evaluator/prompt.md` -- TypeScript changes plus extended `browser` validation (kitchen-sink runs to completion against both environments inside ten minutes wall-clock per spec acceptance criterion).
   - Context files:
     - `.context/praxis/specs/automated-e2e-tests/spec.md` -- Kitchen-Sink Scenario v1 chain breakdown
     - `tests/e2e/free/spot-check-*.spec.ts` (post-Phase-6) -- shape mirror; the kitchen-sink reuses spot-check primitives via shared Page Objects
     - `tests/e2e/fixtures/views/blocks/_test-data-dump.blade.php` (post-e2e-3-2) -- the partial each section template `@include`s
     - `.context/praxis/lessons/data-layer-context-flow.md` -- the regression pattern the kitchen-sink IS designed to catch
     - `.context/praxis/lessons/fixture-isolation-for-round-trip-tests.md` -- discipline for any save-path actions
     - `.context/praxis/lessons/wp-apifetch-parse-false-rejects.md` -- rejection-shape discipline for any REST-via-fetch hooks
     - `.context/praxis/lessons/browser-crash-fallback-via-analysis.md` -- crash-fallback procedure if a chain step fails on a fixture-related crash
   - Notes: Acceptance criterion ("full kitchen-sink runs to completion against both free and premium environments inside ten minutes total wall-clock") shapes split decisions — if any single chain blows past its budget the chain splits at a natural reset point per spec assumption A7. The per-spec test count is ~12 per chain × 6 chains ≈ 70 test steps total; each step ~5–10s gives a 6–12 minute envelope per environment.

2. **e2e-7-2**: Deliberate-regression sanity test — introduce a known PHP-WP-React-PHP cycle regression on a throwaway branch (e.g., revert one of the Phase-7 / Phase-8 fix-wave commits cited in spec.md problem statement), run the kitchen-sink, verify it catches the regression within one run, document outcome in `tests/e2e/shared/regression-test-evidence.md`, restore the file. Deliverable is the markdown notes; the regression revert is staged-and-restored, never committed.
   - Files:
     - `tests/e2e/shared/regression-test-evidence.md` (new — auditor markdown findings: header, regression description, kitchen-sink output, verification verdict, restoration confirmation)
   - Pattern: Audit-shape task with no-fix discipline (`generator/audit.md` family). Restore-mutating-fixtures-before-handoff requirement is load-bearing (see `cef-7-3` lesson).
   - Validation: `npm run type-check && npm run lint && make up-all && WCE_E2E_FIXTURES=1 npx playwright test --project=kitchen-sink-free` (verify red after regression introduced; restore; verify green again)
   - Generator template: `generator/audit.md` -- pure-audit deliverable (single markdown findings document); the no-fix discipline is operationally important here.
   - Evaluator template: `evaluator/prompt.md` -- the deliverable is markdown but the validation involves running Playwright; mechanical-suite verification of post-handoff git-clean state is mandatory.
   - Context files:
     - `.context/praxis/specs/automated-e2e-tests/spec.md` -- Kitchen-Sink deliberate-regression sanity test requirement (Phase 7 last paragraph; acceptance criterion explicit)
     - `tests/e2e/premium/kitchen-sink.spec.ts` (post-e2e-7-1) -- the suite being verified
     - `.context/praxis/lessons/fixture-isolation-for-round-trip-tests.md` -- restore discipline; the regression revert MUST be backed out before handoff
     - `.context/praxis/lessons/browser-crash-fallback-via-analysis.md` -- if the kitchen-sink hits a crash mid-regression-test, the fallback procedure applies
     - `git log --oneline | grep -E '(pa-8\.5-2|pa-9-2|pa-9\.5-5|cef-)'` -- candidate commits whose regressions the kitchen-sink should catch
   - Notes: Acceptance criterion ("a deliberately introduced PHP-WP-React-PHP cycle regression is caught by the kitchen-sink within one run") is the bar this task validates — and the regression must be a genuine cross-cycle regression, not a unit-test-detectable bug. Pick a regression from `pa-8.5-2`, `pa-9-2`, `cef-5-3`, `pa-9.5-5`, or one of the Phase-7 / Phase-8 reconciliation fixes.

**Gotchas**:
- The kitchen-sink's serial chains must use `test.describe.configure({ mode: 'serial' })` (not `test.describe.serial`) — the latter is the Playwright Test idiom for parent-grouping serial; the configure form is what scopes correctly inside parallel projects.
- Acceptance criterion ("no fixture modification leaks into the shipping theme") is verified by `git diff site/web/app/themes/` returning empty after a test run. Add this check to the global teardown of Phase 3 if it isn't already; e2e-7-2's restore step exercises this directly.
- Live-preview chain runs against premium only; the matching free-build branch can either skip the chain via `test.skip()` keyed on `process.env.WCE_BUILD_PROFILE`, or simply not author the chain in `kitchen-sink.spec.ts` under `tests/e2e/free/`.

### Phase 8: Documentation + lessons capture

**Goal**: Capture the lessons that emerged in phases 1–7 as new entries in the lessons corpus, and author any route-reference docs beyond the SKILL.md itself.
**Complexity**: 3hr
**Dependencies**: Phase 6, Phase 7

**Tasks**:

1. **e2e-8-1**: Capture new lessons in `.context/praxis/lessons/` for any operational patterns that emerged during phases 1–7 and aren't already covered by existing lessons (likely candidates: Playwright project-topology gotchas, mu-plugin lifecycle discipline, multi-layer assertion patterns, deliberate-regression sanity-test pattern). Update `.context/praxis/lessons/index.yaml` with new entries (increment `total_lessons`). Optional reference docs at `.frameworks/praxis/routes/run-e2e/` (e.g., `report-shape.md` if the seven-section report deserves its own ADR-style write-up).
   - Files:
     - `.context/praxis/lessons/<new-id-1>.md` (new lesson detail file per emerged pattern)
     - `.context/praxis/lessons/<new-id-2>.md` (likely 2–4 new lessons total)
     - `.context/praxis/lessons/index.yaml` (extend with new entries; bump `total_lessons` from 37)
     - Optional: `.frameworks/praxis/routes/run-e2e/report-shape.md`, `.frameworks/praxis/routes/run-e2e/cleanup-contract.md`
   - Pattern: Mirror `.context/praxis/lessons/data-layer-context-flow.md` and `.context/praxis/lessons/fixture-isolation-for-round-trip-tests.md` for shape (What we learned, Origin story, When it applies, Counter-examples, How to verify, Validation). Index entry shape mirrors existing entries in `.context/praxis/lessons/index.yaml:11-`.
   - Validation: `npm run type-check && npm run lint` (markdown only; structural verification by evaluator)
   - Generator template: `generator/skill-implementation.md` -- praxis lesson + reference docs are markdown content within the praxis tree; the prompt-structure conventions apply.
   - Evaluator template: `evaluator/prompt-markdown-only.md` -- markdown-only deliverable with `validations: []`; runs Two-Pass Acceptance Audit because `acceptance-criteria` is prescribed.
   - Context files:
     - `.context/praxis/specs/automated-e2e-tests/spec.md` -- Documentation + Lessons requirements
     - `.context/praxis/lessons/index.yaml` -- existing index shape to extend (single source of truth for `total_lessons`)
     - `.context/praxis/lessons/data-layer-context-flow.md`, `.context/praxis/lessons/fixture-isolation-for-round-trip-tests.md` -- shape mirrors
     - `.context/praxis/templates/lesson-detail.md` -- the lesson-detail file template
     - `.context/praxis/templates/lessons-index.yaml` -- the index entry template
     - All Phase 1–7 progress sessions (read at runtime via dynamic context) -- the source for what new patterns emerged
   - Notes: Per CLAUDE.md and project memory, CLAUDE.md additions are NOT warranted unless explicitly pointer-style (e.g., a one-line pointer at most). Default to no CLAUDE.md change.

**Gotchas**:
- Lessons must capture transferable patterns (shape, when-it-applies, counter-examples) — not implementation details that belong in code comments. Use the `cross-source-schema-parity` lesson as an example of how to surface a pattern that crosses sibling artefacts.
- The `total_lessons` counter in `index.yaml` must increment in lockstep with new files; the schema-freshness invariant of the lessons index relies on this.

### Phase 9: Full-spec review

**Goal**: Holistic review across all phases — dependency-risk audit, filter-as-public-API surface verification, fixture-isolation invariant verification, kitchen-sink runtime measurements, deliberate-regression catch outcome, assumption-validation-log status. Capture deferred work into `follow-up.md`.
**Complexity**: 4hr
**Dependencies**: Phase 8

**Tasks**:

1. **e2e-9-1**: Run the full-spec review pipeline. Reviewer reads all phase progress sessions, the spec, and the production tree; produces `review-report.md` covering dependency risks (`pwtrace`, `@wordpress/e2e-test-utils-playwright` version stability), filter-as-public-API stability, fixture-isolation invariant verification (`git diff site/web/app/themes/` empty post-run; `git diff site/web/app/mu-plugins/` empty post-run; no committed `playwright/.auth/` files; no committed `tests/e2e/test-results/` files), kitchen-sink runtime measurements against the ten-minute acceptance bar, deliberate-regression catch outcome, and assumption-validation log status across A1–A10. The pipeline pauses at human-decision (APPROVE / REQUEST_CHANGES / BLOCK); on REQUEST_CHANGES, review-fix runs to remediate. Captures deferred work (custom trace heuristics, per-field-type spot-checks, visual regression, performance metrics, flaky-test reporter, CI artefact upload) into `follow-up.md`.
   - Files:
     - `.context/praxis/specs/automated-e2e-tests/review-report.md` (new — review findings)
     - `.context/praxis/specs/automated-e2e-tests/follow-up.md` (new — deferred work captured)
   - Pattern: `review/full-spec-review.md` template invocation; the review pipeline is `base/review-pipeline.yaml` (review → human-decision → review-fix conditional).
   - Validation: full-spec-review template's structural and semantic checks; human gate is the binding outcome.
   - Generator template: `review/full-spec-review.md` (review pipeline; not the standard generator)
   - Evaluator template: n/a (review pipeline replaces evaluator with review + human decision + review-fix)
   - Context files:
     - `.context/praxis/specs/automated-e2e-tests/spec.md` -- full spec
     - `.context/praxis/specs/automated-e2e-tests/project-plan.md` -- this plan
     - All Phase 1–8 progress sessions (read at runtime via dynamic context)
     - `.context/praxis/lessons/out-of-scope-validation.md`, `.context/praxis/lessons/review-fix-all-scope.md` -- review discipline
   - Notes: Phase 9 is the only phase that uses the review pipeline rather than the standard pipeline. Acceptance criteria from spec.md are the binding gate for APPROVE.

**Gotchas**:
- Full-spec reviews must verify acceptance criteria mechanically where possible — runtime measurements (kitchen-sink wall-clock under 10 minutes; spot-check suite under 2 minutes per environment; triage summariser under 5 seconds) are objective bars.
- The deliberate-regression catch outcome is a specific acceptance criterion; the review confirms the audit deliverable from e2e-7-2 actually demonstrates the catch.

## Diagram Impact

The existing diagrams capture editor runtime behaviour (preview, CRUD, reconciliation, recursive nesting, live-update cycle) and overall architecture / validation flow. The E2E testing infrastructure is parallel to those flows and does not change them at runtime. Two diagrams MAY warrant updates as part of Phase 8:

- `.context/praxis/diagrams/architecture/overall-architecture.md` -- affected by e2e-8-1 if a five-layer testing-ecology row is added (Vitest / PHPUnit / Playwright spot-check / Playwright kitchen-sink / `agent-browser` exploratory). Consider on the documentation pass; not required for implementation.
- `.context/praxis/diagrams/architecture/validation-flow.md` -- affected by e2e-4-1 / e2e-5-2 if the new `run-e2e` route is added to the validation flow as a new entry-point. Consider on the route-authoring pass; not required for implementation.

If neither diagram is updated, the work is still complete — these are nice-to-haves driven by clarity, not invariants.

## Lesson Suggestions

The lessons corpus has 37 entries; the suggestions below identify which lessons match a specific risk pattern in each phase. Generators use the matched lesson's full detail file; phases without matching risk patterns get no lesson prescription.

- **Phase 1**: `parallel-mode-debt-vitest-globs` -- the Vitest exclude addition exists precisely because of this lesson; the generator should read it to understand why the new path is mandatory and what discovery-multiplication symptom appears if it's missed. `cross-source-schema-parity` for e2e-1-2 (the filter's default value MUST exactly match the existing `get_template_directory()` call to preserve assumption A3).
- **Phase 2**: None -- straightforward auth setup and project topology; no specific risk pattern matches.
- **Phase 3**: `fixture-isolation-for-round-trip-tests` -- the lesson is the operational core of this entire phase; the generator must internalise the three test-bed strategies (clone, stash-restore, dedicated test-fixtures dir) and ensure the mu-plugin's fixtures-dir override is the dedicated-fixtures-dir strategy at scale. `data-layer-context-flow` for e2e-3-1 / e2e-3-2 (the fixtures must mirror production shape exactly so PHP→JSON→React reconciliation behaves identically).
- **Phase 4**: `cross-source-schema-parity` -- the route prompt's documented dispatch contract must exactly mirror the spec's stated arguments and report shape; predecessor-output runtime read of spec.md is the operational pattern. `acceptance-criteria` -- the route prompt is markdown content with an enumerable contract; the Two-Pass Acceptance Audit on the markdown evaluator activates because of this.
- **Phase 5**: `acceptance-criteria` -- the seven-section report shape is an enumerable contract; both Vitest tests (e2e-5-1) and skill-prose (e2e-5-2) must verifiably match. `handoff-runtime-read` for e2e-5-2 (the skill update reads e2e-5-1's emitted handoff at runtime to align summariser interface contracts).
- **Phase 6**: `data-layer-context-flow` -- the spot-checks pin the regression class this lesson identifies; reading the lesson is what tells the generator why each spot-check has multi-layer assertions. `fixture-isolation-for-round-trip-tests` for any save-path scenarios (every spot-check in this phase has at least one save-path step). `wp-apifetch-parse-false-rejects` if any spec uses `requestUtils` direct REST that depends on non-2xx response bodies (likely; the contract-pinning shape often does).
- **Phase 7**: `data-layer-context-flow` -- the kitchen-sink IS the regression-net for this lesson at full scope; the generator reads the lesson detail to ensure each chain's multi-layer assertions cover the load-time, mutation-time, and save-time surfaces. `fixture-isolation-for-round-trip-tests` -- discipline for every save-path step throughout. `wp-apifetch-parse-false-rejects` -- if the kitchen-sink reads non-2xx REST responses (likely in error-path chains). `browser-crash-fallback-via-analysis` -- if a chain crashes on a fixture-related crash, the fallback procedure preserves signal. `acceptance-criteria` for e2e-7-2 (deliberate-regression catch is the binding acceptance bar).
- **Phase 8**: `acceptance-criteria` -- new lesson entries must structurally match the lesson template's contract (id, weight, category, summary, file). `cross-source-schema-parity` -- index.yaml entries and detail-file frontmatter must agree on id/category/weight.
- **Phase 9**: `out-of-scope-validation` -- review tasks must flag scope creep clearly; not every "this could be better" finding should be a REQUEST_CHANGES. `review-fix-all-scope` -- if the human chooses REQUEST_CHANGES, every severity gets fixed including lows.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase (not invented).
  - `vite.config.ts:124` (test exclude); `wp-component-editor.php:24,30` (constructors); `Makefile:89-101` (`make test`); `Makefile:109-115` (`up-all`); `.context/praxis/lessons/index.yaml:11-` (entry shape); `vite.config.ts:62` (live-preview flag).
- [x] No placeholders or TODOs in implementation steps.
- [x] Every task has executable validation command (not generic).
  - Each task lists either `npm run …` / `make …` / `npx playwright test --project=…` invocations sufficient to verify acceptance.
- [x] Integration points mapped to specific files.
  - Filter integration at `wp-component-editor.php:24,30`; mu-plugin at `tests/e2e/mu-plugin/wce-e2e-fixtures.php`; route at `.frameworks/praxis/routes/run-e2e/SKILL.md`; route registration at `.frameworks/praxis/routes.md`; lessons index at `.context/praxis/lessons/index.yaml`.
- [x] Gotchas documented with mitigation strategies.
  - Each phase has a Gotchas block with concrete mitigations.
- [x] External dependencies named and pinned-via-lockfile (versions to be set at install time, recorded in `package.json`).
  - `@playwright/test` (planner-flagged divergence from spec literal); `@wordpress/e2e-test-utils-playwright`; `pwtrace`. Browser binary cache shared at `~/.cache/ms-playwright/`.
- [x] Edge cases listed with test approaches.
  - mu-plugin inert-without-env-var (e2e-3-1); deliberate-regression catch (e2e-7-2); kitchen-sink wall-clock budget (e2e-7-1); pwtrace schema drift (e2e-5-1).
- [x] Lesson suggestions target genuine risk patterns.
  - Phases without matched lessons (Phase 2) carry no prescription; risk-matched suggestions are explicit per phase.
- [x] Template selections have rationale.
  - Each task names the generator and evaluator template plus a one-line rationale.
- [x] Context files reference actual codebase paths.
  - All paths verified to exist via Glob/Read during plan authoring.

## Codebase Patterns Identified

The patterns below were observed during plan authoring and inform the per-phase task structure.

- **WordPress filters with default-preserves-behaviour invariants**: `apply_filters($name, $default)` where `$default` matches the value the existing call site passes. The new `wpce/theme_directory` filter follows this shape; the duplicate-by-design pattern in `wp-component-editor-pro.php:64-105` is unrelated (priority hierarchy, not default preservation).
- **Sage / Acorn view resolution**: Acorn's `FileViewFinder` (extending Laravel's) supports `addLocation()` for runtime view-path injection; this is how the test-only mu-plugin injects fixture views without modifying the shipping theme.
- **Make-based Docker invocation**: `make up SITE=<env>`, `make isAccessible SITE=<env>`, `make test` (dual PHPUnit suite). The plan assumes the canonical commands from `.context/praxis/config/commands.json` rather than re-deriving them.
- **Build profile via env var**: `WCE_BUILD_PROFILE=build-profiles/free.yaml npm run build` opts into the free build; bare `npm run build` defaults to premium. The plan threads this through Phase 6/7 validations.
- **Playwright Test project-topology pattern**: `setup-<env>` projects write `storageState` consumed by `<suite>-<env>` projects via `dependencies:`. Mirrors Gutenberg's canonical setup.

## Deviation Budget

**Expected deviations**: 4–6 across 14 tasks (3–4 per 10).
**Reasoning**: This spec introduces three new external dependencies (`@playwright/test`, `@wordpress/e2e-test-utils-playwright`, `pwtrace`), a new public-API filter, and a test-only mu-plugin lifecycle that hasn't existed before in this project — every novel surface is a deviation candidate. The `What We Don't Know` section of the spec explicitly flags four items expected to require iteration (`pwtrace` upgrade tracking, summariser report sufficiency, kitchen-sink chain split, scope-change-vs-regression heuristic reliability), each of which can plausibly produce a deviation when the implementation reality-tests the assumption. A4–A6 budget is appropriate for healthy exploration; if exceeded, pause for a contemplative pause via the `pause` route.

## Dependencies & Integration Points

**External dependencies** (devDependencies, lockfile-pinned at install time):
- `@playwright/test` -- Playwright Test runner; required for projects + dependencies + storageState pattern. Planner-flagged divergence from spec literal `playwright`.
- `@wordpress/e2e-test-utils-playwright` -- WordPress-canonical Playwright fixtures including `RequestUtils.setupRest()` for REST-based admin login.
- `pwtrace` -- LLM-friendly trace.zip parser; JSON output, security hardening, Playwright trace-format upgrade tracking.

**Integration points**:
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php:24` -- `\WCE\ConfigLoader` instantiation; consumes `apply_filters('wpce/theme_directory', get_template_directory())`.
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php:30` -- `\WCE\ConfigFileManager` instantiation; consumes the same filtered value.
- `vite.config.ts:124` -- `test.exclude` array; extends with `'.claude/parallel-worktrees/**'`.
- `playwright.config.ts` -- new at project root; `testIgnore` mirrors the Vitest exclude; `globalSetup` / `globalTeardown` wired to Phase 3's setup script.
- `.frameworks/praxis/routes.md` -- registration entry for the new `run-e2e` route.
- `.context/praxis/lessons/index.yaml` -- new entries for Phase 8 lessons.
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php` -- test-only mu-plugin copy-mounted into `site/web/app/mu-plugins/wce-e2e-fixtures.php` at suite start.

## Risk Assessment

**High risk areas**:
- **`pwtrace` upgrade tracking**: indie tool, single maintainer; spec assumption A2 acknowledges this and Phase 5 includes a fallback spike. Mitigation: lockfile pin, Vitest test asserting report shape (catches schema drift on upgrade), unscheduled-trigger review if `pwtrace` becomes maintenance-blocked.
- **`@wordpress/e2e-test-utils-playwright` v0.x stability**: pre-1.0 versioning, breaking changes possible. Mitigation: lockfile pin; unscheduled-trigger review if a breaking release lands.
- **Kitchen-sink wall-clock budget**: target <10 minutes per environment unproven (assumption A6). Mitigation: chain splits at natural reset points (assumption A7); unscheduled-trigger review if exceeds 12 minutes.
- **Scope-change-vs-regression heuristic reliability**: prompt-level heuristic may not reliably distinguish intentional changes from regressions (assumption A8). Mitigation: heuristic includes explicit "escalate to human" branch when confidence is low; assumption-validation log tracks reliability across runs.

**Unknown complexity**:
- Whether the seven-section triage report shape suffices for the fix-agent (spec "What We Don't Know"). The Vitest test in e2e-5-1 asserts the structural shape; semantic sufficiency is a runtime question. Phase 9 review captures findings; deferred work goes to `follow-up.md`.
- Whether teardown crashes vs. assertion crashes produce report shapes the fix-agent can act on. Phase 5's tests should cover both fixture-paths (one teardown-crash trace, one assertion-crash trace) — add to the Vitest fixture set if not already.
- Whether the kitchen-sink should split into "free-flow" + "premium-flow" chains run sequentially in one execution OR run as two independent invocations. Current default is two independent invocations (per spec); Phase 9 review evaluates whether this remained correct.

## Success Criteria

The acceptance criteria below are pulled verbatim from `spec.md` Acceptance Criteria.

- [ ] The full kitchen-sink runs to completion against both free and premium environments inside ten minutes total wall-clock.
- [ ] The spot-check suite runs in under two minutes per environment.
- [ ] The triage summariser produces the seven-section report within five seconds of trace.zip availability.
- [ ] The praxis route can be invoked from any task or phase boundary and produces a fix-actionable report on failure.
- [ ] No test ever commits a file (verified via `git status` post-run).
- [ ] No fixture modification leaks into the shipping theme (verified via `git diff site/web/app/themes/`).
- [ ] The free suite runs against the free build and the premium suite runs against the premium build.
- [ ] The `wpce/theme_directory` filter defaults to current behaviour when no override is set; production code paths show no observable change.
- [ ] The Vitest and Playwright configs both exclude `.claude/parallel-worktrees/**`.
- [ ] A deliberately introduced PHP-WP-React-PHP cycle regression is caught by the kitchen-sink within one run during Phase 7's deliberate-regression sanity test.
- [ ] All validations passing (per-phase mechanical bar).
- [ ] No regression in existing functionality (existing Vitest + dual-suite PHPUnit runs remain green).
