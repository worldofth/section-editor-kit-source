---
id: wf-6.1-1
title: Fix WysiwygField CMS abstraction — move TinyMCE event wiring into provider
phase: 6.1
status: passed
complexity: 2hr
dependencies: [wf-6-1]
validations: [type-check, test]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

The WysiwygField currently passes WordPress-specific TinyMCE settings (`{ tinymce: { wpautop, toolbar1, setup }, quicktags: true }`) directly through `editor.initialize()`. But `WordPressProvider` at lines 165-174 already wraps incoming settings in its own `tinymce: {}` envelope, causing double-wrapping. The `setup` callback (which wires `init`, `change`, `keyup`, `NodeChange` event handlers) ends up in the wrong structure and **never fires**, so content changes don't propagate back to React state.

### The fix

**1. Extend `RichTextSettings` in `CmsContext.tsx`:**

Add an `onContentChange` callback and an `initialValue` property to the interface:

```typescript
export interface RichTextSettings {
  toolbar?: string
  onContentChange?: (content: string) => void
  initialValue?: string
  [key: string]: unknown
}
```

**2. Update `WordPressProvider.editor.initialize`** to wire the TinyMCE `setup` callback internally:

```typescript
initialize: (id: string, settings: RichTextSettings) => {
  window.wp?.editor?.initialize(id, {
    tinymce: {
      wpautop: true,
      toolbar1: settings.toolbar ?? 'bold,italic,bullist,numlist,link',
      setup: (editor: TinyMCEEditor) => {
        editor.on('init', () => {
          if (settings.initialValue) editor.setContent(settings.initialValue)
        })
        editor.on('change keyup NodeChange', () => {
          editor.save()
          settings.onContentChange?.(editor.getContent())
        })
      },
    },
    quicktags: true,
    mediaButtons: true,
  })
}
```

The provider now owns all TinyMCE-specific event wiring. The `TinyMCEEditor` interface can live in `WordPressProvider.tsx` (where it belongs) rather than in the field component.

**3. Simplify `WysiwygField.tsx`** to only pass abstraction-level settings:

- Remove the entire `{ tinymce: { ... }, quicktags: true }` structure
- Remove the local `TinyMCEEditor` interface (M4 fix)
- Pass only: `editor.initialize(id, { toolbar, onContentChange: debouncedHandler, initialValue: value })`
- Keep the 500ms debounce logic in the field (the debounce is a React concern, not a provider concern) — the `onContentChange` callback from the provider fires on every keystroke, and the field debounces before calling `onChange`
- Keep the `mountedRef` pattern for cleanup safety

**4. Update `TestCmsProvider`** if needed — the mock `editor.initialize` should call `settings.onContentChange` in tests to simulate content changes.

**5. Update `WysiwygField.test.tsx`** — tests should verify the field passes `onContentChange` and `initialValue` through `editor.initialize`, and that the debounce logic works via the callback.

### Files to examine
- `src/components/fields/WysiwygField.tsx` (current implementation with abstraction leak)
- `src/contexts/WordPressProvider.tsx:163-184` (current editor wrapper that double-wraps)
- `src/contexts/CmsContext.tsx:54-57` (RichTextSettings interface)
- `src/test/TestCmsProvider.tsx` (test mock)
- `src/components/fields/WysiwygField.test.tsx` (existing tests to update)

### Testing considerations
- Existing WysiwygField tests should be updated to verify the new callback-based pattern
- The provider's `setup` wiring should be tested separately if not already covered
- StrictMode double-mount test should still verify cleanup/re-init works
- Verify multiple WysiwygField instances work (unique IDs, independent callbacks)
