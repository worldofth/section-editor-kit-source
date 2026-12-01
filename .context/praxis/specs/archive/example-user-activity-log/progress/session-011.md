## Session 11 - 2024-01-16T15:00:00Z

### Task: activity-4-1 - Add login action logging
**Status**: passed
**Complexity**: 20min

### What was done
- Added logAction call after successful login at `src/api/auth.ts:52`
- Added logAction call after failed login at `src/api/auth.ts:67`
- Metadata captured for success: `{ method: 'password', rememberMe: req.body.rememberMe }`
- Metadata captured for failure: `{ method: 'password', reason: 'invalid-credentials' }`
- Tested via Postman: both success and failure cases create logs
- Verified metadata format matches spec

### Decisions Made
- **Log both success and failure** (not just success)
  - Reasoning: Failed login attempts are security-relevant (potential attacks)
  - This matters because: Can detect brute force attacks, credential stuffing
- Capture **rememberMe flag** in metadata
  - Reasoning: Affects session duration, useful for debugging session issues
  - This matters because: Context for understanding user's session expectations
- Use **string literals for action type** (`'auth.login'` not constant)
  - Reasoning: Simple, readable, matches spec's category.action format
  - Alternative considered: Constants file - decided against for now (YAGNI)

### Validations
- Manual test: ✅ PASS (both success and failure logged correctly)

### Issues encountered and fixed
- None - straightforward implementation

### Learnings
- Logging failures is just as important as logging successes for security
- Explicit logging (not middleware) gives control over metadata
- category.action naming convention is clear and scalable

### Next action
- Add logout, profile update, settings change, password reset logging (activity-4-2 through 4-5)

---
