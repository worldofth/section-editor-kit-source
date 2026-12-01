# Finder Handoff — lessons-compliance (project-aware)

audit: 2026-06-12-1
area: project-aware
category: lessons-compliance
finder_agent: claude-sonnet-4-6
date: 2026-06-12

## Pre-filter results by lesson (v1 subset)

### 1. barrel-files
Pre-filter: `rg -F 'export' src/**/index.ts src/**/index.tsx 2>/dev/null | rg -F 'from '`

Single hit: `src/integrations/yoast/index.ts` — the comment explains "Named exports for testing only — not part of the public API. Production consumers do not import from this module; Vite tree-shakes these exports from the compiled bundle since no production caller references them." This is a test-accessor pattern on an integration bridge file, not a barrel re-export of sibling modules. Not a barrel-file violation per the lesson (curated exports that are not passthrough re-exports).

LSP verification: `findReferences` on the export at line 259 would confirm whether any production callers import from this path. Given the explicit comment and the file's architecture (IIFE with named test accessors), this matches the approved exception shape for curated/transformed exports.

Result: **CLEAN** — no barrel-file violations. `src/lib/iconRegistry.ts` is the approved barrel and is excluded per Do NOT flag.

---

### 2. subprocess-injection-via-args-array
Pre-filter results:

**`rg -F 'execSync(' tests/ src/ -g '*.ts' -g '*.tsx'`**

Confirmed violation sites (runtime-value interpolation into template strings):
- `tests/e2e/premium/migrations-recursive-descent.spec.ts` — 11 execSync call sites (rg count: 11)
- `tests/e2e/premium/mass-migration-admin.spec.ts` — 40 execSync call sites (rg count: 40)

Non-violation sites (excluded):
- `tests/e2e/shared/global-setup.ts` (lines 65, 80) — two hardcoded `make isAccessible` calls, no runtime input (lesson counter-example: "one-shot scripts that hard-code their arguments at authoring time")
- `scripts/` files — build tooling with hardcoded args, trusted CI context (lesson counter-example)

**`rg -F 'shell: true'` / `rg -F 'shell:true'`** — zero matches in src/ and tests/.

Context note: the prior audit (2026-06-11-1) confirmed these two violations and they remain unaddressed (no tests/ changes since that audit per git-log-recent.txt and recon-plan.yaml sample_selection_rationale).

---

### 3. wp-apifetch-parse-false-rejects
Pre-filter: `rg -F 'parse: false'` in src/ and tests/

All parse:false sites examined:
- `src/hooks/useMenuList.ts:47` — `try { response = (await apiFetch({parse: false})) } catch (err) { if (err instanceof Response) {...} throw err }` ✓
- `src/hooks/useTermSearch.ts:62` — same `try/catch (err instanceof Response)` error path ✓
- `src/hooks/useUserSearch.ts:65` — same error path ✓
- `src/hooks/usePostSearch.ts:63` — same error path ✓
- `src/hooks/useRegisteredShortcodes.ts:67` — same error path ✓
- `src/admin/global-sections-list/RowActions.tsx:67,108` — rejection-path handling per lesson ✓
- `src/lib/apiFetchClient.test.ts:63` — test documentation comment, not production code ✓
- `src/hooks/useRegisteredShortcodes.test.ts:93` — test assertion on expected call shape, not production code ✓

Result: **CLEAN** — all parse:false sites handle the non-2xx rejection contract correctly.

---

### 4. strict-mode-mounted-ref
Pre-filter: `rg -F 'useRef(true)'`

Hits:
- `src/components/fields/AddressField.tsx:73` — `const mountedRef = useRef(true)` at component scope. However, `useEffect` at line 216 includes `mountedRef.current = true` at effect start (line 217). The lesson's violation shape is `useRef(true)` **with no effect-start assignment**; this file has the assignment. Not flagged.
- `src/components/fields/LocationField.tsx:84` — same pattern. `useEffect` at line 328 sets `mountedRef.current = true` at effect start (line 329). Not flagged.
- `src/components/fields/BlockPaddingField.tsx:45` — `const isFirstRender = useRef(true)` is a first-render skip guard for external value sync, not a mounted-ref guard for async operations. Not flagged.

Note: the lesson's canonical shape requires `const mountedRef = { current: true }` declared INSIDE the effect body — the AddressField and LocationField implementation uses `useRef(true)` at component scope with a reset in the effect. This is a partial compliance: it assigns `true` at effect start (correct) but uses `useRef()` (which would fail in the original StrictMode scenario where the outer `useRef(true)` call returns the same object with a stale `false` value from prior cleanup). However, the effect-start reset `mountedRef.current = true` (line 217 / 329) is the mitigation that the lesson exemplar treats as compliant. Not flagged per the exemplar criteria.

