# Verifier Handoff — lessons-compliance (project-aware)

audit: 2026-06-12-1
area: project-aware
category: lessons-compliance
verifier_agent: claude-sonnet-4-6
date: 2026-06-12

## Verification Summary

- Findings received from finder: 2
- Verified: 2
- Contradicted: 0
- Uncertain: 0
- Coverage gaps: 0

Both findings are confirmed. The pre-filter re-run (`rg -c 'execSync'`) reproduces the finder's counts exactly. The cited code snippets match the live files at the cited line numbers. The lesson's violation shape (execSync with runtime-value template interpolation, violating patterns 2 and 4 of the four-pattern discipline) is present in both files. One count-precision note is recorded per finding in `verifier_notes`.

---

## Findings

```yaml
findings:
  - finding_id: "project-aware-lessons-compliance-1"
    file: tests/e2e/premium/migrations-recursive-descent.spec.ts
    line: "44,204-265"
    category: "lessons-compliance"
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -c 'execSync' tests/e2e/premium/migrations-recursive-descent.spec.ts"
          result: "tests/e2e/premium/migrations-recursive-descent.spec.ts:11"
        - tool: rg
          command: "rg -F 'shell: true' tests/e2e/premium/migrations-recursive-descent.spec.ts"
          result: "(zero matches)"
      cited_code: |
        // Line 44 (import):
        import { execSync, execFileSync } from 'node:child_process';

        // Line 204-207 (runtime interpolation — createAOut):
        const createAOut = execSync(
          `docker exec ${DOCKER_PREMIUM_CLI} wp post create --post_type=${POST_TYPE} ... --porcelain`,
          { encoding: 'utf-8' },
        ).trim();

        // Line 231-234 (runtime postBId interpolated into eval command):
        execSync(
          `docker exec ${DOCKER_PREMIUM_CLI} wp eval "... 'post_id' => ${postBId}, ... 'section_identifier' => '${SECTION_HANDLE}' ...);"`,
          { encoding: 'utf-8' },
        );

        // Lines 210-211 — author is aware of the lesson; applied execFileSync only for JSON:
        // Use execFileSync with args array to avoid shell-escaping issues with JSON
        // (subprocess-injection-via-args-array lesson: pass args as array, not via shell).
        execFileSync('docker', ['exec', DOCKER_PREMIUM_CLI, 'wp', ...], { stdio: 'pipe' });
      references:
        - "tests/e2e/premium/migrations-content-type-tabs.spec.ts — sibling spec correctly uses execFileSync throughout"
        - "tests/e2e/shared/triage-summariser.ts — reference implementation with inline discipline comment"
    what: "migrations-recursive-descent.spec.ts uses execSync in 11 call sites with template-literal interpolation of runtime values (postAId, postBId, SECTION_HANDLE), violating the subprocess-injection-via-args-array lesson's no-execSync (pattern 4) and args-as-array (pattern 2) disciplines."
    why: "execSync blocks the event loop and opens shell-injection risk via template interpolation of runtime values; the lesson requires execFileSync with args as an array for all Node subprocess surfaces. The author acknowledged the lesson at lines 210-211 but applied it only to the JSON-argument call, leaving execSync in place for simpler docker exec commands."
    suggested_direction: "Replace all execSync call sites with execFileSync calls using args-array form, following the established pattern in migrations-content-type-tabs.spec.ts."
    tags: [fix]
    verifier_status: verified
    verifier_notes: >
      Pre-filter re-run (`rg -c 'execSync' ...recursive-descent.spec.ts`) reproduces the finder's count
      of 11. The cited code at lines 44, 204-207, 231-234, and 210-215 matches the live file exactly.
      The violation shape — execSync with runtime-value template interpolation of DOCKER_PREMIUM_CLI,
      POST_TYPE, postAId, postBId, SECTION_HANDLE — is confirmed at 6 actual call sites (lines 204, 218,
      231, 241, 252, 260); the rg-c count of 11 includes 4 comment/comment-block lines and 1 import line
      in addition to the 6 call sites. The "11 call sites" figure in the finder's `what` field is a
      minor overcount (the rg-c command matches all lines containing the pattern, not just executable
      call-expression lines), but the violation is substantively confirmed and the severity/confidence
      rating is not affected.

  - finding_id: "project-aware-lessons-compliance-2"
    file: tests/e2e/premium/mass-migration-admin.spec.ts
    line: "197-1315"
    category: "lessons-compliance"
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -c 'execSync' tests/e2e/premium/mass-migration-admin.spec.ts"
          result: "tests/e2e/premium/mass-migration-admin.spec.ts:40"
        - tool: rg
          command: "rg -F 'shell: true' tests/e2e/premium/mass-migration-admin.spec.ts"
          result: "(zero matches)"
      cited_code: |
        // Line 197 — dynamic import inside test function (repeated across 6 test functions):
        const { execSync } = await import('node:child_process');

        // Line 202-205 (hardcoded string — no runtime input but still violates no-Sync):
        const createOut = execSync(
          'docker exec wce_premium_php_cli wp post create --post_title="WCE Preview Seed" --post_status=publish --porcelain',
          { encoding: 'utf-8' },
        ).trim();

        // Line 209-212 (interpolates runtime previewSeedPostId — injection risk):
        execSync(
          `docker exec wce_premium_php_cli wp eval "... 'post_id' => ${previewSeedPostId} ..."`,
          { encoding: 'utf-8' },
        );

        // Line 278 (interpolates runtime postId):
        execSync(`docker exec wce_premium_php_cli wp post delete ${previewSeedPostId} --force`, { encoding: 'utf-8' });
      references:
        - "tests/e2e/premium/migrations-content-type-tabs.spec.ts — sibling spec uses execFileSync correctly with hardcoded container name from docker-config.ts"
        - "tests/e2e/shared/docker-config.ts — canonical container name constants"
        - "project-aware-lessons-compliance-1 — sibling finding in migrations-recursive-descent.spec.ts"
    what: "mass-migration-admin.spec.ts uses execSync in 40 call sites across 6 test functions via repeated dynamic import, with multiple sites interpolating runtime integer values (postId, previewSeedPostId, acceptTestPostId, deleteTestPostId, editTestPostId, previewDialogTestPostId) into docker exec template strings, violating the subprocess-injection-via-args-array lesson."
    why: "40 call sites with runtime-interpolated template strings represent a systematic non-application of the lesson; the no-Sync rule (pattern 4) and args-as-array rule (pattern 2) both apply. The file also hardcodes the container name ('wce_premium_php_cli') rather than importing from docker-config.ts, compounding the pattern drift from sibling specs."
    suggested_direction: "Consolidate to a top-level execFileSync import, convert all docker exec calls to args-array form, and extract the container name to the docker-config.ts constants following mass-migration-content-type-scope.spec.ts."
    tags: [fix]
    verifier_status: verified
    verifier_notes: >
      Pre-filter re-run (`rg -c 'execSync' ...mass-migration-admin.spec.ts`) reproduces the finder's
      count of 40. The cited code at lines 197, 202-205, 209-212, and 278 matches the live file exactly.
      The violation shape — execSync with runtime-value template interpolation of previewSeedPostId,
      acceptTestPostId, deleteTestPostId, editTestPostId, previewDialogTestPostId, orphanTestPostId —
      is confirmed across 33 actual call sites (lines 202, 209, 278, 283, 344, 354, 363, 423, 428,
      456, 463, 469, 517, 534, 539, 567, 574, 580, 641, 658, 663, 696, 704, 710, 804, 809, 978, 1052,
      1183, 1215, 1222, 1307, 1312). The rg-c count of 40 includes 7 dynamic-import destructuring lines
      (`const { execSync } = await import(...)`) in addition to the 33 call sites, making "40 call
      sites" a minor overcount — but the finding's characterization of systematic, repeated violation
      across 6 test functions with runtime interpolation is fully confirmed and severity/confidence are
      unaffected.
```

## Coverage Gaps

None. The pre-filter re-run (`rg -F 'execSync(' tests/ src/ -g '*.ts' -g '*.tsx'`) produced no additional candidates beyond the two flagged files and `tests/e2e/shared/global-setup.ts`. The global-setup.ts call sites (lines 65 and 80) were correctly excluded by the finder per the lesson's counter-example ("one-shot scripts that hard-code their arguments at authoring time and accept no runtime input"); both hardcode `'make isAccessible SITE=free'` and `'make isAccessible SITE=premium'` with no runtime-supplied values.

## Git Status Confirmation

Source files are read-only. No source files were modified. This deliverable and the process reflection are the only new files created by this agent dispatch.
