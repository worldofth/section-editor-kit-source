## Session 8 - 2024-01-16T11:00:00Z ⚠️ DEVIATION SESSION

### Task: activity-3-2 - Add middleware to Express app
**Status**: passed
**Complexity**: 15min → actual: 1hr 15min (significantly longer)

### What was done
- Initially registered middleware synchronously at `src/app.ts:67`
- Ran performance tests: API latency increased by 25ms average (exceeded 10ms target)
- Investigated alternatives: async queue, fire-and-forget promises, database optimization
- Decided on **async queue pattern** using existing Bull/Redis infrastructure
- Refactored middleware to enqueue log events instead of direct database writes
- Created worker process `src/workers/activity-log-worker.ts` to process queue
- Performance after refactor: <2ms request latency impact

### Decisions Made
- Chose **async queue with Bull** over optimizing database writes
  - Reasoning: Database writes inherently slow (network + disk), queue decouples concerns
  - This matters because: Scales better - can handle traffic spikes without slowing requests
- Used **existing Bull queue infrastructure** (already deployed for email jobs)
  - Reasoning: No new infrastructure needed, operations team already familiar
  - This matters because: Deployment simplicity - no new Redis setup or monitoring

### 🔄 Deviations from Plan

**Expected approach:**
Plan called for synchronous middleware that writes directly to database:
```javascript
app.use(async (req, res, next) => {
  // ... after response
  await LoggingService.logAction(...)
  next()
})
```

**Reality required:**
Async queue pattern with background worker:
```javascript
// Middleware
app.use((req, res, next) => {
  res.on('finish', () => {
    activityLogQueue.add({ userId, actionType, ... }) // <2ms
  })
  next()
})

// Worker (separate process)
activityLogQueue.process(async (job) => {
  await LoggingService.logAction(job.data)
})
```

**Why the deviation:**
- Performance testing showed 25ms average latency impact (2.5x over budget)
- Database writes are I/O bound - even with optimizations, 15ms was best case
- Peak traffic (500 req/s) would mean 500 concurrent database connections just for logging
- Assumption in plan: "Synchronous logging won't impact performance" - this was invalidated

**What assumption was wrong:**
Assumed PostgreSQL write performance would be fast enough (<10ms) for request-path logging. Didn't account for:
- Network latency between app server and database (5-8ms)
- Database connection pooling overhead when all connections busy
- Write amplification from indexes (3 indexes on ActivityLog table)

**What this teaches us:**
- **Performance assumptions need validation** - always load test before assuming "fast enough"
- **I/O operations don't belong in request path** - even "fast" databases add latency
- **Message queues decouple critical path from side effects** - common pattern worth knowing
- **Existing infrastructure is valuable** - using Bull queue instead of custom solution saved hours

**Impact on remaining tasks:**
- activity-3-3 and activity-3-4: No changes needed (middleware interface same, queue is internal)
- activity-4-x (explicit logging): These already use LoggingService, no changes needed
- Documentation: Need to document Bull queue requirement and worker deployment

### Disposition Shifts

**Reinforced patterns:**
- Load testing reveals truth - assumptions are just guesses until tested
- Decouple side effects from critical path (middleware → queue → worker)
- Using existing infrastructure over building new

**Challenged patterns:**
- "Database writes are fast enough for request path" - not always true
- "Simpler is better" - async queue adds complexity, but necessary for performance

**New patterns emerged:**
- Queue-based logging is common pattern for audit trails
- Worker processes for side effects keep main app responsive
- Performance budgets (10ms) are useful constraints that force better architecture

### Validations
- Type-check: ✅ PASS
- Load test: ✅ PASS (500 req/s sustained, <2ms latency impact)
- Worker health: ✅ PASS (processing jobs successfully)

### Issues encountered and fixed
- Worker needed separate database connection pool
  - Why it happened: Worker is separate process, can't share app's connection pool
  - How fixed: Created dedicated Prisma client instance in worker file
  - Learning: Separate processes need separate database connections

### Learnings
- Performance testing early prevents late-stage architectural changes
- Queue-based architecture is standard for audit logging - now understand why
- Bull queue is well-designed - job retries, failure handling built-in

### Next action
- Update tasks.json with deviation record (meta.deviation_tracking)
- Continue with activity-3-3 (Configure routes to opt-out of logging)
- Update assumption A2 in spec.md: "Synchronous logging won't impact performance" → Invalidated

---
