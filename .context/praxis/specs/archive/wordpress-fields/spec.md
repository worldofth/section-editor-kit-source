# Feature: WordPress Fields

**Status**: Complete — 43/43 tasks passed (2 superseded), 52 sessions, 1050 JS tests + 41 PHP tests, 4 deviations. All 10 phases (1, 2, 3, 4, 5, 5.5, 5.7, 6, 6.1, 7) finished with final browser e2e verification and code review approved.

## Problem Statement

The component editor has a complete field system that is entirely CMS-agnostic. To be useful in production WordPress sites, it needs field types that interact with WordPress-specific subsystems: the media library for file/image/gallery selection, the REST API for relational content lookups (posts, taxonomies, users, menus), and WordPress's content tools (TinyMCE for rich text, oEmbed for embedded content previews).

These integrations must be designed with a minimal CMS surface area. A provider abstraction at the React context level isolates all WordPress dependencies behind a thin service interface, so the field components themselves remain CMS-agnostic. The provider is a tool layer, not a data layer — it provides functions to call WordPress APIs, but never holds per-field state like search results, loading flags, or preview data. Each field manages its own async state via standalone hooks that consume the provider's tools internally. A future CMS adapter could swap the provider implementation without touching any field component code or the field-level hooks, since the hooks depend only on the provider's stable tool interface. This architectural boundary is deliberate — the entire non-WordPress field system was built first precisely to keep the CMS-specific integration layer as thin as possible.

When running outside WordPress (in the dev harness), WordPress-dependent fields render in a read-only disabled state showing any stored value, rather than throwing errors or showing placeholder boxes. This keeps the dev harness fully functional for development work on component configs that include WordPress-dependent fields.

## Epistemic Humility

### What We Know (HIGH confidence)

The `wp.media` API is stable and unchanged since WordPress 3.5. The pattern of creating a frame with `wp.media()`, configuring MIME type filters and single/multiple selection, listening for the `select` event, and extracting attachment data via `.toJSON()` is battle-tested by ACF, CMB2, and every major WordPress meta box plugin. The attachment model returns rich data: `id`, `url`, `title`, `alt`, `mime`, `filename`, `filesizeHumanReadable`, and for images `width`, `height`, and `sizes` (with `thumbnail`, `medium`, `large`, `full` — each having `url`/`width`/`height`). PHP side just needs `wp_enqueue_media()`.

The WP REST API endpoints for posts, pages, categories, tags, and users are stable since WordPress 4.7. Search is via `?search=term`, pagination via `X-WP-Total`/`X-WP-TotalPages` headers, field reduction via `?_fields=id,title`, and authentication via the `X-WP-Nonce` header with a `wp_rest` nonce. The `wp.apiFetch` utility handles nonce middleware automatically when `wp-api-fetch` is enqueued as a script dependency.

The existing compound field pattern (JSON-stringified storage) is proven across six field types (combobox, block-padding, link, address, map, location) and is transparent to the data layer, validation, reconciliation, tabs, and showWhen. All new WordPress-dependent fields that store structured data can follow this same pattern.

The classic menu system (`nav_menu` taxonomy) is the correct target since the plugin forces the classic editor globally. The `nav_menu` REST endpoint at `/wp/v2/nav_menu` returns menu terms with `id`, `name`, `slug`, and `locations`. It requires `edit_theme_options` capability.

The oEmbed proxy endpoint at `/wp-json/oembed/1.0/proxy` accepts a `url` parameter and returns JSON with `html`, `provider_name`, `type`, `title`, and `thumbnail_url`. It requires `edit_posts` capability and caches responses for 24 hours via WordPress transients. WordPress 6.9 supports 30+ providers including YouTube, Vimeo, Twitter, TikTok, Spotify, Reddit, and Bluesky.

Async state (search results, loading flags, error messages, debounce timers) belongs at the field level, not in a shared context provider. Phases 2-5 proved this: the original `useContentSearch` returned a single shared state triplet from the provider, which caused fields to clobber each other's results when multiple relational fields appeared on the same form. The keyed-instance fix (wf-5-6) added complexity to the provider instead of addressing the root cause. The correct separation is: provider gives you tools (stateless functions), fields own their state.

