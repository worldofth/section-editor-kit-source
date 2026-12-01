# Implementation Plan: User Activity Log

**Spec**: `.claude/specs/example-user-activity-log/spec.md`
**Created**: 2024-01-15T14:00:00Z (example)
**Complexity**: 8hr

## Approach

We're using a **middleware + service layer pattern** for activity logging because:
- Existing codebase uses Express middleware for cross-cutting concerns (auth, error handling)
- Service layer pattern already established in `src/services/auth.ts` and `src/services/user.ts`
- Prisma ORM is already configured and working well for time-series data
- Middleware can automatically capture most actions; explicit calls handle critical events

This approach allows us to:
1. Capture most user actions automatically (via middleware)
2. Explicitly log critical actions with rich metadata (login, logout)
3. Fail gracefully without breaking user actions (try/catch in middleware)
4. Easy to evolve to async queue pattern if performance requires

### Alternatives Considered

- **Event-driven architecture with message queue**: Would decouple logging from request handling, better performance
  - **Why rejected**: Adds infrastructure complexity (RabbitMQ/Redis), overkill for initial volume (10K/day)
  - **When to revisit**: If logging latency >50ms or volume >100K/day

- **Client-side logging (frontend)**: Captures UI interactions, user journey data
  - **Why deferred**: Server-side gives us audit trail first, less complex, better privacy control
  - **When to add**: After v1 validated, if support team needs UI interaction visibility

- **Third-party service (Datadog, LogRocket)**: Comprehensive logging/monitoring/analytics
  - **Why rejected**: Cost, data privacy concerns, want control over retention
  - **When to revisit**: If we need advanced analytics/visualization that would take >40hr to build

## Implementation Phases

### Phase 1: Data Model & Migration

**Goal**: Create ActivityLog database schema with proper indexes and Prisma types
**Complexity**: 1hr
**Dependencies**: None

**Tasks**:
1. **activity-1-1**: Create Prisma schema for ActivityLog model
   - Files: `prisma/schema.prisma` (add new model after User model)
   - Pattern: Follow User model structure at `prisma/schema.prisma:15-28`
   - Fields: id (cuid), userId (relation), actionType, outcome, metadata (Json), ipAddress, userAgent, createdAt
   - Indexes: `@@index([userId, createdAt])`, `@@index([actionType])`, `@@index([createdAt])`
   - Validation: Run `npx prisma format` to check syntax

2. **activity-1-2**: Generate and run database migration
   - Files: Creates `prisma/migrations/[timestamp]_add_activity_log/migration.sql`
   - Commands:
     - `npx prisma migrate dev --name add_activity_log`
     - `npx prisma generate` (regenerate Prisma client with new model)
   - Validation: Run `npx prisma studio`, verify ActivityLog table exists

3. **activity-1-3**: Generate TypeScript types from schema
   - Files: Auto-generated in `node_modules/.prisma/client/index.d.ts`
   - Validation: Create test file, import ActivityLog type, run `npm run type-check`
   - Verify: `import { ActivityLog } from '@prisma/client'` compiles without errors

**Gotchas**:
- Migration must run in development database first (not production)
- Prisma generate must complete before using new types in code
- Index on `createdAt` is critical for retention policy cleanup performance

### Phase 2: Logging Service

**Goal**: Implement LoggingService with privacy filtering and metadata formatting
**Complexity**: 2hr
**Dependencies**: Phase 1 (requires ActivityLog model)

**Tasks**:
1. **activity-2-1**: Create LoggingService class
   - Files: Create `src/services/activity-log.ts` (new file)
   - Pattern: Follow service structure in `src/services/auth.ts:8-145`
   - Methods:
     - `logAction(userId, actionType, outcome, metadata?, request?)` - Main logging method
     - `getUserActivity(userId, filters, pagination)` - Query user's logs
     - `cleanupOldLogs(daysToKeep)` - Retention policy cleanup
   - Validation: Import service in test file, verify types compile

