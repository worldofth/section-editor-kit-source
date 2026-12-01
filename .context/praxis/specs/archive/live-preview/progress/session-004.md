## Session 4 - 2026-03-09T15:54:46Z DEVIATION SESSION

### Task: lp-2-1 - Create split layout container in AppContent
**Status**: passed
**Complexity**: 2hr

### What was done

Restructured the `AppContent` component in `src/App.tsx` to conditionally render a split panel layout when the YAML config has `preview: true`. The editor content (EditorToolbar, main content area, and HiddenInput) was extracted into a shared `editorContent` JSX fragment, which is then wrapped in one of two layout containers depending on `previewEnabled`.

When preview is disabled, the original centered `max-w-4xl` layout renders unchanged. When preview is enabled, a flex container with class `cf-section-editor--preview-active` renders two panels: the left panel (`w-2/5`) holds the editor content with independent scroll, and the right panel (`w-3/5`) holds a sticky iframe placeholder with `sandbox="allow-scripts allow-same-origin"` and `title="Live Preview"`.

Added CSS override rules in `src/css/wp-overrides.css` that use `:has(.cf-section-editor--preview-active)` to set `max-width: none` and `width: 100%` on both `.cf-section-editor` and `#post-body-content`, allowing the split layout to break out of WordPress admin's default width constraints.

Added `preview: true` and `previewDebounce: 500` to `site/web/app/themes/sage/config/post-types/main.yaml` so the page post type triggers the split layout in WordPress admin.

### Deviations from Plan

**Expected approach:**
The task brief focused on creating the split layout container in AppContent. It assumed the YAML config already had `preview: true` set, so the layout would activate when loaded in WordPress admin.

**Reality required:**
Neither `main.yaml` nor `post.yaml` had `preview: true` configured. Without it, the `previewEnabled` flag was always false and the split layout never rendered, causing the browser validation to fail. The config keys `preview` and `previewDebounce` needed to be added to `main.yaml`.

**Why the deviation:**
The Phase 1 tasks (lp-1-1 and lp-1-2) added TypeScript types and ConfigLoader passthrough for the preview config, but no task was responsible for actually setting the flag in the YAML config files. This was an oversight in task decomposition.

**What assumption was wrong:**
The planning assumed that some prior task or manual step had already enabled `preview: true` in the YAML config. In practice, nobody had done so because no task explicitly owned that responsibility.

**What this teaches us:**
When a feature flag gates new functionality, the task that first consumes the flag should either depend on a task that sets it or explicitly include the config change in its own scope. Configuration enablement is easy to assume but must be explicitly assigned.

**Impact on remaining tasks:**
No negative impact. The config change is the correct long-term state since the live preview feature needs `preview: true` to be set for post types that want it. Future tasks (lp-2-2, lp-5-x) will benefit from having this already in place.

### Decisions Made

Chose to extract `editorContent` as a JSX fragment rather than a separate component to avoid prop drilling. The toolbar, main content, and hidden input all depend on state and callbacks defined in `AppContent`, so a fragment keeps the extraction minimal while achieving the layout branching cleanly.

Used the `cf-section-editor--preview-active` CSS class as a BEM-style modifier rather than a data attribute. This integrates with the existing `:has()` approach in `wp-overrides.css` and avoids adding JavaScript-driven class toggling to parent elements that are outside React's control (like `#post-body-content`).

The iframe currently has no `src` attribute. This is intentional; the PreviewPanel component (lp-2-2) will manage iframe lifecycle and URL assignment. The placeholder iframe establishes the DOM structure and sandbox attributes needed for layout validation.

### Validations
- Type-check: PASS
- Lint: PASS
- Build: PASS
- Browser: PASS (split layout visible, iframe attributes correct, non-preview layout unchanged, sticky positioning works)

### Issues encountered and fixed

The browser test initially failed because the split layout never appeared. The root cause was the missing `preview: true` in the YAML config. After adding `preview: true` and `previewDebounce: 500` to `main.yaml`, the browser test passed on retest. This was a config gap rather than a code bug.

Minor whitespace cleanup also occurred in `wp-overrides.css` where trailing spaces on the heading selectors (`h1,` through `h5,`) were removed. This was incidental formatting normalization, not a functional change.

### Learnings

The `:has()` CSS selector proved effective for reaching up the DOM tree to override WordPress admin width constraints without any JavaScript. The `.cf-section-editor:has(.cf-section-editor--preview-active)` pattern means the split layout component can control its ancestor's styling purely through its own class presence.

The sticky iframe approach (`position: sticky; top: 0; h-screen`) keeps the preview visible while the editor panel scrolls independently, which is the expected UX for a side-by-side editing experience.

### Next action

Proceed to lp-2-2: Create PreviewPanel component with iframe management. That task will replace the placeholder iframe with a proper component that handles URL construction, loading states, and postMessage communication.

---
