# Implementation Plan: Boundary Safety Hardening

**Spec**: `.context/praxis/specs/boundary-safety-hardening/spec.md`
**Created**: 2026-06-29
**Complexity**: ~7hr total (Phase 1 ≈ 4hr, Phase 2 ≈ 2hr, Phase 3 ≈ 1hr)

## Approach

Close the five high-severity findings (H1–H5) plus the co-located XOR-medium from the
2026-06-12-1 audit by landing each fix **inside an existing in-repo idiom**, never by
introducing a new mechanism. The governing principle from the spec — *no undocumented
swallow, no undeclared precondition* — maps to three concrete idioms already present in
the source:

- `error_log('[WCE] …')` for server-side diagnostics (proven at `RestController.php:2251`).
- The `'minimum' / 'validate_callback' => 'rest_validate_request_arg' / 'sanitize_callback'`
  args triad for REST schema validation (proven at `RestController.php:172-190`, the
  rebuild endpoint's `offset`/`batch_size`).
- The `addAdminNotice()` closure-on-`admin_notices` pattern for operator-visible config
  errors (proven at `ConfigLoader.php:467-472`, consumed at `ConfigLoader.php:375-382`
  and `407-414`).

We use **pattern-conforming minimal fixes, not refactors**, because:
- Every target site already has a sibling reference implementation in-repo — the cost of
  divergence (inventing a new logging/notice/validation shape) exceeds the cost of mirroring.
- The audit found these are observability/input-integrity defects behind privileged
  capability checks, not vulnerabilities — the correct blast radius is additive, not
  structural.
- The over-surfacing guardrail (spec Architecture Overview) requires the wire/notice
  surface stay generic/`basename`-scoped; mirroring the existing idioms preserves that
  discipline for free.

Phases are independent (no `Depends` chain) and may be built in any order. The
recursive-descent contract does **not** apply to this spec: none of the six fixes
introduces a new section-data-consuming callsite — H1/H3 are error-handling, H2/H5/XOR are
REST `args` declarations, H4 is a TS catch upgrade. No `section-callsites-must-mirror-
reconciliations-recursive-descent` prescription is warranted.

### Alternatives Considered

- **Split Phase 1 into "logging" (H1) and "args declaration" (H2/H5/XOR) tasks**: Rejected.
  All four findings live in one file (`wp-component-editor-pro/includes/RestController.php`),
  share the single "boundary honesty" root cause, and the spec explicitly designates Phase 1
  a coordinated-fix shape. Two tasks editing the same file would create needless merge
  friction and fragment the audit trail.
- **Surface H1 detail on the wire / H4 detail to a toast**: Rejected by the spec's
  over-surfacing guardrail. Full diagnostic detail goes to the server log (`error_log`) /
  `console.error` only; client-facing surfaces stay generic.
- **Deep-validate `section_path` against the live config tree (H5)**: Rejected. The handler
  consumes it as an opaque ordered list of segments (`RestController.php:1857-1858`,
  `is_array($sectionPath) ? array_values($sectionPath) : null`). A light shape-check (list of
  string/int segments) is the declared precondition; deep validation would over-couple the
  schema to the descent walker.

## Implementation Phases

### Phase 1: Pro-plugin REST boundary hardening (H1 + H2 + H5 + XOR-medium)

**Goal**: Every global-sections write handler logs its caught `RuntimeException` server-side
before returning its existing generic `WP_Error`; the delete handler's catch is made
capturing; and `migrations/apply` + `migrations/preview` declare in their `args` schemas the
preconditions their handlers already enforce at runtime. Wire/response shapes unchanged.
**Complexity**: 4hr
**Dependencies**: None

**Tasks**:
1. **bsh-1-1**: Coordinated boundary-honesty fix across the pro RestController.
   - Files (all in `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`):
     - **H1a** — `handleCreateGlobalSection` `catch (\RuntimeException $e)` at ~761-767: add
       `error_log('[WCE] …')` (include `$e->getMessage()`) before the existing
       `return new \WP_Error('rest_global_section_internal_error', 'Failed to create global section', ['status' => 500])`.
     - **H1b** — `handleUpdateGlobalSection` `catch (\RuntimeException $e)` at ~833-839: same
       additive log before the existing "Failed to update global section" return.
     - **H1c** — `handleDeleteGlobalSection` `catch (\RuntimeException)` at ~879-885: restore
       the capturing form `catch (\RuntimeException $e)`, then add the `error_log('[WCE] …')`
       before the existing "Failed to delete global section" return.
     - **H2** — `migrations/apply` route `post_id` arg at ~320-324: add `'minimum' => 1` and
       `'validate_callback' => 'rest_validate_request_arg'` alongside the existing
       `'type' => 'integer'` / `'sanitize_callback' => 'absint'`.
     - **H5** — `migrations/apply` route `args` (~319-354): declare `section_path` as an
       optional array with a light shape-check `validate_callback` (each segment is string or
       int). Handler reads it at ~1857-1858 as `array_values(...)`.
     - **XOR** — `migrations/preview` route `args` (~298-311): declare the `section` /
       `content-type` XOR precondition (exactly one required). The runtime enforcement at
       ~1561-1579 stays as the authoritative check; the `args` declaration documents it and
       returns 400 for both-present / neither-present at the schema layer where feasible. Keep
       the runtime guard (it carries the exact ambiguous/missing-scope error codes).
   - Pattern: `error_log` → `RestController.php:2251`. Args triad → `RestController.php:172-190`
     (rebuild `offset`/`batch_size`). The `validate_callback => 'rest_validate_request_arg'` is
     what makes `minimum` **reject** rather than silently clamp.
   - Validation: `make test` (runs both free + premium PHPUnit suites). Add premium PHPUnit
     regression coverage (see Testing). Full TS gate is unaffected (no TS change) but must
     remain green.
   - Generator template: `coding/coordinated-fix.md` — task brief names four finding IDs fixed
     at task-creation time, all in one file, shared "boundary honesty" root cause; the sweep
     table (three write handlers + two routes) is exactly what this template enforces.
   - Evaluator template: `evaluator/prompt.md` — single evaluator template; runs the full
     suite because the task modifies runtime PHP.
   - Context files:
     - `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — the
       target file (re-locate every site by identifier, not by these line numbers).
     - `.context/praxis/research/boundary-safety-hardening-ground-truth.md` — per-finding
       identifiers, the wire-already-sanitised correction, and the legitimate-zero check.
     - `site/web/app/plugins/wp-component-editor-pro/tests/RestControllerTest.php` — testing
       pattern for the global-sections handlers (`new RestController(new UsageIndexer(),
       $this->globalSectionsRepo, $syntheticGlobalConfig)` construction; row setup/teardown).
     - `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` —
       testing pattern for `migrations/apply` + `migrations/preview` (`WP_REST_Request` +
       `rest_get_server()->dispatch()`; the existing both-present / neither-present preview
       assertions at ~426-439).

**Gotchas**:
- The delete handler's catch is currently **non-capturing** (`catch (\RuntimeException)`); a
  log that references `$e` will fatal until the variable is reintroduced. Restore the
  capturing form first, then add the log.
- Wire messages must stay byte-identical — never append `$e->getMessage()` or
  `$wpdb->last_error` to the `WP_Error` message; the diagnostic detail goes only to
  `error_log`. The H1 handlers already satisfy the wire side (ground-truth §H1).
- `rest_validate_request_arg` validation runs only when the arg is **present** for optional
  args — `section_path` shape-check must not reject the absent case (the handler already
  treats non-array as `null`).
- XOR at the `args` layer: per-arg `validate_callback`s can't see sibling args cleanly. The
  cross-field XOR is best expressed via the route-level `validate_callback` if one is added,
  otherwise keep the runtime guard authoritative and have the `args` declaration document the
  precondition (the spec accepts "declared in `args`", and the runtime guard at ~1561-1579
  already returns the precise 400s). Do not delete the runtime guard.

### Phase 2: Free-plugin config-load surfacing (H3)

**Goal**: `ConfigFileManager` raises a `basename`-scoped, `esc_html`'d admin notice on
`ParseException` at all three swallow sites, mirroring `ConfigLoader::addAdminNotice()`,
replacing the silent `return`/`continue`.
**Complexity**: 2hr
**Dependencies**: None

**Tasks**:
1. **bsh-2-1**: Mirror `addAdminNotice` into `ConfigFileManager` and surface the three swallows.
   - Files (all in `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php`):
     - Add a `private function addAdminNotice(string $message): void` mirroring
       `ConfigLoader.php:467-472` (the method is `private` on `ConfigLoader`, so it cannot be
       reused cross-class — copy the closure-on-`admin_notices`/`esc_html` shape).
     - Constructor `catch (ParseException $e)` at ~37-39 (currently `return;`): call
       `addAdminNotice('WP Component Editor: Failed to parse "' . basename($wceYmlPath) . '": ' . $e->getMessage())`
       before returning.
     - `listSections()` `catch (ParseException $e)` at ~109-111 (currently `continue;`): add the
       notice (basename of `$absolutePath`) before `continue`.
     - `listPostTypes()` `catch (ParseException $e)` at ~154-156 (currently `continue;`): add the
       notice (basename of `$absolutePath`) before `continue`.
   - Pattern: mirror `ConfigLoader.php:375-382` (`loadSections`) and `407-414` (`loadPostTypes`)
     verbatim in message shape; `basename()` prevents absolute-path disclosure.
   - Validation: `make test` (both suites; H3 coverage lands in the free PHPUnit suite).
   - Generator template: `coding/general.md` — single finding (H3), additive PHP change across
     three call sites of one pattern; not React, not praxis infra, not a removal/refactor.
   - Evaluator template: `evaluator/prompt.md` — full suite (modifies runtime PHP).
   - Context files:
     - `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` — target file.
     - `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` — reference
       implementation (`addAdminNotice` at ~467-472; usages at ~375-382 / ~407-414).
     - `.context/praxis/research/boundary-safety-hardening-ground-truth.md` — §H3 with the
       three site identifiers and the mirror target.
     - An existing free-suite PHPUnit test under
       `site/web/app/plugins/wp-component-editor/tests/` — testing/bootstrap pattern.

**Gotchas**:
- `add_action('admin_notices', …)` registered from a `ConfigFileManager` instance only fires
  if the instance is constructed during a request that reaches `admin_notices` — the test
  must assert the notice is *registered* (e.g., `has_action('admin_notices')` count delta, or
  capture via `do_action('admin_notices')` + output buffering) rather than relying on a real
  admin render.
- Use an **isolated throwaway malformed-YAML fixture** for the test — never mutate a committed
  shipped fixture (lesson `fixture-isolation-for-round-trip-tests`).
- The constructor site reads `.wce.yml` (a single file); `listSections`/`listPostTypes`
  iterate a directory. The malformed fixture for the constructor test is a malformed
  `.wce.yml`; for the two list methods it is a malformed `*.yaml` in the respective dir.

### Phase 3: Admin error-classification — TS (H4)

**Goal**: The background preview re-fetch catch logs its failure via `console.error` (type-b)
instead of swallowing silently; a road-test judges whether the log is signal or noise
(resolves assumption A2). If noise, re-affirm as a deliberate, documented type-c swallow.
**Complexity**: 1hr
**Dependencies**: None

**Tasks**:
1. **bsh-3-1**: Upgrade the background re-fetch catch and road-test the log.
   - Files: `src/admin/mass-migration/MassMigrationPage.tsx` — the background-refresh
     `useEffect` `.catch(() => { /* Background refresh failure is silent … */ })` at ~301-303.
     Upgrade to `.catch((err: unknown) => { console.error('[WCE] background preview refresh failed', err) })`.
     Leave the badge-fetch catch at ~241-242 unchanged (legitimate documented type-c, ground-truth §H4, out of scope).
   - Pattern: the per-row action catch at ~268 already takes `(err: unknown)` — mirror its
     parameter shape.
   - Validation: `npm run type-check && npm run lint && npm run test -- src/admin/mass-migration/MassMigrationPage.test.tsx`,
     then `npm run build:free && npm run build:premium`, then the agent-browser road-test
     (forced background-refetch failure on the mass-migration admin page).
   - Generator template: `coding/react-component.md` — `.tsx` change with an accompanying Vitest
     test that mocks `wp.apiFetch` and asserts `console.error` is invoked on the rejection path.
   - Evaluator template: `evaluator/prompt.md` — lightweight evaluation per the spec, but the
     full TS gate (type-check/lint/test/build) still runs for a `.tsx` change; the agent-browser
     road-test is the A2 resolution surface.
   - Context files:
     - `src/admin/mass-migration/MassMigrationPage.tsx` — target file (re-locate the catch by
       identifier; this file has three `.catch` sites — target only the background-refresh one).
     - `src/admin/mass-migration/MassMigrationPage.test.tsx` — existing Vitest patterns for
       this component (`wp.apiFetch` mocking).
     - `.context/praxis/research/boundary-safety-hardening-ground-truth.md` — §H4 with the
       badge-vs-background distinction and the stale-data-drives-wrong-decision rationale.
     - `.context/praxis/config/commands.json` — WordPress site URLs + login flow for the
       agent-browser road-test.

**Gotchas**:
- **Bundle rebuild before the road-test**: the WordPress admin executes the compiled JS in
  `dist/assets/`, not the `.tsx` source. `npm run build:free && npm run build:premium` must run
  after the Edit and before the agent-browser road-test, or the change is inert in the browser
  (lesson `bundle-rebuild-precondition-for-typescript-regressions`).
- The road-test is **agent-browser**, not Playwright — it is a live-surface observation to
  judge signal/noise, not a committed regression spec (lesson
  `live-user-reproductions-belong-to-agent-browser-not-playwright`).
- Vitest mock of `console.error` must be a module-level/stable spy reset per test; mock return
  values that feed dependency arrays must be referentially stable (lesson
  `mock-referential-stability`).
- A2 outcome is a recorded decision: if the log proves to be noise, the deliverable becomes a
  documented type-c swallow (comment reaffirming the deliberate choice) rather than the
  `console.error` — note this branch in the task so the generator doesn't treat "remove the
  log" as a failure.

## Diagram Impact

No diagrams are affected by this plan. Each candidate was checked against its frontmatter/scope:

- `architecture/crud-operations.md` — models the React Section-add data-layer sequence; this
  spec changes no React data flow.
- `architecture/validation-flow.md` — models config-validation error detection/display in the
  editor; H3's admin-notice is a config-load-time surface, not the editor validation flow this
  diagram depicts.
- `architecture/wordpress-integration-bridge.md` — models the plugin → bundle → REST surface;
  this spec's REST changes are additive `args` declarations and server logging, not a new
  bridge surface or contract.

The fixes are additive observability + `args` declarations with no change to any depicted
flow, data model, or contract. **No diagram is touched, and none should be created** — stated
explicitly so the absence is a deliberate verdict, not a silent omission.

## Lesson Suggestions

- **Phase 1 (bsh-1-1)**:
  - `handoff-runtime-read` (w5) — the audit/ground-truth line numbers are snapshots; the
    coordinated fix must re-locate all six sites by identifier before editing.
  - `premium-suite-default-test` (w2) — Phase 1 lands in the premium PHPUnit suite; `make test`
    must run both suites so the premium regression coverage isn't silently skipped.
  - `test-failures-never-out-of-scope` (w5) — any red gate (even pre-existing) blocks the task;
    fix-in-pipeline or escalate, never pass through.
- **Phase 2 (bsh-2-1)**:
  - `fixture-isolation-for-round-trip-tests` (w5) — the H3 test parses malformed YAML; it must
    use a throwaway fixture, never a committed shipped config (spec explicitly cites this).
  - `handoff-runtime-read` (w5) — re-locate the three swallow sites by identifier.
  - `test-failures-never-out-of-scope` (w5).
- **Phase 3 (bsh-3-1)**:
  - `bundle-rebuild-precondition-for-typescript-regressions` (w5) — rebuild before the
    agent-browser road-test or the TS edit is inert in the browser.
  - `live-user-reproductions-belong-to-agent-browser-not-playwright` (w4) — the road-test is
    agent-browser, not a Playwright spec.
  - `mock-referential-stability` (w3) — for the Vitest `console.error`/`apiFetch` mocks.
  - `test-failures-never-out-of-scope` (w5).

No phase warrants `section-callsites-must-mirror-reconciliations-recursive-descent` — no fix
introduces a section-data-consuming callsite (see Approach).

## Codebase Patterns Identified

- **Server-side diagnostics**: `error_log(sprintf('[WCE] …', …))` — `RestController.php:2251`
  (revision-failure log). The `[WCE]` prefix is the house diagnostic sink (assumption A1,
  user-confirmed; reality-tested in Phase 1).
- **REST args validation triad**: `'minimum' / 'maximum' / 'sanitize_callback' => 'absint' /
  'validate_callback' => 'rest_validate_request_arg'` — `RestController.php:172-190` (rebuild
  `offset`/`batch_size`). `rest_validate_request_arg` is what converts `minimum` from a silent
  `absint` clamp into a 400 rejection.
- **Operator-visible config errors**: `addAdminNotice()` closure-on-`admin_notices` with
  `esc_html` + `basename()` — `ConfigLoader.php:467-472`, consumed at `375-382` / `407-414`.
- **Cross-field runtime precondition**: XOR scope enforcement at
  `RestController.php:1561-1579` (preview handler), returning `rest_migrations_ambiguous_scope`
  / `rest_migrations_missing_scope` with status 400.
- **Pro RestController test harness**: `new RestController(new UsageIndexer(),
  $this->globalSectionsRepo, $syntheticGlobalConfig)`; row setup/teardown around
  `$wpdb->prefix . 'wce_global_sections'` — `RestControllerTest.php:38-102`.
- **Migrations endpoint test harness**: `WP_REST_Request` + `rest_get_server()->dispatch()`,
  with existing both/neither preview-scope assertions — `RestEndpointsTest.php:~420-490`.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase (verified against current
  source 2026-06-29: handlers at 728/791/872; delete catch at 879; routes at 294/315;
  args triad at 172-190; `error_log` at 2251; `section_path` read at 1857; preview XOR at
  1561-1579; `addAdminNotice` at 467-472; ConfigFileManager catches at 37/109/154; H4 catch
  at 301-303).
- [x] No placeholders or TODOs — every site named by identifier + current line.
- [x] Every task has an executable validation command (`make test` for PHP; full TS gate +
  named Vitest spec + `build:free`/`build:premium` + agent-browser road-test for TS).
- [x] Integration points mapped to specific files (single file per phase, sites enumerated).
- [x] Gotchas documented with mitigation (non-capturing catch fatal; wire-message immutability;
  optional-arg validation; XOR at args layer; admin-notice registration testing; bundle
  rebuild; A2 noise branch).
- [x] External dependencies — none (all idioms in-repo; no new packages).
- [x] Edge cases listed with test approach (H1 simulated DB failure via throwing stub repo +
  `error_log` capture; H2 `post_id` 0/negative → 400; H5 wrong-shape `section_path` → 400;
  XOR both/neither → 400; H3 malformed YAML at all three sites → notice not silent; H4
  rejection path → `console.error`).
- [x] Lesson suggestions target genuine risk patterns (not blanket).
- [x] Template selections have rationale (coordinated-fix vs general vs react-component).
- [x] Context files reference actual codebase paths (all verified to exist 2026-06-29).

## Deviation Budget

**Expected deviations**: 1 (3 tasks → proportional budget ≈ 1).
**Reasoning**: Below-average deviation expected — each fix mirrors an existing in-repo idiom
with a named sibling reference, scope is one file per phase, and the ground-truth research
already re-verified every site. The one likely deviation is around the XOR `args`-layer
expression (cross-field validation is awkward at the per-arg layer) — if the cleanest landing
is a route-level `validate_callback` rather than per-arg, that is an acceptable in-scope
deviation. A2 (H4 signal/noise) resolving to "noise → type-c re-affirm" is **not** a deviation
— it is a planned outcome branch.

## Dependencies & Integration Points

**External dependencies**: None.

**Integration points**:
- `wp-component-editor-pro/includes/RestController.php` — H1 handlers (728/791/872), apply
  route (315), preview route (294), apply handler `section_path` (1857).
- `wp-component-editor/includes/ConfigFileManager.php` — constructor (26), `listSections`
  (82), `listPostTypes` (136).
- `src/admin/mass-migration/MassMigrationPage.tsx` — background-refresh effect (287-303).

## Risk Assessment

**High risk areas**:
- Delete-handler catch made capturing — a missed reintroduction of `$e` fatals the endpoint.
  Mitigation: the PHPUnit delete-failure test (simulated `RuntimeException`) asserts both the
  log entry and the generic 500, catching a fatal immediately.
- XOR args-layer expression risks duplicating/contradicting the runtime guard. Mitigation:
  keep the runtime guard authoritative; the args declaration documents the precondition.

**Unknown complexity**:
- A2 — whether H4's log is signal or noise in real operator use. Resolved only by the Phase 3
  agent-browser road-test; both outcomes (log vs documented type-c) are pre-planned.
- A1 — `error_log`/`[WCE]` as the right diagnostic sink. User-confirmed; reality-tested in
  Phase 1 before being relied upon (spec Review Trigger).

## Success Criteria

- [ ] Simulated DB-write failure on create/update/delete global-sections handlers produces a
  `[WCE]`-prefixed server log AND a generic client error with no `$wpdb->last_error`/SQL on the
  wire; delete uses a capturing catch.
- [ ] `POST /wce/v1/migrations/apply` with `post_id <= 0` returns HTTP 400 and performs no write.
- [ ] `section_path` is present in the `migrations/apply` `args` schema (light shape-check); the
  `section`/`content-type` XOR precondition is present in the `migrations/preview` `args` schema.
- [ ] Malformed section/post-type YAML produces a `basename`-scoped, `esc_html`'d admin notice
  from each of the three `ConfigFileManager` sites rather than a silent empty result.
- [ ] The admin background preview re-fetch failure is logged (`console.error`); A2 resolved by
  the road-test with a recorded signal/noise outcome.
- [ ] Both PHP suites and the full TS gate (type-check/lint/test/build:free/build:premium) green.
- [ ] No change to the `sectionPath`/`PreviewFailure` contract surface (carved out).
- [ ] No regression in existing global-sections / migrations behaviour.
