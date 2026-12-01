---
id: wf-6.1-3
title: Fix OEmbedField — display error state from hook (M3)
phase: 6.1
status: passed
complexity: 15min
dependencies: [wf-6-2]
validations: [type-check, test]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

The `useOEmbedPreview` hook returns `{ fetchPreview, preview, loading, error }` but `OEmbedField` only destructures `{ fetchPreview, preview, loading }`. The `error` string is silently discarded. When a fetch fails, the user sees generic "No preview available" instead of the actual error message.

### The fix

1. Destructure `error` from the hook:
```typescript
const { fetchPreview, preview, loading, error } = useOEmbedPreview()
```

2. In the preview panel's error state, show the error message when available:
```typescript
{!loading && !preview && (
  <p className="text-sm text-muted-foreground">
    {error ?? 'No preview available'}
  </p>
)}
```

This gives users a more informative message when the oEmbed proxy returns an error (e.g., "Failed to load preview" or a network error message).

### Files to examine
- `src/components/fields/OEmbedField.tsx:21` (current destructure)
- `src/components/fields/OEmbedField.tsx:101-103` (current error rendering)
- `src/hooks/useOEmbedPreview.ts:46-47` (error state in hook)

### Testing considerations
- Add a test that mocks `apiFetch` to reject, verifies the error message is displayed
- Existing "error/no-preview" test may need updating to check for actual error text
