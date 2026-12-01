# Code Review: wordpress-fields - Phase 6 (Content Fields)

## Summary

Phase 6 adds two content field types to the editor: `WysiwygField` (TinyMCE integration) and `OEmbedField` (URL-with-live-preview), plus showcase YAML entries for both. Three tasks, three commits (`99d7131`, `969f6f0`, `b1e3dd2`), all passed on first attempt with no deviations. The phase adds 967 lines across 16 files, bringing test count from 1018 to 1044.

Both fields follow the established provider abstraction pattern, rendering in disabled read-only mode when `available.editor` is false (dev harness) and deferring to CMS context methods when available. The WysiwygField integrates TinyMCE via `editor.initialize/remove`, while OEmbedField delegates to the existing `useOEmbedPreview` hook for debounced URL preview fetching.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/components/fields/WysiwygField.tsx` | +99 (new) | WARN |
| `src/components/fields/WysiwygField.test.tsx` | +330 (new) | PASS |
| `src/components/fields/OEmbedField.tsx` | +110 (new) | WARN |
| `src/components/fields/OEmbedField.test.tsx` | +247 (new) | PASS |
| `src/components/fields/FieldRenderer.tsx` | +4 | PASS |
| `src/types/index.ts` | +12 | PASS |
| `src/dev/configs/showcase.yaml` | +12 | PASS |
| `site/.../showcase.yaml` | +12 | PASS |
| Progress/task metadata (8 files) | +101/-14 | PASS |

## Issues by Severity

### Critical

None.

### High

**H1 -- WysiwygField leaks WordPress-specific settings through CMS abstraction layer**

`WysiwygField.tsx:31-55` constructs the full WordPress-native `wp.editor.initialize` settings structure directly, passing `{ tinymce: { wpautop, toolbar1, setup }, quicktags: true }` to `editor.initialize()`. However, the CMS context's `editor.initialize` signature is `(id: string, settings: RichTextSettings) => void` where `RichTextSettings = { toolbar?: string; [key: string]: unknown }`. The `WordPressProvider` already wraps settings inside a `tinymce: {}` envelope and adds `quicktags` and `mediaButtons` at `WordPressProvider.tsx:165-174`.

This means the settings will be double-wrapped: the provider receives `{ tinymce: {...}, quicktags: true }` and spreads it inside its own `tinymce: { ...settings }`, creating `tinymce: { tinymce: {...}, quicktags: true, wpautop: true, toolbar1: '...' }`. The `setup` callback ends up nested inside the wrong structure. In practice, because `window.wp.editor.initialize` is WordPress's own API and the outer `toolbar1` from the provider level takes effect, the field might initialize correctly despite the structural error -- but the `setup` callback (which registers the `init`, `change`, `keyup`, `NodeChange` event handlers) is placed in the wrong location and will not be invoked by WordPress TinyMCE. This means content change events will never fire and the field value will never update.

The field should pass `RichTextSettings`-level properties (`toolbar`, and potentially a `setup` callback if the abstraction supports it), not the full WordPress settings object. The `setup` callback for TinyMCE event wiring is particularly problematic because it's a WordPress-specific concept that the CMS-agnostic interface doesn't account for. The `editor.initialize` abstraction may need to accept a content-change callback or the `RichTextSettings` interface needs extension.

**H2 -- ESLint errors: ref updates during render (3 violations)**

`WysiwygField.tsx:20,22,24` update `onChangeRef.current`, `onBlurRef.current`, and `valueRef.current` during the render phase. The `react-hooks/refs` rule flags these as errors. While this "ref sync during render" pattern is a well-known React technique for avoiding stale closures in long-lived callbacks (and is functionally safe), the linter is enforcing the newer React rule that refs should only be written in effects or event handlers.

```
onChangeRef.current = onChange   // line 20
onBlurRef.current = onBlur       // line 22
valueRef.current = value         // line 24
```

These should either be wrapped in a `useEffect` that syncs the refs, or the lint rule should be suppressed with a documented reason. The `AddressField` and `LocationField` do not use this render-phase ref sync pattern, so WysiwygField is introducing an inconsistency.

### Medium

**M1 -- WysiwygField Label missing `htmlFor` attribute**

Every other field component in the codebase uses `<Label htmlFor={inputId}>` to associate the label with its input element for accessibility. WysiwygField at line 66 renders `<Label>{config.label}</Label>` without `htmlFor`. While TinyMCE replaces the textarea with its own chrome (making `htmlFor` less directly useful), the inconsistency with the established pattern is notable. At minimum, the Label should reference the textarea ID for screen reader association before TinyMCE initialization.

**M2 -- WysiwygField does not implement isDirty error gating**

Nearly every field component in the codebase follows the `isDirty` pattern, where validation errors are only displayed after the user has interacted with the field (via blur). WysiwygField passes `errors` directly to `FieldErrors` without dirty-state gating. This means validation errors will appear immediately on render, before the user has had a chance to enter content. The OEmbedField correctly implements this pattern.

**M3 -- OEmbedField unused `error` state from useOEmbedPreview**

The `useOEmbedPreview` hook returns `{ fetchPreview, preview, loading, error }` but OEmbedField only destructures `{ fetchPreview, preview, loading }`. The `error` string from the hook is silently discarded. When a fetch fails, the user sees "No preview available" rather than a more informative error message. This is a minor UX gap but represents unused API surface.

**M4 -- WysiwygField's TinyMCEEditor interface is local and incomplete**

The `TinyMCEEditor` interface at `WysiwygField.tsx:93-98` is defined locally at the bottom of the file. It only declares the four methods the component uses (`on`, `setContent`, `getContent`, `save`). If other components need TinyMCE interaction in the future, this interface would need to be duplicated or extracted. More importantly, defining WordPress-specific types inside a CMS-agnostic field component reinforces the abstraction leak identified in H1.

### Low

**L1 -- OEmbedField renders `dangerouslySetInnerHTML` with oEmbed HTML**

Both `WysiwygField` (disabled mode) and `OEmbedField` (preview panel) use `dangerouslySetInnerHTML`. The WysiwygField case renders stored content from the database, which is expected for a WYSIWYG editor. The OEmbedField case renders HTML from the WordPress oEmbed proxy endpoint at `OEmbedField.tsx:97`. Since this HTML comes from WordPress's server-side proxy (which sanitizes oEmbed responses), the XSS risk is low. However, the fact that raw HTML is rendered without any client-side sanitization should be acknowledged as an accepted design decision rather than an oversight.

**L2 -- WysiwygField has two ID schemes: `id` and `inputId`**

The component creates `id = wysiwyg-${path.join('-')}` for TinyMCE targeting and `inputId = field-${path.join('.')}` for error association. The `inputId` is only used once (for the FieldErrors `id` prop). While this dual-ID approach is necessary because TinyMCE needs a DOM-friendly ID (no dots), the naming could be clearer -- perhaps `tinymceId` and `fieldId` to distinguish their purposes.

**L3 -- OEmbedField `hasFetched` state could show stale preview**

The `hasFetched` flag is set on every `handleChange` and never reset. If a user enters a URL, sees a preview, then clears the input entirely, `hasFetched` remains `true` while `value` becomes empty, so `showPreviewPanel` evaluates to `false` (because of `value && hasFetched`). This works correctly. However, if the user then enters a new URL that triggers a fetch error, the previous successful preview object might be briefly visible (depending on race conditions in the hook). The hook resets preview to `null` on error, so this is actually handled correctly. No action needed.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` clean |
| Lint | FAIL | 3 `react-hooks/refs` errors in WysiwygField.tsx |
| Tests | PASS | 1044 tests across 72 files |
| Build | PASS | Production build succeeds (743 KB bundle) |

