# Feature: User Activity Log

## Problem Statement

We need to track user actions throughout the application for auditing, debugging, and analytics purposes. Currently, when issues occur or users report problems, we have no visibility into what sequence of actions led to the issue. This makes debugging user-reported problems time-consuming and often impossible to resolve.

**Business Value:**
- Reduce support investigation time from hours to minutes
- Enable proactive detection of user friction points
- Provide audit trail for security and compliance
- Support data-driven UX improvements

**Success Metrics:**
- Support team can trace user actions in <5 minutes
- Capture 95%+ of significant user interactions
- Activity log data powers at least 2 analytics reports

## Epistemic Humility

### What We Know (HIGH confidence)

- **User actions need tracking**: Login, logout, profile updates, settings changes are critical events
- **Storage requirement**: Activity logs will grow quickly - need efficient storage and querying
- **Privacy matters**: Some actions contain sensitive data that shouldn't be logged
- **Existing database**: We're using Prisma with PostgreSQL, proven to handle time-series data well
- **User identity**: We have working authentication (user ID available in all requests)

### What We're Assuming (MEDIUM confidence)

- **Log retention of 90 days is sufficient**: Assumption based on industry practice, but our actual needs might differ
- **Synchronous logging won't impact performance**: Assuming database writes are fast enough not to block requests
  - Risk: High-traffic actions could slow down if logging becomes bottleneck
  - Mitigation: Plan for async queue if needed
- **JSON metadata storage is flexible enough**: Using JSON column for action-specific data
  - Risk: Querying JSON fields is less efficient than structured columns
  - Benefit: Schema flexibility as we learn what data matters
- **Client-side logging isn't necessary initially**: Starting with server-side only
  - Risk: Miss client-side errors and interactions
  - Benefit: Simpler initial implementation

### What We Don't Know (Questions to resolve)

- **What volume of logs will we generate?** Need to instrument beta users to understand scale
  - Impact: Affects database sizing and retention strategy
  - Resolution: Implement, measure for 1 week, adjust
- **Which actions are actually valuable to log?** We'll start with obvious ones, but need real usage to refine
  - Impact: Too few = miss important signals, too many = noise
  - Resolution: Start broad, prune based on actual usage patterns
- **How will support team actually use this?** Current process is manual, need to understand workflow
  - Impact: Affects UI design and query patterns
  - Resolution: Interview support team, create dashboard prototype
- **Do we need real-time monitoring?** Or is retrospective analysis sufficient?
  - Impact: Changes architecture (polling vs push, dashboards vs reports)
  - Resolution: Start with retrospective, add real-time if requested

### How We'll Learn

**Reality-testing mechanisms:**
1. **Instrument beta environment first** (2 weeks) - Measure actual log volume and performance impact
2. **Support team pilot** (1 week after beta) - Watch support team use the logs, identify friction
3. **Performance monitoring** - Track database query times, log write times, storage growth
4. **User interviews** - Talk to 3-5 support team members about what's useful vs noisy

**When we'll revisit assumptions:**
- After beta instrumentation (Week 2) - Validate volume assumptions
- After support pilot (Week 4) - Validate usefulness assumptions
- After 30 days production (Week 8) - Validate retention period assumption
- Every parent task completion - Check if deviations challenge core assumptions

**Review triggers:**
- If log writes cause >50ms latency on any endpoint
- If database storage grows >10GB in first month
- If support team reports logs aren't helpful
- After 3+ tasks deviate from plan

### Assumption Validation Log

This section tracks how assumptions evolve as implementation progresses.

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | 90-day retention is sufficient | Assumed (medium) | Pending | - | - | - |
| A2 | Synchronous logging won't impact performance | Assumed (medium) | Pending | - | - | - |
| A3 | JSON metadata storage is flexible enough | Assumed (medium) | Pending | - | - | - |
| A4 | Server-side logging only (no client-side) | Assumed (medium) | Pending | - | - | - |
| A5 | Current action types cover 95% of valuable events | Assumed (low) | Pending | - | - | - |

**Status Lifecycle:**
- **Assumed (low/medium/high confidence)** → Initial state
- **Confirmed** → Evidence supports assumption
- **Challenged** → Evidence questions assumption but not conclusive
- **Invalidated** → Evidence contradicts assumption, requires plan change
- **Refined** → Assumption partially true, needs qualification

**Update Frequency:**
- Review during contemplative pauses (every 3 completed parent tasks)
- Update when deviations occur that relate to assumptions
- Review during `/review-spec` invocations
- Final review at project completion

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Data Model | Create ActivityLog schema, migration, types | pending | - | - |
| 2 | Core Logging | Implement logging service and middleware | pending | 1 | - |
| 3 | Action Tracking | Add logging to key user actions | pending | 2 | - |
| 4 | Query Interface | Build API for retrieving activity logs | pending | 1, 2 | - |
| 5 | Support Dashboard | Create UI for support team to view logs | pending | 4 | - |

## Requirements

### Functional Requirements (v1)

**Must Have:**
1. **Log user actions**: Login, logout, profile update, settings change, password reset
2. **Capture metadata**: Timestamp, user ID, action type, IP address, user agent, outcome (success/failure)
3. **Action-specific data**: Store relevant details (e.g., which settings changed, not the values themselves)
4. **Query by user**: Retrieve all actions for a given user, paginated, ordered by time
5. **Query by time range**: Filter actions within date range
6. **Privacy compliance**: Never log passwords, tokens, or sensitive PII
7. **Retention policy**: Automatically delete logs older than 90 days

