---
id: ur-2a-4
title: Fix stale test fixtures and sample data for object storage
phase: 2.5
status: passed
complexity: 30min
dependencies: [ur-2a-3]
validations: [type-check, test]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

After Phases 2 and 2.5 converted all compound and relational fields to object storage, several test fixtures and dev harness sample data still use `JSON.stringify(...)` wrappers from the string-storage era. These should be updated so test data reflects the actual production data shapes.

### M1: Stale test fixtures in CompoundFields.integration.test.tsx

In `src/CompoundFields.integration.test.tsx`:
- `ADDRESS_VALUE` (~line 78): Still wrapped in `JSON.stringify({...})` — should be a direct object
- `MAP_VALUE` (~line 85): Still wrapped in `JSON.stringify({...})` — should be a direct object
- Any remaining `EMPTY_*` constants using `''` for compound fields — should use `null` or `[]` as appropriate
- Review all test assertions that compare against stringified values and update to expect objects

### M2: Stale sample data in sampleData.ts

In `src/dev/sampleData.ts`, media and relational field values are wrapped in `JSON.stringify(...)`:
- `heroImage` (~line 121): Single media object — unwrap to direct object
- `document` (~line 127): Single file object — unwrap to direct object
- `photoGallery` (~line 135): Array of gallery items — unwrap to direct array
- `relatedPost` (~line 158): PostObject data — unwrap to direct object
- `primaryCategory` (~line 164): Taxonomy single term — unwrap to direct object
- `tags` (~line 170): Taxonomy multiple terms — unwrap to direct array
- `author` (~line 175): User data — unwrap to direct object
- `navigationMenu` (~line 180): Menu data — unwrap to direct object

### Files to examine
- `src/CompoundFields.integration.test.tsx`
- `src/dev/sampleData.ts`

### Patterns to follow
- Object compound fields store direct objects or `null` (not `JSON.stringify(...)` or `''`)
- Array compound fields store direct arrays or `[]` (not `JSON.stringify([...])`)
- The data shapes match what each field's `toXxx` function expects as input

### Testing considerations
- All existing tests must continue passing after fixture updates
- Load sample data in the dev harness and verify fields render correctly with unwrapped object values
- This is a data-only change — no component logic changes
