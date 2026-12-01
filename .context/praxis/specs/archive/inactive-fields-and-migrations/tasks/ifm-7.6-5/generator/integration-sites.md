# Integration sites — ifm-7.6-5

## Files this task touches

**PHPUnit test for SectionDescent**:
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/SectionDescentTest.php` (exists — re-verify at runtime; extend with new test method)
- Test method name: `test_collect_section_instances_silently_skips_orphans` or similar (the `--testdox`-converted sentence should clearly name "orphan" + "skip")

**PHPUnit test for RestController preview handler**:
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` (exists) OR `RestEndpointsDescentTest.php` (exists)
- Test method name: `test_preview_section_scope_excludes_orphan_instances_from_pending_changes` or similar
- Use `remove_all_actions('rest_api_init')` + fresh `WP_REST_Server` setup pattern from ifm-6-1 deviation #1

**Playwright spec** — choose ONE of:
- **Extend `tests/e2e/premium/mass-migration-admin.spec.ts`** — add a `test.describe('orphan instances', ...)` block; spot-check flavour with per-test seed-and-cleanup
- **New spec `tests/e2e/premium/mass-migration-orphan-robustness.spec.ts`** — cleaner separation

Either is acceptable; document choice.

**Optional TS test addition**:
- `src/lib/migrations/migrateSections.test.ts` — extend the existing 9-case corpus with an explicit `test('orphan instance is skipped without error', ...)` if not already covered

**Possible runtime-fix sites (only if outcome B or C)**:
- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` — add `if (!$matchingConfig) continue;` guard before `writeSectionInstanceAtPath` invocation
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — preview handler iteration — add same guard if missing
- `site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php` — IF `findAffectedPagesByHandle` itself returns malformed data on stale-index entries (unlikely; index returns post IDs, not section data — verify at runtime)

**Fixture additions** (if Playwright needs a fresh fixture):
- `tests/e2e/fixtures/post-types/` — possibly a new post type for orphan-bearing scenarios, OR seed orphan data into existing fixtures via WP-CLI at test time
- The cleanest approach is to seed via WP-CLI rather than adding fixture yaml — the orphan handle by definition does NOT exist as a section yaml

## Files NOT to touch

- `src/lib/migrations/migrateSections.ts` — the TS-side intentional-skip pattern is correct; do not modify the existing comment or logic
- `src/lib/migrations/runner.ts` — runner is frozen
- Other Playwright specs — adjacent references only
- The 16 existing parity cases in `parity-cases.json` — load-bearing

## Helpers to reuse

- `parseHiddenInputWrapper(raw)` — for any Layer 2 hidden-input readback (only if the Playwright assertion needs editor-screen confirmation; the mass-migration admin page is the primary surface)
- WP-CLI seed pattern from `tests/e2e/free/migrations-per-page.spec.ts`
- `remove_all_actions('rest_api_init')` setUp pattern from existing PHPUnit tests

## Seeding orphan data via WP-CLI

```bash
docker exec wce_premium_php_cli wp post meta update <id> _wce_data \
  '{"values":{"page_tabs":{"content_tab":{"content":[{"id":"a","handle":"migrations-descent-section","values":{"header":"x"},"lostValues":{}},{"id":"b","handle":"legacy-banner-removed","values":{"old_field":"orphan"},"lostValues":{}}]}}},"lostValues":{}}'
```

Note: there's NO section yaml for `legacy-banner-removed` — that's the orphan. The post-type's `content.sections` array in yaml does NOT include this handle. WP-CLI doesn't validate yaml-vs-stored congruence; it just writes the post meta.

## Section usage index considerations

If the orphan instance was originally indexed (back when its yaml existed), `findAffectedPagesByHandle('legacy-banner-removed')` returns the post. If you query with the CONFIGURED handle (`migrations-descent-section`), the index returns the same post — and the iteration then encounters both instances. That's the realistic test scenario.

If the post wasn't indexed for the orphan handle, the section-scope preview wouldn't find it under that scope; but the iteration STILL encounters both instances when called for the configured handle (because the iteration walks all instances of the post's `_wce_data`, not just instances matching the scope).

The PHPUnit test should bypass the index by directly invoking `collectSectionInstances` with a hand-crafted config + data — no need to populate `wp_wce_section_usage`. The end-to-end Playwright test can populate via `UsageIndexer::index_post` after seeding (per ifm-7-1 deviation #4's wp eval pattern).

## Bundle / Docker preconditions

Standard. Docker preflight before php-test. Bundle rebuild only if `.tsx`/`.ts` changes (unlikely).

## Cross-task hand-off note

ifm-7.6-review (next task) closes the phase. It will read all five task handoffs + handle the phase decision gate.
