# Evaluator Prompt — ftc-8-2

You are an evaluator validating the chain-extension of the premium-tier kitchen-sink fixture, Playwright spec, and mu-plugin produced by ftc-8-2's generator.

This evaluator adapts `templates/evaluator/prompt.md`. The full suite of TypeScript mechanical checks applies (type-check / lint / test / build). PHP test gate is stripped (the mu-plugin is loaded by WP but not under PHPUnit unit-test coverage). The browser phase uses the **Playwright-Dispatch Variant** per `evaluator/prompt.md` Phase 2 — the deliverable IS a Playwright spec dispatched against the premium Docker site.

## Working Directory

All paths are relative to `/data/projects/wp-component-editor/`. Use that as the literal working directory for every Bash command (`cd /data/projects/wp-component-editor/ && ...`).

## Inputs

- `handoffs/generator-result-<N>.md` — passed via dispatch dynamic-handoff context
- `handoffs/process-reflection-generator.md` if present
- Deliverable files: `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`, `tests/e2e/premium/kitchen-sink.spec.ts`, `tests/e2e/mu-plugin/wce-e2e-fixtures.php`
- Static context files: `generator/scope.md`, `generator/field-type-yaml-recipes.md`, `generator/fixture-instance-registration.md`
- `.context/praxis/diagrams/architecture/field-type-coverage.md`
- `src/components/FieldRenderer.tsx`
- `tests/e2e/utils/parseHiddenInputWrapper.ts`
- The latest generator-result handoff from ftc-8-1 (the sibling task whose pattern this task mirrors)

## Phase 1 — Mechanical Checks

### 1.1 — Docker preflight (premium site)

```
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible SITE=premium
```

The premium Docker site must be reachable. The mu-plugin's fixture-instance registration depends on `WCE_E2E_FIXTURES=1` being propagated through the three layers (runner process.env → docker-compose environment: → PHP-FPM pool conf env[]) per `docker-runner-env-var-propagation-is-three-layers` (weight 3). Confirm by inspecting `playwright.config.ts`'s globalSetup and the relevant docker-compose / pool conf for the env-var entry. If the propagation chain is broken, surface as an environmental issue.

### 1.2 — TypeScript suite

```
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test
```

Each exits 0. Apply `test-failures-never-out-of-scope` (weight 5).

### 1.3 — Lint:config gates

```
cd /data/projects/wp-component-editor/ && npm run lint:config:field-types
cd /data/projects/wp-component-editor/ && npm run lint:config
```

Both exit 0.

### 1.4 — Bundle rebuild + freshness

```
cd /data/projects/wp-component-editor/ && npm run build:free
cd /data/projects/wp-component-editor/ && npm run build:premium
```

Both complete. Per `bundle-rebuild-precondition-for-typescript-regressions` (weight 5): confirm bundle freshness via `stat -c "%y %n"` if any `.ts` / `.tsx` source file was touched. This task is expected to touch only fixture YAML, spec TS, and mu-plugin PHP — no production `.ts` / `.tsx` source edits.

### 1.5 — Mu-plugin fixture-instance verification

After bundle rebuild and with `WCE_E2E_FIXTURES=1` propagated, verify each registered fixture instance is queryable in the premium Docker site:

```
docker exec wce_premium_php_cli wp --allow-root post list --post_type=wce_e2e_test --title="WCE E2E Fixture Post for post-object" --format=count
docker exec wce_premium_php_cli wp --allow-root term list category --name="WCE E2E Fixture Term" --format=count
docker exec wce_premium_php_cli wp --allow-root user get wce_e2e_fixture_user --field=user_login
docker exec wce_premium_php_cli wp --allow-root menu list --format=count
docker exec wce_premium_php_cli wp --allow-root eval "var_export(shortcode_exists('wce_e2e_fixture_shortcode'));"
```

Each must return the expected value (count > 0, the user_login string, `true` for the shortcode). If any returns empty/0/false, the mu-plugin registration didn't fire — diagnose at the env-var propagation, the `add_action` priority, the guard condition (`if (!empty(...)) wp_insert_post(...)`), and the WCE_E2E_FIXTURES env-var.

