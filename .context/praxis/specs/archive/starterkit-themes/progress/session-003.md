# Progress Session 003 — skt-1-3: Port the /sek/v1/shortcodes/registered REST route into the free RestController

**Date:** 2026-08-31  
**Task ID:** skt-1-3  
**Task Title:** Port the /sek/v1/shortcodes/registered REST route into the free RestController  
**Status:** passed  
**Iteration:** 1

## Summary

The task completed successfully with a pre-approved deviation. The `/sek/v1/shortcodes/registered` REST route was ported from the premium RestController into the free RestController as a move operation (added to free, removed the redundant pro copy) to avoid a `_doing_it_wrong` duplicate registration on premium installs where both plugins are active.

The free-side addition included the route registration, the `handleGetRegisteredShortcodes` handler implementation, a class-level docblock update, and a new PHPUnit test file with four methods covering 401/403/200/sort-order cases. The pro-side removal eliminated the registration, handler, and redundant test file, while preserving the `editPostsPermission()` method (still used by other routes). All tests pass; the shortcode field's tag-picker dropdown now populates on free-only installs from the ported route instead of 404ing.

## Deviations from Plan

**Deviation 1 — De-duplication (pro removal) / pre-approved scope expansion.**

The task's plan contemplated two approaches: (a) port as an addition to free while keeping the pro copy (risking duplicate-registration), or (b) port as a move (add to free, remove pro's copy, avoid the duplicate). At task-creation time, the in-scope override note settled on approach (b) as the approved resolution of the duplicate-registration constraint, anticipating a pre-approved deviation entry at documentation time.

The generator implemented approach (b) correctly: added the route to free using the inline-closure permission idiom matching the free controller's prevailing style, removed the registration/handler/test from pro, and confirmed via ripgrep that pro no longer carries the surface. This deviation was pre-approved (settled at task-creation time per `scope_expansion` / `implementation_approach` in the task brief) and is not budget-counted (it was anticipated and accounted for in the estimate, not a runtime surprise).

**No other deviations.** The optional "named `editPostsPermission` method" alternative was not taken — the inline-closure form was used, matching the free controller's existing idiom for `clipboard` and `render-content` routes, as the task explicitly allowed either but recommended consistency.

## Lessons Applied

**`premium-suite-default-test` (weight 2, prescribed):** The generator ran `make test`, which invokes both the free suite (`vendor/bin/phpunit` in `section-editor-kit`) and the premium suite (`vendor/bin/phpunit --bootstrap tests/bootstrap.php ../section-editor-kit-pro/tests`) unconditionally — this is the canonical validation gate for this project, per the lesson's discipline that discovery must go through the PHPUnit config, not per-class gates or env vars. Result: free suite ran 480 tests / 1537 assertions with 1 pre-existing skip, all green; premium suite ran 257 tests / 1342 assertions (down from a prior count that included the now-removed 4 pro shortcode tests), all green. The new free test class `tests/ShortcodesRegisteredRouteTest.php` was discovered and run as part of the default suite, confirming both that premium is unaffected by the pro-side removal and that the free route is properly covered. Individually re-ran `vendor/bin/phpunit --testdox tests/ShortcodesRegisteredRouteTest.php` inside the free plugin's container — all 4 new methods passed by name. The lesson discipline held: PHPUnit config drives discovery, no opt-in env vars or `@group` gates.

## Assumption Log Audit

Read `spec.md` lines 99–109 and reviewed the Assumption Validation Log. 

**A9 ("Eight of nine gated field types are clean feature-flag flips")** is currently `Confirmed` with validation evidence from Phase 2 research. The row reads: `| A9 | Eight of nine gated field types are clean feature-flag flips | Confirmed (research) | Confirmed | Phase 2 research | Codebase audit | Verified against build-profiles, feature-flags plugin, field registry, pro RestController |`

This task realizes the "small REST-route port" clause that A9 anticipated: the shortcode field's `/sek/v1/shortcodes/registered` route is now available on free builds via the free RestController. The assumption's status remains `Confirmed` (no state change); the validation method evidence now includes this task's completion.

**No other rows were re-validated.** A1–A8 and their respective validation paths remain out-of-scope for Phase 1 field re-tiering and will be validated as their phases execute (A1–A2 and A3–A4 in Phase 3 preview work; A7 in Phase 2 Maps key work; A8 empirically tested in Phase 5).

## Diagrams

Reviewed `architecture/wordpress-integration-bridge.md` in light of the shortcode route port. The diagram depicts the external WordPress plugin integration boundary (Yoast SEO consuming the render-content REST route). The shortcode route move is an internal detail within the free plugin's own configuration layer — it is not a new external plugin integration, and the diagram's boundary focus remains unchanged. **No diagram update required.**

## Validation

All mechanical validation gates passed:

- `docker exec -i sek_free_php_cli php -l` on all three touched PHP files — no syntax errors.
- `rg -n 'shortcodes/registered|handleGetRegisteredShortcodes' site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — zero matches (registration, handler, docblock line all removed from pro).
- `make test` (full free + premium suite run) — both suites green (free: 480 tests / 1537 assertions / 1 skip; premium: 257 tests / 1342 assertions).
- Evaluator browser tests confirmed the shortcode field's tag-picker dropdown populates from the ported route on free sites, and the route returns 200 with the documented shape on both free and premium sites.

## Coordination Notes

None. All deferral-eligible surface changes are complete.

## Next Task

All Phase 1 field-re-tiering tasks (skt-1-1, skt-1-2, skt-1-3) are now passed. The next task in priority order is **skt-1-review** (Phase 1 review — field re-tiering), which depends on all three field-tiering tasks being complete.
