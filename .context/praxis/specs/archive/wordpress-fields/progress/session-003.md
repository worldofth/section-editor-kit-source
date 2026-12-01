## Session 3 - 2026-02-26T01:00:00Z

### Task: wf-2-1 - Define TypeScript interfaces for the CMS provider contract
**Status**: passed
**Complexity**: 1hr

### What was done

Created `src/contexts/CmsContext.tsx` containing the complete CMS provider contract as TypeScript interfaces. The file defines four subsystem hook interfaces that capture the abstraction boundary between the field components and the underlying CMS platform.

`MediaLibraryHook` models the media picker with `openPicker(config)` returning a promise of `MediaAttachment` or `MediaAttachment[]`. The config allows customizing title, MIME type filter, multiple selection, and button text. `MediaAttachment` carries the core file properties (id, url, filename, mime, filesize, icon), while `ImageAttachment` extends it with image-specific fields (alt, thumbnail, width, height).

`ContentSearchHook` models the REST API search interface with `search(endpoint, query, options)` plus reactive `results`, `loading`, and `error` state. `SearchResult` is a union-style shape covering posts, taxonomies, users, and menu items with optional fields like `avatar`, `taxonomy`, and `locations`.

`OEmbedHook` wraps the oEmbed proxy with `fetchPreview(url)` returning an `OEmbedResult` containing HTML, provider name, type, title, and optional thumbnail. `RichTextEditorHook` abstracts TinyMCE lifecycle with `initialize`, `remove`, and `getContent` methods keyed by element ID.

`CmsCapabilities` mirrors the PHP `data-cms` capabilities shape with four boolean permission flags: `upload_files`, `edit_theme_options`, `list_users`, and `edit_posts`. `CmsData` represents the full `data-cms` JSON payload including `restUrl` and `nonce`.

The top-level `CmsContextValue` combines all four hooks with capabilities into a single React context. The context is created with `createContext<CmsContextValue | null>(null)`, and a `useCms()` hook throws when called outside a provider, following the same guard pattern established by `ConfigContext.tsx`. Five convenience hooks (`useMediaLibrary`, `useContentSearch`, `useOEmbed`, `useRichTextEditor`, `useCmsCapabilities`) each delegate to `useCms()` and return their respective slice.

Created `src/contexts/CmsContext.test.tsx` with 7 tests covering the throw-on-missing-provider guard, the full context value passthrough, and each of the five convenience hooks returning the correct slice from the mock provider.

### Decisions Made

- Followed the existing `ConfigContext.tsx` pattern of `createContext<T | null>(null)` with a guarded hook that throws when the context is missing. This gives a clear error message at the call site rather than silent null propagation.
- Made `SearchResult` a single interface with optional fields rather than a discriminated union per entity type. The REST API endpoints for posts, taxonomies, users, and menus each return different subsets of these fields, and a union would have been cumbersome to work with in the search result rendering logic.
- Separated `CmsData` (the raw JSON shape from `data-cms`) from `CmsContextValue` (the processed hooks). The provider implementation in wf-2-2 will parse `CmsData` and construct the hooks, keeping raw transport shape distinct from the runtime API surface.
- Added the `eslint-disable react-refresh/only-export-components` directive because the file intentionally exports multiple hooks alongside the context, which triggers the React Refresh rule. This matches the pattern used in similar context files.

### Validations
- Type-check: PASS
- Tests: PASS (839 tests, 57 files -- 7 new)

### Learnings

- The four capability flags map directly to the field-level permission gates: `upload_files` for media fields (file, image, gallery), `edit_theme_options` for menu fields, `list_users` for user fields, and `edit_posts` for post object fields. This alignment between PHP capabilities and TypeScript interfaces is intentional and will simplify the permission-gating logic in the field components.
- The `MediaLibraryHook.openPicker` returns a promise rather than using callback state, which reflects how `wp.media` actually works (the modal is opened and the user selects, then the frame fires a `select` event). The promise wrapper will be implemented in the WordPress provider.

### Next action

- Proceed to wf-2-2: Implement `WordPressProvider` with real `wp.media`, `wp.apiFetch`, and `wp.editor` integrations that satisfy these interfaces.
