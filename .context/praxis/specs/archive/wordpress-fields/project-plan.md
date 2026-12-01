# Implementation Plan: WordPress Fields

**Spec**: `.claude/specs/wordpress-fields/spec.md`
**Created**: 2026-02-26
**Total Complexity**: ~28hr across ~30 tasks in 8 phases (includes Phase 5.5 provider refactor)
**Updated**: 2026-02-27 — Spec revision after Phase 5 review identified provider architecture issue

## Approach

We're building a CMS provider abstraction that isolates all WordPress-specific API calls (wp.media, wp.apiFetch, wp.editor) behind a React context, so field components remain CMS-agnostic. The provider is a pure service layer — it exposes stateless tool functions (`apiFetch`, `openMediaPicker`, `editor` wrappers), static capability flags, and availability detection. It holds no mutable per-field state.

Per-field async state (search results, loading flags, error messages, debounce timers, oEmbed previews) lives in standalone field-level hooks (`useContentSearch`, `useOEmbedPreview`) in `src/hooks/`. Each hook invocation creates an independent instance with its own state, so multiple fields on the same form are automatically isolated. The hooks call `useCms().apiFetch` internally — they compose on top of the provider's tools but are not part of the provider contract.

The provider sits outside the existing context hierarchy in `App.tsx` because it's infrastructure rather than data. When `available.media` or `available.editor` is `false` (dev harness, missing scripts), fields render in a disabled read-only state showing their stored JSON value — the same rendering path used for permission-gated fields.

All new WordPress-dependent fields follow the established compound field pattern: JSON-stringified storage transparent to the data layer. Each field parses its JSON value on render and stringifies on onChange, exactly like `LinkField` at `src/components/fields/LinkField.tsx:59-100`. The two content fields (wysiwyg, oEmbed) store plain strings, not JSON.

### Why This Approach

The provider pattern was chosen because the existing codebase already separates concerns this way — `ConfigProvider` provides read-only config, `EditorStateProvider` provides mutable state, `ValidationProvider` provides error tracking. Adding a CMS service provider follows the same compositional pattern without disrupting anything. The alternative of injecting WordPress globals directly into field components was rejected because it would couple field code to WordPress and break the dev harness.

The field-level hook approach for `useContentSearch` and `useOEmbedPreview` was chosen over a provider-managed state approach after Phase 5 revealed that sharing async state at the provider level caused fields to clobber each other's results. The original plan put debounce timers and search state inside the provider (via `ContentSearchEngine`), which meant every state change recreated the context value and caused downstream re-renders. A keyed-instance fix (wf-5-6) added complexity without addressing the root cause. The correct separation: provider gives you tools (stateless functions), fields own their state.

All four relational fields share the same `useContentSearch` hook and `SearchCombobox` UI component. The hook handles debounced fetch/error/loading logic; the component handles async search-as-you-type UI. Each field's `useContentSearch()` call creates an independent instance — no keys, no shared state maps, no engines.

### Alternatives Considered

**Direct wp.apiFetch in field components**: Rejected because it couples field code to WordPress globals. Every field would need conditional guards for dev harness mode, duplicating the "is WordPress available?" check across 10 components. The provider centralizes this.

**Provider-managed async state (original approach)**: Implemented in Phases 2-5, then invalidated. The provider held a `ContentSearchEngine` with a keyed state map and `OEmbedHook` with shared preview state. Multiple consumers clobbered each other. A keyed-instance fix added complexity without solving the root issue. Refactored in Phase 5.5 to push all async state to field-level hooks.

**Extending existing ComboboxSelect for async search**: Rejected because ComboboxSelect's architecture (static options array, client-side `cmdk` filtering) would need fundamental restructuring to support async loading, debounce, and server-driven results. A purpose-built SearchCombobox is cleaner.

## Codebase Patterns Identified

**Provider composition**: `App.tsx:57-67` nests `PortalContainerProvider > ConfigProvider > EditorStateProvider > ValidationProvider`. The CMS provider wraps this entire stack since it provides infrastructure consumed by field components at any depth.

**Field registration**: `FieldRenderer.tsx:42-67` maps type strings to components via `FIELD_COMPONENTS` record. Adding a new field type requires one import and one map entry. All standard fields implement `TextFieldProps` (`types.ts:33-36`) which narrows value to `string` and onChange to `(value: string) => void`.

**Compound field JSON pattern**: `LinkField.tsx:59-67` parses value with `JSON.parse` and merges with defaults. `LinkField.tsx:90-100` stringifies back via `onChange(JSON.stringify(next))`. The `internalChange` ref at line 72 prevents external value prop changes from re-parsing during internal edits.

**DnD reordering**: `ComponentList.tsx` uses `DndContext` + `SortableContext` with `verticalListSortingStrategy`. `RepeaterField.tsx` uses the same pattern with `useSortable` for drag handles and `arrayMove` for reorder. Gallery field will use the same `@dnd-kit` API but with `rectSortingStrategy` for grid layout.

**Debounce**: `ValidationContext.tsx:64-71` uses `setTimeout` in `useEffect` with cleanup. `AddressField.tsx:78` uses a `useRef<ReturnType<typeof setTimeout>>` for manual debounce of Places API requests. The REST search hook will follow the `useRef` debounce pattern since it's imperative (triggered by input changes, not state-derived).

**PHP plugin structure**: `wp-component-editor.php:45-59` hooks `admin_enqueue_scripts` with screen/post-type guards. `MetaBox.php:22-46` renders the container with `<script data-config>` + hidden input + root div. `AssetLoader.php:18-53` reads Vite manifest and enqueues script/styles.

**Test patterns**: JS tests use `vitest` + `@testing-library/react` + `userEvent`. Field tests create a config object and defaultProps with mocked `onChange`/`onBlur`, then assert on rendered output and callback arguments (see `LinkField.test.tsx:1-50`). PHP tests run via `make test` in Docker with the WordPress test suite.

## Implementation Phases

### Phase 1: PHP Infrastructure

**Goal**: Extend the WordPress plugin to enqueue the media library, REST API client, and TinyMCE scripts, and inject CMS runtime data (REST URL, nonce, capabilities) into the page as a `<script data-cms>` tag alongside the existing `<script data-config>` tag.

**Complexity**: 1hr
**Dependencies**: None

**Tasks**:

1. **wf-1-1**: Extend admin_enqueue_scripts to load WordPress media, REST, and editor dependencies

   The existing `admin_enqueue_scripts` hook at `wp-component-editor.php:45-59` calls `$assetLoader->enqueue()`. Before that call, add three WordPress enqueue calls: `wp_enqueue_media()` to load the full media library modal (jQuery, Backbone, media views), add `'wp-api-fetch'` to the script dependencies in `AssetLoader.php:32-38` so `window.wp.apiFetch` is available with automatic nonce middleware, and call `wp_enqueue_editor()` to load TinyMCE for dynamic initialization.

   The `wp_enqueue_media()` call should pass `['post' => $post]` to associate uploads with the current post. The `wp_enqueue_editor()` call loads TinyMCE, quicktags, and the `wp.editor` API without rendering an editor instance.

   Files: `wp-component-editor.php:45-59`, `AssetLoader.php:32-38`
   Pattern: The existing screen guard at `wp-component-editor.php:48-50` ensures these only load on the post edit screen. Add the enqueue calls between the guard and `$assetLoader->enqueue()`.
   Validation: `make test`, `npm run type-check`

