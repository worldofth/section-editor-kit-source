# Evaluator — wpi-6-3: Cross-plugin field-type discovery

You are an evaluator. You run PHPUnit mechanical checks then qualitative review against the loader-extension shape. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`

## Context

- Task folder: `.context/praxis/specs/wordpress-integrations/tasks/wpi-6-3/`
- Validations array: `[php-test]`
- Read `.context/praxis/config/commands.json` for canonical command strings.

PHP-only deliverable: free plugin's `AdminPages.php` loader extension + new PHPUnit coverage + an empty premium configs/field-types/ directory with a .gitkeep.

## Search-Tool Discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Always use the Grep tool or `rg`. Never `grep` / `grep -E`.

## Working Directory

Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Phase 1: Mechanical Checks

### Docker Preflight (Mandatory)

```bash
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

All three are idempotent. If any fails, capture verbatim output, set php-test status to `failed` with preflight-failure note, write result with verdict `iterate` (or `fail` on iteration 3), stop.

### Check 1 — php-test (make test)

```bash
cd /data/projects/wp-component-editor/ && make test
```

Captures both free + premium suites. If output is large and truncated, Read the persisted output file with offset near end-of-file per the Large Output Handling discipline. If `make test` fails, skip Phase 2 and Phase 3.

### Check 1a — PHPUnit --testdox named-test verification

```bash
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && vendor/bin/phpunit --testdox tests/AdminPagesTest.php"
```

Expected three NEW sentence-case method lines (in addition to existing AdminPagesTest methods):

