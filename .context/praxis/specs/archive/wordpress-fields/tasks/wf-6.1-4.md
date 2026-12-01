---
id: wf-6.1-4
title: Fix media fields (image, file, gallery) not updating after selection
phase: 6.1
status: passed
complexity: 1hr
dependencies: []
validations: [type-check, test, browser]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

All three media fields (ImageField, FileField, GalleryField) are broken in the WordPress admin: the wp.media modal opens, the user can select files, but the UI doesn't update to show the selected content. This was likely introduced during the Phase 5.5 provider refactor.

### Investigation approach

The `openMediaPicker` function in `WordPressProvider.tsx:118-161` creates a `wp.media` frame, registers `select` and `close` event handlers, and returns a Promise that resolves when selection occurs. The field components (`ImageField`, `FileField`, `GalleryField`) all `await openMediaPicker(config)` and then update local state + call `onChange`.

Possible causes:
1. **Frame disposal/recreation issue** — `mediaFrameRef.current` is disposed before opening, which might cause event handlers to be lost
2. **Promise never resolves** — The `select` event handler might not fire due to how `wp.media` manages frame instances
3. **State update after unmount** — The component might have unmounted by the time the promise resolves (unlikely since the modal is blocking)
4. **Type mismatch** — The `mapAttachment` function might fail silently and return incomplete data

### Debugging steps

1. Open the WordPress admin showcase page (`post.php?post=46&action=edit`)
2. Open browser console, add a breakpoint or console.log in the `frame.on('select', ...)` handler
3. Click "Select Image" → pick an image → confirm → check if the handler fires
4. If the handler doesn't fire, the issue is in frame creation/event binding
5. If the handler fires but the component doesn't update, the issue is in state management

### Files to examine
- `src/contexts/WordPressProvider.tsx:118-161` (openMediaPicker implementation)
- `src/components/fields/ImageField.tsx:51-73` (handleSelect)
- `src/components/fields/FileField.tsx:55-78` (handleSelect)
- `src/components/fields/GalleryField.tsx:81-113` (handleAdd)

### Testing considerations
- Browser test all three media field types after fix
- Verify the fix doesn't break the existing unit tests
- Test the gallery's multi-select flow specifically
- Test image replacement (select → change → verify UI updates)
