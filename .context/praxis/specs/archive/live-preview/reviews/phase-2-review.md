# Code Review: live-preview - Phase 2: Split Layout

## Summary

Phase 2 introduces the split-panel layout for the live preview feature. The `AppContent` component in `src/App.tsx` now conditionally renders a 40/60 editor-preview layout when `config.preview` is truthy, and a new `PreviewPanel` component encapsulates the iframe element behind an imperative handle API. CSS overrides let the split layout escape WordPress admin's width constraints. The changes are additive: when `preview` is absent or false, the editor renders identically to before.

Two tasks were completed. Task lp-2-1 restructured `AppContent` to support the layout branch and added CSS overrides, with a deviation to add `preview: true` to the page post-type YAML config. Task lp-2-2 extracted the iframe into a dedicated `PreviewPanel` component with `forwardRef`/`useImperativeHandle`, replacing the bare `<iframe>` element lp-2-1 had placed inline.

The total footprint is modest: 313 lines added across 10 files, with roughly half being progress documentation. The production code changes are focused and well-scoped.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/App.tsx` | +29/-4 (layout branching, PreviewPanel integration) | PASS |
| `src/components/PreviewPanel.tsx` | +49 (new component) | PASS |
| `src/components/PreviewPanel.test.tsx` | +72 (new test file, 8 tests) | PASS |
| `src/css/wp-overrides.css` | +24/-6 (preview width overrides, whitespace cleanup) | PASS |
| `site/.../config/post-types/main.yaml` | +2 (preview flag and debounce) | PASS |
| `.claude/diagrams/architecture/overall-architecture.md` | +22/-8 (diagram update) | PASS |
| `.claude/specs/live-preview/tasks/index.yaml` | +15/-5 (status, deviation tracking) | PASS |
| `.claude/specs/live-preview/progress/index.yaml` | +18/-4 (session registry) | PASS |
| `.claude/specs/live-preview/progress/session-004.md` | +67 (deviation session) | PASS |
| `.claude/specs/live-preview/progress/session-005.md` | +37 (standard session) | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1. `postMessage` uses wildcard origin (`'*'`)** -- In `PreviewPanel.tsx:19`, `sendMessage` calls `iframe.contentWindow.postMessage(data, '*')`. The wildcard target origin means any document loaded in the iframe will receive the message, including potentially malicious content if the preview URL were ever manipulated. Since the iframe will load same-origin content from the WordPress site (the preview controller endpoint in Phase 3), the target origin should be scoped to the site's origin rather than `'*'`. This is a defense-in-depth concern rather than an active exploit vector, because the iframe also has `sandbox="allow-scripts allow-same-origin"` which restricts what can load. Phase 5 (lp-5-2, the `usePreview` hook) is the consumer that will call `sendMessage`, so the origin could be tightened at that point instead. However, since the `PreviewPanel` API is already designed to be the single point of iframe communication, it would be cleaner for the component to own the origin constraint.

File: `src/components/PreviewPanel.tsx:19`

**M2. `sandbox="allow-scripts allow-same-origin"` combination effectively disables sandbox** -- When both `allow-scripts` and `allow-same-origin` are set on a same-origin iframe, the sandboxed content can remove the sandbox attribute entirely by accessing `frameElement.removeAttribute('sandbox')`. This is documented in the HTML spec and means the sandbox provides no meaningful security boundary for same-origin content. The combination is necessary here because the preview JS (Phase 4) needs to run scripts inside the iframe, and the parent needs `postMessage` communication which requires same-origin. This is an inherent trade-off of the architecture. It is not a defect per se, but it should be documented as an explicit design decision so that future maintainers understand the sandbox is for correctness (preventing accidental navigation, form submission) rather than for security isolation. A one-line comment above the `sandbox` attribute would suffice.

File: `src/components/PreviewPanel.tsx:42`

### Low

**L1. `previewRef` is created but never consumed** -- `App.tsx:41` creates `const previewRef = useRef<PreviewPanelHandle>(null)` and passes it to `PreviewPanel` via `ref={previewRef}`, but nothing in the current code reads from `previewRef.current`. This is intentional scaffolding for Phase 5 (where `usePreview` will call `previewRef.current.sendMessage(...)`), and the ref has zero runtime cost when unused. No action needed, but worth noting as a placeholder.

File: `src/App.tsx:41,75`

**L2. `gap-0` is the default flex gap** -- In `App.tsx:70`, the class `gap-0` is redundant because `0` is the default gap for flex containers. Removing it would make the intent slightly cleaner. Purely cosmetic.

File: `src/App.tsx:70`

**L3. Editor panel scroll container may need max-height** -- The left panel at `App.tsx:71` uses `overflow-y-auto` which enables scrolling when content overflows, but the panel's height is determined by flex layout within the parent. If the parent has no explicit height constraint (which depends on WordPress admin's layout), the `overflow-y-auto` may not activate because the panel grows instead of scrolling. This was verified working via browser testing in lp-2-1, so it currently works within the WordPress admin chrome. If the layout context changes, this may need revisiting.

File: `src/App.tsx:71`

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean output, no errors |
| Lint | PASS | Clean output, no warnings |
| Tests | PASS | 1207/1207 passing across 83 files (8 new in PreviewPanel.test.tsx) |
| Build | PASS | 2874 modules, 30 chunks, 2.26s |

## What's Good

The layout branching approach in `AppContent` is clean. Extracting `editorContent` as a JSX fragment avoids duplicating the toolbar, main content, and hidden input between the two layouts, and the early return for the non-preview case keeps the component readable. The two code paths share all the same React context and state without any conditional hook calls.

The `PreviewPanel` component is well-designed for incremental development. The `forwardRef` + `useImperativeHandle` pattern exposes exactly the two methods Phase 5 needs (`sendMessage` and `getIframe`) without leaking internal state. The `sendMessage` no-op safety (when iframe or contentWindow is null) is a good defensive pattern that prevents crashes during the transition period before the iframe loads.

The test suite for `PreviewPanel` is thorough, covering both render branches (with/without `postId`), both imperative methods, the null-safety edge case, and the correct sandbox/title attributes. Eight tests for a 49-line component is good coverage without being excessive.

The CSS `:has()` approach for breaking out of WordPress admin width constraints is elegant. It avoids any JavaScript-side class manipulation on WordPress-controlled DOM elements. The approach works because CSS `:has()` is now supported in all major browsers, and this project targets modern WordPress admin which implies modern browsers.

The architecture diagram was updated promptly to reflect the new layout decision node, which is good practice for keeping documentation aligned with implementation.

The deviation for lp-2-1 (adding `preview: true` to the YAML config) was properly documented in both the session file and the task index, and the lesson about config enablement was captured in `lessons.md`.

## Recommendations

1. Tighten the `postMessage` target origin from `'*'` to the actual site origin when Phase 5 wires up the preview communication. This could be done by accepting an `origin` prop on `PreviewPanel` or by deriving it from `window.location.origin`. Not urgent for Phase 2 since the iframe has no content loaded yet.

2. Add a brief comment above the `sandbox="allow-scripts allow-same-origin"` attribute explaining that this combination is intentional for preview functionality and does not provide a security boundary against the iframe content. Something like: `{/* allow-scripts + allow-same-origin: needed for preview JS execution and postMessage; not a security sandbox */}`

3. Remove `gap-0` from the split layout flex container if you happen to be editing that line.

These are all minor and none block progress.

## Recommendation: APPROVE

Phase 2 is clean, well-tested, and properly incremental. The split layout works correctly in WordPress admin (verified by browser testing), the `PreviewPanel` component provides a solid API for Phase 5 to build on, and the code follows established patterns in the codebase. The two medium-severity items are defense-in-depth improvements that can be addressed when Phase 5 wires up the actual preview communication. No blocking issues.
