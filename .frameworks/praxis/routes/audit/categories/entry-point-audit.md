---
id: entry-point-audit
title: Entry-Point Audit
applicability: language-agnostic
project_aware: false
---

This schema mirrors `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue entry format; any drift is a finding.

## What it looks for

Runtime contracts at public-facing boundaries: does each entry point validate its inputs, document its preconditions, and handle errors at the boundary before propagating them inward? The question is not "is this code correct?" but "does the boundary enforce its contract?"

**Scope** — entry points are surfaces where control crosses a trust boundary: exported public functions consumed by other modules, REST route handlers registered with WordPress, CLI command entry points, and functions whose contract surfaces to other plugins. The entry-point audit is about the *runtime contract* — what the entry point accepts, what it guarantees, and what it does when its preconditions are violated.

**Demarcation from `config-and-environment`** — `entry-point-audit` scopes to runtime contracts: function/class/CLI signatures, route handlers, exported public APIs. The question is "does the contract validate inputs and document its preconditions?" The concern of whether an env var used inside that function is correctly propagated through Docker/FPM layers is `config-and-environment`'s scope. A function that reads an env var generates one entry-point finding (does the function validate the env var's presence before using it?) and potentially one config-and-environment finding (is the env var propagated to all three layers?) — the two findings are distinct and non-overlapping.

Three primary shapes:

**Missing input validation** — an entry point that accepts arguments but does not guard against null, undefined, wrong type, or out-of-range values before forwarding to inner logic. The inner logic may crash or silently produce wrong output; the boundary has no guard.

**Undocumented preconditions** — a public function that requires a specific caller state (e.g., "must be called after `init()`", "assumes the post ID is already validated") without documenting that precondition in JSDoc or inline. Future callers will violate the precondition.

**No boundary error handling** — an entry point that does not catch errors from inner logic before they propagate to the caller. A REST handler that lets an unhandled exception become a 500 with a stack trace visible in the response body; a CLI command that lets an uncaught rejection print a raw error to stdout.

## Deterministic pre-filter

none — entry points are enumerable via known patterns (see `## What it looks for` list above), but each requires direct reading to evaluate the contract. The finder uses `## What it looks for`'s scope list as its enumeration guide, not a deterministic command. Known entry-point patterns in this project: exported functions in `src/` module files, WordPress REST route registrations (`register_rest_route`), AJAX handlers (`wp_ajax_*`), and plugin lifecycle hooks at `plugins_loaded` priority.

## Exemplar findings

- GOOD: `src/api/sectionHandler.ts:23` — the REST route handler accepts a `postId` parameter but does not validate it is a positive integer before passing to the database layer; `sanitize_text_field` is called but range validation is absent.
- GOOD: `src/components/FieldEditor.tsx:1` — the component's public props interface accepts `fieldConfig` as a required prop but no prop-type guard or runtime validation exists; a malformed `fieldConfig` silently produces a render failure downstream.
- BAD: Flagging an internal helper function that is not exported and not called across a trust boundary — the audit scopes to actual public-API surfaces, not every function in the codebase.
- BAD: Flagging an entry point that is covered by an integration test exercising the contract end-to-end — existing contract coverage is evidence the boundary is validated in CI, not a finding.

## Prompt fragment

Enumerate entry points using the scope list in `## What it looks for`. For each entry point:

1. Read the function/handler signature and the first 20–30 lines of the body. Identify what inputs are accepted and what preconditions the body implicitly assumes.
2. Check whether each input is validated before use: null/undefined guards, type narrowing, range checks. A missing guard on a parameter that flows into database or file-system operations is a HIGH finding.
3. Check whether any precondition is documented in JSDoc or inline comment. An undocumented precondition is a MEDIUM finding.
4. Check whether errors from the inner logic are caught and handled at the boundary before propagating to the caller. An unhandled error path at a REST or AJAX handler is a HIGH finding.
5. Output one finding per contract gap, citing file:line, the entry-point name, and the gap type (missing-validation / undocumented-precondition / no-boundary-error-handling).

Do NOT audit internal implementation detail — only the boundary contract.

## Do NOT flag

- Don't flag entry points whose contract is explicitly internal-only and documented as such (e.g., `@internal` JSDoc tag or a module-private function unexported from its file) — the audit targets public-API surfaces.
- Don't flag internal helper functions that look structurally similar to entry points — focus on actual exported functions, route handlers, CLI commands, and inter-plugin hook surfaces.
- Don't flag entry points that are covered by integration tests exercising the contract end-to-end — existing test coverage is evidence the boundary is validated in CI; note the coverage as context rather than a finding.
- Don't flag the config-propagation concern of an entry-point function that reads an env var — whether that env var is correctly propagated through Docker/FPM layers is `config-and-environment`'s scope, not this category's.

## Lesson references

(none — entry-point-audit is a read-checkable boundary-focused category; it evaluates runtime contract enforcement at trust boundaries rather than applying a single-discipline lesson. No existing lesson directly codifies entry-point contract validation requirements for this project.)
