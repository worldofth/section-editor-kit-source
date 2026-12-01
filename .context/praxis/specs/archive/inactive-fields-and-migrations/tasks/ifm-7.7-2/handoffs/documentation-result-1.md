# Documentation Result — ifm-7.7-2 (iteration 1)

## Summary

Task ifm-7.7-2 passed with Outcome A diagnosis (Registry / post-enumeration gap in PHP REST controller). Generator fix applied; evaluator confirmed all validations passing and verified the fix live against premium WordPress site. Documentation session recorded findings and completed task status update.

## Task Status

- **Task ID**: ifm-7.7-2
- **Status**: **passed**
- **Session file**: `.context/praxis/specs/inactive-fields-and-migrations/progress/session-042.md`
- **Session number**: 42

## Commit Message

```
[ifm-7.7-2]: fix - Resolve mass-migration content-type preview zero-results via post-enumeration gap

Outcome A: Registry / post-enumeration gap in PHP REST controller. Content-type 
handle 'main' is a YAML config alias, not a WordPress post-type; queries for 
'main' returned zero posts. Fix: New resolveWPPostTypesForContentType() method 
translates config aliases to actual WP post types via value-equality comparison 
of assembled configs. Updated resolveScopeResources() to query correct post types. 
Added regression test pinning the fix. Also fixed pre-existing RestControllerTest 
failure (server-reset pattern per test-failures-never-out-of-scope lesson).

Lessons applied: cross-source-schema-parity (correctly not applied; Outcome A 
PHP-only), section-callsites-must-mirror-reconciliations-recursive-descent 
(confirmed intact), wp-cross-plugin-hook-contract (implicit), 
host-vs-container-path-discipline (not applicable), live-user-reproductions-
belong-to-agent-browser-not-playwright (agent-browser validated against live 
premium site).

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

## Outcome Decision

**Outcome A selected**: Registry / post-enumeration gap.

**Diagnostic evidence**:
- `get_posts(['post_type' => 'main'])` returns zero because `main` is a YAML config key, not a registered WP post type.
- WordPress pages using `main.yaml` carry `post_type='page'` in the database.
- ConfigLoader::getConfigForPostType('page') fallback-returns main.yaml because page.yaml does not exist.
- The React reconcile path (per-post lookups) works fine; the bug is upstream in REST post enumeration.

**Outcome B rejected**: lostValues data-flow intact; runner handles both flat and nested formats (dual-strategy from ifm-7.6-3); no parity deficit.

**Outcome C rejected**: Wrapper discriminator correct (validated in ifm-7.6-review); post-apply writes correct; enumeration is empty before discrimination is reached.

## Deviations

No runtime deviations recorded. 

The architectural-decision outcome (Outcome A selection) is `pre_approved: true, budget_counted: false` per architectural-question.md guidance. This is a diagnostic framework decision point, not a code-level deviation.

## Assumption Validation Log

No changes required to `spec.md` assumption-validation log.

- **A4** (Premium plugin reads free-plugin migration types): Outcome A required no new cross-plugin contract work. Assumption status remains unchanged.
- **A6** (TS/PHP runner parity reduces to three contracts): Outcome A exercised no parity surface. Assumption status remains unchanged.

## Diagrams

Task config `diagrams: []` — no diagrams to evaluate. Outcome A (PHP-only post-enumeration fix, no architectural flow changes to mass-migration preview path) does not trigger diagram updates.

## Lessons Applied (Prescribed vs. Exercised)

| Lesson | Weight | Prescribed | Applied | How |
|--------|--------|------------|---------|-----|
| `cross-source-schema-parity` | 5 | Yes | Yes (not exercised) | Outcome A PHP-only; no dual-source coordination required. Parity guarantee remains intact because no cross-source fix was needed. |
| `section-callsites-must-mirror-reconciliations-recursive-descent` | 5 | Yes | Yes | Content-type scope does NOT use recursive descent. Bug was in post-enumeration, not descent. Lesson confirms section descent path is sound and untouched. |
| `wp-cross-plugin-hook-contract` | 3 | Yes | Yes (implicit) | New method reads ConfigLoader and interrogates WP post-type registry. No new cross-plugin hook surface. |
| `host-vs-container-path-discipline` | 3 | Yes | Yes (not applicable) | No file paths in fix. No hardcoded container names or host/container mismatches. |
| `live-user-reproductions-belong-to-agent-browser-not-playwright` | 4 | Yes | Yes | Browser-gate used agent-browser against live premium site. No Playwright spec authored. |

## Validation Summary

| Gate | Result | Notes |
|------|--------|-------|
| type-check (TS) | N/A | PHP-only fix |
| lint (TS) | N/A | PHP-only fix |
| test (TS) | N/A | PHP-only fix |
| build (TS) | N/A | No TS bundle changes |
| php-test | PASS | 416 + 239 = 655 tests; all pass including new regression test |
| browser (agent-browser) | PASS | Live premium site: "5 pending change(s) for content-type:main" shown; rule `page_tabs.settings_tab.bg_color → delete` listed for all 5 affected posts |

## Mechanic Results

```yaml
status:
  overall: passed
  php_validations: passed
  browser_validation: passed
  fix_verified_live: true
```

## Files Changed

```
.../tasks/ifm-7.7-2/handoffs/index.yaml            | +12 lines (handoff index)
.../includes/RestController.php                    | +75 lines (new method + updated branch)
.../tests/Migrations/RestEndpointsTest.php         | +133 lines (new regression test)
.../tests/RestControllerTest.php                   | +18 lines (server reset in 2 test methods)
.../app/themes/sage/config/post-types/main.yaml    | +5 lines (working-tree repro preserved)
```

Total: 5 files changed, 237 insertions(+), 6 deletions(-)

## Task Completion

- **Status transition**: pending → passed
- **Failure count**: 0 (no failures; task passed on first submission)
- **Phase**: 7.7
- **Next task**: ifm-7.7-3 (InactiveFieldsPanel accordion border-b-0 regression)
- **Phase completion**: No (Phase 7.7 completes when all three implementation tasks + review pass; ifm-7.7-3 still pending)

## Next Steps

1. Orchestrator commits the changes with the provided commit message.
2. Proceed to ifm-7.7-3 (InactiveFieldsPanel accordion regression + multi-instance surface sweep).
