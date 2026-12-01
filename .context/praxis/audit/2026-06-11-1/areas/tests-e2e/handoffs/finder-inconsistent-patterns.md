# Finder Handoff — tests-e2e / inconsistent-patterns

audit: 2026-06-11-1
area: tests-e2e
category: inconsistent-patterns
finder_agent: audit-finder (dispatch 2026-06-11)

---

## Pre-filter results

### Error-handling sites (`rg -n 'try \{'`)

Scoped to `tests/e2e/`. Result: 96 `try {` sites across 14 files. All are
try/catch blocks used as cleanup guards inside finally clauses or as error-
suppression wrappers (swallowed teardown errors, best-effort REST deletes). No
`.catch()` chaining found for equivalent operations — all async error paths use
`try/catch`. This group is consistent; no inter-file error-handling divergence
flagged.

### Async-flow sites (`rg -n '\.then\('` and `rg -n 'await '`)

No `.then()` chains found in `tests/e2e/`. All async operations use
`async/await`. This group is consistent.

### Naming-convention sites (`rg -n '^export (function|const) (get|fetch|load)[A-Z]'`)

Only `docker-config.ts` exports matched (`DOCKER_CLI_CONTAINER_FREE`,
`DOCKER_CLI_CONTAINER_PREMIUM`). `site-config.ts` exports `getSiteRoot` and
`getPlaywrightBaseURL`. Two exports; same `get` prefix; no naming-convention
divergence.

### Supplementary scan (docker container name access, per context signal)

Ran targeted rg for `DOCKER_CLI_CONTAINER`, `DOCKER_PREMIUM_CLI`, and
`wce_premium_php_cli` to map which specs import from `docker-config.ts` vs.
hardcode the container name string.

### Supplementary scan (execSync vs execFileSync, cross-spec WP-CLI pattern)

Ran rg for `execSync\b` across `tests/e2e/` to map which specs use the shell-
interpolating `execSync` vs. the injection-safe `execFileSync` args-array form
for equivalent WP-CLI docker-exec operations.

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
          tests/e2e/free/kitchen-sink.spec.ts:import { DOCKER_CLI_CONTAINER_FREE } from '../shared/docker-config';
          tests/e2e/premium/kitchen-sink.spec.ts:import { DOCKER_CLI_CONTAINER_PREMIUM } from '../shared/docker-config';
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
  verifier_status:
  verifier_notes:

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
  verifier_status:
  verifier_notes:
```

---

## Out-of-scope observations

- The inline hidden-input wrapper-shape discriminator in `tests/e2e/free/inactive-fields.spec.ts` (lines 400-429) and `tests/e2e/free/migrations-per-page.spec.ts` (lines 148-208) duplicate the logic from `tests/e2e/utils/parseHiddenInputWrapper.ts`. Both are documented as intentional in the shared module's header comment: "they are left in place because they project into differently-typed return shapes that don't align with this module's `Record<string, unknown>` return type." This is a test-quality concern (the strict `!Array.isArray(lostValues)` variant in both inline copies may be incorrect for post-apply state per the parseHiddenInputWrapper.ts documentation) but does NOT constitute an inter-file inconsistency between equivalent contexts under the inconsistent-patterns category — it was explicitly accepted as a documented deviation. Belongs to the test-quality finder if not already captured.

- `tests/e2e/premium/migrations-recursive-descent.spec.ts` uses `execSync` (not `execFileSync`) for the `wp eval` call that inserts a usage-index row (line 231-234). This same operation is performed in `mass-migration-admin.spec.ts` via `execSync` as well (line 209-212). No spec uses `execFileSync` for `wp eval` calls specifically (only for `wp post create`, `wp post meta update`, `wp post delete`). This sub-pattern does not form a clean comparable group with exactly equivalent operations across the suite, so it is captured here rather than elevated as a separate finding.

- `tests/e2e/premium/mass-migration-admin.spec.ts` at lines 328-332 contains an inline comment explicitly acknowledging the hardcoded container name is a deviation: "consistency with existing style is acceptable; mixed convention is not." This comment is now outdated — the suite IS in mixed convention (premium/kitchen-sink uses the import; this file hardcodes). The comment itself may mislead future maintainers into treating the hardcoded form as the established precedent. This is a documentation concern, captured under finding-1 rather than as a separate finding.