2. **wf-1-2**: Inject CMS runtime data as a data-cms script tag in MetaBox render

   Add a `<script type="application/json" data-cms>` tag inside `MetaBox.php:render()` at line 42, after the existing `<script data-config>` tag and before the hidden input. The JSON payload contains `restUrl` (from `rest_url()`), `nonce` (from `wp_create_nonce('wp_rest')`), and a `capabilities` object with boolean flags for `upload_files`, `edit_theme_options`, `list_users`, and `edit_posts` (each checked via `current_user_can()`).

   Files: `MetaBox.php:22-46`
   Pattern: Follow the existing `data-config` injection at line 42: `echo '<script type="application/json" data-cms>' . $cmsJson . '</script>';`
   Validation: `make test` (write a PHPUnit test that verifies the data-cms tag contains valid JSON with the expected keys)

**Gotchas**:
- `wp_enqueue_media()` must be called before any script output. The existing hook timing at `admin_enqueue_scripts` is correct for this.
- `wp_enqueue_editor()` is separate from `wp_editor()` — it loads scripts without rendering a textarea. This is the correct call for our use case where TinyMCE is initialized dynamically via JS.
- The nonce must use the action `'wp_rest'` to match `wp.apiFetch`'s automatic nonce middleware.

---

### Phase 2: CMS Provider (COMPLETE — to be refactored in Phase 5.5)

**Goal**: Create the React context infrastructure that exposes WordPress API hooks to field components. Define TypeScript interfaces for the provider contract, implement the WordPress provider (real API calls), the dev CMS provider (disabled stubs), and a test provider (controllable mocks). Wire providers into the app mount points and configure Vite externals.

**Note**: This phase was implemented with the provider managing per-field async state (ContentSearchEngine, OEmbedHook). Phase 5 review identified this as architecturally incorrect — the provider should be a pure service layer. Phase 5.5 refactors the provider to expose only stateless tools and moves all async state management to field-level hooks.

**Complexity**: 4hr
**Dependencies**: Phase 1

**Tasks**:

1. **wf-2-1**: Define TypeScript interfaces for the CMS provider contract

   Create `src/contexts/CmsContext.tsx` with the full provider contract. Define interfaces for each hook's return type: `MediaLibraryHook` (with `openPicker` returning `Promise<Attachment | Attachment[]>`, `available` boolean), `ContentSearchHook` (with `search`, `results`, `loading`, `error`, `clearResults`), `OEmbedHook` (with `fetchPreview`, `preview`, `loading`, `error`), `RichTextEditorHook` (with `initialize`, `remove`, `getContent`, `available`). Define a `CmsCapabilities` interface with boolean flags for `upload_files`, `edit_theme_options`, `list_users`, `edit_posts`. Define a `CmsContextValue` interface combining all hooks plus `capabilities`. Create the React context with `createContext<CmsContextValue | null>(null)` and a `useCms()` hook that throws if used outside a provider. Also export individual convenience hooks: `useMediaLibrary()`, `useContentSearch()`, `useOEmbed()`, `useRichTextEditor()`, `useCmsCapabilities()` — each calls `useCms()` and returns the relevant slice.

   Define data model interfaces: `MediaAttachment` (id, url, filename, mime, filesize, icon — used by file field), `ImageAttachment` extending it (alt, thumbnail, width, height — used by image/gallery), `SearchResult` (id, title, type, status, url — generic for post/taxonomy/user/menu), `OEmbedResult` (html, provider_name, type, title, thumbnail_url).

   Files: New file `src/contexts/CmsContext.tsx`
   Pattern: Follow `ConfigContext.tsx:1-57` for context creation and hook export pattern. The `useConfig()` hook at line 23 throws if context is null — same pattern here.
   Validation: `npm run type-check`, `npm run test -- --run`

