# Audit Findings: tests-e2e / inconsistent-patterns

**Audit run:** 2026-06-12-1
**Area:** tests-e2e (`tests/e2e/`)
**Category:** inconsistent-patterns
**Finder dispatch date:** 2026-06-12
**Working-tree-at-start:** clean (zero source changes since yesterday's audit 2026-06-11-1; only framework template files changed in commit 788be87f)

---

## Summary

Two medium-severity findings confirmed. Both were present in the prior audit (2026-06-11-1) and remain unaddressed. No new inconsistent-pattern divergences found beyond those two. LSP server was usable (findReferences confirmed reference counts with deterministic results).

| Severity | Count |
|----------|-------|
| critical | 0 |
| high     | 0 |
| medium   | 2 |
| low      | 0 |

---

## Pre-filter Results

### Error-handling sites

Command: `rg -n 'try \{' tests/e2e/ -g '*.ts' | head -100`

Result: 95 `try {` sites across 20 files. All use try/catch (no `.catch()` chaining found — `.then()` pre-filter returned zero results). No inter-file divergence on error-handling shape; all specs use try/catch uniformly. No async-flow inconsistency candidates.

### Async-flow sites

Command: `rg -n '\.then(' tests/e2e/ -g '*.ts' | head -100`

Result: zero results. No `.then()` chains anywhere in the e2e suite. Async-flow pre-filter produced no candidates.

### Naming-convention sites

Command: `rg -n '^export (function|const) (get|fetch|load)[A-Z]' tests/e2e/ -g '*.ts'`

Result: `site-config.ts:82: getSiteRoot` and `site-config.ts:114: getPlaywrightBaseURL` — both in the same file using `get` prefix consistently. No inter-file naming-convention divergence.

### Container-name extraction pattern (docker-config.ts)

Additional targeted sweep (motivated by prior audit signal):

Command: `rg -n 'DOCKER_CLI_CONTAINER' tests/e2e/ -g '*.ts'`

Files importing from docker-config.ts:
- `free/migrations-per-page.spec.ts:61` — imports `DOCKER_CLI_CONTAINER_FREE`
- `free/inactive-fields.spec.ts:59` — imports `DOCKER_CLI_CONTAINER_FREE`
- `free/migrations-section-top-of-page.spec.ts:68` — imports `DOCKER_CLI_CONTAINER_FREE`
- `free/kitchen-sink.spec.ts:61` — imports `DOCKER_CLI_CONTAINER_FREE`
- `premium/kitchen-sink.spec.ts:55` — imports `DOCKER_CLI_CONTAINER_PREMIUM`

Files defining a local `const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli'` (bypassing docker-config.ts):
- `premium/migrations-recursive-descent.spec.ts:49`
- `premium/mass-migration-content-type-scope.spec.ts:64`
- `premium/migrations-content-type-tabs.spec.ts:76`
- `premium/mass-migration-admin.spec.ts` (no local const; container name hardcoded inline in template strings at lines 203, 210, 278, 283-284, 345, 355, 364, 423, 428-429, 457, 464, 469-470, 518, 534, 539-540, 568, 575, 580-581, 642, 658, 663-664, 697, 705, 710-711, 804, 809-810, 979, 1052, 1184, 1216, 1222-1223, 1307, 1312-1313)

### execSync vs execFileSync pattern sweep

Command: `rg -n 'execSync|execFileSync|child_process' tests/e2e/ -g '*.ts'`

Dominant pattern across the suite: `execFileSync('docker', [...args array...])` — used in free/migrations-per-page.spec.ts, free/inactive-fields.spec.ts, free/migrations-section-top-of-page.spec.ts, free/kitchen-sink.spec.ts, premium/kitchen-sink.spec.ts, premium/mass-migration-content-type-scope.spec.ts, premium/migrations-content-type-tabs.spec.ts, shared/global-teardown.ts, shared/global-setup.ts (for docker compose operations).

Divergent pattern: `migrations-recursive-descent.spec.ts` imports and uses both `execSync` AND `execFileSync`, with `execSync` used for shell-interpolated template strings at lines 204, 218, 231, 241, 252, 260 (passing the `DOCKER_PREMIUM_CLI` constant and runtime values through a shell command string).

---

## Findings

```yaml
findings:

  - finding_id: tests-e2e-inconsistent-patterns-1
    file: tests/e2e/premium/migrations-recursive-descent.spec.ts
    line: "49"
    category: inconsistent-patterns
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences tests/e2e/premium/kitchen-sink.spec.ts:55:12 (DOCKER_CLI_CONTAINER_PREMIUM import)"
          result: >
            4 references across 2 files:
            premium/kitchen-sink.spec.ts lines 55, 1057, 1276 (3 usage sites);
            shared/docker-config.ts line 35 (declaration).
            Confirms DOCKER_CLI_CONTAINER_PREMIUM is the canonical pattern adopted by
            premium/kitchen-sink.spec.ts. migrations-recursive-descent.spec.ts is not
            among the reference sites — it bypasses the constant.
        - tool: rg
          command: "rg -n 'DOCKER_PREMIUM_CLI' tests/e2e/ -g '*.ts'"
          result: >
            premium/mass-migration-content-type-scope.spec.ts:64: const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli';
            premium/migrations-content-type-tabs.spec.ts:76:    const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli';
            premium/migrations-recursive-descent.spec.ts:49: const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli';
            (also inline in premium/mass-migration-admin.spec.ts template strings, not as a named const)
      cited_code: |
        // migrations-recursive-descent.spec.ts line 49:
        const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli';

        // premium/kitchen-sink.spec.ts line 55 (canonical pattern):
        import { DOCKER_CLI_CONTAINER_PREMIUM } from '../shared/docker-config';

        // shared/docker-config.ts lines 35-36 (the shared module):
        export const DOCKER_CLI_CONTAINER_PREMIUM: string =
          process.env.DOCKER_CLI_CONTAINER_PREMIUM ?? DEFAULTS.premium;
      references:
        - "tests/e2e/shared/docker-config.ts:35 — declaration of DOCKER_CLI_CONTAINER_PREMIUM"
        - "tests/e2e/premium/kitchen-sink.spec.ts:55 — canonical adopter (imports from docker-config)"
        - "tests/e2e/free/kitchen-sink.spec.ts:61 — free-side adopter (imports DOCKER_CLI_CONTAINER_FREE)"
        - "tests/e2e/free/migrations-per-page.spec.ts:61 — free-side adopter"
        - "tests/e2e/free/inactive-fields.spec.ts:59 — free-side adopter"
        - "tests/e2e/free/migrations-section-top-of-page.spec.ts:68 — free-side adopter"
        - "tests/e2e/premium/migrations-recursive-descent.spec.ts:49 — bypasser (local const)"
        - "tests/e2e/premium/mass-migration-content-type-scope.spec.ts:64 — bypasser (local const)"
        - "tests/e2e/premium/migrations-content-type-tabs.spec.ts:76 — bypasser (local const)"
        - "tests/e2e/premium/mass-migration-admin.spec.ts:203 — bypasser (inline string literal)"
    what: >
      Three premium migration specs (migrations-recursive-descent.spec.ts,
      mass-migration-content-type-scope.spec.ts, migrations-content-type-tabs.spec.ts)
      define a local `const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli'` instead of
      importing DOCKER_CLI_CONTAINER_PREMIUM from the shared docker-config.ts module;
      mass-migration-admin.spec.ts hardcodes the container name inline in execSync
      template strings at ~30 call sites without any named constant at all.
    why: >
      The docker-config.ts module exists precisely to centralise this value with
      env-var override support (DOCKER_CLI_CONTAINER_PREMIUM); specs that bypass it
      copy the string literal independently, diverging from the pattern adopted by
      five other specs (four free + premium/kitchen-sink) and defeating the
      env-var override path for contributors who rename containers locally.
    suggested_direction: >
      Replace the local DOCKER_PREMIUM_CLI constant and all inline string literals
      in the three bypassing specs and mass-migration-admin.spec.ts with an import
      of DOCKER_CLI_CONTAINER_PREMIUM from shared/docker-config.ts, matching the
      pattern already used in premium/kitchen-sink.spec.ts.
    tags: [fix, lesson-candidate]
    verifier_status:
    verifier_notes:

  - finding_id: tests-e2e-inconsistent-patterns-2
    file: tests/e2e/premium/migrations-recursive-descent.spec.ts
    line: "44"
    category: inconsistent-patterns
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n 'execSync|execFileSync|child_process' tests/e2e/ -g '*.ts'"
          result: >
            Dominant pattern: execFileSync only — used by all other specs that shell out
            (free/migrations-per-page.spec.ts, free/inactive-fields.spec.ts,
            free/migrations-section-top-of-page.spec.ts, free/kitchen-sink.spec.ts,
            premium/kitchen-sink.spec.ts, premium/mass-migration-content-type-scope.spec.ts,
            premium/migrations-content-type-tabs.spec.ts, shared/global-teardown.ts).
            Divergent: migrations-recursive-descent.spec.ts imports both execSync AND
            execFileSync (line 44) and uses execSync at lines 204, 218, 231, 241, 252, 260
            for shell-template docker commands, while using execFileSync at lines 212, 224
            for the same docker exec context (meta update).
      cited_code: |
        // Line 44 — imports both:
        import { execSync, execFileSync } from 'node:child_process';

        // Lines 204-207 — execSync (shell string):
        const createAOut = execSync(
          `docker exec ${DOCKER_PREMIUM_CLI} wp post create --post_type=${POST_TYPE} ...`,
          { encoding: 'utf-8' },
        ).trim();

        // Lines 212-215 — execFileSync (args array), same docker exec context:
        execFileSync('docker', [
          'exec', DOCKER_PREMIUM_CLI,
          'wp', '--allow-root', 'post', 'meta', 'update', String(postAId), '_wce_data', WCEDATA_A,
        ], { stdio: 'pipe' });

        // Line 210-211 inline comment:
        // Use execFileSync with args array to avoid shell-escaping issues with JSON
        // (subprocess-injection-via-args-array lesson: pass args as array, not via shell).

        // Lines 231-234 — execSync again (shell string with interpolated SECTION_HANDLE, postBId):
        execSync(
          `docker exec ${DOCKER_PREMIUM_CLI} wp eval "global \\$wpdb; \\$wpdb->insert(... '${SECTION_HANDLE}' ...)"`,
          { encoding: 'utf-8' },
        );
      references:
        - "tests/e2e/premium/migrations-recursive-descent.spec.ts:44 — import site"
        - "tests/e2e/premium/migrations-recursive-descent.spec.ts:204 — execSync (post create)"
        - "tests/e2e/premium/migrations-recursive-descent.spec.ts:212 — execFileSync (meta update)"
        - "tests/e2e/premium/migrations-recursive-descent.spec.ts:218 — execSync (post create)"
        - "tests/e2e/premium/migrations-recursive-descent.spec.ts:224 — execFileSync (meta update)"
        - "tests/e2e/premium/migrations-recursive-descent.spec.ts:231 — execSync (wp eval with interpolated SECTION_HANDLE)"
        - "tests/e2e/premium/migrations-recursive-descent.spec.ts:241 — execSync (post delete teardown)"
        - "tests/e2e/premium/migrations-recursive-descent.spec.ts:252 — execSync (post delete teardown)"
        - "tests/e2e/premium/migrations-recursive-descent.spec.ts:260 — execSync (wp eval delete teardown)"
        - "tests/e2e/premium/mass-migration-content-type-scope.spec.ts:52 — execFileSync only (consistent)"
        - "tests/e2e/premium/migrations-content-type-tabs.spec.ts:67 — execFileSync only (consistent)"
    what: >
      migrations-recursive-descent.spec.ts mixes execSync (shell-string invocation) and
      execFileSync (args-array invocation) for equivalent docker exec WP-CLI operations
      in the same beforeAll/afterAll block, while every other spec that shells out
      uses execFileSync exclusively; an inline comment at line 210-211 explicitly cites
      the subprocess-injection-via-args-array lesson to justify the execFileSync call
      but the surrounding execSync calls on identical docker exec operations remain
      unremediated.
    why: >
      The spec acknowledges the lesson that motivates execFileSync (args array avoids
      shell-injection) in a comment adjacent to the execFileSync calls, but retains
      execSync for the remaining docker exec calls in the same block — the awareness-
      without-resolution pattern. All other premium specs that need docker exec
      (mass-migration-content-type-scope.spec.ts, migrations-content-type-tabs.spec.ts)
      use execFileSync consistently; the mixed usage in this one spec is the divergence.
    suggested_direction: >
      Replace the remaining execSync calls in migrations-recursive-descent.spec.ts with
      execFileSync args-array equivalents, matching the approach already applied to the
      meta-update calls in the same file and the pattern used throughout every other
      spec in the suite.
    tags: [fix, lesson-candidate]
    verifier_status:
    verifier_notes:
```

---

## Out-of-scope observations

1. **Duplicated inline helpers across premium specs** — `readNonce`, `readRestRoot`, and `selectSectionHandle` are each declared independently in two specs: `premium/mass-migration-admin.spec.ts` and `premium/migrations-recursive-descent.spec.ts`. The spec comments explicitly note the duplication ("Duplicated from mass-migration-admin.spec.ts") and attribute the decision to a prior task's scope constraint. This is an intra-area duplication concern and is not an inter-file inconsistency in the sense this category targets (both copies are identical in structure and read from the same globals). Noted here for human awareness; not flagged as a finding.

2. **global-setup.ts mixes execSync and execFileSync** — `shared/global-setup.ts` uses `execSync` for `make isAccessible SITE=free/premium` (lines 65, 80) and `execFileSync` for `docker compose` operations (lines 151, 156). These are structurally different operations (`make` with a fixed target string vs `docker` with a dynamic compose file path); no user-supplied runtime values are interpolated in the `execSync` calls. Per the `Do NOT flag` rule for test infrastructure vs source files, and given the different structural contexts, this is not a finding. Noted for completeness.

3. **mass-migration-admin.spec.ts uses dynamic import of execSync** — Rather than a top-level import, `mass-migration-admin.spec.ts` uses `const { execSync } = await import('node:child_process')` inside each test body (lines 197, 339, 452, 563, 690, 974, 1177). This is an intra-file pattern and different from all other specs' top-level imports, but is intra-file variation (outside this category's inter-file inconsistency scope). Noted for human awareness.

---

## Git status confirmation

This finder dispatch modifies only the two named deliverable files under `.context/praxis/audit/2026-06-12-1/areas/tests-e2e/handoffs/`. No source files under `tests/e2e/` or any other area path were modified.