2. **activity-2-2**: Implement privacy filtering
   - Files: `src/services/activity-log.ts`
   - Logic: Strip sensitive fields from metadata before logging
   - Sensitive fields: password, token, apiKey, secret, ssn, creditCard
   - Pattern: Use recursive object traversal, replace sensitive values with "[REDACTED]"
   - Validation: Unit test with sensitive data, verify stripping works

3. **activity-2-3**: Add error handling and graceful degradation
   - Files: `src/services/activity-log.ts`
   - Pattern: Wrap Prisma calls in try/catch, log errors but don't throw
   - Rationale: Failed logging should never break user actions
   - Validation: Unit test with database connection failure, verify no exception thrown

4. **activity-2-4**: Create unit tests for LoggingService
   - Files: Create `src/services/activity-log.test.ts`
   - Pattern: Follow testing structure in `src/services/auth.test.ts:1-98`
   - Tests:
     - Log action creates database entry
     - Privacy filtering strips sensitive fields
     - Error handling doesn't throw
     - Query methods return correct data
   - Validation: Run `npm test src/services/activity-log.test.ts`

**Gotchas**:
- Prisma client is singleton - use `import { prisma } from '@/lib/prisma'` (existing pattern)
- JSON metadata must be valid JSON - use `JSON.parse(JSON.stringify())` to sanitize
- Privacy filtering must be recursive - nested objects can contain sensitive data

### Phase 3: Middleware Integration

**Goal**: Add Express middleware to automatically capture HTTP requests
**Complexity**: 1hr 30min
**Dependencies**: Phase 2 (requires LoggingService)

**Tasks**:
1. **activity-3-1**: Create logging middleware
   - Files: Create `src/middleware/activity-log.ts` (new file)
   - Pattern: Follow middleware structure in `src/middleware/auth.ts:12-45`
   - Logic:
     - Extract userId from request (set by auth middleware)
     - Capture request method, path, status code
     - Determine action type from route (map `/api/auth/login` → `auth.login`)
     - Call LoggingService.logAction() with captured data
     - Use try/catch to prevent logging failures from breaking requests
   - Validation: Import in test file, verify types compile

2. **activity-3-2**: Add middleware to Express app
   - Files: `src/app.ts:67` (after auth middleware, before routes)
   - Pattern: Follow middleware registration at `src/app.ts:45-60`
   - Order matters: Must run after auth middleware (need userId), before routes
   - Validation: Start dev server, make request, check database for log entry

3. **activity-3-3**: Configure routes to opt-out of logging
   - Files: `src/middleware/activity-log.ts`
   - Logic: Skip logging for health checks, static assets, sensitive endpoints
   - Opt-out routes: `/health`, `/metrics`, `/assets/*`, `/api/auth/refresh-token`
   - Pattern: Check `req.path` against opt-out list at middleware start
   - Validation: Request health endpoint, verify no log created

4. **activity-3-4**: Add integration tests for middleware
   - Files: Create `src/middleware/activity-log.test.ts`
   - Pattern: Follow integration test pattern in `src/middleware/auth.test.ts:45-89`
   - Tests:
     - Middleware creates log for normal requests
     - Middleware skips opt-out routes
     - Middleware doesn't break request on logging failure
     - Middleware captures correct metadata
   - Validation: Run `npm test src/middleware/activity-log.test.ts`

**Gotchas**:
- Middleware must be async (uses await for LoggingService)
- Don't log passwords even if accidentally included in request body
- Response logging needs `res.on('finish')` to capture final status code
- Health check endpoints should never be logged (high volume, no value)

### Phase 4: Explicit Action Logging

**Goal**: Add explicit logging calls for critical actions with rich metadata
**Complexity**: 1hr 30min
**Dependencies**: Phase 2 (requires LoggingService)

**Tasks**:
1. **activity-4-1**: Add login action logging
   - Files: `src/api/auth.ts:45` (after successful authentication)
   - Code: `await LoggingService.logAction(user.id, 'auth.login', 'success', { method: 'password', rememberMe: req.body.rememberMe }, req)`
   - Also log failures: After authentication fails at `src/api/auth.ts:52`
   - Validation: Login via API, check database for auth.login log with metadata