Gallery drag-to-reorder works with existing `@dnd-kit` infrastructure. Validated in Phase 3 (wf-3-3).

The provider pattern has negligible performance impact when the context value is referentially stable (static tools and flags). When the provider held mutable state (search results map), every state change recreated the context value and caused downstream re-renders. Removing mutable state from the provider eliminates this concern entirely.

`wp.apiFetch` nonce handling works automatically in admin context. Validated in Phase 4 (wf-4-1 through wf-4-4) via REST search queries.

Disabled field state renders stored JSON values correctly in dev harness. Validated in Phase 2 (wf-2-3, wf-2-5) and confirmed through Phase 3 and Phase 5 showcase tasks.

### What We're Assuming (MEDIUM confidence)

TinyMCE can be reliably initialized and destroyed within React component lifecycle using `wp.editor.initialize()` and `wp.editor.remove()`. The research confirms this works, but React 18 StrictMode double-mount adds complexity. The `mountedRef` pattern (proven in compound fields for the same StrictMode issue) plus careful `useEffect` cleanup should handle this. The recommended approach is to render just a `<textarea>` and call `wp_enqueue_editor()` in PHP, rather than using `wp_editor()` inside the meta box directly.

`wp.apiFetch` and `wp.media` globals are reliably available on the post edit screen when their script dependencies are correctly enqueued. The plugin already enqueues scripts on `post.php` and `post-new.php` hooks.

### What We Don't Know (Questions to resolve)

Whether TinyMCE's `change`/`keyup` event frequency will cause performance issues when feeding content back to React state on every keystroke. Debouncing the content sync (similar to the existing 100ms validation debounce) may be needed, and the right interval will emerge during implementation.

### How We'll Learn

The provider refactor (Phase 5.5) validates the tools-only pattern by simplifying the existing provider and migrating all four relational fields to field-level hooks. Content fields (Phase 6) then build on this corrected foundation from the start, avoiding the shared-state problems entirely. Phase 7 integration tests validate the full stack end-to-end.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | TinyMCE init/destroy works reliably in React lifecycle with StrictMode | Assumed (medium confidence) | Pending | Phase 6 | Implement wysiwyg field, test mount/unmount/remount cycles | - |
| A2 | Gallery drag-to-reorder works with existing @dnd-kit setup | Assumed (medium confidence) | Validated | Phase 3 | Implemented gallery field with SortableContext grid | Works as expected |
| A3 | Provider pattern has negligible performance impact | Assumed (high confidence) | Invalidated then corrected | Phase 5 | Observed shared state causing re-renders; corrected by removing mutable state from provider | Provider must be tools-only, no mutable state |
| A4 | wp.apiFetch nonce handling works automatically in admin context | Assumed (high confidence) | Validated | Phase 4 | REST search queries from relational fields | Works automatically via wp-api-fetch script dependency |
| A5 | Disabled field state renders stored JSON values correctly in dev harness | Assumed (medium confidence) | Validated | Phase 2-5 | Showcase entries for media and relational fields | All fields parse and display stored JSON in disabled mode |
| A6 | oEmbed proxy HTML is safe to render via dangerouslySetInnerHTML | Assumed (high confidence) | Pending | Phase 6 | Fetch and render previews for YouTube, Twitter, Spotify | - |
| A7 | TinyMCE content sync needs debouncing to avoid performance issues | Assumed (medium confidence) | Pending | Phase 6 | Profile keystroke handling in wysiwyg field | - |
| A8 | Provider can hold per-field async state via shared hooks | Assumed (high confidence) | Invalidated | Phase 5 | Multiple relational fields clobbered shared search state | State belongs at field level, not in provider |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | PHP Infrastructure | Enqueue wp_enqueue_media() and wp-api-fetch on post edit screens. Inject REST URL, nonce, and user capabilities into the React app via a data-cms script tag. Update Vite config to treat wp globals as externals. Enqueue wp_enqueue_editor() for TinyMCE support. | complete | - | - |
| 2 | CMS Provider | Create WordPressProvider context with tool interfaces. Create DevCmsProvider with disabled-state stubs. Wire provider into App and DevApp mount points. Define TypeScript interfaces for the provider contract. | complete | 1 | - |
| 3 | Media Fields | Implement file, image, and gallery field components using openMediaPicker. JSON-stringified compound storage. Thumbnail previews for image and gallery. Drag-to-reorder for gallery via @dnd-kit. Pre-selection of existing attachments on modal open. Remove action to clear selection. Disabled read-only rendering when provider unavailable. | complete | 2 | - |
| 4 | REST Search Infrastructure | Build SearchCombobox UI component for the search-as-you-type pattern used by all relational fields. Test hook contract through TestCmsProvider. | complete | 2 | - |
| 5 | Relational Fields | Implement post object, taxonomy, user, and menu fields. Post type and taxonomy configurable via YAML field config. Taxonomy handles hierarchical display. Menu field with permission-gating. Single and multi-select variants for taxonomy. | complete | 4 | - |
| 5.5 | Provider Refactor | Simplify CmsContextValue to a pure service layer: apiFetch, openMediaPicker, editor wrappers, capabilities, and available flags. Remove all mutable state (ContentSearchEngine, oEmbed state) from the provider. Extract useContentSearch and useOEmbedPreview into standalone field-level hooks in src/hooks/ that call apiFetch internally and manage their own state, debounce timers, and cleanup. Update all four relational fields, both providers (WordPress and Dev), TestCmsProvider, and all affected tests. | pending | 5 | - |
| 6 | Content Fields | Implement wysiwyg field using editor wrappers for TinyMCE lifecycle (init, content sync, cleanup, StrictMode handling). Implement oEmbed field using the field-level useOEmbedPreview hook (URL input with debounced live preview via apiFetch to the proxy endpoint). | pending | 5.5 | - |
| 7 | Testing & Validation | JS unit tests for all new fields and provider implementations. PHP tests for infrastructure changes (enqueue, nonce injection, capabilities serialization). Browser testing of full flow in WordPress admin: media selection, REST search, save/reload persistence. All existing tests continue passing. | pending | 3,5.5,6 | - |

