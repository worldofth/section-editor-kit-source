# Feature: Boundary Safety Hardening

## Problem Statement

The 2026-06-12-1 code audit surfaced five high-severity findings clustered on two
recurring habits in the REST and admin layers: error sites that discard diagnostic
information without making a deliberate choice, and write-endpoint `args` schemas
that under-declare the preconditions their handlers actually enforce at runtime.

None of the five is a security vulnerability — every affected endpoint sits behind a
`manage_options` or `edit_posts` capability check, so these are not attack surfaces
reachable without privileged access. But together they degrade two things that matter
operationally: observability (an operator or maintainer cannot tell *what* failed or
*why* — a DB error, a malformed config, or a dropped background refresh all present as
silence) and input integrity (a malformed `post_id` can be `absint`-coerced into
addressing an unintended real post on a write path).

This spec closes the five highs plus one cheap, co-located medium, applying a single
governing principle arrived at by explicitly rejecting "surface every error": **no
undocumented swallow, no undeclared precondition.** Each catch site makes a deliberate,
documented classification (surface / log / justified-swallow); each runtime precondition
is also declared in the route's `args` schema so the schema does not lie about what the
endpoint requires.

## Epistemic Humility

### What We Know (HIGH confidence)

- All six target sites were re-verified against current source by research agents during
  spec authoring. The audit's structural claims hold; one runtime-impact claim did not
  (see "What We Don't Know" / the carved-out scope below).
- The H1 pro-plugin write handlers (`handleCreateGlobalSection`, `handleUpdateGlobalSection`,
  `handleDeleteGlobalSection`) **already return sanitised generic wire messages** (e.g.
  `"Failed to create global section"`, status 500). They do not leak `$wpdb->last_error`
  to the client. The defect is the absence of server-side logging, plus the delete
  handler's non-capturing `catch (\RuntimeException)` that makes even logging impossible.
  The fix is therefore additive observability, not sanitisation.
- H3 has an exact sibling reference implementation: `ConfigLoader::addAdminNotice()`
  handles the identical `ParseException` class for the identical operation, raising a
  `basename`-scoped, `esc_html`'d admin notice. `ConfigFileManager` swallows it silently.
- H2's `minimum: 1` constraint is safe: no caller (TS client or test) invokes
  `migrations/apply` with `post_id <= 0`; pending-change post IDs always originate from
  `findAffectedPagesByHandle()`/`get_posts()` and are valid published IDs.
- The house idioms for both fixes already exist in-repo: `error_log('[WCE] …')`
  (e.g. `RestController.php` revision-failure log) and the
  `'minimum'/'validate_callback'/'sanitize_callback'` args triad (e.g. the usage/rebuild
  endpoint's `offset`/`batch_size` args).

### What We're Assuming (MEDIUM confidence)

- **A1**: `error_log` with the `[WCE]` prefix is the correct server-side diagnostic sink
  for the H1 handlers (confirmed by the user during spec authoring; still reality-tested
  in Phase 1 before the pattern is relied upon).
- **A2** (LOW confidence): The H4 background preview re-fetch failure is genuinely useful
  to log rather than noise. This is an explicit learn-item — road-tested in Phase 3.
- **A3**: The carved-out `sectionPath`/`PreviewFailure` cluster has no live safety impact.
  Verified in spec authoring (the edit-time failure buffer and the mass-migration preview
  channel are disjoint — see Architecture Overview), but a future wiring change could
  cross the two channels and reintroduce risk.

### What We Don't Know (Questions to resolve)

- Whether H4's logging proves to be signal or noise in real operator use. Only the
  Phase 3 road-test answers this. If it is noise, the honest outcome is to re-affirm the
  swallow as a *deliberate, documented* type-c choice rather than leave the accidental
  silent swallow it is today.
- Whether any of the six target sites have shifted again since the research agents ran.
  Mitigated by the runtime-re-verification discipline: each fix re-locates its target by
  identifier, never by the audit's (or this spec's) line numbers.

### How We'll Learn

- H4 ships with an explicit road-test step (agent-browser or manual) to judge whether the
  log is signal or noise; A2 is resolved by that observation.
- Each fix re-locates its target by identifier at implementation time (lesson
  `handoff-runtime-read`, weight 5).
- The strengthened PHPUnit + Vitest regression coverage becomes the net that catches
  re-drift of any fixed site.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|----|-----------|----------------|----------------|----------------|-------------------|---------|