2. **activity-4-2**: Add logout action logging
   - Files: `src/api/auth.ts:89` (in logout endpoint)
   - Code: `await LoggingService.logAction(req.user.id, 'auth.logout', 'success', { method: req.body.logoutAll ? 'all' : 'current' }, req)`
   - Validation: Logout via API, check database for auth.logout log

3. **activity-4-3**: Add profile update action logging
   - Files: `src/api/profile.ts:67` (after successful profile update)
   - Metadata: Capture which fields changed (keys only, not values if sensitive)
   - Code: `await LoggingService.logAction(req.user.id, 'profile.update', 'success', { fieldsChanged: Object.keys(changedFields) }, req)`
   - Validation: Update profile via API, check log has fieldsChanged in metadata

4. **activity-4-4**: Add settings change action logging
   - Files: `src/api/settings.ts:34` (after successful settings update)
   - Metadata: Capture setting name and whether it was enabled/disabled (not full value)
   - Code: `await LoggingService.logAction(req.user.id, 'settings.change', 'success', { setting: req.body.setting, previousValue: oldValue, newValue: newValue }, req)`
   - Validation: Change setting via API, check log has setting metadata

5. **activity-4-5**: Add password reset action logging
   - Files: `src/api/auth.ts:123` (after password reset success)
   - Code: `await LoggingService.logAction(user.id, 'password.reset', 'success', { method: 'email', via: 'reset-link' }, req)`
   - Validation: Reset password, check log exists with correct action type

**Gotchas**:
- Use await for LoggingService calls - don't block on failures but do ensure call completes
- Never log old or new password values - only fact that reset occurred
- For profile updates, log field names but not values (privacy)
- Failed actions (e.g., wrong password) should also be logged with outcome='failure'

### Phase 5: Query API

**Goal**: Build REST API endpoints for querying activity logs
**Complexity**: 1hr 30min
**Dependencies**: Phase 2 (requires LoggingService query methods)

**Tasks**:
1. **activity-5-1**: Create activity log API routes
   - Files: Create `src/api/activity.ts` (new file)
   - Pattern: Follow API structure in `src/api/users.ts:8-67`
   - Endpoints:
     - `GET /api/activity/:userId` - Get user's activity logs
     - `GET /api/activity/:userId/export` - Export to CSV
   - Auth: Must be admin or same user as :userId (use auth middleware check)
   - Validation: Create file, import in test, verify types compile

2. **activity-5-2**: Implement pagination with cursor
   - Files: `src/api/activity.ts`
   - Pattern: Cursor-based pagination (more efficient than offset for time-series data)
   - Query params: `cursor` (optional), `limit` (default 50, max 200)
   - Response: `{ data: ActivityLog[], pagination: { cursor: string, hasMore: boolean } }`
   - Cursor format: Use last entry's `createdAt` ISO string
   - Validation: Query with cursor, verify next page returns correct results

3. **activity-5-3**: Add filtering options
   - Files: `src/api/activity.ts`
   - Query params: `actionType` (optional), `outcome` (optional), `startDate` (ISO), `endDate` (ISO)
   - Prisma query: Use `where` clause with multiple conditions
   - Validation: Test each filter, verify correct results returned

4. **activity-5-4**: Implement CSV export
   - Files: `src/api/activity.ts` (export endpoint)
   - Library: Use `csv-stringify` package (check if exists: `npm list csv-stringify`)
   - Format: Headers: id, userId, actionType, outcome, createdAt, metadata (flattened)
   - Return: Set `Content-Type: text/csv`, `Content-Disposition: attachment; filename="activity-log.csv"`
   - Validation: Request export, verify CSV downloads with correct data

5. **activity-5-5**: Register routes in app
   - Files: `src/app.ts:89` (with other API routes)
   - Code: `app.use('/api/activity', requireAuth, activityRouter)`
   - Pattern: Follow route registration at `src/app.ts:78-95`
   - Validation: Start server, request `/api/activity/[userId]`, verify response