## Requirements

### CMS Provider Infrastructure

A `WordPressProvider` React context wraps the editor app when running inside WordPress. It reads runtime data from a `<script type="application/json" data-cms>` tag injected by the PHP plugin alongside the existing `<script data-config>` tag. This data includes the REST API root URL, a `wp_rest` nonce, and the current user's relevant capabilities (`edit_theme_options`, `upload_files`, `list_users`, `edit_posts`).

The provider exposes a pure service interface with no mutable state:

```typescript
interface CmsContextValue {
  // Tools (stateless functions)
  apiFetch: (path: string) => Promise<unknown>
  openMediaPicker: (config: MediaPickerConfig) => Promise<MediaAttachment | MediaAttachment[] | null>
  editor: {
    initialize: (id: string, settings: RichTextSettings) => void
    remove: (id: string) => void
    getContent: (id: string) => string
  }

  // Static flags
  capabilities: CmsCapabilities
  available: {
    media: boolean
    editor: boolean
  }
}
```

`apiFetch(path)` wraps `window.wp.apiFetch({ path })` into a promise. This is the single entry point for all REST API calls — content search, oEmbed proxy, and any future REST interactions. Field-level hooks compose on top of this.

`openMediaPicker(config)` wraps the `wp.media()` frame lifecycle into a clean promise. The media frame is a global singleton resource (WordPress only allows one media modal at a time), so managing the frame creation, event listeners, and disposal in the provider is appropriate — this is resource management, not state management. The `config` parameter accepts `title` (modal heading), `type` (MIME filter like `'image'`), `multiple` (boolean), and `buttonText` (confirm button label).

`editor` exposes the `wp.editor` imperative API for TinyMCE lifecycle management. These are already stateless tool functions keyed by element ID: `initialize(id, settings)` sets up a TinyMCE instance on a textarea, `remove(id)` tears it down, and `getContent(id)` reads the current content. TinyMCE's built-in ID-based architecture means concurrent editors are naturally isolated without any additional state management.

`capabilities` reflects the current WordPress user's permissions as a static object, read once from the `data-cms` script tag.

