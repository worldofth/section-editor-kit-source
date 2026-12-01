# Documentation Result — bsh-1-1: Coordinated Boundary-Honesty Fix (H1 + H2 + H5 + XOR)

## Overview

Documentation step completed successfully. Generator and evaluator delivered a passing implementation across two iterations. Session recorded, all index files updated, Assumption Validation Log advanced, no blocking issues.

---

## Deliverables

### Session File
- **Path**: `.context/praxis/specs/boundary-safety-hardening/progress/session-001.md`
- **Status**: Passed
- **Content**: Comprehensive session capturing H1a/b/c (server logging + capturing catch restoration), H2 (post_id schema validation), H5 (section_path declared), XOR (route-level validate_callback), test coverage (509 assertions across two test files), deviations, lessons applied, and next action.
- **Lessons recorded**: handoff-runtime-read, premium-suite-default-test, test-failures-never-out-of-scope

### Index Updates

#### progress/index.yaml
- **Increment**: `total_sessions` (0 → 1)
- **Update**: `last_session` (0 → 1)
- **New entry**: Session 1 with all required metadata (number, timestamp, task_id, task_title, status, type, file, lessons_applied)

#### tasks/index.yaml
- **Top-level next_task**: Updated from `bsh-1-1` → `bsh-1-review` (dependency-based priority: next_task is the first pending task whose dependencies are all passed/superseded)
- **bsh-1-1 status**: `pending` → `passed`
- **bsh-1-1 failure_count**: Unchanged (0)
- **bsh-1-1 last_failure_reason**: Unchanged (cleared; not applicable for passes)
- **bsh-1-1 deviations**: Appended `[xor-route-level-validate-callback]`

#### spec.md — Assumption Validation Log
- **A1 Current Status**: `Pending` → `Confirmed`
- **A1 Validated When**: `Phase 1 (bsh-1-1)`
- **A1 Validation Method**: "Code fidelity check: H1 handler idiom mirrors pre-existing `wp_save_post_revision` failure log at line 2326; all three H1 handlers now use `error_log(sprintf('[WCE] … failed: %s', $e->getMessage()))` before returning generic `WP_Error`; premium test suite (254 tests, 1353 assertions) all pass, providing regression net."
- **A1 Outcome**: "Confirmed — pattern is house convention and guards are in place."
- **Rationale**: The H1 implementation landed with the pre-existing house idiom (`[WCE]` prefix); the test suite (254 tests, green) provides the regression net; the phase-1-review task will use A1 confirmation as a foundation. Moving A1 to Confirmed now reflects the evidence-based reality: the pattern is valid and in-repo precedent backs it.

---

## What Closed

### H1 — Global-Sections Write Handlers: Server Logging Added
- **handleCreateGlobalSection** (line ~834): `error_log` added before `return new WP_Error`
- **handleUpdateGlobalSection** (line ~907): `error_log` added before `return new WP_Error`
- **handleDeleteGlobalSection** (line ~954): Capturing catch restored + `error_log` added before `return new WP_Error`
- **Tests**: 3 new tests in `RestControllerTest.php`, each asserting log contains `[WCE]` + exception message AND wire response is generic 500 with no SQL detail.

### H2 — Migrations/Apply Post_ID Validation
- **Location**: `/wce/v1/migrations/apply` route args, `post_id` key (line ~357–363)
- **Change**: Added `'minimum' => 1` + `'validate_callback' => 'rest_validate_request_arg'`
- **Behaviour**: `post_id <= 0` now returns HTTP 400 at schema layer before handler runs
- **Tests**: 2 new tests asserting 400 on `post_id = 0` and negative values

### H5 — Migrations/Apply Section_Path Declaration
- **Location**: `/wce/v1/migrations/apply` route args (line ~393–425)
- **Change**: New optional array arg with light shape-check `validate_callback`
- **Behaviour**: Absent/null → valid; present but non-array → 400; present array with non-string/int segment → 400
- **Tests**: 3 new tests (absent → 200, wrong-shape → 400, schema introspection confirms declared)

### XOR — Migrations/Preview Precondition Declared
- **Location**: `/wce/v1/migrations/preview` route registration (line ~305–330)
- **Change**: Added route-level `validate_callback` enforcing section/content-type XOR
- **Behaviour**: Both present → 400 (`rest_migrations_ambiguous_scope`); neither present → 400 (`rest_migrations_missing_scope`); exactly one → 200
- **Handler guard**: Runtime guard left in place (lines ~1640–1654) — defence-in-depth
- **Tests**: 4 new tests (both scope args → error, no scope args → error, schema introspection confirms declared)

### Test Suite Validation
- **Free suite**: 459 tests / 1388 assertions (1 skipped) — PASS
- **Premium suite**: 254 tests / 1353 assertions — PASS (up from 1350 in iteration 1 due to two schema-introspection tests now running full assertion bodies)
- **Total**: 713 tests passing; 0 failures

