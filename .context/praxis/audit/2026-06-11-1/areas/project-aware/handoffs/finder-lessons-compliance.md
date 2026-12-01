# Finder Handoff — lessons-compliance (project-aware)

audit: 2026-06-11-1
area: project-aware
category: lessons-compliance
finder_agent: claude-sonnet-4-6
date: 2026-06-11

## Pre-filter results by lesson (v1 subset)

### 1. barrel-files
Pre-filter: `rg -F 'export' src/**/index.ts src/**/index.tsx 2>/dev/null | rg -F 'from '`

Candidate files: `src/types/index.ts`, `src/integrations/yoast/index.ts`, `src/admin/global-sections-list/index.tsx`

- `src/types/index.ts` — type definitions module, no re-export pattern
- `src/integrations/yoast/index.ts` — integration entry point, no barrel re-exports
- `src/admin/global-sections-list/index.tsx` — React island entry point, single import, mounts a component

Result: **CLEAN** — no barrel-file violations.

---

### 2. subprocess-injection-via-args-array
Pre-filter: `rg -F 'execSync(' -g '*.ts' -g '*.tsx' -g '*.js'`

Hits (excluding node_modules, dist, vendor):
- `scripts/check-schema-freshness.js` — build tooling, hardcoded args, trusted CI context (counter-example per lesson)
- `scripts/generate-schema.js` — build tooling, hardcoded args, trusted CI context (counter-example per lesson)
- `scripts/lint-config.test.ts` — test script, hardcoded command, no runtime input (counter-example)
- `tests/e2e/shared/global-setup.ts` (lines 65, 80) — two hardcoded `make isAccessible` calls with no runtime input (counter-example)
- `tests/e2e/premium/migrations-recursive-descent.spec.ts` — **VIOLATION** (6 execSync call sites with template-literal interpolation of runtime values)
- `tests/e2e/premium/mass-migration-admin.spec.ts` — **VIOLATION** (40+ execSync call sites with template-literal interpolation of runtime values)

Shell-true check: `rg -F 'shell: true' -g '*.ts' -g '*.tsx' -g '*.js'` — zero matches.

---

### 3. wp-apifetch-parse-false-rejects
Pre-filter: `rg -F 'parse: false'`

Hits:
- `src/hooks/useMenuList.ts:47` — has `try/catch (err instanceof Response)` error path ✓
- `src/hooks/useUserSearch.ts:65` — has `try/catch (err instanceof Response)` error path ✓
- `src/hooks/useTermSearch.ts:62` — has `try/catch (err instanceof Response)` error path ✓
- `src/hooks/usePostSearch.ts:63` — has `try/catch (err instanceof Response)` error path ✓
- `src/hooks/useRegisteredShortcodes.ts:67` — has `try/catch (err instanceof Response)` error path ✓
- `src/admin/global-sections-list/RowActions.tsx:67,108` — has rejection-path handling per lesson ✓
- Test files — commentary/mock shapes, not production code

Result: **CLEAN** — all parse:false sites handle the rejection contract correctly.

---

### 4. strict-mode-mounted-ref
Pre-filter: `rg -F 'useRef(true)'`

Hits:
- `src/components/fields/AddressField.tsx:73` — `const mountedRef = useRef(true)` outside effect body, but useEffect at line 216 includes `mountedRef.current = true` at effect start (the StrictMode-safe mitigation). Per the catalogue exemplar, the violation shape is `useRef(true)` **with no effect-start assignment**. This file has the assignment. **NOT flagged.**
- `src/components/fields/LocationField.tsx:84` — same pattern as AddressField; useEffect at line 328 resets `mountedRef.current = true` at effect start. **NOT flagged.**
- `src/components/fields/BlockPaddingField.tsx:45` — `const isFirstRender = useRef(true)` is a first-render skip guard, not a mounted-ref guard for async operations. **NOT flagged.**

Result: **CLEAN** — no strict-mode-mounted-ref violations per the exemplar criteria.

---

