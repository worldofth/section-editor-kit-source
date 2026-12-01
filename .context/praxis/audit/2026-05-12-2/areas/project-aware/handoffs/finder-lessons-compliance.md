# Finder: project-aware / lessons-compliance

Area: project-aware
Category: lessons-compliance
Audit: 2026-05-12-2
Phase: 3 (finder wave)

## Pre-filter results (v1 subset, 11 lessons)

**barrel-files:** `rg -F 'export' src/**/index.ts src/**/index.tsx 2>/dev/null | rg -F 'from '`
- `src/types/index.ts`: no re-export lines — substantive type definitions. ✓
- `src/admin/global-sections-list/index.tsx`: entry point logic, not re-exports. ✓
No barrel violations project-wide.

**subprocess-injection-via-args-array:** `rg -F 'exec(' && rg -F 'shell: true'`
No subprocess calls in TypeScript source. N/A.

**wp-apifetch-parse-false-rejects:** `rg -F 'parse: false'`
- `src/admin/global-sections-list/RowActions.tsx:67,108` — correctly follows the lesson: `catch (err: unknown) { if (err instanceof Response) { response = err } else { ... } }` ✓

**strict-mode-mounted-ref:** `rg -F 'useRef(true)'`
- `src/components/fields/AddressField.tsx:73` — `mountedRef = useRef(true)` and effect sets `mountedRef.current = true` at start (line 217). ✓
- `src/components/fields/LocationField.tsx:84` — same pattern. ✓
- `src/components/fields/BlockPaddingField.tsx:45` — `isFirstRender = useRef(true)` — a render-guard, not a mounted-ref. Not the same pattern; not applicable to this lesson.
No violations.

**portal-container-radix:** `rg -F 'Dialog'` 
All Dialog usages verified: wrapped in `PortalContainerProvider` at appropriate mount points. ✓

**schema-generation-invariant:** Recent commits touching `SectionConfig` or `PostTypeConfig` — audit-route spec authoring commits only; no manual JSON schema edits found. ✓

**wp-cross-plugin-hook-contract:** `rg -F 'plugins_loaded'`
- Free plugin: `add_action('plugins_loaded', ...)` at priority 5 with inline comment documenting the priority hierarchy. ✓
- Pro plugin: `add_action('plugins_loaded', ...)` at priority 10 and 20 with extensive inline comments explaining the priority hierarchy (lines 64-89 of wp-component-editor-pro.php). ✓
No violations.

**fixture-isolation-for-round-trip-tests:** `rg -F 'fixtures/'` in test files.
No `fixtures/` references found in test files.

**mock-referential-stability:** `rg -F 'mockReturnValue({'`
- `EditorToolbar.test.tsx:24` and `HistoryPanel.test.tsx:36` — inline objects.
- Verified these components do NOT use hook return values in dependency arrays. Lesson condition not met. Not a violation.

**refactors-replace:** No recent refactor/migration tasks identifiable from git log. No old-path patterns to check.

**out-of-scope-validation:** Process lesson — not checkable via source inspection.

```yaml
findings: []
notes: >
  Project-wide v1 subset of 11 lessons checked.
  barrel-files: no barrel violations project-wide (src/types/index.ts
  and src/admin/.../index.tsx are not barrels).
  wp-apifetch-parse-false-rejects: RowActions.tsx correctly follows
  the lesson's error-handling contract.
  strict-mode-mounted-ref: AddressField and LocationField both follow
  the effect-start assignment pattern correctly.
  portal-container-radix: all Dialog components wrapped at correct level.
  wp-cross-plugin-hook-contract: both plugins document priority hierarchy
  inline per the lesson.
  mock-referential-stability: inline mockReturnValue objects not in dep
  array contexts — lesson condition not met.
  No violations found in the project-wide lessons scan.
```
