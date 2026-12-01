---
id: wf-6.1-7
title: Browser-verify all Phase 6.1 fixes in WordPress admin
phase: 6.1
status: passed
complexity: 30min
dependencies: [wf-6.1-1, wf-6.1-2, wf-6.1-3, wf-6.1-4, wf-6.1-5, wf-6.1-6]
validations: [browser]
requires_human_review: true
human_review_reason: Phase 6.1 completion — verify all review fixes work correctly in live WordPress admin
failure_count: 0
last_failure_reason: 
---

End-to-end browser verification of all Phase 6.1 fixes in the live WordPress admin. Use the showcase page at `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post.php?post=46&action=edit`.

**Pre-checks** (run before browser testing):
1. `make ps` — verify Docker containers are running (if not, run `make up`)
2. `make isAccessible` — verify the WordPress site is reachable
3. `npm run build` — build the frontend to pick up all changes

### Test checklist

**WysiwygField (wf-6.1-1, wf-6.1-2):**
- [ ] TinyMCE initializes with Visual/Code tabs and toolbar
- [ ] Type content in the editor → verify it appears in Source View (content propagates back to React state)
- [ ] Test with two WYSIWYG fields side by side — both should have independent content
- [ ] Switch between Visual and Code mode — content should persist
- [ ] Verify no console errors related to TinyMCE

**OEmbedField (wf-6.1-3):**
- [ ] Paste a YouTube URL → verify live preview appears
- [ ] Paste an invalid URL → verify error message displays (not just "No preview available")
- [ ] Clear the URL → verify preview disappears

**Media fields (wf-6.1-4):**
- [ ] ImageField: click Select Image → pick image → verify thumbnail displays
- [ ] ImageField: click Change → pick different image → verify update
- [ ] ImageField: click Remove → verify image clears
- [ ] FileField: click Select File → pick file → verify filename/size display
- [ ] GalleryField: click Add Images → select multiple → verify grid display
- [ ] GalleryField: remove individual image → verify removal
- [ ] All media selections should persist in Source View

**LocationField (wf-6.1-5):**
- [ ] Pan/drag the map freely without it snapping back
- [ ] Search for an address → verify map re-centers to the selected location
- [ ] Click on the map → verify pin is placed
- [ ] Drag the pin → verify address updates

**LinkField (wf-6.1-6):**
- [ ] Select "Page" link type → verify search input appears (not a static dropdown)
- [ ] Type to search for pages → verify results appear via REST API
- [ ] Select a page → verify it's stored
- [ ] Verify the stored value appears in Source View

### Testing URL
`https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post.php?post=46&action=edit`

Login: admin/admin