`available` indicates whether `wp.media` and `wp.editor` are loaded (detected via polling after mount, since WordPress may load these scripts asynchronously).

Field components consume the provider's tools via convenience hooks: `useCms()` returns the full context, `useCmsCapabilities()` returns just the capabilities object. The async state management hooks (`useContentSearch`, `useOEmbedPreview`) live in `src/hooks/` as standalone hooks that call `useCms().apiFetch` internally.

A `DevCmsProvider` provides stub implementations where `available.media` and `available.editor` are `false`, `apiFetch` rejects with a "CMS not available" error, `openMediaPicker` rejects similarly, and `editor` methods are no-ops. Field components check availability and capabilities and render their stored value in a disabled read-only state when the provider is unavailable. This is the same rendering path used for permission-gated fields — the field component doesn't distinguish between "no CMS provider" and "insufficient permissions," it just knows it can't interact.

### Field-Level Hooks

`useContentSearch()` is a standalone hook in `src/hooks/useContentSearch.ts`. Each invocation creates an independent instance with its own `results`, `loading`, `error` state and debounce timer. It calls `useCms().apiFetch` to execute REST queries. The hook accepts no parameters — the caller passes the endpoint and query to the `search` function. It returns `{ search: (endpoint, query, options) => void, results: SearchResult[], loading: boolean, error: string | null, clearResults: () => void }`. Debounce is 300ms, last-wins. The timer is cleaned up on unmount.

`useOEmbedPreview()` is a standalone hook in `src/hooks/useOEmbedPreview.ts`. Each invocation creates an independent instance with its own `preview`, `loading`, `error` state and debounce timer. It calls `useCms().apiFetch` to fetch oEmbed previews via the WordPress proxy endpoint. It returns `{ fetchPreview: (url) => void, preview: OEmbedResult | null, loading: boolean, error: string | null }`. Debounce is 800ms. The timer is cleaned up on unmount.

Both hooks follow the same pattern: they get `apiFetch` from context, manage their own state via `useState`, manage their own debounce via `useRef`, and clean up on unmount. Multiple instances of the same hook (e.g., two `useContentSearch` calls in two different fields on the same form) are completely isolated from each other automatically — no keys, no engines, no shared state maps.

### PHP Infrastructure

The plugin's `admin_enqueue_scripts` hook (existing, in `wp-component-editor.php`) is extended to call `wp_enqueue_media()` (loads the full media library modal) and add `wp-api-fetch` to the script dependencies (enables `wp.apiFetch` with automatic nonce handling). `wp_enqueue_editor()` is called to load TinyMCE scripts for dynamic initialization.

A new `<script type="application/json" data-cms>` tag is rendered inside the meta box alongside the existing `<script data-config>` tag. It contains:

```json
{
  "restUrl": "https://wp-component-editor.dev.tom-hopkins.com/wp-json/",
  "nonce": "abc123def456",
  "capabilities": {
    "edit_theme_options": true,
    "upload_files": true,
    "list_users": true,
    "edit_posts": true
  }
}
```

The Vite build configuration is updated to mark `wp` as an external global so the bundled React app can reference `window.wp.media` and `window.wp.apiFetch` without bundling them.

### Media Fields

**File field** (`type: 'file'`): Opens the media library with no MIME type filter (all file types). Stores a single attachment as JSON: `{"id": 123, "url": "https://...", "filename": "document.pdf", "mime": "application/pdf", "filesize": "2.4 MB", "icon": "https://..."}`. The UI shows the filename, file size, a MIME type icon, and buttons to select/change or remove the file. When no file is selected, shows a dropzone-style select button.

**Image field** (`type: 'image'`): Opens the media library filtered to `type: 'image'`. Stores a single image attachment as JSON: `{"id": 123, "url": "https://...", "alt": "Alt text", "thumbnail": "https://...300x200.jpg"}` where `thumbnail` is the medium-size URL with fallback to full URL. The UI shows a thumbnail preview with the image dimensions, and buttons to select/change or remove. When no image is selected, shows a placeholder with a select button.

