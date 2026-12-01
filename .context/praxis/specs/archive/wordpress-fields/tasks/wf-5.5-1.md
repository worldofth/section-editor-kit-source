---
id: wf-5.5-1
title: Redefine CmsContextValue as a pure tools-only interface
phase: 5.5
status: passed
complexity: 1hr
dependencies: [wf-5-5]
validations: [type-check]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

## Context

The CMS provider currently mixes stateless tool functions with mutable per-field state (ContentSearchEngine keyed state map, OEmbedHook shared preview state). Phase 5 review revealed this causes fields to clobber each other's state when multiple relational fields appear on the same form. This task redefines the provider contract to be a pure service layer.

## What to build

Rewrite the `CmsContextValue` interface in `src/contexts/CmsContext.tsx` to expose only stateless tools and static flags:

```typescript
interface CmsContextValue {
  apiFetch: (path: string) => Promise<unknown>
  openMediaPicker: (config: MediaPickerConfig) => Promise<MediaAttachment | MediaAttachment[] | null>
  editor: {
    initialize: (id: string, settings: RichTextSettings) => void
    remove: (id: string) => void
    getContent: (id: string) => string
  }
  capabilities: CmsCapabilities
  available: {
    media: boolean
    editor: boolean
  }
}
```

### Interfaces to remove from CmsContext

- `ContentSearchEngine` — state management moved to field-level hook
- `ContentSearchState` — state management moved to field-level hook
- `ContentSearchHook` — convenience hook removed (field-level hook replaces it)
- `MediaLibraryHook` — folded into `openMediaPicker` + `available.media`
- `RichTextEditorHook` — folded into `editor` + `available.editor`
- `OEmbedHook` — state management moved to field-level hook

### Interfaces to keep in CmsContext (data models used by field-level hooks and components)

- `MediaPickerConfig`, `MediaAttachment`, `ImageAttachment` — media field data models
- `SearchOptions`, `SearchResult` — used by the standalone `useContentSearch` hook
- `OEmbedResult` — used by the standalone `useOEmbedPreview` hook
- `RichTextSettings` — used by the `editor.initialize` signature
- `CmsCapabilities`, `CmsData` — static config/flags

### Hooks to remove

- `useContentSearch()` — replaced by standalone hook in `src/hooks/useContentSearch.ts` (wf-5.5-4)
- `useOEmbed()` — replaced by standalone hook in `src/hooks/useOEmbedPreview.ts` (wf-5.5-5)
- `useRichTextEditor()` — fields access `useCms().editor` directly
- `useMediaLibrary()` — fields access `useCms().openMediaPicker` and `useCms().available.media` directly

### Hooks to keep

- `useCms()` — returns the full `CmsContextValue`
- `useCmsCapabilities()` — convenience accessor for `capabilities`

### Files to examine

- `src/contexts/CmsContext.tsx` — current interfaces, hooks, context definition
- `src/contexts/WordPressProvider.tsx` — current provider implementation (to understand what's being simplified)
- `src/contexts/DevCmsProvider.tsx` — current dev stub (uses current interfaces)

### Patterns to follow

- The existing `ConfigContext.tsx` pattern: context + `createContext` + `useX()` hook that throws if null
- Keep exports that field-level hooks and components need (data model interfaces)

### Testing considerations

- `npm run type-check` will show failures in consumers (WordPressProvider, DevCmsProvider, TestCmsProvider, field components) — these are expected and fixed in subsequent tasks
- No test files need updating in this task — the type errors are the signal that the interface change propagated correctly