## What's Good

The OEmbedField is cleanly implemented. It delegates debounce responsibility entirely to the `useOEmbedPreview` hook rather than reimplementing debounce logic, which is a good separation of concerns. The `hasFetched` flag that gates preview panel visibility prevents a flash of "No preview available" on initial render with a pre-existing value -- a thoughtful UX detail.

The test coverage for both fields is thorough. WysiwygField tests (16 tests, 330 lines) cover mount/unmount lifecycle, StrictMode double-mount, debounce coalescing, initial content seeding, disabled state fallback, and toolbar configuration. OEmbedField tests (10 tests, 247 lines) cover preview rendering with metadata, loading spinner during pending fetch, error fallback, and dirty-state error gating.

The FieldRenderer registration follows the established one-import-one-entry pattern consistently, and the type system additions in `src/types/index.ts` maintain the discriminated union structure with proper options interfaces.

The showcase YAML entries follow the sectioning convention with comment dividers and appropriately distinguish between dev harness descriptions (noting disabled state) and WordPress plugin descriptions (describing live functionality).

## Recommendations

The highest priority item is H1 (settings structure mismatch with the CMS abstraction). The WysiwygField is constructing WordPress-specific settings and passing them through what should be a CMS-agnostic interface. This needs a design decision: either the `RichTextSettings` interface needs to be extended to support content-change callbacks (keeping the abstraction clean), or the WysiwygField needs to be restructured to pass only abstraction-level settings. The `setup` callback in particular is a WordPress TinyMCE concept with no equivalent in the current CMS interface. One approach would be to add an `onContentChange` callback parameter to `editor.initialize` so the provider handles the event wiring internally.

The lint errors (H2) should be resolved by wrapping the ref syncs in a `useEffect`, which is the approach the newer React guidelines recommend. This is straightforward but may require adjusting the test mocks since the ref sync will happen asynchronously rather than during render.

The missing `isDirty` pattern (M2) should be added for consistency, although the WysiwygField's debounced change flow (which calls `onBlur` alongside `onChange`) means the validation timing differs from standard input fields.

## Recommendation: REQUEST_CHANGES

The CMS abstraction layer mismatch (H1) is a functional correctness issue: the `setup` callback that wires TinyMCE event handlers is unlikely to work correctly through the current double-wrapping, meaning the WYSIWYG field would not propagate content changes back to React state in a live WordPress environment. The ESLint errors (H2) are also blocking for code quality standards. Both issues should be resolved before this phase is considered complete.
