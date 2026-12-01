---
id: wf-5.5-6
title: Migrate relational fields and update all tests
phase: 5.5
status: passed
complexity: 1hr
dependencies: [wf-5.5-4, wf-5.5-5]
validations: [type-check, test, build]
requires_human_review: true
human_review_reason: Phase 5.5 completion — verify provider is pure service layer, field-level hooks work correctly, all tests pass
failure_count: 0
last_failure_reason: 
---

## Context

After tasks wf-5.5-1 through wf-5.5-5, the provider contract is redefined, both providers are simplified, and the standalone hooks exist. This final task migrates all field consumers and updates all affected tests to complete the refactor.

## What to build

### Migrate relational field imports

Update these four files to import `useContentSearch` from the new location:

**`src/components/fields/PostObjectField.tsx`**:
- Change `import { useContentSearch } from '@/contexts/CmsContext'` to `import { useContentSearch } from '@/hooks/useContentSearch'`
- Keep `import { useCmsCapabilities } from '@/contexts/CmsContext'` (still on provider)
- The hook API is the same (`{ search, results, loading, error, clearResults }`) so no other changes needed

**`src/components/fields/TaxonomyField.tsx`**:
- Same import change as PostObjectField

**`src/components/fields/UserField.tsx`**:
- Same import change as PostObjectField

**`src/components/fields/MenuField.tsx`**:
- Change `import { useContentSearch, useCmsCapabilities } from '@/contexts/CmsContext'` to separate imports:
  - `import { useContentSearch } from '@/hooks/useContentSearch'`
  - `import { useCmsCapabilities } from '@/contexts/CmsContext'`

### Migrate media field imports

Media fields currently use `useMediaLibrary()` which returned `{ openPicker, available }`. They now need to use `useCms()` directly:

**`src/components/fields/ImageField.tsx`**, **`FileField.tsx`**, **`GalleryField.tsx`**:
- Change `import { useMediaLibrary } from '@/contexts/CmsContext'` to `import { useCms } from '@/contexts/CmsContext'`
- Change `const { openPicker, available } = useMediaLibrary()` to `const { openMediaPicker, available } = useCms()`
- Update `openPicker(...)` calls to `openMediaPicker(...)`
- Update `available` checks to `available.media`

### Update WordPressProvider.test.tsx

Rewrite tests to verify the tools-only interface:
- Test `apiFetch` calls `window.wp.apiFetch` correctly
- Test `openMediaPicker` creates frame, handles select/close events
- Test `editor.initialize/remove/getContent` wrap `window.wp.editor`
- Test `capabilities` reflects cmsData
- Test `available.media` reflects wp.media availability AND upload_files capability
- Test `available.editor` reflects wp.editor availability
- Remove all `contentSearch` engine tests (keyed state, debounce — now tested in `useContentSearch.test.ts`)
- Remove all oEmbed state tests (now tested in `useOEmbedPreview.test.ts`)
- Keep the debounce tests that test through the full stack if they still apply, or migrate them to the hook test file

### Update relational field test files

`PostObjectField.test.tsx`, `TaxonomyField.test.tsx`, `UserField.test.tsx`, `MenuField.test.tsx`:
- Tests that mock `contentSearch` on the provider need to mock `apiFetch` on `TestCmsProvider` instead
- The standalone `useContentSearch` hook will call `apiFetch` internally
- Alternatively, if tests are structured to provide mock results directly, they may need a different approach (provide a mock `apiFetch` that returns the expected data)

### Update media field test files

`ImageField.test.tsx`, `FileField.test.tsx`, `GalleryField.test.tsx`:
- Tests that mock `mediaLibrary: { openPicker, available: true }` need to mock `openMediaPicker` and `available: { media: true }` instead

### Supersede wf-5-6

Mark wf-5-6 (keyed instance isolation) as superseded if not already done.

### Files to examine

- All four relational field components and their test files
- All three media field components and their test files
- `src/contexts/WordPressProvider.test.tsx`
- `src/contexts/DevCmsProvider.test.tsx` (should already be updated in wf-5.5-3)
- `src/test/TestCmsProvider.tsx` (should already be updated in wf-5.5-3)

### Patterns to follow

- Import `useContentSearch` from `@/hooks/useContentSearch`
- Import `useCms` or `useCmsCapabilities` from `@/contexts/CmsContext`
- Test via `TestCmsProvider` with mock `apiFetch` for search/fetch behavior

### Testing considerations

- `npm run type-check` — zero type errors
- `npm run test -- --run` — all 999+ tests pass (some tests rewritten, count may change slightly)
- `npm run build` — production build succeeds
- Verify that the provider context value is referentially stable by checking that no unnecessary re-renders occur (can validate via test or dev tools)
