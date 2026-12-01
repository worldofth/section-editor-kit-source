---
id: wf-5.5-3
title: Simplify DevCmsProvider and TestCmsProvider for tools-only interface
phase: 5.5
status: passed
complexity: 30min
dependencies: [wf-5.5-1]
validations: [type-check, test]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

## Context

After wf-5.5-1 redefines `CmsContextValue`, both the dev harness stub provider and the test mock provider need to implement the new tools-only interface.

## What to build

### DevCmsProvider (`src/contexts/DevCmsProvider.tsx`)

Rewrite to provide the simplified interface:

```typescript
const DEV_CMS_VALUE: CmsContextValue = {
  apiFetch: () => Promise.reject(new Error('CMS not available')),
  openMediaPicker: () => Promise.reject(new Error('CMS not available')),
  editor: {
    initialize: NOOP,
    remove: NOOP,
    getContent: () => '',
  },
  capabilities: {
    upload_files: false,
    edit_theme_options: false,
    list_users: false,
    edit_posts: false,
  },
  available: {
    media: false,
    editor: false,
  },
}
```

This is a static module-level constant (no state, no hooks, no effects). The component is just `<CmsContext.Provider value={DEV_CMS_VALUE}>{children}</CmsContext.Provider>`.

### TestCmsProvider (`src/test/TestCmsProvider.tsx`)

Rewrite to accept optional overrides matching the new `CmsContextValue` shape:

```typescript
interface TestCmsProviderProps {
  children: ReactNode
  apiFetch?: (path: string) => Promise<unknown>
  openMediaPicker?: (config: MediaPickerConfig) => Promise<MediaAttachment | MediaAttachment[] | null>
  editor?: Partial<CmsContextValue['editor']>
  capabilities?: Partial<CmsCapabilities>
  available?: Partial<CmsContextValue['available']>
}
```

Defaults match `DevCmsProvider` (everything unavailable/rejected). Tests that need to simulate WordPress availability pass overrides like `apiFetch={mockApiFetch}` or `available={{ media: true }}`.

### DevCmsProvider.test.tsx

Update tests to match the new interface:
- Replace `result.current.mediaLibrary.available` with `result.current.available.media`
- Replace `result.current.richTextEditor.available` with `result.current.available.editor`
- Remove `contentSearch` engine tests (no longer on the provider)
- Remove `oEmbed` tests (no longer on the provider)
- Test `apiFetch` rejects, `openMediaPicker` rejects, `editor.getContent` returns `''`
- Test `capabilities` all false, `available.media` and `available.editor` both false

### Files to examine

- `src/contexts/DevCmsProvider.tsx` — current dev stub
- `src/test/TestCmsProvider.tsx` — current test provider
- `src/contexts/DevCmsProvider.test.tsx` — current tests
- `src/contexts/CmsContext.tsx` — new `CmsContextValue` interface (after wf-5.5-1)

### Patterns to follow

- Keep `DEV_CMS_VALUE` as a module-level constant for referential stability
- `TestCmsProvider` uses `useMemo` to merge defaults with overrides

### Testing considerations

- `npm run test -- --run src/contexts/DevCmsProvider.test.tsx` should pass after updating tests
- `npm run type-check` should pass for both providers
- Other test files that import `TestCmsProvider` may need updating in wf-5.5-6
