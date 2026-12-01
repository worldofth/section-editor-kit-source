## Session 15 - 2026-03-10T00:00:00Z — DEVIATION SESSION

### Task: lp-5-3 - Implement initial preview load via full-page POST
**Status**: passed
**Complexity**: 2hr

### What was done

Implemented the initial preview load mechanism in `PreviewPanel.tsx`. When the preview panel mounts with a valid `postId`, `nonce`, and `restUrl`, it POSTs all current section data to the `/wce-preview/{postId}/full` controller endpoint using `fetch()` with the WP REST nonce in the `X-WP-Nonce` header. The response HTML is written into the iframe via `document.write()`, which preserves the iframe's inherited same-origin status required for the preview.ts script inside the iframe to make fragment endpoint fetches during incremental updates.

A `parsePostIdFromUrl()` helper was added to `src/App.tsx` to extract the post ID from `window.location.search` (the standard `?post={id}` format on WordPress edit screens). The `nonce` and `restUrl` props are threaded from `cmsData` through App, AppContent, and into PreviewPanel. A `buildPreviewUrl()` helper in PreviewPanel derives the preview URL from `restUrl` by stripping `/wp-json/` to get the site base URL.

The component now tracks a `LoadState` type with four states: `idle` (before any load attempt), `loading` (fetch in progress), `loaded` (iframe visible with rendered content), and `error` (displays parsed error message). Error handling parses JSON error responses from the controller and falls back to HTTP status code messages for non-JSON responses. For new posts where the URL is `post-new.php` without a `post` parameter, `postId` is undefined and a "Save as draft to enable preview" message is shown.

Tests in `src/components/PreviewPanel.test.tsx` were expanded to mock `useEditorState` and cover the POST request format, error states (403, 500, network failure), successful HTML writing via `document.write()`, and missing nonce/restUrl handling.

### Deviations from Plan

**Expected approach:**
The task brief suggested evaluating two approaches for loading the response HTML: hidden form submission targeting the iframe, or `URL.createObjectURL(new Blob([html]))` with the fetched HTML.

**Reality required:**
The agent used neither approach. Instead, it used `fetch()` to POST the data and then wrote the response HTML into the iframe using `document.write()` on the iframe's `contentDocument`.

**Why the deviation:**
The hidden form approach cannot send the `X-WP-Nonce` header required for WordPress REST API authentication, since HTML forms only send data as form fields, not custom headers. The blob URL approach creates an opaque origin for the iframe content, which would break the preview.ts script's ability to make same-origin fragment endpoint fetches during incremental updates. The `document.write()` approach on an `about:blank` iframe preserves the parent page's origin inheritance, satisfying both the authentication requirement and the same-origin constraint.

**What assumption was wrong:**
The brief assumed that either hidden forms or blob URLs could meet all the constraints simultaneously. In practice, the authentication and origin requirements are in tension: forms cannot authenticate via headers, and blobs break origin inheritance. `document.write()` on `about:blank` iframes is the standard solution for this particular combination of constraints.

**What this teaches us:**
WordPress themes use absolute URLs for all assets (CSS, JS, images), so the lack of a real URL in the iframe's `document.URL` does not break asset loading. The `document.write()` approach is well-established in WordPress contexts (used by tools like Customizer and Gutenberg's preview) precisely because it avoids both the header limitation and the origin isolation problem.

**Impact on remaining tasks:**
No impact on remaining tasks. The `wce:ready` postMessage flow and the fragment update pipeline (lp-5-4) work identically regardless of how the initial HTML was loaded into the iframe, since all three approaches produce the same DOM state.

### Validations
- Type-check: PASS
- Browser: PASS (3/3 checkpoints — split layout visible, preview shows rendered content, new post shows "save as draft" message)

### Learnings
- The `document.write()` on `about:blank` pattern preserves parent-origin inheritance, making it the preferred approach when iframe content needs to make same-origin requests back to the host. This is the same pattern WordPress core uses in the Customizer.
- WordPress REST API authentication via `X-WP-Nonce` header rules out any approach that relies on HTML form submission, since forms cannot set custom headers.
- Blob URLs create opaque origins. Even though the content was fetched from the same origin, once loaded via `blob:`, the iframe cannot access the parent's origin for subsequent fetches.

### Next action
- lp-5-4: Wire debounce updates to fragment replacement, connecting the usePreview hook's dirty-section tracking to the fragment controller endpoint and postMessage-based DOM patching.

---
