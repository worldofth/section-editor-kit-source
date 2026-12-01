# Research: Boundary Safety Hardening — Ground Truth

Spec-authoring research for the `boundary-safety-hardening` spec, conducted 2026-06-29.
Three read-only `Explore` agents plus a history dive re-verified the 2026-06-12-1 audit's
high-severity findings against current source. All line numbers below are snapshots at
research time — re-locate by identifier at implementation time (lesson `handoff-runtime-read`).

## H1 — Pro-plugin RestController global-sections write handlers

`site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`

- `handleCreateGlobalSection` (~753–767): `catch (\RuntimeException $e)` returns
  `WP_Error('rest_global_section_internal_error', 'Failed to create global section', ['status'=>500])`.
- `handleUpdateGlobalSection` (~825–839): same shape, "Failed to update global section".
- `handleDeleteGlobalSection` (~877–885): **non-capturing** `catch (\RuntimeException)` —
  `$e->getMessage()` is structurally unreachable. "Failed to delete global section".

**Correction to audit framing:** the wire messages are already generic/sanitised; no
`$wpdb->last_error` leaks to the client. The defect is the absence of server-side logging.
Fix = restore capturing catch on delete + add `error_log('[WCE] …')` before the return,
wire message unchanged.

House logging idiom: `RestController.php:~2251` —
`error_log(sprintf('[WCE] wp_save_post_revision(%d) returned WP_Error: %s', $postId, $revisionResult->get_error_message()));`

## H3 — Free-plugin ConfigFileManager ParseException swallow

`site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php`

- Constructor (~35–39): `catch (ParseException $e) { return; }` — silent.
- `listSections()` (~107–111): `catch (ParseException $e) { continue; }` — silent.
- `listPostTypes()` (~152–156): `catch (ParseException $e) { continue; }` — silent.

**Reference implementation (mirror this):** `ConfigLoader.php`
- `addAdminNotice()` (~467–472): registers a closure on `admin_notices` that echoes a
  `notice notice-error` div, `esc_html`'d.
- Usage in `loadSections()` (~375–382) and `loadPostTypes()` (~407–414): on `ParseException`,
  calls `addAdminNotice('WP Component Editor: Failed to parse … "' . basename($path) . '": ' . $e->getMessage())`
  then `continue`. `basename()` prevents path disclosure.

## H4 — Admin background preview re-fetch

`src/admin/mass-migration/MassMigrationPage.tsx`

- Badge fetch (~241–243): `.catch(() => { /* Badge is informational; swallow errors silently. */ })`
  — legitimate documented type-c noise; out of scope.
- Background preview re-fetch (~296–303), fired after per-row Accept/Delete/Edit:
  `.catch(() => { /* Background refresh failure is silent — the current data stays. */ })`.

**Note:** already carries a justifying comment, so by the rubric it reads as documented
type-c. But it fires after a mutating action, so a silent failure leaves the operator on
pre-action (stale) state — a stale-data-drives-wrong-decision loop. Spec upgrades it to
type-b (`console.error`) and road-tests whether the log is signal or noise.

## H2 / H5 / XOR — migrations route args schemas

`site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`

- `migrations/apply` route (~315–355): `post_id` declared with `'type'=>'integer'`,
  `'sanitize_callback'=>'absint'` — **no `minimum`**. `section_path` read by the handler
  (`$request->get_param('section_path')`, ~1857) but **absent from `args`**. Handler passes
  `post_id` to `update_post_meta`/`wp_save_post_revision` (~2259).
- `migrations/preview` route (~293–312): `section` and `content-type` both optional; the
  **XOR precondition is enforced only at runtime** (~1557–1579), absent from `args`.

**House args pattern (mirror this):** usage/rebuild endpoint (~173–190) —
`'batch_size' => ['type'=>'integer', 'minimum'=>1, 'maximum'=>200, 'sanitize_callback'=>'absint', 'validate_callback'=>'rest_validate_request_arg']`.
The `validate_callback => 'rest_validate_request_arg'` is what makes `minimum` *reject*
rather than silently clamp.

**Legitimate-zero check:** no TS caller or test invokes `migrations/apply` with
`post_id <= 0`; pending-change IDs come from `findAffectedPagesByHandle()`/`get_posts()`.
`minimum: 1` is safe.

**Permission-callback idioms (context for a separate future spec, not this one):** three
coexisting styles in the same RestController — inline closure (rebuild), shared closure
variable (`$manageOptionsPermission`, migrations), named method callback
(`[$this, 'editPostsPermission']`, global-sections).

## Carved-out: sectionPath / PreviewFailure contract (NOT in this spec)

Audit `lib-migrations-bcd-1` + carry-over PHP siblings. Verified disjoint channels:

- TS edit-time: `runner.ts` (`appendFailure`) → module buffer in `src/lib/migrations/failures.ts`
  → `drainFailures()` → `useMigrationFailureDrain` (toast). Shape `[handle, id]`/`[]`.
- PHP mass-migration: `RestController` per-instance preview/apply → `PreviewFailure` →
  `MassMigrationPage.tsx` (table). Shape = full `SectionDescent` breadcrumb.
- The buffer's only non-test feeder is `runner.ts`; `PreviewFailure`'s only consumer is
  `MassMigrationPage.tsx`. **No crossing path.** The audit's claimed runtime impact
  (misleading toast names for PHP runs) cannot occur — `useMigrationFailureDrain` never
  sees a PHP breadcrumb.

History (`ifm-7.5-review` M3, review-fix-result-1): M3 review text said `sectionPath` was
`[handle, id]` and should pass through verbatim; the review-fix shipped the breadcrumb
shape because the apply endpoint needs the full descent path as a per-instance addressing
key (`section_path`). So the two shapes are intentional, serving identification vs.
targeting. Residual = type/naming hygiene + parity-fixture gap (pins only `[]`) +
`PreviewFailure` under-declaring `postId`/`postTitle`/`editUrl`. Routed to the
remediation-campaign spec.