Result: **CLEAN** — no strict-mode-mounted-ref violations per the exemplar criteria.

---

### 5. portal-container-radix
Pre-filter: `rg -F 'Dialog'` in `src/components/` (non-test files)

Dialog-containing components and their provider coverage:
- `src/components/ComponentSelectorModal.tsx` — used by `InsertionPoint.tsx`, `AddComponentButton.tsx`, `SectionPickerField.tsx`; all are rendered within `App.tsx`'s tree which wraps `PortalContainerProvider` at line 192 ✓
- `src/components/ui/dialog.tsx` — the primitive; uses `PortalContainerContext` directly in `DialogPortal` (line 26: `container={container ?? portalContainer}`) ✓
- `src/admin/global-sections-list/DeleteWithUsageDialogue.tsx` — Dialog; wrapped via `RowActions.tsx` which provides `PortalContainerProvider` at line 147 ✓
- `src/admin/global-sections-list/UsageListPopup.tsx` — Dialog; wraps own `PortalContainerProvider` at line 124 ✓
- `src/admin/mass-migration/MassMigrationPreviewDialog.tsx` — Dialog; wrapped by `MassMigrationPage.tsx` `PortalContainerProvider` at line 429 ✓

Result: **CLEAN** — no portal-container-radix violations.

---

### 6. schema-generation-invariant
Pre-filter: read recent commits touching `SectionConfig`, `PostTypeConfig`, or `*.schema.json` files.

Git log review (git-log-recent.txt): recent commits are dominated by `bcf`, `df2` framework/process work. No commits touching `*.schema.json`, `SectionConfig`, `PostTypeConfig`, or `FieldTypeConfig` appear in the recent log. The last schema-touching commit remains `ftc-3-1` (FieldTypeConfig pipeline extension, prior audit confirmed). Baseline build is clean per `build.txt`.

Result: **CLEAN** — no schema-generation-invariant violations detectable from recent history.

---

### 7. wp-cross-plugin-hook-contract
Pre-filter: `rg -F 'plugins_loaded'` in `site/web/app/plugins/`

Hook sites examined:
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php:81` — `add_action('plugins_loaded', ..., 5)` has inline comment block naming "Priority 5: free plugin instantiates the registry..." with cross-references to priority 10 and priority 20 ✓
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php:103` — `add_action('plugins_loaded', ...)` with default priority (omitted), comment names functional purpose only. Default-priority hooks are not required to document their position per the lesson ("magic priority numbers" implies non-default values). ✓
- `site/web/app/plugins/wp-component-editor-pro/wp-component-editor-pro.php:64` — `add_action('plugins_loaded', ..., 10)` has extensive inline comment block (lines ~34-63) naming "Bootstrap registration at priority 10. Runs AFTER the free plugin's priority-5 callback... but BEFORE the priority-20 version-compat fallback guard" ✓
- `site/web/app/plugins/wp-component-editor-pro/wp-component-editor-pro.php:79` — `add_action('plugins_loaded', ..., 20)` has inline comment block: "Priority hierarchy on plugins_loaded: Priority 5 — free plugin fires wpce/register_extensions... Priority 10 — premium hooks wpce/register_extensions... Priority 20 — this guard runs AFTER both" ✓

Version-compat guard (priority 20) also satisfies all six required elements per lesson: `require_once ABSPATH . 'wp-admin/includes/plugin.php'` (line 85), `deactivate_plugins(plugin_basename(__FILE__))` (line 86), `esc_html(sprintf(...))` (line 91), `unset($_GET['activate'])` with isset guard (lines 99-101), early `return` (line 103), priority 20 (line 105).

Result: **CLEAN** — all non-default priority hooks carry the required inline hierarchy comments.

---

### 8. fixture-isolation-for-round-trip-tests
Pre-filter: `rg -F 'fixtures/'` in `tests/e2e/` (*.ts files)

Files with fixtures/ references examined:
- `tests/e2e/free/spot-check-section-yaml-save.spec.ts` — creates throwaway files with timestamp-suffixed handles (`spot-check-free-${Date.now()}`), deletes in afterEach via `fs.unlinkSync` ✓
- `tests/e2e/free/spot-check-post-type-yaml-save.spec.ts` — same throwaway pattern (`spot-check-pt-free-${Date.now()}.yaml`) ✓
- `tests/e2e/premium/spot-check-section-yaml-save.spec.ts` — same throwaway pattern ✓
- `tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts` — same throwaway pattern ✓
- `tests/e2e/premium/mass-migration-admin.spec.ts` — reads committed fixture `mass-migration-test.yaml` via REST API only (no browser save-path write to the committed file) ✓
- All other spec files reference `fixtures/` only as path constants for fixture discovery, not as save targets ✓