**Gallery field** (`type: 'gallery'`): Opens the media library in multi-select mode filtered to `type: 'image'`. Stores a JSON array of image attachment objects (same shape as image field). The UI shows a sortable grid of thumbnail previews using `@dnd-kit` for drag-to-reorder. Each thumbnail has a remove button. An "Add images" button opens the media library for additional selections. Maximum number of images is configurable via `max` in the field YAML config.

All three fields pre-select existing attachments when reopening the media modal by calling `wp.media.attachment(id).fetch()` and adding to the frame's selection on the `open` event. All three render in disabled read-only mode (showing current value) when the CMS provider is unavailable or the user lacks `upload_files` capability.

### Relational Fields

All relational fields use the `useContentSearch` hook (a standalone field-level hook, not a context consumer) and share a `SearchCombobox` UI component that provides the search input, results dropdown, loading spinner, and empty state. Each field's `useContentSearch()` call creates an independent instance, so multiple relational fields on the same form have completely isolated state.

**Post object field** (`type: 'post-object'`): Searches posts, pages, or custom post types. The YAML config specifies `post_type` (string or array, e.g. `post_type: page` or `post_type: [page, post]`). Queries `GET /wp/v2/{post_type}?search={term}&_fields=id,title,type,status,link&per_page=10`. Stored value is JSON: `{"id": 456, "title": "About Us", "type": "page", "url": "https://..."}`. The results dropdown shows post title with a type badge and status indicator for non-published posts.

**Taxonomy field** (`type: 'taxonomy'`): Searches terms from a specific taxonomy. The YAML config specifies `taxonomy` (e.g. `taxonomy: category`, `taxonomy: post_tag`, or a custom taxonomy slug). Queries `GET /wp/v2/{rest_base}?search={term}&_fields=id,name,slug,parent&per_page=20&hide_empty=false`. For hierarchical taxonomies, results show parent/child indentation. Stored value for single select is JSON: `{"id": 5, "name": "News", "slug": "news", "taxonomy": "category"}`. The field config supports `multiple: true` for multi-select, which stores a JSON array.

**User field** (`type: 'user'`): Searches WordPress users. Queries `GET /wp/v2/users?search={term}&_fields=id,name,slug,avatar_urls&per_page=10`. When the current user lacks `list_users` capability, the query automatically falls back to `?who=authors` (only published authors). Stored value is JSON: `{"id": 1, "name": "John Doe", "avatar": "https://...?s=96"}`. Results show avatar thumbnails alongside user names.

**Menu field** (`type: 'menu'`): Selects from available WordPress navigation menus. Since menu count is typically small, all menus load upfront via `GET /wp/v2/nav_menu?_fields=id,name,slug,locations&per_page=100` rather than using search-as-you-type. Stored value is JSON: `{"id": 2, "name": "Main Menu", "slug": "main-menu", "locations": ["primary"]}`. The dropdown shows menu name and assigned locations. The field renders as disabled (read-only, current value visible) when the user lacks `edit_theme_options` capability — this is resolved by the CMS provider's capabilities object.

### Content Fields

**WYSIWYG field** (`type: 'wysiwyg'`): Embeds a TinyMCE editor within the React component. The stored value is the HTML content as a plain string (not JSON — this is not a compound field). The component renders a `<textarea>` element and uses the provider's `editor` interface to call `editor.initialize(id, settings)` on mount and `editor.remove(id)` on cleanup. Content changes from TinyMCE's `change`/`keyup`/`NodeChange` events are debounced (500ms) before calling `onChange`. The YAML config can specify toolbar buttons via a `toolbar` property. The Visual/Code tab toggle provided by WordPress's editor wrapper is preserved. React StrictMode double-mount is handled via the `mountedRef` pattern (set `true` at effect start, `false` in cleanup).

**oEmbed field** (`type: 'oembed'`): A URL input with a live preview panel. The stored value is the URL as a plain string. The user types or pastes a URL, the `useOEmbedPreview` hook (a standalone field-level hook) fetches a preview via the provider's `apiFetch` calling `GET /oembed/1.0/proxy?url={url}&maxwidth=600` (debounced 800ms), and the returned HTML is rendered below the input in a sandboxed container using `dangerouslySetInnerHTML`. Provider name and content title are shown as metadata above the preview. If the URL doesn't match any oEmbed provider, the preview area shows "No preview available." If the fetch fails, the error state is shown. The preview is display-only and not persisted — it's fetched each time from the cached proxy.

