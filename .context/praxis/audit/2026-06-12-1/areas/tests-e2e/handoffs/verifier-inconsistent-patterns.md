# Audit Verifier Output: tests-e2e / inconsistent-patterns

**Audit run:** 2026-06-12-1
**Area:** tests-e2e (`tests/e2e/`)
**Category:** inconsistent-patterns
**Verifier dispatch date:** 2026-06-12
**Input:** finder-inconsistent-patterns.md (read-only; byte-identical to pre-verification state)
**Working-tree-at-start:** clean

---

## Summary

Both finder findings verified. No contradicted findings. No findings downgraded to uncertain.

| Status       | Count |
|--------------|-------|
| verified     | 2     |
| contradicted | 0     |
| uncertain    | 0     |

---

## Verification Steps

### Pre-filter re-runs

**execSync / execFileSync / child_process sweep:**

Re-ran: `rg -n 'execSync|execFileSync|child_process' tests/e2e/ -g '*.ts'`

Result matches finder's claim: `execFileSync` is the dominant pattern (free/migrations-per-page.spec.ts, free/inactive-fields.spec.ts, free/migrations-section-top-of-page.spec.ts, free/kitchen-sink.spec.ts, premium/kitchen-sink.spec.ts, premium/mass-migration-content-type-scope.spec.ts, premium/migrations-content-type-tabs.spec.ts, shared/global-teardown.ts). `migrations-recursive-descent.spec.ts` is the sole spec importing both `execSync` and `execFileSync` (line 44), confirmed by live file read.

Note: `shared/global-setup.ts` also imports both (lines 39, 65, 80, 151, 156) but the finder's out-of-scope observation 2 correctly excludes it — the `execSync` calls there are `make isAccessible` invocations with no user-controlled runtime values, structurally different from docker exec WP-CLI calls. This exclusion is sound.

Note: `mass-migration-admin.spec.ts` uses `execSync` via dynamic import inside test bodies, not a top-level import; the finder's out-of-scope observation 3 correctly categorises this as intra-file variation outside the inter-file inconsistency category scope.

**DOCKER_PREMIUM_CLI sweep:**

Re-ran: `rg -n 'DOCKER_PREMIUM_CLI' tests/e2e/ -g '*.ts'`

Result matches finder exactly: local `const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli'` declared in `migrations-recursive-descent.spec.ts:49`, `mass-migration-content-type-scope.spec.ts:64`, `migrations-content-type-tabs.spec.ts:76`. `mass-migration-admin.spec.ts` hardcodes the string literal inline (no named const). The five canonical adopters (four free specs + premium/kitchen-sink.spec.ts) all import from `shared/docker-config.ts`.

**LSP findReferences — DOCKER_CLI_CONTAINER_PREMIUM:**

Re-ran: `findReferences` at `tests/e2e/premium/kitchen-sink.spec.ts:55:10` (import identifier).

Result: 4 references across 2 files — `premium/kitchen-sink.spec.ts` lines 55, 1057, 1276 and `shared/docker-config.ts` line 35. Matches finder's LSP result exactly. `migrations-recursive-descent.spec.ts` is not among the reference sites, confirming it bypasses the constant.

Re-ran from declaration site: `findReferences` at `tests/e2e/shared/docker-config.ts:35:14`. Same 4 references, same 2 files. No additional usage sites found; the finder's unused-canonical-reference claim for the bypassing specs is confirmed.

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
          command: "findReferences tests/e2e/premium/kitchen-sink.spec.ts:55:10 (DOCKER_CLI_CONTAINER_PREMIUM import)"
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
    verifier_status: verified
    verifier_notes: >
      Live file reads confirm all cited_code snippets match exactly.
      LSP findReferences re-run at both the import site (kitchen-sink.spec.ts:55:10)
      and the declaration site (docker-config.ts:35:14) both return 4 references across
      2 files with no additional usage sites — migrations-recursive-descent.spec.ts is
      absent from the reference set, confirming bypass. rg pre-filter re-run matches
      the finder's rg result exactly for all three local-const bypassers and the
      inline-string bypasser.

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
          `docker exec ${DOCKER_PREMIUM_CLI} wp post create --post_type=${POST_TYPE} --post_status=publish --post_title="WCE Descent Test A" --porcelain`,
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
    verifier_status: verified
    verifier_notes: >
      Live file read confirms line 44 imports both execSync and execFileSync.
      execSync call sites at lines 204, 218, 231, 241, 252, 260 confirmed present in
      the live file with shell-template strings. execFileSync call sites at lines 212
      and 224 confirmed present using args-array form. The inline comment at lines
      210-211 citing the subprocess-injection lesson is confirmed. Pre-filter re-run
      matches the finder's result: migrations-recursive-descent.spec.ts is the sole
      spec among docker-exec specs with a mixed import. Note: the spec file contains
      a deliberate "Decision 4" comment at line 141 acknowledging the execSync choice
      for setup/teardown; this contextualises the pattern as intentional at authoring
      time but does not resolve the inter-file inconsistency the finding describes.
```

---

## Coverage Gaps

No candidates found by the pre-filter that the finder did not address. The finder's targeted sweep (DOCKER_CLI_CONTAINER, execSync/execFileSync, naming-convention, error-handling, async-flow) covered the full pre-filter candidate space. The pre-filter re-runs produced no new inter-file inconsistency candidates beyond those already addressed.

---

## Out-of-scope observations

None beyond what the finder already recorded in its out-of-scope section. The verifier's live reads confirmed those three observations (duplicated helpers, global-setup mixed pattern, mass-migration-admin dynamic import) are correctly classified as out-of-scope per the category's `Do NOT flag` rules.

---

## Git status confirmation

This verifier dispatch modifies only the two named deliverable files:
- `.context/praxis/audit/2026-06-12-1/areas/tests-e2e/handoffs/verifier-inconsistent-patterns.md` (this file)
- `.context/praxis/audit/2026-06-12-1/areas/tests-e2e/handoffs/process-reflection-verifier-inconsistent-patterns.md`

No source files under `tests/e2e/` or any other path were modified.
