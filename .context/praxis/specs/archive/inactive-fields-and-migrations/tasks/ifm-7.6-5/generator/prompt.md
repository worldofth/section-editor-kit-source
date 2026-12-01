# ifm-7.6-5 — Orphaned section instance: mass-migration preview enumeration robustness

You are a generator pinning the **robustness of mass-migration preview enumeration when `_wce_data` contains an orphaned section instance** — a section whose handle is no longer present in the resolved post-type config tree (e.g., the section was removed from the theme's yaml after the post was saved).

ifm-7.5-1 deviation comment at `src/lib/migrations/migrateSections.ts:82-90` explicitly documents that the TS-side walker intentionally skips orphaned instances (`if (!matchingConfig) return sectionInstance`). The reconcile path (`reconcileFields` in `sectionsDataLayer.ts`) handles their reconciliation separately. The PHP-side equivalent — `SectionDescent::collectSectionInstances` and the REST preview handler that consumes it — has not been audited for the same robustness property. ifm-7.6-5 closes the gap.

Read the context files in this order:

1. `generator/predecessor-output.md` — both walkers' contracts + the TS-side intentional-skip comment
2. `generator/robustness-target.md` — the open question and outcome categorisation
3. `generator/integration-sites.md` — files this task touches

Re-verify at runtime per `handoff-runtime-read` (weight 5).

## What this task closes

The post-closure audit flagged **mass-migration preview enumeration robustness for orphaned section instances** as the fifth coverage gap. The behaviour matters because real posts in production can hold section data whose corresponding section yaml has been removed or renamed since the post was saved (theme changes, plugin disables, etc.). If `SectionDescent::collectSectionInstances` crashes or includes the orphan as a pending change, mass-migration becomes unusable on any site with config drift history.

Three possible outcomes:

- **Outcome A**: SectionDescent already skips orphans cleanly (no crash, not enumerated as a pending change). Coverage-only fix; the assertion pins the contract.
- **Outcome B**: SectionDescent crashes on orphans. Production fix required (defensive handle-lookup; clean skip). Assertion stays as regression.
- **Outcome C**: SectionDescent enumerates the orphan as a pending change with weird shape (e.g., null/empty `templatePath`, missing fields). User-facing impact: confusing pending changes in the mass-migration admin. Production fix required (skip orphans with explicit log/silent-drop, matching TS behaviour). Assertion stays as regression.

## Concrete deliverables

1. **PHPUnit test for SectionDescent** in `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/SectionDescentTest.php` (or a new file under `tests/Migrations/`). Test method asserts:
   - Given a config tree with sections `[a, b]` and `_wce_data` with section instances `[a, b, c]` (where `c` is orphaned — its handle not in config)
   - `collectSectionInstances` returns exactly 2 results (for `a` and `b`)
   - No crash, no exception, no warning

2. **PHPUnit test for RestController preview handler** in `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` (or `RestEndpointsDescentTest.php`). Test method asserts:
   - Given a post seeded with orphan-bearing `_wce_data` and a config with section-level migrations
   - `GET /wce/v1/migrations/preview?section=<configured-handle>` returns pending changes ONLY for configured instances; orphan instance does NOT appear in the response
   - No HTTP 500, no error in response body

3. **Playwright end-to-end assertion** in `tests/e2e/premium/mass-migration-admin.spec.ts` (or a new spec file) — recommended:
   - Seed a post with `_wce_data` containing both configured + orphan section instances
   - Navigate to mass-migration admin page
   - Select the configured section's handle
   - Assert the pending-changes list shows ONLY changes for the configured instance, not the orphan
   - Layer 2 confirms by reading the REST response body directly

4. **Optional TS assertion** in `src/lib/migrations/migrateSections.test.ts` extending the existing 9-case corpus with an explicit orphan-skip case if not already covered. The TS-side comment claims the behaviour; an explicit test pins it.

5. **Production fix if outcome B or C surfaces**. The fix must:
   - Match TS-side behaviour: orphan instances are silently skipped, NOT enumerated as pending changes, NOT crashing
   - Be byte-symmetric with the TS-side intentional-skip pattern (`if (!matchingConfig) continue` in PHP equivalents)
   - Be accompanied by the failing assertion turning green

## Predecessor output

ifm-7.5-1 TS walker — `src/lib/migrations/migrateSections.ts:82-90` (verify at runtime by reading current source):

```typescript
const matchingConfig = resolvedSections.find(
  (c) => c.handle === sectionInstance.handle,
)
// ifm-7.5-review M5: intentional — orphaned section instances (handle not
// present in resolved config) are left untouched on the migration walk.
// The reconciliation path (`reconcileFields` / `reconcileSections` in
// `sectionsDataLayer.ts`) handles their reconciliation separately...
if (!matchingConfig) return sectionInstance
```

The TS-side is robust. The PHP-side may or may not be.

ifm-7.5-2 PHP walker — `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php`:

- `collectSectionInstances($data, $configFields, $scopeHandle)` — walks the config tree and returns matching section instances. Re-verify at runtime: does it `continue` on a handle mismatch, or does it process every instance regardless?
- `writeSectionInstanceAtPath($data, $path, $instance)` — mutates data at a discovered path. Re-verify the path discovery logic.

ifm-6-1 REST handlers — `RestController::handleMigrationsPreview` uses `findAffectedPagesByHandle` for section-scope and `get_posts` for content-type-scope. Then iterates each post via `SectionDescent` (after ifm-7.5-2 rewrote those handlers). Re-verify the iteration code at runtime.

## What you must NOT do

- **Do NOT introduce an "orphan reporting" surface in mass-migration.** The TS-side intentionally silent-skips; PHP must match. Do not surface orphans as a separate UI panel or warning — that's a separate feature (the InactiveFieldsPanel handles UI-level orphan visibility).
- **Do NOT mutate the existing PHPUnit tests' setup data.** Existing tests assume non-orphan scenarios; add new tests with explicit orphan-bearing seeds.
- **Do NOT enumerate "places orphans can live" or path-find-then-loop.** Trust the descent driven by config discriminators (`section-callsites-must-mirror-reconciliations-recursive-descent`, weight 5).

## Validations

`[type-check, lint, test, browser, php-test, build]`. All six. Docker preflight before php-test. Bundle-rebuild before browser.

## Lessons applied

Three lessons prescribed:

- `wp-cross-plugin-hook-contract` (weight 3) — REST endpoints cross free → premium boundary; contract preservation matters if any helper changes
- `playwright-spec-multi-layer-assertion-shape` (weight 4) — Layer 1 (UI/REST) + Layer 2 (response-body readback) BOTH unconditional
- `host-vs-container-path-discipline` (weight 3) — if you add or modify Docker container interactions, verify paths in the container (not just on host)

## Write a process reflection

After completing all implementation work, write `handoffs/process-reflection-generator.md`.

## Output format

Return summary per `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — PHPUnit tests, Playwright assertion choice, any production fix
2. **Files changed**
3. **Deviations** — outcome categorisation (A/B/C), any production fix and its byte-symmetry with TS-side
4. **Lessons applied**
