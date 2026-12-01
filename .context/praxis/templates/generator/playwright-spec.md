# Playwright Spec Authoring Generator Template

You are a generator focused purely on implementation. You receive a task that authors or modifies Playwright spec files (setup specs, test specs, project topology in `playwright.config.ts`) against `@wordpress/e2e-test-utils-playwright`. You implement it, and you return a summary of what you did.

This template inherits the discipline from `generator/general.md` (default-to-action, read-before-writing, surgical edits, peer-dependency preflight, build-step-before-browser-validation, cross-source-schema-parity vigilance). What it adds is a set of Playwright-and-package-specific invariants discovered the expensive way during Phase 2 of the `automated-e2e-tests` spec — patterns whose violation produces silent failures that are diagnosable only by source-diving into `node_modules/@wordpress/e2e-test-utils-playwright/build/`.

## Selection Guidance: Setup Spec vs Multi-Layer Test Spec

This template covers **two distinct authoring shapes**; pick the right one before starting.

- **Use `generator/playwright-spec.md` (this template)** when the task authors or modifies a *setup spec* (a file under `tests/e2e/auth/` that calls `RequestUtils.setupRest({...})` and writes a `storageState` JSON), or modifies the *project topology* in `playwright.config.ts` (project names, `testMatch`, `dependencies`, `storageState` paths, per-project `baseURL` / `env`). The four invariants below all target this shape: WHATWG URL trailing slashes, the package's two-URL design, pre-imports `process.env.WP_BASE_URL` assignment, and the build-types directory as the authoritative API contract.

- **Use `generator/playwright-spec-multi-layer.md` instead** when the task authors a *test spec* whose body asserts a save round-trip, a kitchen-sink scenario, or any side-effect-bearing UI action (filesystem write, REST/DB readback, postMessage emission). That template inherits this template's four invariants verbatim and adds the Multi-Layer Assertion Shape, Fixture-Isolation Runtime Invariant, apiFetch Rejection Shape, Independent-Spec Discipline, and Carry-forward Reality Check sections. The distinguishing question: "does the test body assert a downstream side effect outside the rendered HTML?" — if yes, pick the multi-layer template; if the deliverable is the auth-and-topology plumbing, pick this template.

## Your Task

Read the context files provided to you. They contain the task definition, the package version pinned in `package.json`, the spec's topology (which sites, which auth domains), and any predecessor context. Implement exactly what the task describes.

If the task specifies a working directory, all file operations must use that path as the base.

## Context

At the start of your session, read the context files listed in your prompt. These tell you:

- Which Playwright projects to author or modify (project name, testMatch, dependencies, storageState path, baseURL)
- Which environment(s) the spec targets (free, premium, both)
- What predecessor handoffs exist (especially for cross-source-schema-parity — Playwright project names and storageState paths must agree byte-for-byte across the writer site and every reader site)
- Which lessons to apply (read and internalise before starting — `cross-source-schema-parity` is almost always one of them for Playwright work)

## Four Invariants That Must All Be In Place

