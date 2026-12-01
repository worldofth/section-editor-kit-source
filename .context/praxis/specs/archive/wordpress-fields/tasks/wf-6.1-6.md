---
id: wf-6.1-6
title: Replace LinkField page selector with PostObjectField search
phase: 6.1
status: passed
complexity: 1hr
dependencies: [wf-6.1-4]
validations: [type-check, test]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

The LinkField's "Page" link type currently uses a static `Select` dropdown with hardcoded page options from YAML config (`pages` array in `LinkFieldOptions`). Now that `PostObjectField` exists with live REST API search, the page selector should use the same search-based approach instead of a static list.

### The fix

**1. Replace the page Select with a SearchCombobox-style search:**

When `linkData.type === 'page'`, instead of rendering a `<Select>` with `pages.map(...)`, render a search input that uses `useContentSearch` to search for pages via the REST API. The selected page should store its post ID (as a string) in `linkData.page`.

Options:
- **Option A**: Embed a simplified version of PostObjectField's search inline (SearchCombobox + useContentSearch with `post_type: ['pages']`)
- **Option B**: Use the existing `SearchCombobox` component directly with a page-specific search config

Go with whichever approach is simpler and more consistent with the existing codebase.

**2. Update `LinkFieldOptions` in `src/types/index.ts`:**

Remove `pages?: FieldOption[]` from the interface since pages are now fetched dynamically. Keep `types`, `anchors`, and any other options.

**3. Update showcase YAML configs:**

Remove the `pages:` entries from the Link field's options in both `src/dev/configs/showcase.yaml` and `site/.../showcase.yaml`.

**4. Handle dev harness (no CMS available):**

When `available.editor` is false (dev harness), the search won't work. Show a disabled text input with the stored page ID value, similar to how other CMS-dependent fields handle the dev harness.

### Files to examine
- `src/components/fields/LinkField.tsx:154-174` (current page Select)
- `src/components/fields/PostObjectField.tsx` (search pattern to follow)
- `src/hooks/useContentSearch.ts` (search hook)
- `src/components/ui/SearchCombobox.tsx` (search UI component)
- `src/types/index.ts` (LinkFieldOptions interface)

### Testing considerations
- Update LinkField tests to verify the search-based page selector
- Remove tests that rely on static page options
- Test the disabled state in dev harness mode
- Verify the stored value format (post ID string) is compatible with the existing link data structure