6. **activity-5-6**: Create API integration tests
   - Files: Create `src/api/activity.test.ts`
   - Pattern: Follow API testing in `src/api/users.test.ts:12-89`
   - Tests:
     - GET returns user's activity logs
     - Pagination works correctly
     - Filters work correctly
     - Authorization prevents cross-user access
     - Export generates valid CSV
   - Validation: Run `npm test src/api/activity.test.ts`

**Gotchas**:
- Authorization is critical - users should only see their own logs (unless admin)
- CSV export can be memory-intensive for large result sets - add limit or stream
- Cursor pagination requires consistent sort order (always ORDER BY createdAt DESC)
- Date filtering: be careful with timezone handling (store UTC, parse ISO strings correctly)

### Phase 6: Support Dashboard (Simple)

**Goal**: Create basic UI for support team to view activity logs
**Complexity**: 2hr 30min
**Dependencies**: Phase 5 (requires API endpoints)

**Tasks**:
1. **activity-6-1**: Create ActivityLog React component
   - Files: Create `src/components/ActivityLog.tsx` (new file)
   - Pattern: Follow component structure in `src/components/UserProfile.tsx:8-145`
   - Props: `userId: string`, `filters?: ActivityFilters`
   - State: logs, loading, error, pagination
   - Validation: Import in test page, verify component renders

2. **activity-6-2**: Implement data fetching
   - Files: `src/components/ActivityLog.tsx`
   - Pattern: Use React Query (existing pattern in `src/hooks/useAuth.ts:15-34`)
   - Hook: `useActivityLogs(userId, filters, cursor)`
   - Fetches from: `GET /api/activity/:userId`
   - Validation: Render component, check network tab for API call

3. **activity-6-3**: Build log table UI
   - Files: `src/components/ActivityLog.tsx`
   - Display: Table with columns: Timestamp, Action Type, Outcome, Metadata (collapsible)
   - Pattern: Use existing Table component `src/components/Table.tsx` if available
   - Styling: Follow design system in `src/styles/theme.ts`
   - Validation: Render with test data, verify layout looks correct

4. **activity-6-4**: Add filtering controls
   - Files: `src/components/ActivityLog.tsx`
   - Controls: Dropdowns for Action Type, Outcome; Date pickers for Start/End date
   - Pattern: Use Form components from `src/components/forms/` (existing pattern)
   - State: Update filters on change, trigger refetch
   - Validation: Change filter, verify table updates

5. **activity-6-5**: Add pagination controls
   - Files: `src/components/ActivityLog.tsx`
   - UI: "Load More" button (simpler than page numbers for cursor pagination)
   - Logic: Append next page to existing logs, update cursor
   - Disable when: `hasMore === false`
   - Validation: Load multiple pages, verify continuous list

6. **activity-6-6**: Create admin page route
   - Files: `src/pages/admin/activity.tsx` (new page)
   - Pattern: Follow admin page structure in `src/pages/admin/users.tsx:8-45`
   - Auth: Require admin role (use existing `requireAdmin` HOC)
   - Layout: Search bar (user ID or email), then ActivityLog component
   - Validation: Navigate to `/admin/activity`, verify page loads with auth check

7. **activity-6-7**: Add navigation link
   - Files: `src/components/AdminNav.tsx:34` (admin sidebar)
   - Add: Link to `/admin/activity` with label "Activity Logs"
   - Pattern: Follow existing nav links in same file
   - Validation: Check admin nav, verify link appears and navigates correctly

**Gotchas**:
- Activity logs can be large - use virtualization if rendering >100 rows (react-window)
- Metadata is JSON - format nicely (JSON.stringify with indent or nested table)
- Date filtering: use date picker library that handles timezones (date-fns or similar)
- Load More button should disable while loading (prevent double-fetch)
- Admin authorization is critical - use existing auth patterns, don't reinvent

### Phase 7: Retention Policy Job

