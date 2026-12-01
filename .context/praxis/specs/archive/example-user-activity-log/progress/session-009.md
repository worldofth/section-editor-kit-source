## Session 9 - 2024-01-16T12:30:00Z

### Task: activity-3-3 - Configure routes to opt-out of logging
**Status**: passed
**Complexity**: 15min

### What was done
- Added opt-out list at top of `src/middleware/activity-log.ts:12-18`
- Opt-out routes: `/health`, `/metrics`, `/api/auth/refresh-token`, `/assets/*`, `/favicon.ico`
- Check `req.path` against opt-out list before enqueuing log
- Tested health endpoint - verified no log entry created
- Tested normal API endpoint - verified log entry created

### Decisions Made
- **Explicit opt-out list** instead of opt-in
  - Reasoning: Default to logging everything, explicitly exclude noisy/sensitive routes
  - This matters because: New routes automatically logged unless explicitly opted out
  - Pattern: Secure by default - captures more than necessary rather than missing logs
- **Wildcard matching** for assets (`/assets/*` matches all asset paths)
  - Reasoning: Don't log static file requests (high volume, no value)
  - Implementation: Simple startsWith() check is sufficient

### Validations
- Manual test: ✅ PASS (health check not logged, API calls logged)

### Issues encountered and fixed
- None - straightforward implementation

### Learnings
- Opt-out pattern works well for audit logging - capture by default
- Wildcard matching with startsWith() is simple and effective

### Next action
- Add integration tests for middleware (activity-3-4)

---
