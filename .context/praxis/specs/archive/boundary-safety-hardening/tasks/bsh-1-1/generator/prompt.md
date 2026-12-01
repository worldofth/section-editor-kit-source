# Generator — bsh-1-1: Coordinated boundary-honesty fix (H1 + H2 + H5 + XOR)

You are a generator implementing a coordinated fix that bundles four audit findings sharing one
root cause — *boundary honesty* — in a single PHP file. Implement all four in one coordinated
change set and return a sweep-table handoff showing each was addressed.

All four findings live in:

`site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`

This is the **premium** plugin. Your change is additive observability plus additive REST `args`
declarations. No wire-response shape changes, no behaviour changes beyond rejecting input the
handlers already reject at runtime.

## Read these context files first

Before writing any code, read the files provided to you in the step `context` array:

- `boundary-safety-hardening-ground-truth.md` — the per-finding identifiers, the
  *wire-already-sanitised* correction to the original audit framing, the house idioms to mirror,
  and the legitimate-zero check. This is your authoritative map of what each finding actually is.
- `RestController.php` (the target) — read it in full around each finding site before editing.
- `RestControllerTest.php` — the test harness for the global-sections write handlers.
- `Migrations/RestEndpointsTest.php` — the test harness for `migrations/apply` + `migrations/preview`.

## Re-locate every site by identifier, not by line number

The line numbers in the ground-truth and in this prompt are snapshots from spec-authoring research
(lesson `handoff-runtime-read`, weight 5). The file may have shifted. **Locate each site by its
function name / route string / param key**, then read the surrounding code before editing. Do not
trust any line number in this prompt as a cursor position. Record in your handoff the actual
current location you found each site at.

## The governing principle

*No undocumented swallow, no undeclared precondition.* Each catch site makes a deliberate, logged
classification; each runtime precondition is also declared in the route's `args` schema so the
schema does not lie about what the endpoint requires.

**Over-surfacing guardrail (load-bearing).** The fix is NOT "surface everything." Full diagnostic
detail goes to `error_log` (server-side) only. The wire response stays byte-identical to what it is
today — generic message, status 500, **no `$wpdb->last_error`, no SQL fragment, no `$e->getMessage()`
appended to the `WP_Error`**. The H1 handlers already satisfy the wire side; your job is to preserve
that while adding the server log.

## Findings in scope

### H1 — global-sections write handlers log their caught RuntimeException

Three handlers, each currently catching `\RuntimeException` and returning a generic `WP_Error`
(status 500) with no server-side log:

- **H1a** — `handleCreateGlobalSection`: in its `catch (\RuntimeException $e)`, add an
  `error_log('[WCE] …')` call that includes `$e->getMessage()`, placed **before** the existing
  `return new \WP_Error(...)`. Wire message ("Failed to create global section") unchanged.
- **H1b** — `handleUpdateGlobalSection`: same additive log before the existing
  "Failed to update global section" return.
- **H1c** — `handleDeleteGlobalSection`: this catch is currently **non-capturing**
  (`catch (\RuntimeException)` — no `$e`). You MUST first restore the capturing form
  `catch (\RuntimeException $e)`, then add the `error_log('[WCE] …')` before the existing
  "Failed to delete global section" return. **Order matters: referencing `$e` before reintroducing
  the variable is a fatal.** Restore the capture first, then log.

Mirror the in-repo logging idiom exactly. The house pattern is in this same file:

```php
error_log(sprintf('[WCE] wp_save_post_revision(%d) returned WP_Error: %s', $postId, $revisionResult->get_error_message()));
```

Find it (search for `error_log(sprintf('[WCE]`) and match its `[WCE] ` prefix and `sprintf` shape.
Write a message that names the operation (create / update / delete global section) and carries
`$e->getMessage()`. Do not invent a new logging mechanism.

### H2 — `migrations/apply` rejects `post_id < 1` at the schema layer

In the `register_rest_route(self::NAMESPACE, '/migrations/apply', …)` `args` block, the `post_id`
arg currently declares `'type' => 'integer'` and `'sanitize_callback' => 'absint'` but no minimum.
Add **both**:

- `'minimum' => 1`
- `'validate_callback' => 'rest_validate_request_arg'`

The `validate_callback => 'rest_validate_request_arg'` is the load-bearing half: without it,
`minimum` is silently clamped by `absint` rather than **rejected** with a 400. Both keys together
make `post_id = 0` / negative return HTTP 400 and perform no write.

Mirror the in-repo args triad already in this file — the usage/rebuild endpoint's `offset` /
`batch_size` args declare exactly this `minimum` + `sanitize_callback => 'absint'` +
`validate_callback => 'rest_validate_request_arg'` shape. Find it (search `rest_validate_request_arg`)
and match it.

### H5 — declare `section_path` in the `migrations/apply` args schema

The apply handler reads `$request->get_param('section_path')` (search for `'section_path'`) and
treats a non-array value as `null` (it calls `array_values(...)` only when `is_array(...)`). But
`section_path` is **absent from the route's `args` block** — the schema lies about what the endpoint
accepts. Declare it as an **optional array** with a **light shape-check** `validate_callback`: each
segment is a string or an int. Do NOT deep-validate against the live config tree — the handler
consumes it as an opaque ordered list of segments; a deep validation would over-couple the schema to
the descent walker.

Two musts for the optional-arg shape-check:

- Because the arg is optional, `rest_validate_request_arg`-style validation only fires **when the arg
  is present**. Your `validate_callback` must not reject the absent case — the handler already treats
  a missing/non-array `section_path` as `null`. Confirm the absent path stays valid.