**Goal**: Automated cleanup of logs older than 90 days
**Complexity**: 1hr
**Dependencies**: Phase 2 (requires LoggingService.cleanupOldLogs)

**Tasks**:
1. **activity-7-1**: Create scheduled job script
   - Files: Create `src/jobs/cleanup-activity-logs.ts` (new file)
   - Pattern: Follow job structure in `src/jobs/send-notifications.ts:8-34` (if exists)
   - Logic: Call `LoggingService.cleanupOldLogs(90)`
   - Logging: Log how many records deleted
   - Validation: Run manually, verify old logs deleted

2. **activity-7-2**: Configure job scheduler
   - Files: `src/jobs/scheduler.ts:45` (or create if doesn't exist)
   - Library: Use node-cron (check existing: `npm list node-cron`)
   - Schedule: Daily at 3 AM UTC (`0 3 * * *`)
   - Pattern: Follow existing scheduled jobs if any
   - Validation: Set test schedule (every minute), verify job runs

3. **activity-7-3**: Add job monitoring
   - Files: `src/jobs/cleanup-activity-logs.ts`
   - Metrics: Log start time, end time, records deleted, any errors
   - Error handling: Catch errors, log, don't crash scheduler
   - Validation: Trigger error (disconnect database), verify job logs error and continues

**Gotchas**:
- Delete in batches if >10K records (prevents long-running transactions)
- Use index on `createdAt` for efficient deletion (`WHERE createdAt < :cutoffDate`)
- Job failures shouldn't crash scheduler - always use try/catch
- Consider soft delete first (add `deleted` flag) before hard delete (safer)

## NO_PRIOR_KNOWLEDGE_TEST Checklist

Verify this plan could be executed by an agent unfamiliar with this codebase:

- [x] All patterns have file:line references from actual codebase (not invented)
  - Example: "Follow pattern in src/services/auth.ts:8-145" (referenced multiple times)

- [x] No placeholders or TODOs in implementation steps
  - All tasks have specific file paths, patterns, validation commands

- [x] Every task has executable validation command (not generic)
  - Examples: `npm test src/services/activity-log.test.ts`, `npx prisma studio`

- [x] Integration points mapped to specific files
  - Example: "Register route in src/app.ts:89 with other API routes"

- [x] Gotchas documented with mitigation strategies
  - Each phase has specific gotchas with explanations

- [x] External dependencies have versions specified
  - Note: Assumes Prisma, Express, React already exist (typical for this type of app)
  - New dependency: csv-stringify (note to check if exists first)

- [x] Edge cases listed with test approaches
  - Covered in test tasks: auth failures, logging failures, privacy filtering, etc.

**Note**: Some line numbers are approximate (e.g., "src/app.ts:67") since this is an example codebase. In real implementation, agent would verify exact line numbers during exploration phase.

## Codebase Patterns Identified

Document patterns found during exploration that inform this plan:

- **API Routes**: REST endpoints in `src/api/[resource].ts`, follow controller pattern, use Express router
  - Example: `src/api/users.ts` for user CRUD operations

- **Service Layer**: Business logic in `src/services/[resource].ts`, single responsibility classes
  - Example: `src/services/auth.ts` handles authentication logic
  - Services use Prisma client directly (no repository layer)

- **Middleware**: Cross-cutting concerns in `src/middleware/[concern].ts`, Express middleware pattern
  - Example: `src/middleware/auth.ts` for request authentication
  - Middleware registered in `src/app.ts` before routes

- **Error Handling**: Custom error classes (ApiError, ValidationError), centralized error middleware
  - Graceful degradation pattern: log errors but don't crash on non-critical failures

- **Testing**: Jest + Supertest for integration tests, separate test files per module
  - Pattern: `[module].test.ts` next to `[module].ts`

- **Database**: Prisma ORM with PostgreSQL, migrations in `prisma/migrations/`
  - Generated types imported from `@prisma/client`
  - Prisma client singleton pattern for connection management

- **React Components**: Functional components with hooks, React Query for data fetching
  - Design system in `src/styles/theme.ts`
  - Admin pages use `requireAdmin` HOC for authorization

## Deviation Budget

**Expected deviations**: 2-3 per 10 tasks (standard 3 per 10)

**Reasoning**:
- This feature is straightforward CRUD + middleware, well-understood patterns
- Existing patterns (service layer, Prisma, Express) are established and working
- Main risk: performance impact of logging, might need async queue (1 deviation)
- Minor risk: CSV export might need streaming for large datasets (1 deviation)
- Low risk of major architectural changes

**Likely deviation points**:
1. **Middleware performance** (Phase 3) - If synchronous logging adds >10ms latency, need async queue
2. **CSV export** (Phase 5) - If memory usage too high, need streaming implementation
3. **Dashboard complexity** (Phase 6) - Support team might request features beyond MVP

## Dependencies & Integration Points

**External dependencies**:
- `@prisma/client` (existing) - Database ORM
- `express` (existing) - Web framework
- `node-cron@^3.0.0` - Job scheduling (verify if exists)
- `csv-stringify@^6.0.0` - CSV export (verify if exists)

**Integration points**:
- `src/app.ts:67` - Register activity log middleware (after auth, before routes)
- `src/app.ts:89` - Register activity API routes
- `src/api/auth.ts:45,52,89,123` - Add explicit login/logout/password reset logging
- `src/api/profile.ts:67` - Add profile update logging
- `src/api/settings.ts:34` - Add settings change logging
- `src/components/AdminNav.tsx:34` - Add navigation link to dashboard
- `src/jobs/scheduler.ts:45` - Register cleanup job

## Risk Assessment

**High risk areas**:
- **Performance impact**: Synchronous database writes on every request could add latency
  - **Mitigation**: Start with sync, monitor latency, move to async queue if >10ms
  - **Monitoring**: Add performance metrics in middleware, alert if >50ms

- **Privacy compliance**: Accidentally logging sensitive data (passwords, tokens)
  - **Mitigation**: Privacy filtering in service layer, code review, manual audit of logs
  - **Testing**: Explicit tests with sensitive data, verify stripping works

- **Storage growth**: Activity logs grow unbounded if retention policy fails
  - **Mitigation**: Scheduled cleanup job, monitoring of database size, alerts at 80% capacity
  - **Testing**: Verify cleanup job runs successfully, test with old data

**Medium risk areas**:
- **Authorization**: Users seeing other users' logs
  - **Mitigation**: Authorization checks in API layer, integration tests for cross-user access

- **CSV export memory**: Large exports could exhaust memory
  - **Mitigation**: Add max limit (10K rows), implement streaming if needed

**Unknown complexity**:
- **Actual log volume**: Estimating 10K/day, but could be higher
  - **How we'll learn**: Beta instrumentation for 1 week, measure actual volume
  - **Adjustment**: If >100K/day, revisit sync logging and storage strategy

- **Support team workflow**: Don't know exactly how they'll use logs
  - **How we'll learn**: Pilot with 3-5 support team members, observe usage, collect feedback
  - **Adjustment**: May need different filtering, grouping, or export formats

## Success Criteria

- [x] ActivityLog database table created with proper indexes
- [x] LoggingService implemented with privacy filtering
- [x] Middleware captures all HTTP requests (opt-out for health checks)
- [x] 5+ action types explicitly logged (login, logout, profile, settings, password reset)
- [x] API endpoints support querying by user, time range, action type
- [x] Cursor-based pagination working
- [x] Support dashboard shows activity logs with filtering
- [x] Automated retention policy job deletes logs >90 days
- [x] All tests passing (unit, integration, manual)
- [x] Performance validated: <10ms latency impact
- [x] Privacy validated: No sensitive data in logs
- [x] Documentation: Support team guide for using activity logs
- [x] Beta pilot: 1 week of production use with no issues
- [x] Support team feedback: Positive sentiment from 3+ team members

---

**Plan Complete**: Ready for task breakdown in `tasks.json`