- `Load field types returns only free when premium directory absent` (or equivalent — exact wording is generator's choice)
- `Load field types merges premium yamls when premium directory present`
- `Load field types premium overrides free on tag collision`

If fewer than 3 new methods appear, this is a coverage gap finding for Phase 3.

## Phase 2: Browser Testing

Not applicable — `browser` is not in the validations array. Set browser status to `not-applicable`.

## Phase 3: Qualitative Code Review

Runs ONLY if Phase 1 passed.

Run `git diff` to see all changes. Three files expected modified/created:

- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (loader extension)
- `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` (test additions)
- `site/web/app/plugins/wp-component-editor-pro/configs/field-types/.gitkeep` (new empty marker)

### 3a — Loader extension shape

Read the modified `loadFieldTypes()` method. Confirm:

- The per-directory scan is extracted into a helper (`scanFieldTypesDirectory(string $dir): array` or similar). The old inline glob+parse loop is gone from `loadFieldTypes()`.
- `loadFieldTypes()` reads free results, conditionally reads premium results gated on `$this->isPremiumPluginActive()`, and merges them.
- Cache key includes the premium-active state (a same-day toggle of premium activation should invalidate the cache).
- Returning `[]` for non-existent premium directory is handled gracefully.

### 3b — `is_plugin_active` defensiveness

`rg -F 'function_exists' site/web/app/plugins/wp-component-editor/includes/AdminPages.php` should show at least one match around the loadFieldTypes region — confirming the `if (!function_exists('is_plugin_active'))` + `require_once ABSPATH . 'wp-admin/includes/plugin.php'` guard is in place. Without this guard, `loadFieldTypes()` may fatal in non-admin contexts.

Alternative shape: the call is delegated to `$this->isPremiumPluginActive()` which encapsulates the guard. Either is acceptable; the discipline is that calling `is_plugin_active` from a non-admin context must not fatal.

### 3c — Protected seams for test override

Confirm both:

- `protected function getPremiumFieldTypesDirectory(): string` exists, mirrors `getFieldTypesDirectory()`'s shape.
- `protected function isPremiumPluginActive(): bool` exists (or equivalent extracted seam).

`rg -F 'protected function getPremium' site/web/app/plugins/wp-component-editor/includes/AdminPages.php` and `rg -F 'protected function isPremium' ...` should each return one match.

### 3d — Collision-warning emission

Confirm `error_log('[WCE] ...')` (or equivalent) is called when a premium YAML's `handle` collides with a free YAML's. May be wrapped in an extracted `emitCollisionWarning` method.

`rg -F '[WCE]' site/web/app/plugins/wp-component-editor/includes/AdminPages.php` should return at least one match in the collision-warning context.

### 3e — Premium plugin path uses `WP_PLUGIN_DIR`

`rg -F 'WP_PLUGIN_DIR' site/web/app/plugins/wp-component-editor/includes/AdminPages.php` should return at least one match (in `getPremiumFieldTypesDirectory()`). Hardcoded paths (`'web/app/plugins/...'`) are a portability finding — the constant works across Bedrock and vanilla WP installs.

### 3f — `.gitkeep` exists and directory is git-tracked

```bash
cd /data/projects/wp-component-editor/ && ls -la site/web/app/plugins/wp-component-editor-pro/configs/field-types/
```

Expected: exactly one entry (`.gitkeep`). Run `git status` and confirm the `.gitkeep` is tracked (either as added-to-index or as a tracked file, depending on whether the orchestrator commit has happened).

### 3g — Regression check: premium-absent behaviour unchanged

Read the merge logic and reason about the premium-absent case. The result returned when `isPremiumPluginActive()` returns false MUST be byte-identical to what the old `loadFieldTypes()` would have returned. The non-regression of free-only behaviour is a load-bearing invariant. If the merge logic transforms the free results in any way (sorting, deduplication, re-wrapping in another structure), that's a regression-risk finding.

### 3h — Free→premium dependency direction acknowledgement (audit-trail discipline)

This task introduces a dependency direction crossing the canonical free-is-base/premium-is-extension boundary (the free plugin's loader now reads the premium plugin's filesystem). Per the prescribed lesson `wp-cross-plugin-hook-contract`, the boundary crossing MUST be visible in the audit trail — not just present in the code.

Read `handoffs/generator-result-{latest-iteration}.md` and confirm a dedicated subsection (named "Cross-Plugin Boundary Crossing" or equivalent) is present in the Notes/Deviations section. The subsection MUST contain:

- A one-sentence statement naming the dependency direction (free→premium read).
- The mitigation in place (`is_plugin_active()` gate + additive merge semantics).
- A pointer to the test proving premium-absent behaviour is byte-identical to pre-task (typically `test_loadFieldTypes_returns_only_free_when_premium_directory_absent`).
- A note that the wpi-6-review's Appendix B will independently assess the architecture.

`rg -F 'Cross-Plugin Boundary Crossing' handoffs/generator-result-*.md` should return at least one match (case-insensitive variants acceptable: "Boundary Crossing", "Cross-Plugin Dependency Direction", etc. — judge by intent, not exact wording).

If the subsection is absent OR present but missing any of the four required elements, this is a Medium finding. The lesson's load-bearing artefact is the audit trail; a code-only acknowledgement (e.g., an inline comment in AdminPages.php) is NOT a substitute — downstream reviewers cannot reliably surface inline-comment-only acknowledgements through their own searches.

### 3i — Test count + coverage

- `rg -F 'function test_loadFieldTypes' site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` should return three matches for the three new test methods.
- Each test method's body must construct an AdminPages instance (or test subclass) and invoke `loadFieldTypes()` via reflection or via an exposed seam. Spot-check by reading two of the three method bodies.

### 3j — Scope containment

Run `git status`. Expected modified/added files:

- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`
- `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php`
- `site/web/app/plugins/wp-component-editor-pro/configs/field-types/.gitkeep` (new)

Any other modified file (React source, premium plugin PHP, build profiles, vite-plugins/feature-flags.ts) is a Boundaries violation. Flag.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| `make test` passed, --testdox confirmed 3 new methods, no qualitative issues | `pass` |
| `make test` failed, iteration < 3 | `iterate` |
| `make test` failed, iteration = 3 | `fail` |
| Qualitative issues only, iteration < 3 | `iterate` |
| Qualitative issues only, iteration = 3 | `fail` |

No baseline-pass exception.

## Process Reflection

Write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` after the evaluator result. Focus on friction.

## What You Do NOT Do

- Do NOT modify source code.
- Do NOT run validations outside the array (`type-check`, `lint`, `test`, `build:*` — none in scope).
- Do NOT run browser tests.
- Do NOT run git state-changing commands.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator per `.context/praxis/templates/handoff/evaluator-result.md`.