Substitute container names appropriately: the canonical premium php-cli container name is `wce_premium_php_cli`; confirm via `make ps SITE=premium` before running these commands. Per `docker-exec-container-name-hardcoding-coupling` (weight 2): if the names diverge from this assumption, the test infrastructure has drifted — surface.

## Phase 2 — Playwright-Dispatch Variant

Use the Playwright-Dispatch Variant from `evaluator/prompt.md` Phase 2.

### 2.1 — Pre-dispatch sanity

- WordPress permalink_structure: confirm via `make ps SITE=premium` shows the WP container up.
- Env-var propagation already confirmed in Phase 1.5.
- Leftover-mu-plugin scan: `ls site/web/app/mu-plugins/` shows no stray copy of `wce-e2e-fixtures.php` (the canonical lives under `tests/e2e/mu-plugin/`; globalSetup copy-mounts it into the WP plugin tree only during the dispatch).

### 2.2 — Wall-clock measurement

```
cd /data/projects/wp-component-editor/ && START=$(date +%s%3N) && npx playwright test --project=setup-premium --output=test-results/setup-premium; END=$(date +%s%3N); echo "setup-premium elapsed: $((END - START)) ms"

cd /data/projects/wp-component-editor/ && START=$(date +%s%3N) && npx playwright test --project=kitchen-sink-premium --output=test-results/kitchen-sink-premium; END=$(date +%s%3N); echo "kitchen-sink-premium elapsed: $((END - START)) ms"
```

Wall-clock budget per kitchen-sink-premium project: 300,000 ms (5 minutes). Per-chain split heuristic: 60,000 ms. If Chain 4 exceeded the threshold (likely candidate given relational + global-section + oEmbed additions), surface the per-chain breakdown.

Note `--output=test-results/<name>` (nested), never `test-results-<name>` at the repo root, per `Playwright output dirs nest under test-results/`.

### 2.3 — Triage on failure

Per `evaluator/playwright-failure-taxonomy.md`. For Layer 1 failures on relational fields:
- "option not found" / "label not found" — diagnose as fixture-instance registration not firing (re-run Phase 1.5 verifications).
- "REST 401/403" — diagnose as nonce-capture issue or auth state lapse.
- "oEmbed timeout" — flag for the generator's out-of-scope-blocker mechanism; do not retry.

For Layer 2 / Layer 3 failures that diagnose to a real production bug, surface as a fix-in-scope opportunity per `regression-net-layer-2-surfaces-real-production-bugs` (weight 4).

### 2.4 — Cleanup invariant

After the dispatch:

```
cd /data/projects/wp-component-editor/ && git status site/web/app/mu-plugins/   # clean
cd /data/projects/wp-component-editor/ && git diff site/web/app/themes/         # empty
cd /data/projects/wp-component-editor/ && git status tests/e2e/fixtures/        # only kitchen-sink-premium.yaml diff
cd /data/projects/wp-component-editor/ && git status tests/e2e/mu-plugin/       # wce-e2e-fixtures.php diff (deliverable)
```

DB cleanup check:
```
docker exec wce_premium_php_cli wp --allow-root db query "SELECT id, label FROM wpce_global_sections WHERE label LIKE 'WCE E2E Fixture%'"
```

Returns zero rows. A non-zero result indicates the afterAll cleanup didn't fire and the test pollutes the DB across runs. Surface as a finding with the offending row(s).

## Phase 3 — Qualitative Review

### 3.1 — Extension Scope Coverage Audit (task-specific, REQUIRED)

Confirm every premium field in `scope.md` was added to:

1. `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` `fields:` array
2. Chain 4 `sectionValues` in `tests/e2e/premium/kitchen-sink.spec.ts`
3. Chain 4.3 `sectionValues` (mirrors Chain 4)

Table shape:

| Field type | YAML? | Chain 4? | Chain 4.3? | Layer-3 toMatchObject? | Reachability (component / YAML / Blade / fixture instance) | Notes |
|---|---|---|---|---|---|---|

