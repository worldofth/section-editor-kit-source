# Finder: react-editor-core / lessons-compliance

Area: react-editor-core
Category: lessons-compliance
Audit: 2026-05-12-2
Phase: 3 (finder wave)

## Pre-filter results

Pre-filter is per-lesson for the v1 subset (11 lessons).

**barrel-files:** `rg -F 'export' src/**/index.ts src/**/index.tsx 2>/dev/null | rg -F 'from '`
- `src/types/index.ts` — contains type definitions, not re-exports. Not a barrel.
- `src/admin/global-sections-list/index.tsx` — contains island-mount logic. Not a barrel.
No barrel files found.

**subprocess-injection-via-args-array:** `rg -F 'exec('` and `rg -F 'shell: true'`
No subprocess calls in `src/`. N/A (TypeScript client code).

**wp-apifetch-parse-false-rejects:** `rg -F 'parse: false'`
- `src/admin/global-sections-list/RowActions.tsx:67,108` — both parse:false usages
- Both usages follow the lesson's prescribed pattern: the raw Response is caught (`err instanceof Response`), status-discriminated (204/409), and non-2xx errors are surfaced to the user via `window.alert`. The lesson's error-handling contract is followed correctly.
No violations.

**strict-mode-mounted-ref:** `rg -F 'useRef(true)'`
- `src/components/fields/LocationField.tsx:84` and `AddressField.tsx:73` — both in the fields area (out of scope for react-editor-core).
- In react-editor-core: `src/components/fields/WysiwygField.tsx` (in fields area). 
- `src/hooks/useGlobalSectionOrphanReconciliation.ts` — no `useRef(true)` found.
No violations in react-editor-core area.

**portal-container-radix:** `rg -F 'Dialog'` in component files
- `RowActions.tsx`, `DeleteWithUsageDialogue.tsx`, `UsageListPopup.tsx`, `ComponentSelectorModal.tsx` — all Dialog uses.
- `RowActions.tsx:147` wraps in `<PortalContainerProvider container={portalContainer}>` ✓
- `UsageListPopup.tsx:124` wraps in `<PortalContainerProvider container={portalContainer}>` ✓  
- `DeleteWithUsageDialogue.tsx` — uses Dialog but is always rendered inside RowActions which provides PortalContainerProvider. ✓
- `ComponentSelectorModal.tsx` — Dialog rendered inside App.tsx which mounts `PortalContainerProvider`. ✓
No violations.

**mock-referential-stability:** `rg -F 'mockReturnValue({'`
- `EditorToolbar.test.tsx:24` and `HistoryPanel.test.tsx:36` — inline objects in mockReturnValue.
- Both components use destructured functions directly in JSX onClick handlers, NOT in `useCallback`/`useEffect` dependency arrays. The lesson's "when it applies" condition (hook return value in dep arrays) is not met. No instability risk.
No violations.

**wp-cross-plugin-hook-contract:** `rg -F 'plugins_loaded'` — applies to PHP, out of scope for react-editor-core area.

**Other lessons** (fixture-isolation, refactors-replace, schema-generation-invariant, out-of-scope-validation): No pre-filter hits or out-of-scope for this area.

```yaml
findings: []
notes: >
  All 11 v1-subset lessons checked for react-editor-core area.
  barrel-files: no index.ts barrel found. subprocess-injection: N/A
  (TS client code). wp-apifetch-parse-false-rejects: RowActions.tsx
  uses parse:false correctly per lesson contract. strict-mode-mounted-ref:
  no violations in this area. portal-container-radix: all Dialog components
  wrapped in PortalContainerProvider at the appropriate level.
  mock-referential-stability: inline mockReturnValue() objects used but
  not in dep-array contexts — lesson condition not met. No violations found.
```