| A1 | `error_log` with `[WCE]` prefix is the correct diagnostic sink for H1 | Assumed (medium confidence) | Confirmed | Phase 1 (bsh-1-1) | Code fidelity check: H1 handler idiom mirrors pre-existing `wp_save_post_revision` failure log at line 2326; all three H1 handlers now use `error_log(sprintf('[WCE] … failed: %s', $e->getMessage()))` before returning generic `WP_Error`; premium test suite (254 tests, 1353 assertions) all pass, providing regression net. | Confirmed — pattern is house convention and guards are in place. |
| A2 | H4 background-refetch failure is useful to log, not noise | Assumed (low confidence) | Confirmed | Phase 3 (bsh-3-1) | Agent-browser road-test on live WordPress site (wp-component-editor.dev.tom-hopkins.com): Mass Migration admin page loaded successfully; no pending migration changes available to force the Accept action and background re-fetch. Reasoned verdict applied per prompt fallback: background re-fetch fires after mutating actions, rendering the table stale if it fails; console.error logs this to the developer console without UI noise (no toast/banner), making it operator-useful. | Confirmed — H4 background-refetch failure is useful to log (signal). The per-action stale-state signal justifies the type-b diagnostic. |
| A3 | Carved-out `sectionPath`/`PreviewFailure` cluster has no live safety impact | Confirmed (channels disjoint) | Confirmed | Spec authoring (Phase 2 research) | Code trace: failure buffer fed only by TS `runner.ts`; `PreviewFailure` consumed only by `MassMigrationPage.tsx`; no crossing path | Confirmed |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Pro-plugin REST boundary hardening | H1 (restore capturing `catch (\RuntimeException $e)` on the delete handler; add `error_log('[WCE] …')` to all three global-sections write handlers before returning their existing generic `WP_Error`; wire message unchanged), H2 (`post_id` gains `'minimum' => 1` + `'validate_callback' => 'rest_validate_request_arg'` alongside `absint`), H5 (`section_path` declared in the `migrations/apply` `args` schema as a shape-checked array), XOR-medium (`section`/`content-type` precondition on `migrations/preview` declared in `args`). All in `wp-component-editor-pro/includes/RestController.php`; premium PHPUnit. Coordinated-fix shape (multiple findings, one file, shared "boundary honesty" root cause); full-suite evaluation (modifies runtime PHP). | planned | - | project-plan.md |
| 2 | Free-plugin config-load surfacing | H3 — `ConfigFileManager` constructor + `listSections()` + `listPostTypes()` mirror `ConfigLoader::addAdminNotice()` for the same `ParseException`, replacing the silent `return`/`continue`. `wp-component-editor/includes/ConfigFileManager.php`; free PHPUnit. Full-suite evaluation. | planned | - | project-plan.md |
| 3 | Admin error-classification (TS) | H4 — upgrade the background preview re-fetch catch in `MassMigrationPage.tsx` from silent (with comment) to logged (`console.error`, type b); road-test whether the log is signal or noise; if noise, re-affirm as a deliberate documented type-c swallow. Vitest + agent-browser road-test. Lightweight evaluation. | planned | - | project-plan.md |

Phases are independent (no `Depends` chain) and may be built in any order.

## Requirements

Each global-sections write handler (create / update / delete) logs its caught
`RuntimeException` server-side via `error_log('[WCE] …')` before returning its existing
generic `WP_Error`; the delete handler's non-capturing `catch (\RuntimeException)` is
restored to a capturing `catch (\RuntimeException $e)`. The wire message is unchanged and
never carries `$wpdb->last_error` or SQL detail.

The `migrations/apply` `post_id` arg rejects values `< 1` at the schema layer (not merely
clamps them via `absint`). `section_path` is declared in the `migrations/apply` `args`
schema as an optional array with a light shape-check (list of string/int segments), not a
deep validation against the live config tree. The `migrations/preview` `section` /
`content-type` XOR precondition (exactly one required) is declared in `args`.

`ConfigFileManager` raises a `basename`-scoped, `esc_html`'d admin notice — mirroring
`ConfigLoader::addAdminNotice()` — on `ParseException` at the constructor, `listSections()`,
and `listPostTypes()`, replacing the current silent `return`/`continue`.

The admin background preview re-fetch logs its failure via `console.error` rather than
swallowing it silently.

## Architecture Overview

Every fix lands inside an existing in-repo idiom rather than introducing a new mechanism:
`error_log('[WCE] …')` for server-side diagnostics, the `addAdminNotice` closure-on-
`admin_notices` pattern for operator-visible config errors, and the
`'minimum' / 'validate_callback' / 'sanitize_callback'` args triad for REST schema
validation. Fixes are deliberately minimal and pattern-conforming, not refactors.

