## Session 10 - 2026-03-09T17:30:00Z

### Task: lp-4-1 - Create preview JS entry point and postMessage listener
**Status**: passed
**Complexity**: 2hr

### What was done

Created the client-side preview infrastructure that runs inside the preview iframe. This is the first task of Phase 4 (Preview JS) and establishes the communication bridge between the editor React app and the server-rendered preview page.

Three new files were added under `src/preview/`. The type definitions in `types.ts` define the shared postMessage protocol: `PreviewUpdateMessage` (carries section data for re-rendering), `PreviewScrollMessage` (targets a section for scrolling), `PreviewStatusMessage` (sent back to the parent to report rendering/ready/error states), and `PreviewConfig` (the configuration object embedded in the page by PHP). These types are intentionally decoupled from the React app's types so the preview bundle remains lightweight and framework-free.

The main entry point `preview.ts` exports `initPreview()`, which reads its configuration from a `<script type="application/json" data-wce-preview>` tag injected by the PHP preview controller. It registers a `message` event listener that validates the origin against the configured `adminOrigin` and filters for the `wce:` prefix on message types. For `wce:update` messages, it POSTs the section data to the PHP fragment endpoint (including the WordPress nonce for authentication), then replaces the matching `[data-section-id]` element's `outerHTML` with the server response. For `wce:scroll` messages, it scrolls the target section into view using `scrollIntoView({ behavior: 'smooth' })`. Status notifications (`wce:status`) are sent back to the parent frame at each lifecycle stage: rendering, ready, and error.

The test file `preview.test.ts` contains 16 unit tests covering initialization from the config script tag, origin validation (rejecting messages from wrong origins), type prefix filtering (ignoring messages without the `wce:` prefix), fetch calls with the correct nonce header, status message lifecycle, DOM element replacement after successful fragment fetch, scroll handling, and error cases including missing config and fetch failures.

Finally, `vite.config.ts` was updated to use a multi-entry `rollupOptions.input` object (`{ main: 'src/main.tsx', preview: 'src/preview/preview.ts' }`) so Vite produces a separate preview bundle alongside the main editor bundle. The build manifest now contains the preview entry at approximately 1.46 kB.

### Decisions Made

The `initPreview()` function returns a cleanup function that removes the message event listener, rather than returning `void` as one might expect from a simple initialization routine. This was necessary for test isolation: without cleanup, accumulated listeners from multiple test cases would all attempt to read the same `Response` body, causing spurious failures. The `DOMContentLoaded` handler at module scope still calls `initPreview()` unconditionally, so runtime behavior is unchanged. This is a pragmatic enhancement that keeps the public API testable without any cost to production behavior.

### Validations
- Type-check: PASS
- Build: PASS (manifest now includes `preview` entry at 1.46 kB)
- Tests: PASS (16/16 in `src/preview/preview.test.ts`)

### Learnings
- The multi-entry Vite configuration is straightforward: switching `input` from a string to an object produces separate chunks without any additional plugin configuration.
- Keeping the preview bundle framework-free (vanilla TS, no React) is important for bundle size since this code loads inside the WordPress frontend, not the admin panel.

### Next action
- Task lp-4-2 adds navigation prevention and scroll handling refinements to the preview script.
- Task lp-4-3 wires the PHP controller to enqueue this preview JS bundle in the rendered page.

---