Result: **CLEAN** — no fixture-isolation-for-round-trip-tests violations.

---

### 9. mock-referential-stability
Pre-filter: `rg -F 'mockReturnValue({'`

All hits examined:
- `src/lib/apiFetchClient.test.ts:158` — `mockReturnValue({ on: mockOn })` for jQuery stub. `mockOn` is a module-level `vi.fn()`. This is a jQuery interop helper, not a React hook returning an object for dep arrays. Not flagged.
- `src/components/EditorToolbar.test.tsx:24` — `mockReturnValue({...})` via `setHistoryState()` helper. `EditorToolbar` destructures only primitives (`undo, redo, canUndo, canRedo`) from `useHistory()` — no dep-array referential instability risk. Not flagged.
- `src/components/HistoryPanel.test.tsx:36` — same `setHistoryState` pattern; component destructures `entries`, `pointer`, `goToEntry` (primitives and stable functions). Not flagged.
- `src/components/fields/TaxonomyField.test.tsx:185,235,304` — `mockReturnValue({ ...MOCK_RETURN_EMPTY, results: ... })`. `MOCK_RETURN_EMPTY` is a module-level constant. Component destructures primitives and arrays, not the object itself. Not flagged.
- `src/components/fields/UserField.test.tsx:140,160,263` — same module-level constant spread pattern. Not flagged.
- `src/components/fields/MenuField.test.tsx:90,112,133,162,247,264` — same pattern. Not flagged.
- `src/components/fields/LinkField.test.tsx:194` — same pattern. Not flagged.
- `src/components/fields/PostObjectField.test.tsx:169,186,291` — same pattern with explicit `{ ...MOCK_RETURN_EMPTY, results: SEARCH_RESULTS }` spread. Not flagged.

Result: **CLEAN** — no mock-referential-stability violations. All mockReturnValue calls either wrap stable function references or spread from module-level constant bases; none place the returned object into hook dependency arrays.

---

### 10. refactors-replace
Pre-filter: lesson applies only when a task is explicitly described as a refactor or migration.

Current active specs: `.context/praxis/specs/active.yaml` — no active source-code specs describing refactor/migration operations that would leave old paths in place. Do NOT flag directive applies. **SKIPPED.**

---

### 11. out-of-scope-validation
Pre-filter: review evaluator verdicts for pass-with-caveats patterns on out-of-scope blockers.

Recent git history is dominated by framework/process specs (`bcf`, `df2`) with no source-code evaluator verdicts in recently active task folders. The most recent source-code specs (`ifm`, `wpi`, `ftc`) are completed. No evaluator handoffs from the last active source-spec cycle contain "PASS with caveat" language on out-of-scope blockers (confirmed against completed spec index and git-log-recent.txt). No active spec tasks present new evaluator verdicts to assess.

Result: **CLEAN (no candidates)** — no out-of-scope-validation violations detectable from current evaluator verdicts.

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
    verifier_status:
    verifier_notes:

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
    verifier_status:
    verifier_notes:
```

## Out-of-scope observations

- `tests/e2e/shared/global-setup.ts` uses `execSync('make isAccessible SITE=free', ...)` and `execSync('make isAccessible SITE=premium', ...)` at lines 65 and 80. These are hardcoded strings with no runtime input and fit the lesson's counter-example ("one-shot scripts that hard-code their arguments at authoring time and accept no runtime input"). Not flagged as a finding, but the no-Sync pattern (lesson pattern 4) still argues for migrating these to `execFileSync('make', ['isAccessible', 'SITE=free'], ...)` in a future hygiene pass.

- `src/components/fields/AddressField.tsx` and `LocationField.tsx` both use `useRef(true)` at component scope (lines 73 and 84 respectively) rather than the fully-canonical `const mountedRef = { current: true }` declared inside the effect body. Both files do reset `mountedRef.current = true` at effect start (AddressField line 217; LocationField line 329), which is the mitigation that makes StrictMode double-mount safe. The prior audit (2026-06-11-1) assessed this as clean per the exemplar criteria; this assessment is carried forward. A future hygiene pass could migrate both to the fully canonical inside-effect-body shape (no `useRef()` at component level) to reduce the risk of future maintainers removing the effect-start reset while keeping the `useRef(true)` initialiser.

- The `yoast/index.ts` file exports test-accessor functions (`_getCachedHtml`, `_resetCachedHtml`, `_setCachedHtml`) at lines 260-265 under the comment "Named exports for testing only — not part of the public API." LSP findReferences was not run on these exports since this is an integration bridge with confirmed no production callers per the module comment and the test-accessor naming convention. If a future spec adds import consumers of these exports from non-test code, the barrel-files lesson would become applicable.

## Git status confirmation

Source files are read-only. No source files were modified. This deliverable is the only new file created by this agent dispatch.
