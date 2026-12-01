## Session 14 - 2024-01-17T09:20:00Z

### Task: activity-5-2 and activity-5-3 - Implement pagination and filtering
**Status**: passed
**Complexity**: 45min (combined)

### What was done
- Implemented cursor-based pagination using `createdAt` field
- Query params: `cursor` (optional ISO date string), `limit` (default 50, max 200)
- Response format: `{ data: ActivityLog[], pagination: { cursor: string | null, hasMore: boolean } }`
- Added filtering by actionType, outcome, startDate, endDate
- Implemented in `getUserActivity()` service method
- Added unit tests for pagination edge cases (empty results, last page, cursor handling)

### Decisions Made
- **Cursor-based pagination** (not offset-based)
  - Reasoning: More efficient for time-series data (always sorted by createdAt)
  - This matters because: Performance scales as dataset grows (offset requires counting)
- **Cursor is ISO date string** (not opaque token)
  - Reasoning: Human-readable, easier to debug, no server-side cursor storage needed
  - This matters because: Simpler implementation, users can construct cursors if needed
- **Max limit of 200** rows per page
  - Reasoning: Prevents abuse, keeps response size manageable
  - This matters because: API performance and server load

### Validations
- Test: ✅ PASS (pagination tests passing)

### Issues encountered and fixed
- Cursor timezone handling caused flaky tests
  - Why it happened: JavaScript Date() uses local timezone, Prisma uses UTC
  - How fixed: Always use `toISOString()` for cursor, parse with `new Date()` (parses as UTC)
  - Learning: Timezone handling is subtle - always use UTC for timestamps

### Learnings
- Cursor pagination is superior to offset for sorted time-series data
- ISO date strings are good cursors - readable and stateless
- Timezone bugs are silent killers - always use UTC

### Next action
- Implement CSV export (activity-5-4)

---
