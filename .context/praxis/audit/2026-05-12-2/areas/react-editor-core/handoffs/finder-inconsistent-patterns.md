# Finder: react-editor-core / inconsistent-patterns

Area: react-editor-core
Category: inconsistent-patterns
Audit: 2026-05-12-2
Phase: 3 (finder wave)

## Pre-filter results

**Error-handling sites:**
```
src/hooks/useOEmbedPreview.ts:33
src/hooks/useContentSearch.ts:48
src/components/PreviewPanel.tsx:76, 89
src/admin/global-sections-list/RowActions.tsx:63, 104
src/components/ComponentCard.tsx:124
src/components/ComponentSelectorModal.tsx:172, 180
src/main.tsx:53, 60, 76, 86
src/contexts/WordPressProvider.tsx:114, 139
src/preview/preview.ts:16
```

**Async-flow sites (await):**
src/hooks/useOEmbedPreview.ts, src/hooks/useContentSearch.ts, src/admin/global-sections-list/RowActions.tsx, src/components/ComponentCard.tsx, src/components/ComponentSelectorModal.tsx, src/preview/preview.ts

**Naming-convention sites:**
No `fetch*/get*/load*` prefix inconsistencies found via rg in src/ (excluding fields).

## Judgment pass

### Group 1: REST API callers — RowActions.tsx vs hooks
`RowActions.tsx` uses `wp.apiFetch` with `parse: false` + explicit Response-type handling. `useOEmbedPreview.ts` and `useContentSearch.ts` use `useCms().apiFetch` wrapper (async/await pattern). These are structurally different contexts:
- RowActions: needs 409 vs 204 status discrimination → `parse: false` required
- Hooks: need parsed JSON response → standard apiFetch with implicit parse

Different patterns for different operation shapes — not an inconsistency finding.

### Group 2: JSON parse try/catch at entry points (main.tsx)
All JSON parse try/catch blocks in main.tsx follow the same pattern: `console.error(...)` + `return`. Consistent across 4 locations.

### Group 3: async/await vs .then()
All async code in the area uses `async/await` exclusively (no raw Promise chains). Consistent.

```yaml
findings: []
notes: >
  Pre-filter grouped error-handling and async-flow sites by equivalent context.
  REST API callers show two patterns (parse:false and standard apiFetch) but
  these are justified by different operation requirements (status discrimination
  vs JSON parse). All entry-point JSON parse handlers follow the same pattern.
  All async code uses async/await consistently. No inter-file inconsistency
  found within equivalent-context groups.
```