**Should Have:**
8. Query by action type
9. Query by outcome (success/failure)
10. Export to CSV for analysis

**Won't Have (v1):**
- Real-time monitoring dashboard
- Client-side action tracking
- Analytics/visualization tools
- Integration with external logging services (Datadog, LogRocket)
- Full-text search across logs

### Non-Functional Requirements

- **Performance**: Log writes should add <10ms to request latency
- **Reliability**: Failed logging should not break user actions (fail gracefully)
- **Privacy**: Comply with data retention policies, never log sensitive fields
- **Scalability**: Handle 10K actions/day (estimated beta volume)

## Architecture Overview

**High-level approach:**

```
User Action → Express Middleware → Logging Service → PostgreSQL (ActivityLog table)
                                                    ↓
Support Team → Activity Dashboard → Activity API → Query ActivityLog
```

**Key patterns:**
- **Middleware-based logging**: Express middleware captures requests/responses automatically
- **Service layer**: LoggingService encapsulates business logic (what to log, how to format)
- **Explicit tracking**: Critical actions (login, logout) explicitly call logging service for guaranteed capture
- **Async option**: Design with queuing in mind (use sync initially, easy to swap for async queue later)

**Technology choices:**
- **Prisma + PostgreSQL**: Leverage existing database, time-series queries are well-supported
- **JSON metadata column**: Flexible schema for action-specific data
- **Indexes**: user_id, action_type, created_at for fast queries
- **Pagination**: Cursor-based (more efficient than offset for large datasets)

## Data Models

### ActivityLog Schema

```prisma
model ActivityLog {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  actionType  String   // e.g., "auth.login", "profile.update", "settings.change"
  outcome     String   // "success" | "failure"
  metadata    Json?    // Action-specific data (flexible)
  ipAddress   String?
  userAgent   String?
  createdAt   DateTime @default(now())

  @@index([userId, createdAt])
  @@index([actionType])
  @@index([createdAt]) // For retention policy cleanup
}
```

**Action Type Naming Convention:**
- Format: `category.action`
- Examples: `auth.login`, `auth.logout`, `profile.update`, `settings.change`, `password.reset`
- Namespaced to prevent collisions as system grows

**Metadata Examples:**

```json
// For profile.update
{
  "fieldsChanged": ["displayName", "bio"],
  "previousValues": { "displayName": "OldName" }, // If relevant and not sensitive
  "updateTrigger": "settings-page" // Where action originated
}

// For auth.login
{
  "method": "password", // vs "oauth", "magic-link"
  "rememberMe": true
}

// For settings.change
{
  "setting": "emailNotifications",
  "previousValue": true,
  "newValue": false
}
```

### API Response Types

```typescript
interface ActivityLogEntry {
  id: string;
  userId: string;
  actionType: string;
  outcome: 'success' | 'failure';
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string; // ISO 8601
}

interface ActivityLogResponse {
  data: ActivityLogEntry[];
  pagination: {
    cursor?: string;
    hasMore: boolean;
  };
}
```

## Testing Strategy

**Unit Tests:**
- LoggingService: Test action formatting, privacy filtering, metadata serialization
- Middleware: Test request/response capture, error handling
- API endpoints: Test query filters, pagination, authorization

**Integration Tests:**
- End-to-end: Perform action → Verify log created with correct data
- Privacy: Attempt to log sensitive data → Verify it's stripped
- Retention: Create old logs → Run cleanup → Verify deletion

**Manual Testing:**
- Support team pilot: Give access to dashboard, observe usage patterns
- Performance: Load test with 1000 actions/minute, measure latency
- Privacy audit: Review actual logged data for sensitive information

**Success Criteria:**
- 100% of critical actions (login, logout, profile update) generate logs
- 0 instances of sensitive data in logs
- <10ms latency impact measured
- Support team successfully traces 10 test issues using logs

## Acceptance Criteria

### Done When:

1. ✅ ActivityLog database table created with proper indexes
2. ✅ LoggingService implemented with privacy filtering
3. ✅ Middleware captures all HTTP requests (opt-out for sensitive routes)
4. ✅ 5+ action types explicitly logged (login, logout, profile update, settings change, password reset)
5. ✅ API endpoints support querying by user, time range, action type
6. ✅ Cursor-based pagination working
7. ✅ Support dashboard shows activity logs with filtering
8. ✅ Automated retention policy job deletes logs >90 days
9. ✅ All tests passing (unit, integration, manual)
10. ✅ Performance validated: <10ms latency impact
11. ✅ Privacy validated: No sensitive data in logs
12. ✅ Documentation: Support team guide for using activity logs

### Not Done Until:

- Support team has successfully used logs to resolve at least 3 test issues
- Beta environment running for 1 week with no performance degradation
- Logs reviewed by security/privacy lead for compliance

## Review Triggers

- After Phase 1 complete (data model) - Validate schema against real-world queries
- After Phase 3 complete (action tracking) - Check if volume matches assumptions
- After Phase 5 complete (dashboard) - Support team feedback on usefulness
- When 3+ tasks deviate from plan - Reassess overall approach
- If any assumption in validation log moves to "Challenged" or "Invalidated"
- User-requested review

---

**Spec Created**: 2024-01-15 (example date)
**Last Updated**: 2024-01-15 (example date)
**Status**: Draft (example)
**Next Step**: Create project-plan.md with implementation breakdown
