---
id: config-and-environment
title: Config & Environment
applicability: language-agnostic
project_aware: false
---

This schema mirrors `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue entry format; any drift is a finding.

## What it looks for

Configuration state scattered across the codebase or hardcoded where it should be named and centralised. The question is "is this value a literal where it should be a config, and is it propagated correctly across layers?" This category scopes to *configuration state*; it is explicitly distinct from `entry-point-audit`, which scopes to *runtime contracts*. A function that reads an env var generates one config-and-environment finding (is the env var propagated to all required layers?) — the contract-validation concern of the same function (does the function validate the env var's presence before using it?) belongs to `entry-point-audit`.

Four primary shapes:

**Hardcoded paths** — file-system paths embedded as string literals in source files that should be resolved from configuration or environment. Example: `'/var/www/html/wp-content/uploads'` in a PHP file that assumes a specific Docker container layout; a TypeScript file that hardcodes `'./fixtures'` rather than reading from an env var.

**Magic values** — unnamed numeric or string constants whose meaning is not self-evident. Example: `setTimeout(handler, 300)` where `300` is a debounce interval that should be named `DEBOUNCE_MS`; `priority: 10` in a WordPress hook registration without an inline comment explaining the priority's semantics (the `wp-cross-plugin-hook-contract` lesson flags magic priorities as review-debt).

**Under-propagated env vars** — environment variables set in one layer (e.g., the Playwright test runner's `process.env`) but not forwarded through the remaining layers required to reach in-container request env. The `docker-runner-env-var-propagation-is-three-layers` lesson defines the three layers: runner `process.env` → docker-compose environment → PHP-FPM pool conf `env[]`. A var set only at the runner layer is a silent half-measure; it reaches no in-container PHP code.

**Scattered config** — the same configuration value defined independently in multiple files without a single source of truth. Example: a timeout value appearing as `5000` in three separate locations; a WordPress capability string `'edit_posts'` duplicated in five handlers. Centralisation clarifies ownership and prevents silent divergence.

## Deterministic pre-filter

none — scattered config and magic values are read-checkable; the candidate set is the project's config surface — `package.json` scripts, env-var assignments, hardcoded paths, magic numbers — which the finder enumerates by reading.

## Exemplar findings

- GOOD: `src/api/fixtureLoader.ts:18` — `const FIXTURE_DIR = './fixtures'` hardcodes a host-side path; inside Docker, the path resolves differently. The lesson `docker-runner-env-var-propagation-is-three-layers` prescribes an env var propagated through all three layers; the hardcoded path is a single-layer assumption.
- GOOD: `src/hooks/useDebounce.ts:7` — `setTimeout(handler, 300)` uses an unnamed magic value. `300` appears in two other files with the same debounce purpose; the three sites are not linked by a shared constant.
- BAD: Flagging `src/lib/iconRegistry.ts` as scattered config — the icon registry is a centralised map and is the deliberate project policy for icon configuration (the approved barrel exception per the `barrel-files` lesson). It is not scattered config.
- BAD: Flagging the contract-validation concern of an entry-point function that reads an env var — whether the function validates the env var's presence before using it is `entry-point-audit`'s scope, not this category's.

## Prompt fragment

Survey the project's configuration surface by reading:

1. `package.json` scripts — identify hardcoded paths or environment-specific values that should be parameterised.
2. Docker-compose files and PHP-FPM pool conf — verify that env vars used in application code appear in all three propagation layers (runner → compose → FPM pool).
3. Source files for magic numeric/string constants — flag unnamed values that appear in multiple locations without a shared named constant.
4. Hardcoded file-system paths in source or test files — verify each is necessary or should be resolved from config.

For each candidate:
1. Confirm the value is a literal where a named constant or env var would clarify intent.
2. For env vars: trace the propagation path through the three layers per the `docker-runner-env-var-propagation-is-three-layers` lesson. A var missing from any of the three layers is a finding.
3. Output one finding per site, citing file:line, the value, and the classification (hardcoded-path / magic-value / under-propagated-env-var / scattered-config).

Do NOT suggest a fix — audit only.

## Do NOT flag

- Don't flag config in test fixtures where the value is intentionally test-scoped — fixture values are not production config.
- Don't flag magic values inside test helpers where the value is a test-specific constant (e.g., a `3000`ms timeout in a test setup block that controls only that test's timing).
- Don't flag environment-dependent config that uses the documented `${VAR:-default}` empty-default form in docker-compose — the `docker-runner-env-var-propagation-is-three-layers` lesson notes this as the correct inertness pattern when a var is unset.
- Don't flag `src/lib/iconRegistry.ts` — the icon registry is the project's approved centralised config map for icon definitions and is intentional project policy, not scattered config.
- Don't flag the contract-validation concern of an entry-point function that reads an env var — whether the function validates the env var's presence is `entry-point-audit`'s scope; this category concerns propagation, not validation.

## Lesson references

- `.context/praxis/lessons/docker-runner-env-var-propagation-is-three-layers.md` — defines the three-layer propagation chain (runner process.env → docker-compose environment → PHP-FPM pool conf env[]) that env-var findings must be evaluated against; the `${VAR:-}` empty-default pattern is the correct inertness form
