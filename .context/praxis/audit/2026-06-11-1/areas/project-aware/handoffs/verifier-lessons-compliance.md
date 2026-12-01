# Verifier Handoff — lessons-compliance (project-aware)

audit: 2026-06-11-1
area: project-aware
category: lessons-compliance
verifier_agent: claude-sonnet-4-6
date: 2026-06-11

## Verification Summary

Verified 2 findings, contradicted 0, uncertain 0. Both findings carry deterministic pre-filter evidence (rg -F) that was re-run and confirmed against the live source files. The lesson detail file says what the finder claims. Cited code snippets match the live files at the stated line numbers.

## Findings

```yaml
findings:
  - finding_id: "project-aware-lessons-compliance-1"
    file: tests/e2e/premium/migrations-recursive-descent.spec.ts
    line: "44,204-260"
    category: "lessons-compliance"
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -F 'execSync(' -g '*.ts' tests/e2e/premium/migrations-recursive-descent.spec.ts"
          result: |
            tests/e2e/premium/migrations-recursive-descent.spec.ts:204:    const createAOut = execSync(
            tests/e2e/premium/migrations-recursive-descent.spec.ts:218:    const createBOut = execSync(
            tests/e2e/premium/migrations-recursive-descent.spec.ts:231:    execSync(
            tests/e2e/premium/migrations-recursive-descent.spec.ts:241:        execSync(
            tests/e2e/premium/migrations-recursive-descent.spec.ts:252:        execSync(
            tests/e2e/premium/migrations-recursive-descent.spec.ts:260:        execSync(
      cited_code: |
        // Line 44 (import):
        import { execSync, execFileSync } from 'node:child_process';

        // Line 204-207 (example of violation pattern):
        const createAOut = execSync(
          `docker exec ${DOCKER_PREMIUM_CLI} wp post create --post_type=${POST_TYPE} --post_status=publish --post_title="WCE Descent Test A" --porcelain`,
          { encoding: 'utf-8' },
        ).trim();

        // Line 231-234 (interpolates runtime postBId into eval command):
        execSync(
          `docker exec ${DOCKER_PREMIUM_CLI} wp eval "global \\$wpdb; \\$wpdb->insert(... 'post_id' => ${postBId}, ... 'section_identifier' => '${SECTION_HANDLE}' ...);"`,
          { encoding: 'utf-8' },
        );

        // Note at line 210-211 — author is aware of the lesson:
        // Use execFileSync with args array to avoid shell-escaping issues with JSON
        // (subprocess-injection-via-args-array lesson: pass args as array, not via shell).
      references:
        - "tests/e2e/shared/docker-config.ts — canonical reference for execFileSync usage pattern"
        - "tests/e2e/free/kitchen-sink.spec.ts — uses execFileSync correctly"
        - "tests/e2e/premium/migrations-content-type-tabs.spec.ts — uses execFileSync correctly"
    what: "migrations-recursive-descent.spec.ts imports execSync and uses it in 6 call sites with template-literal interpolation of runtime values (postAId, postBId), violating the subprocess-injection-via-args-array lesson's no-execSync discipline."
    why: "The lesson requires execFile-only (pattern 1) and no-Sync (pattern 4) across all Node subprocess surfaces; execSync blocks the event loop and opens shell-injection risk via template interpolation. The author acknowledged the lesson at line 210-211 but only applied it to the JSON-argument call, leaving execSync in place for the simpler docker exec commands."
    suggested_direction: "Replace all execSync calls with execFileSync using args-as-array form, following the established pattern in migrations-content-type-tabs.spec.ts (which correctly uses execFileSync for the same docker exec wp CLI commands)."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Pre-filter re-run returned exactly 6 execSync( hits at lines 204, 218, 231, 241, 252, 260; live file read confirmed template-literal interpolation of runtime values (postAId, postBId, SECTION_HANDLE) at multiple call sites; lesson detail confirms no-execSync (pattern 1) and no-Sync (pattern 4) are both violated; the import at line 44 is confirmed as `import { execSync, execFileSync } from 'node:child_process'`, showing both were imported but the lesson-compliant form (execFileSync) was only partially applied."

  - finding_id: "project-aware-lessons-compliance-2"
    file: tests/e2e/premium/mass-migration-admin.spec.ts
    line: "197-690"
    category: "lessons-compliance"
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -F 'execSync' -c tests/e2e/premium/mass-migration-admin.spec.ts"
          result: "tests/e2e/premium/mass-migration-admin.spec.ts:40"
      cited_code: |
        // Line 197 — dynamic import inside test function:
        const { execSync } = await import('node:child_process');

        // Line 202-205 (hardcoded string — lower risk but still violates no-Sync):
        const createOut = execSync(
          'docker exec wce_premium_php_cli wp post create --post_title="WCE Preview Seed" --post_status=publish --porcelain',
          { encoding: 'utf-8' },
        ).trim();

        // Line 209-212 (interpolates runtime previewSeedPostId — injection risk):
        execSync(
          `docker exec wce_premium_php_cli wp eval "global \\$wpdb; \\$wpdb->insert(... 'post_id' => ${previewSeedPostId} ...)"`,
          { encoding: 'utf-8' },
        );

        // Line 278 (interpolates runtime postId — injection risk):
        execSync(`docker exec wce_premium_php_cli wp post delete ${previewSeedPostId} --force`, { encoding: 'utf-8' });
      references:
        - "tests/e2e/premium/mass-migration-content-type-scope.spec.ts — sibling spec uses execFileSync correctly"
        - "tests/e2e/premium/migrations-recursive-descent.spec.ts — finding-1 sibling"
    what: "mass-migration-admin.spec.ts uses execSync in 40+ call sites across 6 test functions via repeated dynamic import, with multiple sites interpolating runtime integer values (postId) into docker exec wp CLI template strings, violating the subprocess-injection-via-args-array lesson."
    why: "The no-Sync rule (lesson pattern 4) and the template-interpolation prohibition (lesson pattern 2) both apply; 40 call sites with the same violation shape indicates the lesson was not applied during authoring. Sibling specs (mass-migration-content-type-scope.spec.ts) authored in the same spec cycle use execFileSync correctly, confirming the violation is not a conscious exception."
    suggested_direction: "Replace the 6 dynamic execSync imports with a single top-level execFileSync import and convert all docker exec calls to args-array form, following the pattern already established in mass-migration-content-type-scope.spec.ts."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Pre-filter re-run returned count 40 matching finder's claim exactly; live file read confirmed dynamic `const { execSync } = await import('node:child_process')` at line 197, followed by template-literal interpolation of runtime value previewSeedPostId at lines 209-212 and 278-286; lesson detail confirms pattern 1 (execFile-only) and pattern 4 (no-Sync) are both violated; the 40-hit count corroborates the finder's '40+ call sites' claim."
```

