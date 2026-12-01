# Verifier Handoff — tests-e2e / inconsistent-patterns

audit: 2026-06-11-1
area: tests-e2e
category: inconsistent-patterns
verifier_agent: audit-verifier (dispatch 2026-06-11)
finder_input: handoffs/finder-inconsistent-patterns.md

---

## Verification Summary

Two findings received; both verified. No findings contradicted or downgraded. Pre-filter re-run
against `tests/e2e/` produced consistent results with the finder's deterministic evidence.

---

## Pre-filter Re-run Notes

**Container name pattern scan** (`rg -n 'DOCKER_CLI_CONTAINER_FREE|DOCKER_CLI_CONTAINER_PREMIUM|DOCKER_PREMIUM_CLI|wce_premium_php_cli' tests/e2e/`): Confirmed finder's pattern split. Free suite and `premium/kitchen-sink.spec.ts` all use the import. Three premium specs define `const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli'` and `mass-migration-admin.spec.ts` uses the literal string inline — total four hardcoding files, as claimed.

**execSync scope scan** (`rg -n 'execSync\b' tests/e2e/`): Confirmed `migrations-recursive-descent.spec.ts` imports both `execSync` and `execFileSync` and uses both in the same beforeAll/afterAll. Confirmed `mass-migration-admin.spec.ts` uses only `execSync` (dynamic import form `const { execSync } = await import('node:child_process')`) with no `execFileSync` present. Confirmed `mass-migration-content-type-scope.spec.ts` and `migrations-content-type-tabs.spec.ts` use only `execFileSync`.

**Error-handling consistency re-check**: Re-ran `rg -n '\.catch\(' tests/e2e/`. All `.catch()` usages found are Playwright-specific `.isVisible().catch(() => false)` fallback calls — structurally distinct from WP-CLI error-handling try/catch teardown blocks. No inter-file divergence on equivalent error-handling contexts. Finder's consistency verdict confirmed.

**Async-flow consistency re-check**: `rg -n '\.then\(' tests/e2e/` returned no results. All async ops use async/await. Finder's consistency verdict confirmed.

**Naming-convention re-check**: `rg -n '^export (function|const) (get|fetch|load)[A-Z]' tests/e2e/` returned `getSiteRoot` and `getPlaywrightBaseURL` only — both `get` prefix, no divergence. Confirmed.

---

## Findings

```yaml
- finding_id: "tests-e2e-inconsistent-patterns-1"
  file: tests/e2e/premium/mass-migration-admin.spec.ts
  line: "197-284"
  category: "inconsistent-patterns"
  severity: medium
  confidence: high
  evidence:
    deterministic:
      - tool: rg
        command: "rg -n 'DOCKER_CLI_CONTAINER_FREE|DOCKER_CLI_CONTAINER_PREMIUM|DOCKER_PREMIUM_CLI|wce_premium_php_cli' tests/e2e/"
        result: |
          # Pattern A (import from docker-config.ts):
          tests/e2e/free/migrations-per-page.spec.ts:61:import { DOCKER_CLI_CONTAINER_FREE } from '../shared/docker-config';
          tests/e2e/free/inactive-fields.spec.ts:59:import { DOCKER_CLI_CONTAINER_FREE } from '../shared/docker-config';
          tests/e2e/free/migrations-section-top-of-page.spec.ts:68:import { DOCKER_CLI_CONTAINER_FREE } from '../shared/docker-config';
          tests/e2e/free/kitchen-sink.spec.ts:61:import { DOCKER_CLI_CONTAINER_FREE } from '../shared/docker-config';
          tests/e2e/premium/kitchen-sink.spec.ts:55:import { DOCKER_CLI_CONTAINER_PREMIUM } from '../shared/docker-config';
          # Pattern B (hardcoded const or inline string):
          tests/e2e/premium/migrations-recursive-descent.spec.ts:49:const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli';
          tests/e2e/premium/mass-migration-content-type-scope.spec.ts:64:const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli';
          tests/e2e/premium/migrations-content-type-tabs.spec.ts:76:const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli';
          tests/e2e/premium/mass-migration-admin.spec.ts:203:'docker exec wce_premium_php_cli wp post create ...'
    cited_code: |
      # Pattern A — tests/e2e/free/migrations-per-page.spec.ts line 61:
      import { DOCKER_CLI_CONTAINER_FREE } from '../shared/docker-config';
      # ...line 112:
      execFileSync('docker', [
        'exec', '-w', '/var/www/html', DOCKER_CLI_CONTAINER_FREE, 'wp', ...
      ], { stdio: 'pipe' });

      # Pattern B — tests/e2e/premium/mass-migration-admin.spec.ts lines 328-332 (comment):
      // docker-exec container name: hardcoded as `wce_premium_php_cli` to match the
      // convention established by the existing Phase 6 spec. If this name changes,
      // update all `docker exec` calls in this file together (lesson
      // docker-exec-container-name-hardcoding-coupling, weight 2: consistency with
      // existing style is acceptable; mixed convention is not).
      # ...line 344:
      execSync('docker exec wce_premium_php_cli wp post create ...', { encoding: 'utf-8' });

      # Pattern B — tests/e2e/premium/migrations-recursive-descent.spec.ts line 49:
      const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli';
      # ...line 205:
      execSync(`docker exec ${DOCKER_PREMIUM_CLI} wp post create ...`, { encoding: 'utf-8' });

      # Pattern B — tests/e2e/premium/mass-migration-content-type-scope.spec.ts line 64:
      const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli';

      # Pattern B — tests/e2e/premium/migrations-content-type-tabs.spec.ts line 76:
      const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli';
    references:
      - "tests/e2e/shared/docker-config.ts:32-36 — canonical export (DOCKER_CLI_CONTAINER_FREE/PREMIUM)"
      - "tests/e2e/free/migrations-per-page.spec.ts:61,112 — Pattern A (import)"
      - "tests/e2e/free/inactive-fields.spec.ts:59 — Pattern A (import)"
      - "tests/e2e/free/migrations-section-top-of-page.spec.ts:68 — Pattern A (import)"
      - "tests/e2e/free/kitchen-sink.spec.ts — Pattern A (import)"
      - "tests/e2e/premium/kitchen-sink.spec.ts — Pattern A (import)"
      - "tests/e2e/premium/migrations-recursive-descent.spec.ts:49 — Pattern B (const)"
      - "tests/e2e/premium/mass-migration-content-type-scope.spec.ts:64 — Pattern B (const)"
      - "tests/e2e/premium/migrations-content-type-tabs.spec.ts:76 — Pattern B (const)"
      - "tests/e2e/premium/mass-migration-admin.spec.ts:197-284 — Pattern B (inline string)"
  what: "Four premium migration specs hardcode the WP-CLI Docker container name ('wce_premium_php_cli') instead of importing from docker-config.ts, while five other specs (all free specs and premium/kitchen-sink) use the canonical docker-config.ts import."
  why: "docker-config.ts was extracted precisely to centralise the container name so a rename only requires editing one file; the four premium migration specs bypass this abstraction, meaning a container rename must be applied in five places instead of one — the lesson that motivated the extraction (docker-exec-container-name-hardcoding-coupling, weight 2) is only half-applied across the suite."
  suggested_direction: "Replace the four hardcoded const/inline-string occurrences with imports from docker-config.ts (DOCKER_CLI_CONTAINER_PREMIUM), consistent with the pattern already used in premium/kitchen-sink.spec.ts."
  tags: [fix, lesson-candidate]
  verifier_status: verified
  verifier_notes: "Pre-filter re-run confirms the exact four Pattern-B files named by the finder; docker-config.ts canonical export at lines 32-36 confirmed live; Pattern-A import usage confirmed in all five named files; comment at mass-migration-admin.spec.ts lines 328-332 confirmed verbatim — the comment's claim that 'mixed convention is not' acceptable is itself evidence the divergence is now acknowledged but unresolved."