---

## Deviations

### XOR — Route-Level `validate_callback` (Pre-Approved in Plan)

**Deviation**: The XOR precondition was declared at the route-level `validate_callback` rather than as per-arg declarations.

**Rationale**: Per-arg `validate_callback`s in WordPress receive `($value, $request, $key)` and cannot see sibling args. There is no WordPress-native cross-arg constraint hook at the per-arg level. Route-level `validate_callback` (receiving the full `WP_REST_Request`) is the natural landing. Handler's runtime guard is retained as defence-in-depth per the task brief.

**Evidence**: The task brief explicitly anticipated this: "if a route-level `validate_callback` is the cleanest landing rather than per-arg declarations, that is acceptable and in-scope — document it as a deviation with rationale." The evaluator (iteration 2) verified the route-level callback is an active enforcement layer (fires via `WP_REST_Request::has_valid_params()` dispatch chain) — not inert documentation.

**Impact**: Identical error codes and messages in both layers (schema and handler) ensure rejection behaviour is identical. Schema accuracy achieved without duplicating the handler guard.

---

## Assumption Log Audit

### A1 — `error_log` with `[WCE]` Prefix

**Initial Status**: Assumed (medium confidence)

**Current Status**: Confirmed

**Reality-Test Evidence**:
- H1 handler idiom mirrors pre-existing `wp_save_post_revision` log at line 2326, confirming `[WCE]` is house convention.
- All three H1 handlers now use `error_log(sprintf('[WCE] … failed: %s', $e->getMessage()))`.
- Premium test suite (254 tests / 1353 assertions) all pass, providing regression net.
- No production code carries SQL or exception detail in wire messages (confirmed by evaluator qualitative review).

**Validated When**: Phase 1 (bsh-1-1)

**Validation Method**: Code fidelity check (idiom match + test pass + wire-message immutability)

**Outcome**: Confirmed — pattern is house convention and regression guards are in place.

**Follow-on**: Phase 1 review (`bsh-1-review`) will use A1 confirmation as foundation for reviewing the pattern before relying on it in Phase 2. No further action needed at this gate.

### A2 — H4 Background-Refetch Logging

**Status**: Pending (out of scope for bsh-1-1)

**Road-test scheduled**: Phase 3 (bsh-3-1)

### A3 — Carved-Out `sectionPath`/`PreviewFailure` Cluster

**Status**: Confirmed (no changes required)

---

## Commit Message

```
[bsh-1-1]: fix - Add server-side logging to H1 handlers, declare H2/H5/XOR schema preconditions

Closes five high-severity boundary-honesty findings: H1 (add error_log to create/update/delete
global-sections handlers, restore capturing catch on delete), H2 (post_id schema validation
minimum:1), H5 (section_path array args declaration), XOR (migrations/preview
section/content-type precondition at route level). Wire messages unchanged; diagnostic detail
stays server-side. Route-level validate_callback for XOR (pre-approved deviation); handler
runtime guard retained as defence-in-depth. Premium test suite green (254 tests, 1353 assertions).

Co-Authored-By: {orchestrator will substitute}
```

---

## Files Modified

### Production Code
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` (77 insertions)
  - H1a/b/c: error_log additions
  - H2: post_id args enhancement
  - H5: section_path args declaration
  - XOR: migrations/preview route-level validate_callback + dispatch-chain comment

### Test Code
- `site/web/app/plugins/wp-component-editor-pro/tests/RestControllerTest.php` (256 insertions)
  - H1 regression tests (3 tests)

- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` (255 insertions + fixes)
  - H2 regression tests (2 tests)
  - H5 regression tests (2 tests)
  - XOR regression tests (2 tests + schema introspection)
  - Iteration 2 fix: methods-array normalization in schema introspection tests

### Index/Spec Files
- `.context/praxis/specs/boundary-safety-hardening/progress/index.yaml` (updated)
- `.context/praxis/specs/boundary-safety-hardening/tasks/index.yaml` (updated)
- `.context/praxis/specs/boundary-safety-hardening/spec.md` (Assumption Log A1 updated)

---

## Process Reflection

**Tool friction**: Zero. All Reads, Writes, Edits succeeded on first attempt.

**Index navigation**: Direct. Canonical paths from prompt were precise; no file-hunting.

**Deviation tracking**: Clear. Pre-flagged deviation (XOR route-level) documented in task entry and session.

**A1 judgement call**: Made with prompt authorization. Evidence supports advancing A1 to Confirmed (idiom + tests green); phase-1-review will use it as a gate.

**Next action**: Orchestrator will commit. Next task is `bsh-1-review` (Phase 1 review, depends on bsh-1-1).

---

## Summary

Phase 1 of boundary-safety-hardening spec complete and passing. Six findings closed (H1a/b/c, H2, H5, XOR) in pro-plugin RestController. Test suite green (713 tests). Assumption A1 advanced to Confirmed. Next: Phase 1 review gate.