### Permission-Gating

The CMS provider exposes a `capabilities` object reflecting the current WordPress user's capabilities. Field components can check specific capabilities to render as disabled. The mechanism is generic: any field could check any capability, though initially only the menu field checks `edit_theme_options` and media fields check `upload_files`.

When a field is disabled due to insufficient permissions or unavailable CMS provider, it renders its current value as read-only with a subtle visual indicator (muted styling, no interactive controls). If the field has no stored value, it shows a minimal placeholder indicating the field is unavailable. The field does not disappear — it remains visible so users understand the component's full field structure.

## Architecture Overview

### Provider Hierarchy

```
WordPressProvider (or DevCmsProvider)
  └─ ConfigProvider (read-only PageTypeConfig)
       └─ EditorStateProvider (mutable Section[] state)
            └─ ValidationProvider (error tracking)
                 └─ AppContent (toolbar, component tree, hidden input)
```

The CMS provider is outermost because it provides infrastructure tools (API client, media picker, editor wrappers) that field components consume. It is a pure service layer with no mutable state — it holds only referentially stable functions and static flags. All per-field async state (search results, loading indicators, debounce timers, preview data) lives in standalone hooks at the field level, not in the provider.

### Provider Contract (TypeScript Interfaces)

The `CmsContextValue` interface defines the stable contract that any CMS adapter must implement. It exposes three categories of members: tool functions (`apiFetch`, `openMediaPicker`, `editor`), capability flags (`capabilities`), and availability detection (`available`). The WordPress implementation backs these with `wp.apiFetch`, `wp.media`, and `wp.editor`. A future CMS adapter would implement the same interface against different APIs.

Field-level hooks (`useContentSearch`, `useOEmbedPreview`) compose on top of `apiFetch` but are not part of the provider contract. They are shared utilities that any field can import, and they work identically regardless of which CMS adapter provides the underlying `apiFetch` implementation.

### Vite Externals

The Vite build config marks `wp` as a global external. This means `window.wp.media`, `window.wp.apiFetch`, and `window.wp.editor` are accessed at runtime from WordPress's enqueued scripts rather than being bundled. The dev harness build is unaffected since the `DevCmsProvider` never calls these globals.

### Field Registration

Each new field is added to the `FIELD_COMPONENTS` registry in `FieldRenderer.tsx` with one import and one map entry, following the established pattern. All new fields implement the `TextFieldProps` interface (string value in, string onChange out). JSON serialization/deserialization for compound fields happens inside each field component, consistent with the existing compound field architecture.

### Dev Harness Behavior

The `DevCmsProvider` returns stubs where `available.media` and `available.editor` are `false`, `apiFetch` rejects, and `editor` methods are no-ops. Field components detect unavailability and render in disabled read-only mode, showing whatever value is stored in the section data (parsed from JSON). This means component YAML configs in the dev harness can include WordPress-dependent fields — they'll appear in the field list, display stored values, but won't be interactive. No errors are thrown, no placeholder boxes appear, and the rest of the editor continues working normally.

## Data Models

### Media Attachment Storage

```
ImageField value:   '{"id":123,"url":"https://...full.jpg","alt":"Hero image","thumbnail":"https://...300x200.jpg"}'
FileField value:    '{"id":456,"url":"https://...doc.pdf","filename":"report.pdf","mime":"application/pdf","filesize":"2.4 MB","icon":"https://...document.svg"}'
GalleryField value: '[{"id":123,"url":"...","alt":"...","thumbnail":"..."},{"id":789,"url":"...","alt":"...","thumbnail":"..."}]'
```

### Relational Reference Storage