2. **wf-2-2**: Implement WordPressProvider with real wp.media, wp.apiFetch, and wp.editor integrations

   Create `src/contexts/WordPressProvider.tsx`. This component reads CMS data from a `cmsData` prop (parsed from `<script data-cms>`) and provides real implementations of all four hooks.

   `useMediaLibrary` stores the `wp.media` frame in a `useRef` (not state — Backbone view isn't serializable, per research). `openPicker(config)` creates/reuses a frame with `wp.media({ title, button: { text: config.buttonText }, library: { type: config.type }, multiple: config.multiple })`, listens for `'select'` event, and resolves the promise with attachment data mapped to `MediaAttachment`/`ImageAttachment`. Uses a ref for `onChange` to avoid stale closures. Calls `frame.dispose()` in a cleanup effect. Pre-selects existing attachments on `'open'` event via `wp.media.attachment(id).fetch()`. The `available` flag is `true` when `window.wp?.media` exists and the user has `upload_files` capability.

   `useContentSearch` manages `results`, `loading`, `error` state. The `search(endpoint, query, options)` function debounces at 300ms via a `useRef` timer (following the `AddressField.tsx:78` pattern), then calls `wp.apiFetch({ path })` with the constructed query string. Handles pagination headers via `{ parse: false }` mode when needed.

   `useOEmbed` manages `preview`, `loading`, `error` state. `fetchPreview(url)` debounces at 800ms, then calls `wp.apiFetch({ path: '/oembed/1.0/proxy?url=...' })`.

   `useRichTextEditor` wraps `wp.editor.initialize()`, `wp.editor.remove()`, and `wp.editor.getContent()`. The `available` flag checks `window.wp?.editor`.

   Files: New file `src/contexts/WordPressProvider.tsx`
   Pattern: Follow `LinkField.tsx:72` `internalChange` ref pattern for avoiding stale closures. Follow `AddressField.tsx:78` debounce ref pattern.
   Validation: `npm run type-check`, `npm run test -- --run`

3. **wf-2-3**: Implement DevCmsProvider with disabled stubs for the dev harness

   Create `src/contexts/DevCmsProvider.tsx`. All `available` flags are `false`. All action functions are no-ops (openPicker returns a rejected promise, search/fetchPreview do nothing). Capabilities are all `false`. Results/preview/error states are their empty defaults. This ensures field components detect `available: false` and render in disabled read-only mode without errors.

   Files: New file `src/contexts/DevCmsProvider.tsx`
   Pattern: Minimal implementation — stable references via module-level constants for the no-op functions to avoid unnecessary re-renders.
   Validation: `npm run type-check`, `npm run test -- --run`

4. **wf-2-4**: Create TestCmsProvider for unit tests with controllable mock data

   Create `src/test/TestCmsProvider.tsx`. Accepts optional overrides for each hook's return value. Defaults match the DevCmsProvider (all unavailable), but tests can pass `mediaLibrary: { openPicker: mockFn, available: true }` to simulate WordPress availability. This follows the `GoogleMapsProvider` mock pattern where test files mock the provider to just render children with controlled data (see `AddressField.test.tsx:7-9`).

   Files: New file `src/test/TestCmsProvider.tsx`
   Pattern: Follow the GoogleMapsProvider mock pattern — tests import `TestCmsProvider` and wrap their renders.
   Validation: `npm run type-check`, `npm run test -- --run`

5. **wf-2-5**: Wire providers into main.tsx, App.tsx, DevApp.tsx and add Vite externals

   In `main.tsx:27`, after finding `<script data-config>`, also look for `<script type="application/json" data-cms>` and parse its JSON content. Pass the parsed CMS data as a new `cmsData` prop to `App`.

   In `App.tsx`, accept `cmsData` as an optional prop. When present, wrap the existing provider stack with `WordPressProvider`. The provider hierarchy becomes: `PortalContainerProvider > WordPressProvider > ConfigProvider > EditorStateProvider > ValidationProvider`. When `cmsData` is absent (shouldn't happen in WordPress, but defensive), fall through without the CMS provider.

   In `DevApp.tsx:152-157`, wrap the `App` mount with `DevCmsProvider` instead of `WordPressProvider`.

   In `vite.config.ts:21-23`, add Rollup externals to treat `wp` as a global:
   ```
   rollupOptions: {
     input: 'src/main.tsx',
     external: ['wp'],
     output: { globals: { wp: 'window.wp' } },
   }
   ```

   Update the `AppProps` interface at `App.tsx:12-19` to include `cmsData?: CmsData`.

   Files: `main.tsx:27-44`, `App.tsx:12-19,54-69`, `DevApp.tsx:152-157`, `vite.config.ts:21-23`
   Pattern: Follow the existing `<script data-config>` parsing at `main.tsx:27` for the `<script data-cms>` parsing.
   Validation: `npm run type-check`, `npm run build`, `npm run test -- --run`

**Gotchas**:
- Vite externals only affect the production build, not dev mode. Since the dev harness uses `DevCmsProvider` and never references `window.wp`, this is fine. But if someone tries to render `WordPressProvider` in dev mode, `window.wp` will be undefined — the `available` checks handle this gracefully.
- The `wp.media` frame appends to `document.body`, not inside the React tree. No portal is needed, but the frame must be disposed on component unmount to prevent DOM leaks.
- `wp.apiFetch` is configured by WordPress core with automatic nonce middleware via `wpApiSettings`. We don't need to manually set the `X-WP-Nonce` header — `wp-api-fetch` handles this when enqueued as a dependency.
- React StrictMode double-mount means provider effects that set up external resources (like wp.media frames) must handle init/cleanup/re-init. Use `mountedRef` pattern per lessons.md.

---

### Phase 3: Media Fields

**Goal**: Implement file, image, and gallery field components using the `useMediaLibrary` hook. All three use JSON-stringified compound storage. Image is implemented first as it validates the provider pattern end-to-end with the simplest interaction model.

**Complexity**: 6hr
**Dependencies**: Phase 2

**Tasks**:

1. **wf-3-1**: Implement ImageField component with media library integration

   Create `src/components/fields/ImageField.tsx` implementing `TextFieldProps`. Uses `useMediaLibrary()` hook. Parses stored JSON value to `ImageAttachment` (`{id, url, alt, thumbnail}`) following the `LinkField.tsx:59-67` parse pattern with defaults. When `available` is true, renders a "Select Image" button that calls `openPicker({ title: 'Select an Image', type: 'image', multiple: false, buttonText: 'Use this image' })`. On selection, stores the attachment as JSON string via `onChange(JSON.stringify({...}))`. Shows a thumbnail preview of the current image (using the `thumbnail` URL with fallback to `url`). Provides "Change" and "Remove" buttons. When `available` is false or user lacks `upload_files` (check via `useCmsCapabilities()`), renders in disabled read-only mode showing the thumbnail if a value exists, or a muted placeholder if empty. Pre-selects the current attachment when reopening the media modal. Register in `FieldRenderer.tsx:42-67` with `image: ImageField`.

   Write tests in `ImageField.test.tsx` using `TestCmsProvider`. Test: renders select button when available, calls openPicker with correct config, displays thumbnail after selection, remove clears value, disabled state when unavailable, parses stored JSON correctly, handles empty/malformed values gracefully.

   Files: New `src/components/fields/ImageField.tsx`, new `src/components/fields/ImageField.test.tsx`, edit `FieldRenderer.tsx:42-67`
   Pattern: Follow `LinkField.tsx` compound field pattern. Follow `LinkField.test.tsx:1-50` test structure.
   Validation: `npm run type-check`, `npm run test -- --run src/components/fields/ImageField.test.tsx`

2. **wf-3-2**: Implement FileField component for general file selection

   Create `src/components/fields/FileField.tsx` implementing `TextFieldProps`. Same architecture as ImageField but with no MIME type filter (accepts all files). Stored JSON: `{id, url, filename, mime, filesize, icon}`. The UI shows filename, file size, and a MIME type icon (from the attachment's `icon` URL) instead of a thumbnail preview. The "Select File" button opens the media library with `type: undefined` (all files). Register in `FieldRenderer.tsx` with `file: FileField`.

   Write tests in `FileField.test.tsx` covering: select button, openPicker config (no type filter), file info display, remove, disabled state.

   Files: New `src/components/fields/FileField.tsx`, new `src/components/fields/FileField.test.tsx`, edit `FieldRenderer.tsx:42-67`
   Pattern: Follows ImageField closely — extract shared disabled-state rendering if significant duplication emerges.
   Validation: `npm run type-check`, `npm run test -- --run src/components/fields/FileField.test.tsx`

3. **wf-3-3**: Implement GalleryField with multi-select and drag-to-reorder

   Create `src/components/fields/GalleryField.tsx` implementing `TextFieldProps`. Stored value is a JSON array of `ImageAttachment` objects. Uses `useMediaLibrary()` with `multiple: true`. Renders a sortable grid of thumbnail previews using `@dnd-kit` with `rectSortingStrategy` (grid layout) instead of `verticalListSortingStrategy` (linear layout). Each thumbnail has a remove button (small X overlay). An "Add Images" button opens the media library for additional selections (appended to existing array). A `max` option from `config.options?.max` limits the total count. Uses `arrayMove` from `@dnd-kit/sortable` for reorder (same as `RepeaterField.tsx`). Pre-selects all existing attachments when reopening the modal. Register in `FieldRenderer.tsx` with `gallery: GalleryField`.

   Write tests covering: renders thumbnails for stored images, add button opens picker in multi mode, drag-to-reorder changes array order, remove button removes specific image, max limit disables add button, disabled state when unavailable.

   Files: New `src/components/fields/GalleryField.tsx`, new `src/components/fields/GalleryField.test.tsx`, edit `FieldRenderer.tsx:42-67`
   Pattern: DnD follows `RepeaterField.tsx:2-4,47-56` pattern but with grid strategy. JSON array pattern follows gallery spec data model.
   Validation: `npm run type-check`, `npm run test -- --run src/components/fields/GalleryField.test.tsx`

4. **wf-3-4**: Add dev harness showcase entries for media fields

   Add `image`, `file`, and `gallery` field entries to the showcase config at `src/dev/configs/showcase.yaml` under a new "WordPress Fields" section or within the existing examples category. Include sample stored JSON values so the fields render in disabled read-only mode with visible thumbnails/file info in the dev harness.

   Files: Edit `src/dev/configs/showcase.yaml`
   Pattern: Follow existing showcase field entries in the same file.
   Validation: `npm run dev:harness`, open `http://localhost:5177/dev.html`, click Load Sample, verify media fields appear in disabled state with sample data visible.

**Gotchas**:
- The `thumbnail` URL from `wp_prepare_attachment_for_js()` uses the `medium` size, which may not exist for small images. Fall back to `sizes.full.url` then `url`.
- Gallery field pre-selection on modal open: must call `wp.media.attachment(id).fetch()` for each existing image and add to the frame's selection. This is async — use `Promise.all` on the fetches before adding to selection in the `'open'` event handler.
- The `rectSortingStrategy` import path is `@dnd-kit/sortable` — same package already in dependencies.

---

### Phase 4: REST Search Infrastructure (COMPLETE — hook to be extracted in Phase 5.5)

**Goal**: Build the shared search infrastructure that all relational fields depend on. The `useContentSearch` hook handles debounced REST API queries via `wp.apiFetch`, and the `SearchCombobox` component provides the async search-as-you-type UI pattern.

**Note**: The `useContentSearch` hook was implemented as part of the provider's `ContentSearchEngine` (keyed state map in `WordPressProvider`). Phase 5.5 extracts it into a standalone hook in `src/hooks/useContentSearch.ts` that calls `apiFetch` internally. The `SearchCombobox` component and its tests are unaffected by this change.

**Complexity**: 2hr
**Dependencies**: Phase 2

**Tasks**:

1. **wf-4-1**: Implement useContentSearch hook with debounced REST queries

   The `useContentSearch` hook is already defined in the CMS provider contract (wf-2-1). Its WordPress implementation lives in `WordPressProvider.tsx` (wf-2-2). This task ensures the hook's behavior is thoroughly tested in isolation.

   Create `src/hooks/useContentSearch.test.tsx` that tests the hook's behavior through `TestCmsProvider` with a mock `search` implementation. Verify: 300ms debounce (call search, assert not fired immediately, advance timers, assert fired), loading state transitions, error handling, results clearing, `_fields` option for payload reduction, `per_page` option. The hook should also support a `clearResults()` call that resets results to empty.

   Note: The actual hook implementation is part of the `WordPressProvider` (wf-2-2). This task adds focused test coverage and verifies the hook contract is correct.

   Files: New `src/hooks/useContentSearch.test.tsx`
   Pattern: Use `vi.useFakeTimers()` and `vi.advanceTimersByTime(300)` for debounce testing.
   Validation: `npm run test -- --run src/hooks/useContentSearch.test.tsx`

2. **wf-4-2**: Build SearchCombobox async UI component for relational field search

   Create `src/components/ui/search-combobox.tsx`. This is a new component (not extending `combobox-select.tsx`) designed for server-side search. Props: `onSearch: (query: string) => void`, `results: SearchResult[]`, `loading: boolean`, `error: string | null`, `value: SearchResult | SearchResult[] | null` (current selection), `onSelect: (item: SearchResult) => void`, `onRemove?: (item: SearchResult) => void` (for multi-select), `placeholder?: string`, `multiple?: boolean`, `renderResult?: (item: SearchResult) => ReactNode` (custom result rendering for avatars, badges, etc.), `disabled?: boolean`.

   The component renders a text input that calls `onSearch` on every keystroke (the debounce happens in the hook, not the component). Below the input, a dropdown shows results when the input is focused and has content. Loading state shows a spinner. Error state shows an error message. Empty results shows "No results found." Selected items display as chips below the input (multi-select) or as the input value (single-select). The `renderResult` prop allows relational fields to customize how each result appears (e.g., user field shows avatar, post field shows type badge).

   Write tests covering: renders input, fires onSearch on typing, shows loading spinner, shows results, selects item, multi-select chip display, remove chip, disabled state, custom renderResult, empty state.

   Files: New `src/components/ui/search-combobox.tsx`, new `src/components/ui/search-combobox.test.tsx`
   Pattern: Styling follows existing `combobox-select.tsx` for consistency (same border, focus ring, dropdown styles). Interaction is fundamentally different (server-driven, not client-filtered).
   Validation: `npm run type-check`, `npm run test -- --run src/components/ui/search-combobox.test.tsx`

**Gotchas**:
- The SearchCombobox must handle the case where the user types, results load, but then the user clears the input before results arrive. The loading state should be cancelled (or results ignored) when the input is empty.
- For multi-select, already-selected items should not appear in the results dropdown (or should appear dimmed/disabled).
- Results from `wp.apiFetch` for posts use `title.rendered` (HTML entity-encoded), not `title.raw`. The SearchCombobox should render result titles as text content, not HTML.

---

### Phase 5: Relational Fields (COMPLETE — fields to be migrated in Phase 5.5)

**Goal**: Implement the four relational field types using the shared `useContentSearch` hook and `SearchCombobox` component. Each field customizes the REST endpoint, query parameters, result rendering, and stored value shape.

**Note**: All four fields currently import `useContentSearch` from `CmsContext.tsx` (provider-level keyed engine). Phase 5.5 migrates them to import from `src/hooks/useContentSearch.ts` (standalone field-level hook with identical API minus the key parameter). Task wf-5-6 (keyed instance isolation) will be superseded by the Phase 5.5 refactor.

**Complexity**: 5hr
**Dependencies**: Phase 4

**Tasks**:

1. **wf-5-1**: Implement PostObjectField for searching posts and pages

   Create `src/components/fields/PostObjectField.tsx` implementing `TextFieldProps`. Uses `useContentSearch` to query `GET /wp/v2/{post_type}?search={term}&_fields=id,title,type,status,link&per_page=10`. The `post_type` is read from `config.options.post_type` (string or array). When it's an array, each type is queried separately and results are merged (the WP REST API doesn't support multi-type queries in a single call). Stored JSON: `{id, title, type, url}`. The result dropdown shows post title with a small type badge (e.g., "Page", "Post") and a status indicator for non-published posts (e.g., "Draft" in muted text). Current selection displays the title with a clear button. Register in `FieldRenderer.tsx` with `'post-object': PostObjectField`.

   Write tests covering: search input triggers query with correct endpoint, results display with type badges, selection stores correct JSON, clear removes value, disabled state, multiple post_type config.

   Files: New `src/components/fields/PostObjectField.tsx`, new `src/components/fields/PostObjectField.test.tsx`, edit `FieldRenderer.tsx`
   Pattern: Uses `SearchCombobox` with custom `renderResult` for type badges.
   Validation: `npm run type-check`, `npm run test -- --run src/components/fields/PostObjectField.test.tsx`

2. **wf-5-2**: Implement TaxonomyField with hierarchical display and multi-select

   Create `src/components/fields/TaxonomyField.tsx` implementing `TextFieldProps`. Reads `config.options.taxonomy` for the taxonomy slug (e.g., `'category'`, `'post_tag'`). The REST base may differ from the taxonomy slug (e.g., `category` has rest_base `categories`, `post_tag` has `tags`). Store a mapping of common taxonomies to their REST bases, with a fallback to the slug itself for custom taxonomies.

   For small taxonomies (under 50 terms): loads all terms upfront via `GET /wp/v2/{rest_base}?per_page=50&hide_empty=false` and renders as a filterable list rather than search-as-you-type. For larger taxonomies: uses `SearchCombobox` with `GET /wp/v2/{rest_base}?search={term}&_fields=id,name,slug,parent&per_page=20&hide_empty=false`.

   Hierarchical taxonomies (where `parent` field is present in results) show indentation: child terms are indented with a visual indicator. The hierarchy is built client-side by grouping terms by `parent` and nesting.

   Single-select stores JSON: `{id, name, slug, taxonomy}`. Multi-select (when `config.options.multiple: true`) stores JSON array: `[{id, name, slug, taxonomy}, ...]`. Register in `FieldRenderer.tsx` with `taxonomy: TaxonomyField`.

   Write tests covering: single-select search and selection, multi-select with chips, hierarchical indentation, small taxonomy upfront load, clear/remove, disabled state.

   Files: New `src/components/fields/TaxonomyField.tsx`, new `src/components/fields/TaxonomyField.test.tsx`, edit `FieldRenderer.tsx`
   Pattern: Multi-select variant follows the `SearchCombobox` multi-mode with chip display.
   Validation: `npm run type-check`, `npm run test -- --run src/components/fields/TaxonomyField.test.tsx`

3. **wf-5-3**: Implement UserField with avatar display and capability fallback

   Create `src/components/fields/UserField.tsx` implementing `TextFieldProps`. Queries `GET /wp/v2/users?search={term}&_fields=id,name,slug,avatar_urls&per_page=10`. When the user lacks `list_users` capability (checked via `useCmsCapabilities()`), the query automatically appends `&who=authors` to only return published authors. Stored JSON: `{id, name, avatar}` where `avatar` is `avatar_urls['96']` (96px size). Results show a small avatar thumbnail (24px circle) alongside the user name using a custom `renderResult`. Current selection displays the avatar and name. Register in `FieldRenderer.tsx` with `user: UserField`.

   Write tests covering: search queries correct endpoint, avatar display in results, selection stores correct JSON, `who=authors` fallback when lacking list_users, disabled state.

   Files: New `src/components/fields/UserField.tsx`, new `src/components/fields/UserField.test.tsx`, edit `FieldRenderer.tsx`
   Pattern: Uses `SearchCombobox` with custom `renderResult` for avatar + name layout.
   Validation: `npm run type-check`, `npm run test -- --run src/components/fields/UserField.test.tsx`

4. **wf-5-4**: Implement MenuField with upfront load and permission-gating

   Create `src/components/fields/MenuField.tsx` implementing `TextFieldProps`. Unlike other relational fields, menus are loaded upfront (not search-as-you-type) since the count is typically small. On mount, fetches all menus via `GET /wp/v2/nav_menu?_fields=id,name,slug,locations&per_page=100` using `wp.apiFetch`. Renders as a `Select` dropdown (Radix Select component, already used by other fields like `LinkField.tsx:123-138`) rather than `SearchCombobox`. Each option shows the menu name and assigned locations (comma-separated, muted text). Stored JSON: `{id, name, slug, locations}`.

   Permission-gating: checks `edit_theme_options` via `useCmsCapabilities()`. When missing, renders as disabled with the current stored value visible but no interaction. This uses the same disabled rendering path as media fields when `available` is false.

   Register in `FieldRenderer.tsx` with `menu: MenuField`.

   Write tests covering: loads menus on mount, displays in select dropdown, selection stores correct JSON, shows locations, disabled when lacking edit_theme_options, disabled when CMS unavailable.

   Files: New `src/components/fields/MenuField.tsx`, new `src/components/fields/MenuField.test.tsx`, edit `FieldRenderer.tsx`
   Pattern: Select component follows `LinkField.tsx:123-138` Radix Select pattern. Permission check follows the `available` flag pattern from media fields.
   Validation: `npm run type-check`, `npm run test -- --run src/components/fields/MenuField.test.tsx`

5. **wf-5-5**: Add dev harness showcase entries for relational fields

   Add `post-object`, `taxonomy`, `user`, and `menu` field entries to the showcase config at `src/dev/configs/showcase.yaml`. Include sample stored JSON values so the fields render in disabled read-only mode with visible selection data (post title, term name, user name, menu name) in the dev harness.

   Files: Edit `src/dev/configs/showcase.yaml`
   Pattern: Follow the media field showcase entries from wf-3-4.
   Validation: `npm run dev:harness`, verify relational fields appear disabled with sample data.

**Gotchas**:
- REST API responses use `title.rendered` for posts (HTML-encoded string, e.g., `"Hello &amp; World"`). Decode HTML entities before displaying and before storing in the selection JSON.
- Taxonomy REST bases don't always match the taxonomy slug. `category` -> `categories`, `post_tag` -> `tags`. Custom taxonomies use their `rest_base` if set, otherwise fall back to the slug. A simple lookup map for builtins plus fallback handles this.
- The `nav_menu` endpoint requires `edit_theme_options` capability even for reading. If the user lacks this capability, the fetch will return a 403. The MenuField should handle this gracefully — if the fetch fails with a permissions error, render as disabled.
- User avatar URLs from the REST API are Gravatar URLs. They always resolve to something (default mystery person icon for users without Gravatar). No broken-image handling needed.

---

### Phase 5.5: Provider Refactor

**Goal**: Simplify `CmsContextValue` to a pure service layer exposing only stateless tools (`apiFetch`, `openMediaPicker`, `editor` wrappers), static `capabilities`, and `available` flags. Remove all mutable state from the provider. Extract `useContentSearch` and `useOEmbedPreview` into standalone field-level hooks in `src/hooks/` that call `apiFetch` internally and manage their own state, debounce timers, and cleanup. Update all consumers (four relational fields, both providers, TestCmsProvider, all affected tests).

**Complexity**: 3hr
**Dependencies**: Phase 5

**Motivation**: Phase 5 review revealed the provider was doing double duty as both an API tool layer and a state management layer. The `ContentSearchEngine` held a keyed state map in `WordPressProvider`, and the `OEmbedHook` held shared preview state. Multiple relational fields on the same form clobbered each other's search results. A keyed-instance fix (wf-5-6) added complexity to the provider instead of addressing the root cause. The correct separation: the provider gives you tools (stateless functions), fields own their state.

**Tasks**:

1. **wf-5.5-1**: Redefine CmsContextValue as a pure tools-only interface

   Rewrite the `CmsContextValue` interface in `src/contexts/CmsContext.tsx` to expose only:
   - `apiFetch: (path: string) => Promise<unknown>` — wraps `wp.apiFetch({ path })`
   - `openMediaPicker: (config: MediaPickerConfig) => Promise<MediaAttachment | MediaAttachment[] | null>` — wraps the `wp.media` frame lifecycle
   - `editor: { initialize, remove, getContent }` — wraps `wp.editor` imperative API
   - `capabilities: CmsCapabilities` — static user capability flags
   - `available: { media: boolean; editor: boolean }` — runtime availability detection

   Remove the `ContentSearchEngine`, `ContentSearchState`, `ContentSearchHook`, `OEmbedHook`, `OEmbedResult`, `MediaLibraryHook`, `RichTextEditorHook` interfaces from CmsContext (or keep data-model interfaces like `SearchResult`, `OEmbedResult`, `MediaAttachment` etc. that are still needed by field-level hooks and components). Remove the `useContentSearch()`, `useOEmbed()`, `useRichTextEditor()`, `useMediaLibrary()` convenience hooks — the provider now only needs `useCms()` and `useCmsCapabilities()`. Keep `SearchOptions`, `SearchResult`, `MediaPickerConfig`, `MediaAttachment`, `ImageAttachment`, `OEmbedResult`, `RichTextSettings` as data-model interfaces since they're used by field-level hooks and components.

   Files: `src/contexts/CmsContext.tsx`
   Validation: `npm run type-check` (expect failures in consumers — fixed in subsequent tasks)

2. **wf-5.5-2**: Simplify WordPressProvider to implement the tools-only interface

   Rewrite `src/contexts/WordPressProvider.tsx` to remove all mutable state (`searchStates`, `searchTimersRef`, `oEmbedPreview`, `oEmbedLoading`, `oEmbedError`, `oEmbedTimerRef`). The provider should only:
   - Keep `mediaFrameRef` for the wp.media singleton frame lifecycle (this is resource management, not state)
   - Poll for `wp.media` and `wp.editor` availability (existing polling logic)
   - Expose `apiFetch` as a thin wrapper around `window.wp!.apiFetch!({ path })`
   - Expose `openMediaPicker` with the existing frame creation/select/close logic
   - Expose `editor` with the existing `wp.editor.initialize/remove/getContent` wrappers
   - Expose `capabilities` from `cmsData.capabilities`
   - Expose `available: { media: wpMediaAvailable && cmsData.capabilities.upload_files, editor: wpEditorAvailable }`

   The context value should be referentially stable (all members are either static or referentially stable callbacks). Use `useMemo` with stable dependencies.

   Files: `src/contexts/WordPressProvider.tsx`
   Validation: `npm run type-check`

3. **wf-5.5-3**: Simplify DevCmsProvider and TestCmsProvider for tools-only interface

   Update `src/contexts/DevCmsProvider.tsx`: `apiFetch` rejects with "CMS not available", `openMediaPicker` rejects similarly, `editor` methods are no-ops (`getContent` returns `''`), `capabilities` all false, `available: { media: false, editor: false }`.

   Update `src/test/TestCmsProvider.tsx`: Accept optional overrides for `apiFetch`, `openMediaPicker`, `editor`, `capabilities`, `available`. Defaults match DevCmsProvider.

   Files: `src/contexts/DevCmsProvider.tsx`, `src/test/TestCmsProvider.tsx`
   Validation: `npm run type-check`, `npm run test -- --run src/contexts/DevCmsProvider.test.tsx`

4. **wf-5.5-4**: Extract useContentSearch as a standalone field-level hook

   Create `src/hooks/useContentSearch.ts`. The hook calls `useCms().apiFetch` internally. Each invocation creates an independent instance with its own `results`, `loading`, `error` state (via `useState`) and debounce timer (via `useRef`). Returns `{ search: (endpoint, query, options?) => void, results: SearchResult[], loading: boolean, error: string | null, clearResults: () => void }`. Debounce is 300ms, last-wins. Timer is cleaned up on unmount.

   The implementation moves the search/debounce logic that currently lives in `WordPressProvider.tsx:218-238` into this standalone hook, replacing the `key` parameter with simple local state.

   Create `src/hooks/useContentSearch.test.ts` with tests: 300ms debounce, loading state transitions, error handling, results clearing, cleanup on unmount, two independent instances don't interfere.

   Files: New `src/hooks/useContentSearch.ts`, new `src/hooks/useContentSearch.test.ts`
   Validation: `npm run type-check`, `npm run test -- --run src/hooks/useContentSearch.test.ts`

5. **wf-5.5-5**: Extract useOEmbedPreview as a standalone field-level hook

   Create `src/hooks/useOEmbedPreview.ts`. The hook calls `useCms().apiFetch` internally. Each invocation creates an independent instance with its own `preview`, `loading`, `error` state and debounce timer. Returns `{ fetchPreview: (url) => void, preview: OEmbedResult | null, loading: boolean, error: string | null }`. Debounce is 800ms. Timer cleaned up on unmount.

   The implementation moves the oEmbed logic from `WordPressProvider.tsx:255-284` into this standalone hook.

   Create `src/hooks/useOEmbedPreview.test.ts` with tests: 800ms debounce, preview state transitions, error handling, cleanup, empty URL clears state.

   Files: New `src/hooks/useOEmbedPreview.ts`, new `src/hooks/useOEmbedPreview.test.ts`
   Validation: `npm run type-check`, `npm run test -- --run src/hooks/useOEmbedPreview.test.ts`

6. **wf-5.5-6**: Migrate relational fields and update all tests

   Update imports in `PostObjectField.tsx`, `TaxonomyField.tsx`, `UserField.tsx`, `MenuField.tsx` to import `useContentSearch` from `src/hooks/useContentSearch` instead of `src/contexts/CmsContext`. The hook's return type is the same (`{ search, results, loading, error, clearResults }`) so field component code should need minimal changes — primarily just the import path.

   Update `WordPressProvider.test.tsx` to test the tools-only provider interface (remove contentSearch engine tests, keep media/editor/capabilities tests). Update `DevCmsProvider.test.tsx` similarly. Update any relational field tests that mock the provider's `contentSearch` property — they should now either mock `apiFetch` or use `TestCmsProvider` with a mock `apiFetch`.

   Mark task wf-5-6 (keyed instance isolation) as superseded since the field-level hook approach eliminates the need for keyed instances entirely.

   Files: `PostObjectField.tsx`, `TaxonomyField.tsx`, `UserField.tsx`, `MenuField.tsx`, `WordPressProvider.test.tsx`, `DevCmsProvider.test.tsx`, relational field test files
   Validation: `npm run type-check`, `npm run test -- --run`, `npm run build`

**Gotchas**:
- The `openMediaPicker` promise must handle the wp.media frame's asynchronous lifecycle (create frame, listen for select/close events, resolve promise). This is the one piece of "stateful" logic that stays in the provider because the media frame is a global singleton resource — WordPress only allows one media modal at a time.
- The `apiFetch` wrapper should just be `(path: string) => window.wp!.apiFetch!({ path })` — don't add error handling or nonce logic here, `wp.apiFetch` handles that internally.
- The `editor` wrapper functions should be direct pass-throughs to `window.wp?.editor?.initialize/remove/getContent` with fallback no-ops when `wp.editor` isn't loaded.
- Field-level hooks must clean up their debounce timers on unmount to prevent memory leaks and state-updates-after-unmount warnings.
- The `useContentSearch` hook in `src/hooks/` is a new file — the old `useContentSearch` function in `CmsContext.tsx` should be removed entirely.

---

### Phase 6: Content Fields

**Goal**: Implement the wysiwyg field (TinyMCE integration) and oEmbed field (URL input with live preview). These are the most complex integrations due to TinyMCE's lifecycle management and oEmbed's HTML rendering. Both fields build on the corrected provider architecture from Phase 5.5.

**Complexity**: 4hr
**Dependencies**: Phase 5.5

**Tasks**:

1. **wf-6-1**: Implement WysiwygField with TinyMCE lifecycle management

   Create `src/components/fields/WysiwygField.tsx` implementing `TextFieldProps`. This field stores plain HTML strings (not JSON — not a compound field). Renders a `<textarea>` element with a unique ID. Uses `useCms()` to access the `editor` interface and calls `editor.initialize(id, settings)` on mount and `editor.remove(id)` on cleanup.

   The `useEffect` follows the React pattern from the TinyMCE research. Set `mountedRef.current = true` at effect start (critical for StrictMode per lessons.md), initialize with `editor.initialize(id, { tinymce: { wpautop: true, toolbar1: config.options?.toolbar || 'bold,italic,bullist,numlist,link', setup: (editor) => { ... } }, quicktags: true })`. In the `setup` callback, hook `editor.on('init', ...)` to set initial content and `editor.on('change keyup NodeChange', ...)` to debounce content sync at 500ms back to `onChange`. Cleanup calls `editor.remove(id)` and sets `mountedRef.current = false`.

   WordPress's `wp.editor.initialize` wraps the textarea in its own editor chrome (Visual/Code tabs). The React component should not add its own tab UI — let WordPress handle it.

   When `available.editor` is `false`, render the stored HTML content as read-only in a styled div (using `dangerouslySetInnerHTML` since the content is the user's own rich text). Register in `FieldRenderer.tsx` with `wysiwyg: WysiwygField`.

   Write tests covering: renders textarea, calls initialize on mount, calls remove on unmount, content change fires debounced onChange, handles StrictMode double-mount (mount, cleanup, remount), disabled state renders HTML content read-only, empty value shows placeholder.

   Files: New `src/components/fields/WysiwygField.tsx`, new `src/components/fields/WysiwygField.test.tsx`, edit `FieldRenderer.tsx`
   Pattern: StrictMode handling follows `mountedRef` pattern from `AddressField.tsx:77`. Debounce follows `AddressField.tsx:78` ref timer pattern.
   Validation: `npm run type-check`, `npm run test -- --run src/components/fields/WysiwygField.test.tsx`

   **Edge cases**:
   - TinyMCE generates unique internal IDs. Each WysiwygField instance needs a stable, unique `editorId` derived from the field path (e.g., `wysiwyg-${path.join('-')}`).
   - The textarea element must exist in the DOM before `wp.editor.initialize` is called. The effect runs after render, so this is guaranteed.
   - `wp.editor.getContent(id)` handles both Visual and Code mode — it returns the content from whichever mode is active.

2. **wf-6-2**: Implement OEmbedField with debounced URL preview

   Create `src/components/fields/OEmbedField.tsx` implementing `TextFieldProps`. This field stores a plain URL string (not JSON). Renders a URL input field. Uses the standalone `useOEmbedPreview()` hook from `src/hooks/useOEmbedPreview.ts`. When the user types or pastes a URL, `fetchPreview(url)` is called (already debounced at 800ms in the hook). Below the input, a preview panel shows: the provider name and content title as metadata text, and the embed HTML rendered via `dangerouslySetInnerHTML`. If the URL doesn't match any oEmbed provider, shows "No preview available." If the fetch is loading, shows a loading indicator. If there's an error, shows the error message.

   The preview is display-only and not persisted — it's fetched each time from the WordPress oEmbed proxy cache. Only the URL is stored. Each OEmbedField instance has its own `useOEmbedPreview()` with independent state — no shared state conflicts if multiple oEmbed fields appear on the same form.

   When `available.editor` is `false` (or more precisely, when the CMS provider is unavailable), render the stored URL as a read-only link. Register in `FieldRenderer.tsx` with `oembed: OEmbedField`.

   Known limitation (deferred): Some oEmbed providers (Twitter/X) include `<script>` tags in their HTML that don't execute via `innerHTML`. This will result in unstyled embed markup for those providers. A fix would involve cloning script elements or calling provider SDKs, but this is deferred until we see how it works in practice.

   Write tests covering: URL input fires fetchPreview, preview renders HTML when available, loading state, error state, "no preview" for unrecognized URLs, disabled state shows URL as link, empty value shows placeholder.

   Files: New `src/components/fields/OEmbedField.tsx`, new `src/components/fields/OEmbedField.test.tsx`, edit `FieldRenderer.tsx`
   Pattern: Input styling follows existing URL field patterns.
   Validation: `npm run type-check`, `npm run test -- --run src/components/fields/OEmbedField.test.tsx`

3. **wf-6-3**: Add dev harness showcase entries for content fields

   Add `wysiwyg` and `oembed` field entries to the showcase config at `src/dev/configs/showcase.yaml`. The wysiwyg field should have a sample HTML string value. The oembed field should have a sample YouTube URL.

   Files: Edit `src/dev/configs/showcase.yaml`
   Pattern: Follow media field showcase entries.
   Validation: `npm run dev:harness`, verify content fields appear disabled with sample data.

**Gotchas**:
- TinyMCE's `change` event doesn't fire on every keystroke — it fires when the editor detects a "significant change" (new undo level). Also hook `keyup` and `NodeChange` for more responsive sync, but debounce at 500ms to avoid excessive React state updates.
- The `wp.editor.remove()` call is essential before React unmounts the textarea DOM node. If React removes the textarea first, TinyMCE's cleanup throws errors. The `useEffect` cleanup runs before DOM removal, so the order is correct.
- For oEmbed, `maxwidth=600` keeps previews from being too wide. The container should have `overflow: hidden` to handle any responsive embed that tries to exceed its container.

---

### Phase 7: Integration Testing & Validation

**Goal**: Verify all existing tests continue passing, add PHP tests for the new infrastructure, and run an end-to-end browser test in the WordPress admin to confirm the full flow works.

**Complexity**: 3hr
**Dependencies**: Phases 3, 5.5, 6

**Tasks**:

1. **wf-7-1**: Write PHP tests for CMS infrastructure (enqueue, data-cms tag, capabilities)

   Add tests to the existing PHP test suite. Create `tests/CmsInfrastructureTest.php` that verifies: `wp_enqueue_media()` is called during the admin_enqueue_scripts action on the post edit screen, the `data-cms` script tag in MetaBox output contains valid JSON with `restUrl`, `nonce`, and `capabilities` keys, the capabilities object correctly reflects `current_user_can()` results for each capability, and `wp_enqueue_editor()` is called.

   Files: New `tests/CmsInfrastructureTest.php`
   Pattern: Follow `MetaBoxTest.php` test structure — use `$this->factory()->post->create()`, render the meta box, and assert on the output HTML.
   Validation: `make test`

2. **wf-7-2**: Run full JavaScript test suite and verify no regressions

   Execute the complete JS test suite to confirm all 832+ existing tests plus all new tests pass. Run `npm run type-check` and `npm run lint` as well. Address any failures.

   Files: No files modified — validation only.
   Validation: `npm run type-check`, `npm run lint`, `npm run test -- --run`

3. **wf-7-3**: Browser test end-to-end flow in WordPress admin

   Using `agent-browser`, navigate to the WordPress admin post edit screen. Test the following flow: open an image field and select an image from the media library, verify the thumbnail appears in the field after selection. Open a post object field and search for an existing page, select it, verify the title appears. Save the post. Reload the page. Verify both field values persisted through the round-trip (image thumbnail still visible, post object title still displayed).

   This validates the full chain: PHP infrastructure -> CMS provider -> field component -> media library interaction -> data persistence -> reload recovery.

   Files: No files modified — browser test only.
   Validation: `agent-browser` screenshot checkpoints at each step.

**Gotchas**:
- Browser testing requires Docker containers running (`make up`). Ensure the WordPress instance is accessible and has at least one media library image uploaded for the image field test.
- The post edit screen URL pattern is `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post.php?post={id}&action=edit`. The browser test needs to log in first via the WordPress login page.

## Diagram Impact

The following existing diagrams are likely affected by this implementation:

- `.claude/diagrams/architecture/overall-architecture.md`: The provider hierarchy at the top of the flowchart needs updating to include the CMS provider layer (`WordPressProvider` or `DevCmsProvider`) between `PortalContainerProvider` and `ConfigProvider`. The WordPress DOM section should show the new `<script data-cms>` tag alongside `<script data-config>`. Tasks wf-2-5 (provider wiring) will trigger this update.

- `.claude/diagrams/architecture/reconciliation-flow.md`: Not affected. New field types use empty string defaults via the existing `createEmptyValues` code path. No special reconciliation handling needed.

- `.claude/diagrams/architecture/validation-flow.md`: Not affected. New fields use the standard validation pipeline. No new validation rule types are introduced.

- `.claude/diagrams/architecture/crud-operations.md`: Not affected. New fields use `updateField` via `onChange(JSON.stringify(...))` like existing compound fields.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase
  - Provider composition: `App.tsx:54-69`
  - Field registration: `FieldRenderer.tsx:42-67`
  - Compound field JSON: `LinkField.tsx:59-100`
  - DnD pattern: `RepeaterField.tsx:2-4,47-56`
  - Debounce pattern: `ValidationContext.tsx:64-71`, `AddressField.tsx:78`
  - PHP plugin: `wp-component-editor.php:45-59`, `MetaBox.php:22-46`
  - Test setup: `LinkField.test.tsx:1-50`

- [x] No placeholders or TODOs in implementation steps
  - Every task specifies exact files to create/edit, the data model, and the interaction

- [x] Every task has executable validation command
  - JS tasks: `npm run type-check`, `npm run test -- --run {specific test file}`
  - PHP tasks: `make test`
  - Dev harness: `npm run dev:harness` with manual verification
  - Browser: `agent-browser` with screenshot checkpoints

- [x] Integration points mapped to specific files
  - `main.tsx:27` for data-cms parsing
  - `App.tsx:54-69` for provider wrapping
  - `DevApp.tsx:152-157` for dev provider
  - `FieldRenderer.tsx:42-67` for field registration (10 new entries)
  - `vite.config.ts:21-23` for externals
  - `MetaBox.php:42` for data-cms injection
  - `wp-component-editor.php:45-59` for enqueue calls
  - `AssetLoader.php:32-38` for script dependencies

- [x] Gotchas documented with mitigation strategies
  - StrictMode double-mount: `mountedRef` pattern (proven in compound fields)
  - wp.media frame disposal: `useEffect` cleanup
  - Vite externals dev mode: `DevCmsProvider` bypasses wp globals
  - TinyMCE cleanup ordering: effect cleanup before DOM removal
  - REST `title.rendered` HTML encoding: decode before display/storage
  - Taxonomy rest_base mapping: lookup table + fallback
  - Field-level hook debounce cleanup: `useRef` timer cleared on unmount
  - Provider referential stability: tools-only interface is naturally stable (no mutable state to trigger re-renders)

- [x] External dependencies have versions specified
  - No new npm dependencies. `@dnd-kit/core@^6.3.1`, `@dnd-kit/sortable@^10.0.0`, `cmdk@^1.1.1` already in `package.json`.
  - WordPress APIs are stable since WP 4.7 (REST) / WP 3.5 (media) — version pinning not applicable for runtime globals.

- [x] Edge cases listed with test approaches
  - Empty/malformed JSON values: parse with try/catch, fall back to defaults
  - Missing thumbnail size: fall back to full URL
  - Permissions 403 on menu fetch: catch and render disabled
  - oEmbed script tags not executing: deferred, documented as known limitation
  - `title.rendered` HTML entities: decode before display
  - User without `list_users`: fallback to `?who=authors`
  - Multiple field-level hook instances on same form: isolated state, no cross-contamination
  - apiFetch rejection in DevCmsProvider: hooks must handle rejection gracefully (error state, not crash)

## Deviation Budget

**Expected deviations**: 5-7 across ~30 tasks (roughly 2-3 per 10 tasks)
**Actual deviations so far**: 2 across 22 tasks (wf-5-4 and wf-5-6), plus wf-5-6 to be superseded by Phase 5.5

**Reasoning**: The WordPress API surfaces are well-documented and stable, so the PHP infrastructure and provider contract should be straightforward. The Phase 5 review revealed the most significant deviation: the provider-as-state-manager pattern was wrong. Phase 5.5 corrects this. The remaining likely deviation sources are: TinyMCE lifecycle edge cases in StrictMode (A1), and the exact oEmbed rendering behavior for different providers. Content fields (Phase 6) carry the highest uncertainty since they involve the deepest third-party integration (TinyMCE manages its own DOM subtree).

## Dependencies & Integration Points

**External dependencies (no new npm packages)**:
- `@dnd-kit/core@^6.3.1` + `@dnd-kit/sortable@^10.0.0`: Already in dependencies, used for gallery grid reorder
- `cmdk@^1.1.1`: Already in dependencies, not used for new SearchCombobox (different interaction model)
- `wp.media`: WordPress media library global, loaded by `wp_enqueue_media()`
- `wp.apiFetch`: WordPress REST client global, loaded as script dependency
- `wp.editor`: WordPress TinyMCE wrapper, loaded by `wp_enqueue_editor()`

**Integration points**:
- `main.tsx:27-44`: Parse `<script data-cms>`, pass to App
- `App.tsx:54-69`: Wrap provider stack with CMS provider
- `DevApp.tsx:152-157`: Wrap with DevCmsProvider
- `FieldRenderer.tsx:42-67`: 10 new map entries (file, image, gallery, post-object, taxonomy, user, menu, wysiwyg, oembed + import lines)
- `vite.config.ts:21-23`: Add Rollup external for `wp`
- `MetaBox.php:42`: New `<script data-cms>` tag
- `wp-component-editor.php:45-59`: Three enqueue calls
- `AssetLoader.php:32-38`: Add `wp-api-fetch` to script deps
- `showcase.yaml`: New showcase entries for 10 field types
- `src/contexts/CmsContext.tsx`: Simplified tools-only interface (Phase 5.5)
- `src/contexts/WordPressProvider.tsx`: Stateless provider implementation (Phase 5.5)
- `src/contexts/DevCmsProvider.tsx`: Updated stubs for tools-only interface (Phase 5.5)
- `src/test/TestCmsProvider.tsx`: Updated test mocks for tools-only interface (Phase 5.5)
- `src/hooks/useContentSearch.ts`: New standalone field-level hook (Phase 5.5)
- `src/hooks/useOEmbedPreview.ts`: New standalone field-level hook (Phase 5.5)
- `PostObjectField.tsx`, `TaxonomyField.tsx`, `UserField.tsx`, `MenuField.tsx`: Updated imports (Phase 5.5)

## Risk Assessment

**High risk areas**:
- TinyMCE lifecycle in React StrictMode (Assumption A1). Mitigation: proven `mountedRef` pattern, comprehensive mount/unmount/remount tests, 500ms debounce on content sync.
- Gallery drag-to-reorder in grid layout (Assumption A2). Mitigation: `@dnd-kit` is already proven in the project for vertical lists; `rectSortingStrategy` is the official grid strategy from the same library.

**Medium risk areas**:
- Vite externals configuration. The project hasn't needed externals before. If the rollup external config doesn't work as expected with Vite 7, we may need to use `define: { 'window.wp': 'window.wp' }` or a different approach. Test with `npm run build` early in Phase 2.
- Menu field 403 handling. If the REST API returns 403 for `nav_menu` when lacking `edit_theme_options`, `wp.apiFetch` may throw differently than expected. Test with a non-admin user role.

**Low risk areas**:
- PHP infrastructure (Phase 1): Standard WordPress API calls, well-documented. (Validated — complete.)
- Compound field JSON pattern: Proven across 6 existing field types. (Validated — complete.)
- Field registration: One import + one map entry, can't really go wrong. (Validated — complete.)
- Provider refactor (Phase 5.5): Low risk because we're simplifying, not adding complexity. The target interface is smaller than the current one. All existing tests provide a safety net.

## Success Criteria

- [x] CMS provider cleanly separates WordPress code from field components — no field file imports `wp.*`
- [x] All 10 new field types registered in FIELD_COMPONENTS and functional in WordPress admin (media + relational done, content pending)
- [x] Media fields open wp.media modal, capture attachments, store as JSON, show previews
- [x] Gallery supports multi-select and drag-to-reorder in a grid
- [x] Relational fields provide search-as-you-type with debounced REST queries
- [x] Menu field loads upfront and is disabled when lacking edit_theme_options
- [ ] **CMS provider is a pure service layer with no mutable per-field state** (Phase 5.5)
- [ ] **Field-level hooks (useContentSearch, useOEmbedPreview) provide isolated state per instance** (Phase 5.5)
- [ ] **Multiple relational/oEmbed fields on the same form have completely isolated state** (Phase 5.5)
- [ ] WYSIWYG initializes/destroys TinyMCE cleanly, handles StrictMode, syncs content with debounce
- [ ] oEmbed fetches previews via proxy and renders embed HTML
- [x] Dev harness shows all WordPress fields in disabled read-only mode without errors
- [ ] All 999+ existing tests continue passing (after Phase 5.5 migration)
- [ ] New tests cover all new components, field-level hooks, and provider implementations
- [ ] PHP tests cover infrastructure changes
- [ ] Browser test confirms end-to-end flow in WordPress admin
- [ ] Data persists through save/reload cycle