### 5. portal-container-radix
Pre-filter: `rg -F 'Dialog'` in component files

All Dialog-containing components confirmed to have `PortalContainerProvider` in their tree:
- `src/App.tsx` — wraps in `PortalContainerProvider` ✓
- `src/admin/mass-migration/MassMigrationPage.tsx` — wraps in `PortalContainerProvider` ✓
- `src/admin/mass-migration/MassMigrationPendingChangeList.tsx` — wraps in `PortalContainerProvider` ✓
- `src/admin/global-sections-list/RowActions.tsx` — wraps in `PortalContainerProvider` ✓
- `src/admin/global-sections-list/UsageListPopup.tsx` — wraps in `PortalContainerProvider` ✓
- `src/admin/section-usage-list/SectionUsageList.tsx` — passes `portalContainer` to `UsageListPopup` which wraps it ✓
- `src/components/ComponentSelectorModal.tsx` — inside `App.tsx` tree which wraps `PortalContainerProvider` ✓

Result: **CLEAN** — no portal-container-radix violations.

---

### 6. schema-generation-invariant
Pre-filter: read recent commits touching `SectionConfig` or `PostTypeConfig`; flag manual JSON schema edits.

Git log review: recent commits touching schema files show `npm run generate:schema` usage consistently. Most recent schema-touching commit `f358a715 [ftc-3-1]` (2026-05-26) added `FieldTypeConfig` via the generator pipeline — confirmed by commit message. No manual edits to `*.schema.json` files detected in recent history.

Current schema files (`component.schema.json`, `post-type.schema.json`, `field-type.schema.json`) match generator output per `check-schema-freshness.js` (baseline shows clean build).

Result: **CLEAN** — no schema-generation-invariant violations.

---

### 7. wp-cross-plugin-hook-contract
Pre-filter: `rg -F 'plugins_loaded'` — verify priority values carry inline comments.

Hits:
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php:81` — `add_action('plugins_loaded', ..., 5)` has inline comment block explicitly naming "Priority 5: free plugin instantiates the registry..." with cross-reference to priority 10 and priority 20 ✓
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php:103` — `add_action('plugins_loaded', ...)` with default priority (10), no explicit priority argument, comment names functional purpose only. Default-priority hooks are not required to document their position per the lesson ("magic priority number" implies non-default values).  ✓
- `site/web/app/plugins/wp-component-editor-pro/wp-component-editor-pro.php:64` — `add_action('plugins_loaded', ..., 10)` has extensive inline comment block (lines 34-63) naming "Bootstrap registration at priority 10. Runs AFTER the free plugin's priority-5 callback... but BEFORE the priority-20 version-compat fallback guard" ✓
- `site/web/app/plugins/wp-component-editor-pro/wp-component-editor-pro.php:79` — `add_action('plugins_loaded', ..., 20)` has inline comment "Priority hierarchy on plugins_loaded: Priority 5 — free... Priority 10 — premium... Priority 20 — this guard runs AFTER both" ✓

Result: **CLEAN** — all non-default priority hooks carry the required inline hierarchy comments.

---

### 8. fixture-isolation-for-round-trip-tests
Pre-filter: `rg -F 'fixtures/'` in test files — verify no test mutates committed fixture files in place.

Files with `fixtures/` references:
- `tests/e2e/free/spot-check-section-yaml-save.spec.ts` — creates throwaway files with timestamp-suffixed handles, deletes in afterEach ✓
- `tests/e2e/free/spot-check-post-type-yaml-save.spec.ts` — same throwaway pattern ✓
- `tests/e2e/premium/spot-check-section-yaml-save.spec.ts` — same pattern ✓
- `tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts` — same pattern ✓
- `tests/e2e/premium/mass-migration-admin.spec.ts` — reads from committed fixture `mass-migration-test.yaml` via REST API only (no save-path write); fixture comment explicitly states it is not throwaway but also not mutated ✓
- Other files reference fixtures/ as a path constant or directory reference only ✓

Result: **CLEAN** — no fixture-isolation-for-round-trip-tests violations.