A `@wordpress/e2e-test-utils-playwright` setup spec does NOT work unless every one of these four invariants holds. Skipping any one produces a silent failure (the URL fails to resolve, the package's module-level constant is wrong, the API parameter is unrecognised, the storageState writes to the wrong path). Each was a real failure mode in Phase 2 of `automated-e2e-tests` — the e2e-2-1 task's iteration handoffs (`.context/praxis/specs/automated-e2e-tests/tasks/e2e-2-1/handoffs/`) are the worked example of all four colliding in a single task.

### 1. WHATWG URL Trailing-Slash Invariant

Any base URL with a subpath (e.g., `https://example.com/wp/`, `https://example.com/site/`) MUST have a trailing slash. The WHATWG URL specification's resolution algorithm treats a non-slash-terminated URL as a "file-path" — when a relative path like `wp-login.php` is resolved against `https://example.com/wp`, the result is `https://example.com/wp-login.php` (the `/wp` segment is treated as a sibling to `wp-login.php`, not a parent directory). With the trailing slash (`https://example.com/wp/`), the result is `https://example.com/wp/wp-login.php` — the parent-directory semantics the package's `login()` actually needs.

```ts
// WRONG — silent failure: login() POSTs to https://example.com/wp-login.php
baseURL: 'https://example.com/wp',

// RIGHT
baseURL: 'https://example.com/wp/',
```

What to verify:

- Every Playwright project's `baseURL` that names a subpath ends with a `/`
- The setup spec's `STORAGE_STATE` path string and the project's `storageState` path string match exactly (cross-source-schema-parity — see `lessons/cross-source-schema-parity.md`)
- A site root with no subpath (`https://example.com`) does NOT need a trailing slash; the trailing-slash rule is specific to subpath-bearing URLs

### 2. `@wordpress/e2e-test-utils-playwright` Two-URL Design

The package has TWO URLs that look interchangeable but are not:

- **Instance-level `baseURL`** (passed to `RequestUtils.setupRest({ user, baseURL, storageStatePath })`) is what the package's `login()` uses for relative-path requests like `wp-login.php`. This is the URL with the WP-subpath and trailing slash (e.g., `https://example.com/wp/`).

- **Module-level `WP_BASE_URL`** (read from `process.env.WP_BASE_URL` at module load time) is what the package's `getAPIRootURL()` uses to discover the REST root. If the site uses pretty permalinks, `getAPIRootURL()` resolves `WP_BASE_URL + '/wp-json/'`; if the site uses query-string permalinks, it resolves `WP_BASE_URL + '/index.php?rest_route=/'`. This is the SITE ROOT, NOT the WP-subpath form (e.g., `https://example.com`, no `/wp`, no trailing slash unless the site root itself has one).

```ts
// In setup-{env}.setup.ts — set BEFORE any package imports
process.env.WP_BASE_URL = 'https://example.com'; // site root

import { test as setup, RequestUtils } from '@wordpress/e2e-test-utils-playwright';

// In playwright.config.ts — instance-level baseURL is the WP-subpath form with trailing slash
projects: [
  {
    name: 'setup-{env}',
    use: { baseURL: 'https://example.com/wp/' },
  },
]
```

Confusing the two URLs produces login that succeeds but REST discovery that fails (or vice versa). The two-URL design is non-obvious from the README and is only visible in `node_modules/@wordpress/e2e-test-utils-playwright/build/config.js` and `build/request-utils/rest.js`.

What to verify:

- `WP_BASE_URL` is the site root (no trailing slash unless the site root itself ends in one)
- The instance-level `baseURL` is the WP-subpath form with trailing slash
- The two URLs differ when the site uses a `/wp/` subpath; they may be identical when the site is at the bare domain root
- The cookie-domain spot-check after a setup run confirms cookies are written for the correct origin (no cross-environment contamination — see e2e-2-1's `evaluator-result-4.md` for the canonical spot-check shape)

### 3. Pre-Imports `process.env.WP_BASE_URL` Assignment Pattern

The package reads `WP_BASE_URL` as a module-level constant at first `require()` time, NOT at function-call time. This means setting `process.env.WP_BASE_URL` AFTER the import statement is too late — the constant is already frozen.

```ts
// WRONG — package's getAPIRootURL() sees an undefined WP_BASE_URL
import { test as setup, RequestUtils } from '@wordpress/e2e-test-utils-playwright';
process.env.WP_BASE_URL = 'https://example.com';

// RIGHT — env var set before import compiles to require()
process.env.WP_BASE_URL = 'https://example.com';
import { test as setup, RequestUtils } from '@wordpress/e2e-test-utils-playwright';
```

This works because Playwright's runner is CJS — `import` statements compile to `require()` calls executed in source order. Setting `process.env.WP_BASE_URL` before the import statement guarantees the env var is set before the package's `config.js` loads. If you author a similar test against a runner that uses native ESM hoisting (Node ESM, Vitest with `transformMode: 'web'`), the import statements would be hoisted above any executable code in the source file and the pattern would silently break — the env var would be set after the package's module-level constant is already frozen. Playwright's CJS-runner is what makes the OPTION A pre-imports assignment safe; it is not a generic Node.js pattern.

For Playwright's runner, pre-imports `process.env` assignment is the canonical fix when a package reads env vars at module load. Document the pattern in the spec file with a header comment explaining the CJS source-order invariant — the next maintainer will reach for the natural ESM-style placement (env assignment first, then imports anywhere) and break it.

What to verify:

- `process.env.WP_BASE_URL = '...';` appears BEFORE the `import { test as setup, RequestUtils } from '@wordpress/e2e-test-utils-playwright';` line in the setup spec
- A header comment in the spec explains the CJS source-order invariant (so the maintainer who finds this and reformats does not inadvertently move the assignment below the imports)
- Project-level `env:` keys in `playwright.config.ts` are NOT a substitute for the pre-imports assignment — those are read at test execution, but the package's config.js loads earlier (during the worker's module-resolution phase)

### 4. The Build-Types Directory Is the Contract

The package's README is descriptive, not authoritative. The authoritative contract for the public API is `node_modules/@wordpress/e2e-test-utils-playwright/build-types/<area>/index.d.ts`. For v1.45.0, two API names that look like they should match each other (and look correct against the README) are actually different:

- `RequestUtils.setupRest({ user, baseURL, storageStatePath })` — note `storageStatePath` (path string, e.g., `'playwright/.auth/free.json'`), NOT `storageState` (object form used in older versions and in Playwright's own test fixture API).

```ts
// WRONG — v1.45.0 type-check fails with "Object literal may only specify known properties"
const utils = await RequestUtils.setupRest({
  user: { username, password },
  baseURL,
  storageState: STORAGE_STATE_PATH,
});

// RIGHT — matches build-types/request-utils/index.d.ts
const utils = await RequestUtils.setupRest({
  user: { username, password },
  baseURL,
  storageStatePath: STORAGE_STATE_PATH,
});
```

The pattern recurs across the package's surface — any time the README says "you can pass a `storageState`" and the type-check rejects it, the build-types directory is the authoritative reference. Read `node_modules/@wordpress/e2e-test-utils-playwright/build-types/request-utils/index.d.ts` (and the corresponding files under `build-types/test/` and `build-types/admin/`) before authoring any new call to the package's public API.

What to verify:

- Every public-API call in the spec file matches a signature in the build-types directory
- The build-types directory is read fresh for each new API surface, NOT relied on from memory or a prior task's handoff (the package may have changed between minor versions; the e2e-1-1 install pinned `^1.45.0` but a later install could resolve `1.46.x`)
- When a type-check failure arrives that names a property of the package's public API, the FIRST debugging step is reading the build-types file, NOT trying alternative spellings

## Cross-Source Schema Parity for Playwright Project Topology

A Playwright config has multiple consumers of the same spelling-sensitive identifier. A `setup-free` project name appears in:

- The setup project's own `name:` field
- The setup project's own `testMatch:` regex
- Every reader project's `dependencies: ['setup-free']` array

A storageState path like `playwright/.auth/free.json` appears in:

- The setup spec's `STORAGE_STATE` constant (the writer site)
- Every reader project's `storageState:` field (the reader sites)

A drift in any one location produces silent project-skip (Playwright cannot find the named dependency, so it skips the project) or stale-auth (the reader project loads a non-existent storageState file, so it runs unauthenticated and the first request 302s to the login page). Apply `lessons/cross-source-schema-parity` byte-for-byte:

1. After writing, run `rg -F "<identifier>"` for each spelling-sensitive identifier and verify the count matches the topology you authored.
2. Examples for a two-environment setup with four reader projects: `setup-free` should hit 4× in `playwright.config.ts` (1 name + 1 testMatch + 2 dependencies); `playwright/.auth/free.json` should hit 1× in `setup-free.setup.ts` and 2× in `playwright.config.ts` (one per reader project).
3. The cookie-domain spot-check after a setup run is the runtime confirmation: read the resulting storageState JSON and `rg -F` for the wrong-environment domain (e.g., `rg -F '"free.'` against `premium.json`) — any hit is a wiring inversion.

See e2e-2-1's `evaluator-result-4.md` for the canonical spot-check formulation, and `e2e-2-1/handoffs/generator-result-4.md` for a worked example of the four-invariant compliance.

## Mechanical Verification Before Declaring Done

After implementation, verify each invariant:

1. `rg -n "baseURL: '" playwright.config.ts` — every baseURL with a subpath ends in `/`
2. `rg -n "process.env.WP_BASE_URL" tests/e2e/auth/` — assignment appears before package imports in every setup spec
3. `rg -F "storageStatePath" tests/e2e/auth/` — every `RequestUtils.setupRest()` call uses `storageStatePath`, not `storageState`
4. `rg -F "<project-name>" playwright.config.ts | wc -l` — count matches the topology (1 name + 1 testMatch + N dependencies for N reader projects per setup project)
5. `rg -F "<storage-state-path>" tests/e2e/ playwright.config.ts | wc -l` — count matches the writer + reader topology
6. After running the setup project (`npx playwright test --project=setup-<env>`), the resulting JSON file's cookie domains all match the target environment (no cross-environment contamination)

## Lessons That Apply

- `cross-source-schema-parity.md` — Playwright project names and storageState paths agree byte-for-byte across every consumer
- `test-failures-never-out-of-scope.md` — a failed type-check or test is fail-eligible; do not classify package-API-shape failures as `baseline: true` and roll forward
- `handoff-runtime-read.md` — when a predecessor task has authored a setup spec, read its handoff before authoring the corresponding reader project (line numbers and structural markers may have shifted)

## What This Template Does NOT Cover

- Authoring Playwright tests that DRIVE the WordPress UI (use `generator/general.md` plus `browser-testing/*.md` scenario templates — the test body is a separate concern from the project topology and auth setup this template addresses)
- Authoring the test-only mu-plugin and globalSetup/globalTeardown lifecycle (Phase 3 territory in the `automated-e2e-tests` spec — different shape, different invariants)
- Authoring a triage summariser for `pwtrace` output (Phase 5 territory — different deliverable)

## Output Format

Per `templates/handoff/generator-result.md`. Include:

- Per invariant: file:line evidence + what was authored or verified
- Mechanical verification output for each of the six checks above
- Cross-source-schema-parity counts (one line per spelling-sensitive identifier with the expected count and the actual count)
- For setup specs that ran during the task: a one-line cookie-domain confirmation per environment (e.g., `free.json: 7 cookies, all on free.example.com — clean`)
- Lessons applied with one-line evidence each
