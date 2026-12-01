## Session 13 - 2024-01-17T09:00:00Z

### Task: activity-5-1 - Create activity log API routes
**Status**: passed
**Complexity**: 20min

### What was done
- Created `src/api/activity.ts` (basic route structure)
- Defined two endpoints:
  - `GET /api/activity/:userId` - Get user's activity logs
  - `GET /api/activity/:userId/export` - Export to CSV
- Added authorization middleware: `requireAuth` and custom check for same-user-or-admin
- Registered router exports for later integration

### Decisions Made
- **User-id in URL path** (not query param)
  - Reasoning: RESTful pattern, clearer intent
  - This matters because: URL structure is part of API contract
- **Authorization at route level** (not in LoggingService)
  - Reasoning: Separation of concerns - API layer handles auth, service layer handles logic
  - This matters because: Service can be used internally without auth checks
- **Same-user-or-admin pattern**
  - Reasoning: Users can see their own logs, admins can see all logs
  - This matters because: Privacy while enabling support team access

### Validations
- Type-check: ✅ PASS

### Issues encountered and fixed
- None - route structure straightforward

### Learnings
- RESTful route design makes APIs predictable
- Authorization belongs at API boundary, not service layer

### Next action
- Implement pagination with cursor (activity-5-2)

---