```
PostObjectField value:  '{"id":456,"title":"About Us","type":"page","url":"https://..."}'
TaxonomyField value:    '{"id":5,"name":"News","slug":"news","taxonomy":"category"}'
TaxonomyField (multi):  '[{"id":5,"name":"News","slug":"news","taxonomy":"category"},{"id":10,"name":"Featured","slug":"featured","taxonomy":"post_tag"}]'
UserField value:        '{"id":1,"name":"John Doe","avatar":"https://...?s=96"}'
MenuField value:        '{"id":2,"name":"Main Menu","slug":"main-menu","locations":["primary"]}'
```

### Content Field Storage

```
WysiwygField value: '<p>Rich <strong>text</strong> content with <a href="https://...">links</a></p>'
OEmbedField value:  'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
```

WYSIWYG and oEmbed store plain strings, not JSON. They use the existing simple string value contract, not the compound field pattern. This means they are transparent to the data layer without any JSON parsing — the value is the content itself.

## Testing Strategy

JavaScript tests cover each new field component in isolation using the existing vitest + testing-library patterns. A `TestCmsProvider` wrapper provides controlled mock values for the service interface during tests — a mock `apiFetch` that returns predetermined data, a mock `openMediaPicker`, and stub editor methods. Field-level hooks (`useContentSearch`, `useOEmbedPreview`) are tested independently by verifying they call `apiFetch` correctly and manage their own state lifecycle (debounce, loading, error, cleanup on unmount). Media field tests verify that clicking the select button calls `openMediaPicker` with the correct config and that returned attachment data is stored as the expected JSON. Relational field tests verify the search flow (debounce, loading state, results rendering, selection). Content field tests verify TinyMCE lifecycle (mount, content change, unmount) and oEmbed preview fetching.

PHP tests verify the infrastructure: `wp_enqueue_media()` is called on post edit screens, the `data-cms` script tag contains valid JSON with the correct nonce and capabilities, and user capability serialization is accurate for different roles.

Browser testing via `agent-browser` validates the end-to-end flow in WordPress admin: navigate to a post edit screen, use an image field to select from the media library, use a post object field to search and select a page, save the post, reload, and verify all field data persists through the round-trip.

Validation commands from `.claude/config/commands.json`: `npm run type-check`, `npm run lint`, `npm run test`, `npm run build`, `make test`.

## Acceptance Criteria

The CMS provider pattern cleanly separates WordPress-specific code from field component code. No field component file imports anything from `wp.*` globals or references WordPress APIs directly. All WordPress API calls flow through the provider's `apiFetch` or `openMediaPicker` functions. The provider holds no mutable per-field state — it is a pure service layer.

Media fields open the WordPress media library modal with correct MIME filtering and selection mode, capture selected attachment data, and store it as JSON strings. Existing selections are pre-populated when reopening the modal. Gallery supports multi-select and drag-to-reorder. All media fields show thumbnail or file previews of the current value.

Relational fields provide search-as-you-type with debounced REST API queries. Multiple relational fields on the same form maintain completely isolated search state. Post object searches respect the configured post types. Taxonomy fields handle both hierarchical and flat taxonomies and support single and multi-select. User field falls back to published authors when `list_users` capability is missing. Menu field loads all menus upfront and renders as disabled when `edit_theme_options` is missing.

WYSIWYG field initializes and destroys TinyMCE cleanly within React lifecycle, handles StrictMode double-mount, and syncs content changes back to React state with debouncing. Visual/Code tab toggle works.

oEmbed field fetches previews via the WordPress proxy endpoint and renders the embed HTML. Multiple oEmbed fields on the same form maintain isolated preview state. Provider name and title are displayed. Invalid or unsupported URLs show a clear "no preview available" message.

The dev harness continues to work for all existing fields. WordPress-dependent fields render in disabled read-only mode showing stored values without errors.

All existing JavaScript tests continue passing. New tests cover all new field components, field-level hooks, and provider implementations. PHP tests cover infrastructure changes. Browser tests confirm the end-to-end flow in WordPress admin.

## Review Triggers

- After Phase 5.5 (Provider Refactor) — verify the provider is pure service layer, field-level hooks work correctly, all existing tests pass
- After Phase 6 (Content Fields) — verify TinyMCE lifecycle is stable across mount/unmount cycles, oEmbed previews render correctly using field-level hook
- When 3+ tasks deviate from plan
- User request