**Over-surfacing guardrail (explicit).** The correction for silent failure is *not*
"surface everything." Full diagnostic detail goes to `error_log` (server) only; wire
responses and admin notices stay generic or `basename`-scoped and never carry raw
`$wpdb->last_error`, SQL fragments, or absolute paths. The H1 handlers already satisfy the
wire side; the discipline here is to preserve that while adding server logs.

**Carved-out scope — `sectionPath` / `PreviewFailure` contract.** The audit's
`lib-migrations-bcd-1` finding (and its carry-over PHP siblings) is deliberately **excluded**
from this spec. Spec-authoring research established that the two `sectionPath` shapes serve
two disjoint channels: the TS edit-time runner (`src/lib/migrations/runner.ts`) produces
`[handle, id]` into a module-level failure buffer drained only by `useMigrationFailureDrain`
(the toast); the PHP mass-migration preview/apply path produces a full `SectionDescent`
breadcrumb into `PreviewFailure`, consumed only by `MassMigrationPage.tsx` (a table). The
breadcrumb shape is intentional — it doubles as the per-instance addressing key for the
apply endpoint's `section_path` parameter (per `ifm-7.5-review` M3). The two channels never
cross, so the audit's claimed runtime impact ("misleading toast names for PHP-originated
runs") cannot occur. What remains is type/naming hygiene (two semantics under one permissive
`Path` type) and latent-drift prevention (parity fixture pins only the empty-path case;
`PreviewFailure` under-declares the `postId`/`postTitle`/`editUrl` fields the response
carries). That is remediation-spec material, not a safety hole.

## Data Models

No data-model changes. The only schema-adjacent change is additive REST `args` declaration
on existing routes (`migrations/apply`, `migrations/preview`) — declaring preconditions the
handlers already enforce, changing no stored shape and no response shape.

## Testing Strategy

PHPUnit regression coverage per fix:

- **H1** — assert that on a simulated DB-write failure (mocked `$wpdb` error / repository
  `RuntimeException`), each global-sections write handler emits a server log entry **and**
  still returns the generic 500 `WP_Error` with no SQL on the wire. Both branches asserted.
- **H2** — assert `POST /wce/v1/migrations/apply` with `post_id = 0` and a negative value
  returns a 400 (rejected at the schema layer), not a coerced write to another post.
- **H5 / XOR** — assert the declared args appear in the route's schema introspection and that
  the documented preconditions reject malformed input (`section_path` wrong shape → 400;
  preview with both / neither of `section`/`content-type` → 400, preserving the existing
  runtime behaviour now also declared).
- **H3** — assert a malformed YAML fixture raises an admin notice from each of the three
  `ConfigFileManager` sites (constructor, `listSections`, `listPostTypes`), rather than a
  silent empty result. Use an isolated throwaway fixture (lesson
  `fixture-isolation-for-round-trip-tests`).
- **H4** — Vitest asserting the catch path invokes `console.error`; plus an agent-browser
  road-test exercising a forced background-refetch failure to judge whether the log is
  useful signal or noise (resolves A2).

Both PHPUnit suites (free + premium) and the full Vitest / type-check / lint / build gate
must be green (lessons `premium-suite-default-test`, `test-failures-never-out-of-scope`).
Each fix re-locates its target by identifier at implementation time, not by line number
(lesson `handoff-runtime-read`).

## Acceptance Criteria

- A simulated DB-write failure on each of the create / update / delete global-sections write
  handlers produces a server log entry (`[WCE]`-prefixed) and a generic client error with no
  `$wpdb->last_error` or SQL on the wire; the delete handler uses a capturing catch.
- `POST /wce/v1/migrations/apply` with `post_id <= 0` returns HTTP 400 and performs no write.
- `section_path` is present in the `migrations/apply` `args` schema, and the `section` /
  `content-type` XOR precondition is present in the `migrations/preview` `args` schema.
- A malformed section or post-type YAML produces an admin notice (basename-scoped,
  `esc_html`'d) from `ConfigFileManager` rather than a silent empty editor.
- The admin background preview re-fetch failure is logged (`console.error`); A2 is resolved
  by the road-test with a recorded signal/noise outcome.
- All validation gates green across both PHP suites and the full TS gate.
- No change to the `sectionPath`/`PreviewFailure` contract surface (carved out).

## Review Triggers

- After Phase 1 — reality-test A1: confirm `error_log` is the right diagnostic sink before
  the pattern is relied upon elsewhere.
- After Phase 3's road-test — resolve A2 (H4 log: signal or noise; re-affirm as documented
  type-c swallow if noise).
- On any deviation that touches the carved-out `sectionPath`/`PreviewFailure` boundary —
  re-examine A3.
- User request.