- The shape-check returns a `WP_Error` (or `false` per the `validate_callback` contract) for a
  wrong-shaped value (e.g. a segment that is neither string nor int), producing a 400.

### XOR — declare the `section` / `content-type` precondition on `migrations/preview`

The `migrations/preview` route (`register_rest_route(self::NAMESPACE, '/migrations/preview', …)`)
declares `section` and `content-type` as optional, but the **exactly-one-required (XOR)**
precondition is enforced only at runtime in the preview handler. That runtime guard returns
`rest_migrations_ambiguous_scope` (both present) and `rest_migrations_missing_scope` (neither present)
with status 400 — find it (search those error codes) and **leave it in place; it is authoritative**.

Declare the XOR precondition in `args` so the schema documents it. Per-arg `validate_callback`s
cannot cleanly see sibling args, so the natural landing is the **route-level `validate_callback`**
(the route registration accepts a `validate_callback` key alongside `args`/`methods`/`callback` /
`permission_callback`). If you add one, it must return the **same 400 + same error codes** the
runtime guard uses, so behaviour is identical whether the rejection happens at the schema layer or
the handler. Do NOT delete or weaken the runtime guard — it carries the precise error codes and is
the authoritative check. (The plan anticipates this XOR-at-args expression as the one likely in-scope
deviation: if a route-level `validate_callback` is the cleanest landing rather than per-arg
declarations, that is acceptable and in-scope — document it as a deviation with rationale.)

## Sweep discipline (required)

Coordinated fixes fail by "close the obvious one, miss the sibling." Before writing the handoff, walk
the full candidate surface and confirm every related site was evaluated. The minimum sweep set:

- All three global-sections write handlers (create / update / delete) — H1a/b/c.
- The `migrations/apply` route args block — H2 (`post_id`) and H5 (`section_path`).
- The `migrations/preview` route args block + its runtime XOR guard — XOR.
- The apply handler's `section_path` read site — confirm your H5 shape-check matches what the
  handler actually consumes (`array_values` over an opaque segment list).

Document the sweep as a table in your handoff (see `handoff/generator-result.md` → Sweep Table):
columns candidate-site / decision (fix / skip / already-guarded) / reason. Name the actual current
location you found each site at.

If reconciliation tracing uncovers a third-level fix the brief did not anticipate (e.g. another
write handler with the same silent-swallow shape, or `apply-all` sharing the `post_id` precondition),
apply it in the same change set and document why under "What was implemented" (lessons `fix-all-errors`).

## Tests you must add (premium PHPUnit suite)

Add regression coverage in the premium suite. Both assertion branches matter — the log AND the
unchanged wire response.

- **H1** — for each of create / update / delete: simulate a DB-write failure (a repository stub /
  mock that throws `\RuntimeException`, following the existing `RestControllerTest.php` construction
  pattern `new RestController(new UsageIndexer(), $this->globalSectionsRepo, $syntheticGlobalConfig)`),
  and assert (a) a server log entry is emitted, and (b) the handler still returns the generic 500
  `WP_Error` with **no SQL / no `last_error`** on the wire. Capture `error_log` output via the test
  harness's mechanism (e.g. an `error_log`-capturing ini setting / a log file read, or whatever the
  existing suite uses — read the suite first). The delete test is the one that would catch a fatal
  from an unrestored `$e`.
- **H2** — `POST /wce/v1/migrations/apply` with `post_id = 0` and with a negative value returns 400
  (rejected at the schema layer) and performs no write. Use the `WP_REST_Request` +
  `rest_get_server()->dispatch()` pattern in `Migrations/RestEndpointsTest.php`.
- **H5 / XOR** — assert the declared args appear in the route's schema introspection, and that the
  preconditions reject malformed input: a wrong-shape `section_path` → 400; preview with both /
  neither of `section`/`content-type` → 400 (the existing both/neither preview-scope assertions in
  `RestEndpointsTest.php` are your starting point — extend, do not regress them).

## How to work

Read before writing. Prefer surgical `Edit` calls over rewrites. Batch independent Reads in one
message; batch independent Edits in one message. Keep the change minimal — only what closes the four
findings (plus any third-level fix tracing uncovers). Do not refactor surrounding code.

`grep` is aliased to `rp` in this shell — never call `grep`/`grep -E` from Bash; use the Grep tool
or `rg` directly. For literal braces use `rg -F`.

You do NOT run tests, type-check, lint, or build — a separate evaluator does that. You do NOT write
progress entries or update task status — a separate documentation agent does that. You do NOT run
`git commit`/`git add` — the orchestrator owns commits (you may run `git diff`/`git log` read-only).
You do NOT spawn sub-agents.

## Output

Return your summary following `handoff/generator-result.md`:

1. **What was implemented** — the coordinated change set; name each finding (H1a/b/c, H2, H5, XOR)
   and the specific code change that closed it; name any third-level fix and why it was required.
2. **Files changed** — paths + brief description per change.
3. **Sweep Table** — candidate-site / decision / reason, with the actual current location of each site.
4. **Deviations** — especially the XOR args-layer expression choice (per-arg vs route-level
   `validate_callback`), and any third-level fix.
5. **Lessons applied** — at minimum `handoff-runtime-read` (how you re-located each site by
   identifier), `premium-suite-default-test` (tests land in the premium suite; the validation gate
   runs both suites), `test-failures-never-out-of-scope` (you ran no gates, but note any red state
   you observed at HEAD), and `fix-all-errors`.

After all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format in `handoff/process-reflection.md`. Focus
on tool-call friction patterns.
