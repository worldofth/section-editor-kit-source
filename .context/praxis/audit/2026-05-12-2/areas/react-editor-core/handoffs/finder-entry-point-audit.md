# Finder: react-editor-core / entry-point-audit

Area: react-editor-core
Category: entry-point-audit
Audit: 2026-05-12-2
Phase: 3 (finder wave)

## Pre-filter

No deterministic pre-filter for this category. Entry points enumerated from:
- Known entry points: `src/main.tsx` (WordPress DOM initialization), `src/App.tsx` (React root), `src/admin/global-sections-list/index.tsx` (island mount), `src/preview/preview.ts` (preview iframe)

## Judgment pass

### main.tsx — initSectionEditors()

The function reads JSON from DOM script tags and initializes React editors. Evaluated boundary contract:

**Input validation (lines 26-100):**
- Container existence: checked (`containers.length === 0` guard → early return with `console.warn`)
- Required elements (`hiddenInput`, `rootElement`, `configScript`): each checked individually with `console.error` + `return`
- JSON parse: wrapped in try/catch with `console.error` + `return` on failure
- `cmsData` missing `restUrl`/`nonce`: validated at lines 96-100 with appropriate guards

The entry-point validation is thorough. JSON parse errors surface to the console with contextual messages. Missing elements short-circuit cleanly.

**Finding**: No boundary-contract violations found in `main.tsx`.

### src/admin/global-sections-list/index.tsx — mountIslands()

Entry point for the global sections list admin island. The function queries DOM elements by data attributes and mounts React roots.

```typescript
function mountIslands(): void {
  const cells = document.querySelectorAll<HTMLElement>('[data-wce-global-sections-row]')
  if (cells.length === 0) { return }
  // ... mount RowActions islands
}
```

**Input validation**: DOM attribute values (`uniqueId`, `rowName`, `editUrl`) are read as strings. No explicit undefined guard on `dataset.wceGlobalSectionsRow` — but the QuerySelector already filters to elements with that attribute, so `dataset.wceGlobalSectionsRow` is guaranteed non-null when the loop runs. Validated as acceptable.

**Finding**: No boundary-contract violations found in `mountIslands()`.

### src/preview/preview.ts — readConfig()

Reads preview config from a DOM script tag. Returns null on missing/invalid config with `console.error`.

Boundary contract: appropriate null-return on missing tag, JSON parse error caught and logged. Callers must handle null return — and `readConfig()` is called in the init path where the null check is present (verified by reading lines 50-70 of preview.ts).

**Finding**: No boundary-contract violations found.

```yaml
findings: []
notes: >
  Evaluated all four known entry points in react-editor-core:
  main.tsx (initSectionEditors), App.tsx (React root — no entry validation,
  receives pre-validated props from main.tsx), 
  src/admin/global-sections-list/index.tsx (mountIslands), 
  src/preview/preview.ts (readConfig).
  All entry points validate inputs at the boundary before forwarding to inner
  logic. JSON parse errors are caught with contextual console.error and clean
  returns. No missing-validation, undocumented-precondition, or
  no-boundary-error-handling findings.
```