---

### 9. mock-referential-stability
Pre-filter: `rg -F 'mockReturnValue({'`

Hits include:
- `src/lib/apiFetchClient.test.ts:158` — `mockReturnValue({ on: mockOn })` for jQuery stub. `mockOn` is a module-level `vi.fn()`. The inline object wraps a stable function; this is a local setup for jQuery interop (not a React hook returning an object for dep arrays). **NOT flagged.**
- `src/components/EditorToolbar.test.tsx:24` — `setHistoryState` function calls `mockReturnValue({...})` with inline object. But `EditorToolbar` destructures only primitives (`undo, redo, canUndo, canRedo`) from `useHistory()` — no dep-array referential instability risk. **NOT flagged.**
- `src/components/HistoryPanel.test.tsx:36` — same `setHistoryState` pattern; component destructures primitives and functions, no dep-array issue. **NOT flagged.**
- `src/components/fields/TaxonomyField.test.tsx:185,235,304` — `mockReturnValue({ ...MOCK_RETURN_EMPTY, results: ... })`. `MOCK_RETURN_EMPTY` is a module-level constant. `TaxonomyField` destructures primitives and arrays from `useTermSearch()`, not the object itself in dep arrays. **NOT flagged.**
- Similar patterns in `LinkField.test.tsx`, `PostObjectField.test.tsx`, `UserField.test.tsx`, `MenuField.test.tsx` — all with module-level base constants spread with overrides; all components destructure primitives/arrays. **NOT flagged.**

Result: **CLEAN** — no mock-referential-stability violations (all hooks return primitives or the returned objects are not placed in dependency arrays).

---

### 10. refactors-replace
Pre-filter: per lesson, only applies when a task is "explicitly described as a refactor or migration." No currently active source spec tasks are described as refactor/replace operations that would leave old paths in place. **SKIPPED** — no applicable context per Do NOT flag directive.

---

### 11. out-of-scope-validation
Pre-filter: review evaluator verdicts for pass-with-caveats patterns on out-of-scope blockers.

The recent git history (since 2025-01-01) is dominated by framework/process specs (`bcf`, `df2`) with no source-code evaluator verdicts in active spec task folders. The most recent source-code specs (`ifm`, `wpi`, `ftc`) are completed. No evaluator handoffs from the last active source-spec cycle contain "PASS with caveat" language on out-of-scope blockers (checked via baseline git-log-recent.txt and completed spec index). **Pre-filter returns zero current candidates.**

Result: **CLEAN (no candidates)** — no out-of-scope-validation violations detectable from current evaluator verdicts.

---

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
    verifier_status:
    verifier_notes:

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
    verifier_status:
    verifier_notes:
```

## Out-of-scope observations

- The `tests/e2e/shared/global-setup.ts` file uses `execSync('make isAccessible SITE=free', ...)` and `execSync('make isAccessible SITE=premium', ...)` at lines 65 and 80. These are hardcoded strings with no runtime input and fit the lesson's counter-example ("one-shot scripts that hard-code their arguments at authoring time and accept no runtime input"). Not flagged as a finding, but the no-Sync pattern (lesson pattern 4) still argues for migrating these to `execFileSync('make', ['isAccessible', 'SITE=free'], ...)` in a future hygiene pass.

- The `scripts/check-schema-freshness.js` and `scripts/generate-schema.js` use `execSync` with hardcoded command strings (no runtime user input). These fit the build-tooling counter-example. Not flagged.

- The `strict-mode-mounted-ref` pre-filter returned two candidates (`AddressField.tsx`, `LocationField.tsx`) but both have `mountedRef.current = true` at effect start, satisfying the StrictMode mitigation. The catalogue exemplar explicitly excludes cases with an effect-start assignment. Not flagged.

- The `mock-referential-stability` pre-filter returned several `mockReturnValue({...})` hits, but all involve hooks whose return values are destructured into primitives (not used as objects in dependency arrays). The lesson's trigger condition ("component uses that value in dependency arrays") is not met. Not flagged.
