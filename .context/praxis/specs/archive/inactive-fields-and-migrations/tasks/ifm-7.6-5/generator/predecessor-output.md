# Predecessor output briefing — ifm-7.6-5

## ifm-7.5-1 — TS walker intentional-skip

`src/lib/migrations/migrateSections.ts` `migrateFieldsLevel` function, in the `sections` field-type branch (re-verify at runtime):

```typescript
const migratedSections = sections.map((sectionInstance) => {
  const matchingConfig = resolvedSections.find(
    (c) => c.handle === sectionInstance.handle,
  )
  // ifm-7.5-review M5: intentional — orphaned section instances (handle not
  // present in resolved config) are left untouched on the migration walk.
  // The reconciliation path (`reconcileFields` / `reconcileSections` in
  // `sectionsDataLayer.ts`) handles their reconciliation separately (the
  // reconciler is responsible for shape repair; this walker is responsible
  // only for applying section-level migrations on configured instances).
  // The two responsibilities are split rather than merged so the migration
  // walker stays a pure transform over recognised instances.
  if (!matchingConfig) return sectionInstance
  // ... migrate this instance
})
```

Key property: TS walker calls `.map()` over ALL stored instances, returning original reference for orphans. The result array length equals input length, but orphans are untouched. Orphans never reach `migrateSectionInstance` (which would have invoked the runner).

## ifm-7.5-2 — PHP walker

`site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php`. Public surface (re-verify at runtime):

- `collectSectionInstances($data, $configFields, $scopeHandle)` returns `array` of section instances with `{id, handle, templatePath, values, lostValues, path}`
- `writeSectionInstanceAtPath($data, $path, $instance)` writes migrated instance back

**Open question** (this is what ifm-7.6-5 verifies): does `collectSectionInstances` iterate ALL stored instances and skip orphans (returning only matched-handle instances), or does it iterate config sections and dereference into stored data (skipping config-known but not-stored sections, but also skipping orphans by exclusion)? The two approaches behave the same for orphans but differ for missing-from-stored scenarios. Re-read the source at runtime to determine.

If PHP's iteration matches TS's `.map()` shape, then orphans pass through silently as TS-side does. If PHP's iteration uses a different traversal (e.g., iterating config first, then stored, then a hybrid), the orphan behaviour may diverge.

## ifm-6-1 — REST preview handler

`RestController::handleMigrationsPreview` for `section` scope:

- Look up posts via `GlobalSectionsRepository::findAffectedPagesByHandle($handle)` — returns posts that have at least one instance of the section (per the section-usage index)
- For each post, load `_wce_data`, build `PendingChange[]` for each section instance via `SectionDescent::collectSectionInstances` (after ifm-7.5-2's rewrite) — only instances matching the scope handle

So the section-scope flow naturally filters to the scoped handle; orphans of OTHER handles never enter the iteration. But what if the post's `_wce_data` carries an instance with the SCOPED handle and the section is then removed from config? Then `findAffectedPagesByHandle` returns the post (the section-usage index still has the entry), and the iteration enters `collectSectionInstances` looking for sections of that handle. The robustness question is whether the resolved config tree HAS that handle (because if the section was removed from theme yaml, the config tree won't include it).

This is the brittle path: post has stored instance + index has index entry, but resolved config has no matching section → `collectSectionInstances` may produce no results, or may produce results with empty/null fields, or may crash.

## Section usage index

`site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php` `findAffectedPagesByHandle($handle)` returns posts that have the section instance recorded in `wp_wce_section_usage` table. The table is populated by `UsageIndexer::index_post` — re-verify at runtime. Index entries can become stale if the index isn't refreshed after config changes; the mass-migration admin has a "Rebuild index" button (FR-10).

Stale index entries are PART of the orphan scenario: the index says "this post uses section X" but the resolved config has no section X. The robustness test should cover this case.

## Cross-source byte-symmetry obligation

The TS walker has the intentional-skip pattern. The PHP walker MUST match, otherwise the React reconcile and mass-migration REST surface different pending-change sets for the same `_wce_data` + same config. That divergence is `cross-source-schema-parity` (weight 5) finding.

For ifm-7.6-5 the symmetric pattern is:
- TS: `if (!matchingConfig) return sectionInstance` (silent skip in `.map()`)
- PHP: `if (!$matchingConfig) continue;` (silent skip in `foreach`) — re-verify this pattern is present at runtime

If PHP uses a different pattern (e.g., `if (!$matchingConfig) { $errors[] = ...; }`), that's the divergence.

## Bundle / Docker / Container preconditions

- Docker preflight `make up && make isAccessible` before PHP tests
- `wce_premium_php_cli` container for WP-CLI seeding
- Bundle rebuild only required if `.tsx`/`.ts` source changes (unlikely for ifm-7.6-5; PHP-side is the primary target)