## Coverage Gaps

The pre-filter for `subprocess-injection-via-args-array` (`rg -F 'execSync('`) was re-run across `*.ts`, `*.tsx`, `*.js` files. The finder correctly noted that `tests/e2e/shared/global-setup.ts` (lines 65, 80) and the build scripts also hit this pre-filter but classified them as counter-examples. The verifier concurs:

- `tests/e2e/shared/global-setup.ts` — `execSync('make isAccessible SITE=free', ...)` and `execSync('make isAccessible SITE=premium', ...)` are hardcoded with no runtime input. These fit the lesson's counter-example ("one-shot scripts that hard-code their arguments at authoring time and accept no runtime input"). The no-Sync pattern (pattern 4) still applies in principle, but the lesson's safety rationale does not apply — injection risk requires runtime-supplied values. The finder noted this as an out-of-scope observation; the verifier agrees it is a hygiene gap, not a security finding.
- `scripts/check-schema-freshness.js` and `scripts/generate-schema.js` — build tooling, hardcoded args, trusted CI context. Fit the lesson's counter-example. Not coverage gaps.
- `scripts/lint-config.test.ts` — hardcoded test command, no runtime input. Not a coverage gap.

No pre-filter candidates exist that the finder missed and that constitute genuine coverage gaps warranting a second finder pass.