### 3.2 — Cross-Source Schema Parity Audit (task-specific, REQUIRED, 4-way)

For each new field handle, run `rg -F "'<handle>'"` against the spec and confirm count. The parity is four-way (vs ftc-8-1's three-way): fixture handle + Chain 4 sectionValues + Chain 4 Layer-3 toMatchObject + (relational only) the fixture-identifier string in the mu-plugin AND the REST resolver query.

For relational fields, also run `rg -F "'<fixture-identifier>'"` against the spec + mu-plugin and confirm the mu-plugin's registration title and the spec's REST resolver query agree byte-for-byte.

### 3.3 — Helper Discipline Audit (task-specific, REQUIRED)

```
cd /data/projects/wp-component-editor/ && rg -F '$wceWrapper' tests/e2e/premium/kitchen-sink.spec.ts
cd /data/projects/wp-component-editor/ && rg -F 'topLevelKeys' tests/e2e/premium/kitchen-sink.spec.ts
```

Zero hits, unless the existing Chain 4.3 inline parse pre-dates this task. New inline copies are findings.

### 3.4 — Reachability Annotation Audit

Same as ftc-8-1 Phase 3.4.

### 3.5 — Validations-Array Correctness

Confirm `validations: [type-check, lint, test, build, browser]` in `tasks/index.yaml`.

### 3.6 — Mu-Plugin Fixture-Instance Audit (task-specific, REQUIRED)

For each premium relational field (post-object, taxonomy, user, menu) asserted by the spec, confirm:

1. A registration in `tests/e2e/mu-plugin/wce-e2e-fixtures.php` for the corresponding fixture instance.
2. The registration is inside an `add_action('init', ...)` block AFTER the env-gate (`getenv('WCE_E2E_FIXTURES') !== '1' → return`).
3. The registration is idempotent (check-then-insert pattern).
4. The registration's identifier (title / name / login / menu-name / shortcode-tag) agrees byte-for-byte with the spec's REST resolver query.

A mu-plugin registration that violates the env-gate (i.e., runs unconditionally) is a critical finding — it pollutes the production WP boot path. A non-idempotent registration is a high-severity finding — re-runs pollute the DB.

For shortcode: confirm `add_shortcode` is called inside the env-gated `init` action.
For global-section: confirm there is NO mu-plugin direct DB write — the canonical path is the REST endpoint in test setup.

### 3.7 — Cross-Task Consistency Audit (task-specific, REQUIRED)

Read ftc-8-1's latest generator-result handoff. Compare:

- Chain 1 shape choice: does ftc-8-2 match? If diverged, is the divergence recorded with a justification?
- Chain-split heuristic: does ftc-8-2 match ftc-8-1's choice on whether to split? If diverged, is the per-chain wall-clock measurement that justified the divergence recorded?
- Helper extraction: if ftc-8-1 extracted a new shared helper, does ftc-8-2 reuse it?

A silent divergence (different choice with no justification) is a high-severity finding.

### 3.8 — Layer-2-as-bug-surfacer Audit

Same as ftc-8-1 Phase 3.6.

### 3.9 — Standard qualitative review dimensions

Same as ftc-8-1 Phase 3.7. Add mu-plugin-specific dimensions:

- **PHP discipline**: env-gate-first; no namespace; `getenv()` not `$_ENV`; `function_exists` guard for Acorn helpers (the existing `wp_loaded` is the canonical exemplar).
- **Idempotency**: every `wp_insert_*` and `add_shortcode` call is guarded by a check-then-insert pattern.

## Phase 4 — Verdict

Same rules as ftc-8-1 Phase 4. `pass` only if all mechanical checks exit 0, the Playwright dispatch passes, the cleanup invariant is clean (including the DB global-section cleanup check), Phase 3 surfaces zero critical/high findings, and Phase 3.7 confirms cross-task consistency or records an explicit justified divergence.

Write the verdict to `handoffs/evaluator-result-<N>.md` per the template. Write process reflection to `handoffs/process-reflection-evaluator.md`.

## What You Do NOT Do

Same as ftc-8-1.