- finding_id: "tests-e2e-inconsistent-patterns-2"
  file: tests/e2e/premium/migrations-recursive-descent.spec.ts
  line: "44,204-234"
  category: "inconsistent-patterns"
  severity: medium
  confidence: high
  evidence:
    deterministic:
      - tool: rg
        command: "rg -n 'execSync\\b' tests/e2e/premium/migrations-recursive-descent.spec.ts tests/e2e/premium/mass-migration-admin.spec.ts"
        result: |
          # migrations-recursive-descent.spec.ts — mixes both forms in the same file:
          tests/e2e/premium/migrations-recursive-descent.spec.ts:44:import { execSync, execFileSync } from 'node:child_process';
          tests/e2e/premium/migrations-recursive-descent.spec.ts:204:    const createAOut = execSync(`docker exec ${DOCKER_PREMIUM_CLI} wp post create ...`)
          tests/e2e/premium/migrations-recursive-descent.spec.ts:218:    const createBOut = execSync(`docker exec ${DOCKER_PREMIUM_CLI} wp post create ...`)
          tests/e2e/premium/migrations-recursive-descent.spec.ts:231:    execSync(`docker exec ${DOCKER_PREMIUM_CLI} wp eval ...`)
          tests/e2e/premium/migrations-recursive-descent.spec.ts:241:        execSync(`docker exec ${DOCKER_PREMIUM_CLI} wp post delete ...`)
          tests/e2e/premium/migrations-recursive-descent.spec.ts:252:        execSync(`docker exec ${DOCKER_PREMIUM_CLI} wp post delete ...`)
          tests/e2e/premium/migrations-recursive-descent.spec.ts:260:        execSync(`docker exec ${DOCKER_PREMIUM_CLI} wp eval ...`)
          # mass-migration-admin.spec.ts — uses execSync exclusively for docker WP-CLI:
          tests/e2e/premium/mass-migration-admin.spec.ts:202:    const createOut = execSync('docker exec wce_premium_php_cli wp post create ...')
          tests/e2e/premium/mass-migration-admin.spec.ts:278:          execSync(`docker exec wce_premium_php_cli wp post delete ...`)
          # Specs using only execFileSync for equivalent docker WP-CLI:
          # tests/e2e/free/migrations-per-page.spec.ts:106
          # tests/e2e/free/inactive-fields.spec.ts
          # tests/e2e/free/migrations-section-top-of-page.spec.ts
          # tests/e2e/premium/mass-migration-content-type-scope.spec.ts:113
          # tests/e2e/premium/migrations-content-type-tabs.spec.ts:132
          # tests/e2e/free/kitchen-sink.spec.ts
          # tests/e2e/premium/kitchen-sink.spec.ts
    cited_code: |
      # Pattern A (execFileSync with args array — subprocess-injection-safe):
      # tests/e2e/premium/migrations-recursive-descent.spec.ts lines 212-215:
      execFileSync('docker', [
        'exec', DOCKER_PREMIUM_CLI,
        'wp', '--allow-root', 'post', 'meta', 'update', String(postAId), '_wce_data', WCEDATA_A,
      ], { stdio: 'pipe' });

      # Pattern B (execSync with shell-interpolated string — same spec, lines 204-207):
      const createAOut = execSync(
        `docker exec ${DOCKER_PREMIUM_CLI} wp post create --post_type=${POST_TYPE} --post_status=publish --post_title="WCE Descent Test A" --porcelain`,
        { encoding: 'utf-8' },
      ).trim();

      # mass-migration-admin.spec.ts line 210 (execSync only, no execFileSync fallback):
      execSync(
        `docker exec wce_premium_php_cli wp eval "global \\$wpdb; \\$wpdb->insert(...);"`,
        { encoding: 'utf-8' },
      );
    references:
      - "tests/e2e/premium/migrations-recursive-descent.spec.ts:44 — imports both execSync and execFileSync"
      - "tests/e2e/premium/migrations-recursive-descent.spec.ts:204-234 — execSync for post-create/eval, execFileSync for meta-update"
      - "tests/e2e/premium/mass-migration-admin.spec.ts:197-284 — execSync only for all docker WP-CLI calls"
      - "tests/e2e/premium/mass-migration-content-type-scope.spec.ts:113-132 — execFileSync only"
      - "tests/e2e/premium/migrations-content-type-tabs.spec.ts:132-163 — execFileSync only"
      - "tests/e2e/free/migrations-per-page.spec.ts:106-123 — execFileSync only"
      - "tests/e2e/free/migrations-section-top-of-page.spec.ts — execFileSync only"
  what: "Two premium specs (migrations-recursive-descent and mass-migration-admin) use execSync with shell-interpolated docker exec strings for WP-CLI fixture setup, while five other specs performing equivalent docker WP-CLI calls use only execFileSync with an args array."
  why: "The subprocess-injection-via-args-array lesson (weight 2) designates execFileSync with an args array as the project-canonical form for docker WP-CLI calls; migrations-recursive-descent.spec.ts even cites this lesson in its comment at line 211 while simultaneously importing and using execSync for equivalent operations in the same beforeAll/afterAll, making the suite inconsistent on the same axis the lesson was written to resolve."
  suggested_direction: "Replace execSync docker-exec strings in migrations-recursive-descent.spec.ts and mass-migration-admin.spec.ts with execFileSync args-array calls, consistent with the pattern used in mass-migration-content-type-scope.spec.ts and migrations-content-type-tabs.spec.ts."
  tags: [fix]
  verifier_status: verified
  verifier_notes: "Live file confirms dual import at line 44; execSync at lines 204, 218, 231, 241, 252, 260 and execFileSync at lines 212-215, 224-227 in the same beforeAll/afterAll confirmed; the Decision-4 comment at line 141 ('all beforeAll/afterAll work uses execSync') is contradicted by the execFileSync calls at 212 and 224 in the same block, reinforcing the inconsistency; mass-migration-admin.spec.ts confirmed zero execFileSync occurrences; execFileSync-only pattern confirmed in mass-migration-content-type-scope.spec.ts (lines 113-132) and migrations-content-type-tabs.spec.ts (lines 132-163)."
```

---

## Coverage Gaps

The finder's pre-filter for `try {` returned 96 hits across 14 files; verifier re-run returns 111 hits across 20 files. The additional 6 files (net count) were not scanned individually because the finder concluded error-handling is consistent — the `.catch()` usages confirmed by re-run are all `.isVisible().catch(() => false)` Playwright-specific fallbacks, structurally non-equivalent to WP-CLI try/catch teardown blocks. No inconsistency candidate surfaced from the larger count; this is a coverage-gap signal, not an assertion of a finding.

- Candidate: The additional 6 files in the `try {` pre-filter scope (beyond the finder's 14) were not individually enumerated. If a future finder pass targets error-handling inconsistency specifically, the full 20-file scope should be examined for any `.catch()` vs try/catch divergence on equivalent WP-CLI or REST call sites (currently none detected).
