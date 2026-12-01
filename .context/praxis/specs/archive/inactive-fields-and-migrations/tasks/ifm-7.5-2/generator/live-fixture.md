# Live regression fixture — ifm-7.5-2

The authoritative reproduction document lives at:

`/data/projects/wp-component-editor/.context/praxis/specs/inactive-fields-and-migrations/manual-test-reproduction.md`

Read it in full before designing your PHPUnit integration tests. The short version is captured below for quick reference.

## DO NOT

- DO NOT revert the user's manual edits to `site/web/app/themes/sage/resources/views/blocks/header-5.yaml`.
- DO NOT delete posts 222 / 224 on the premium docker site.
- DO NOT edit the `_wce_data` of those posts directly. If your PHPUnit test needs an isolated fixture, seed a new post via the test setup (`wp_insert_post` + `update_post_meta`); do not mutate 222 / 224.

## The descent shape

Premium docker site post-type config (`site/web/app/themes/sage/config/post-types/main.yaml`):

```yaml
fields:
  - label: Page Layout
    handle: page_tabs
    type: tabs
    fields:
      - label: Content
        handle: content_tab
        type: tab
        fields:
          - label: Page Sections
            handle: content
            type: sections
            sections:
              - hero
              - header-5
              # ... other section handles
```

After ConfigLoader's `resolveField` recursion, the `content` field's `sections` array has the FULL section configs (not string handles), each carrying its own `fields` and `migrations`.

## The `_wce_data` shape posts 222 / 224 carry

```json
{
  "page_tabs": {
    "__kind": "tabs",
    "content_tab": {
      "content": [
        {
          "id": "1eda249c-21bd-4ac5-8487-9b1ecd9da267",
          "handle": "header-5",
          "templatePath": "blocks.header-5",
          "values": { "heading": "usage 1", "primary_button_text": "label", /* ... */ },
          "order": 0
        }
      ]
    }
  }
}
```

Note the absence of `lostValues` at the section-instance level in this snapshot — that's because reconciliation has not yet moved `heading` to `lostValues` (it would in normal edit-time flow if the section config's fields no longer have `heading`; the user's manual edit renamed `heading → header` in header-5.yaml, so on next page load the reconciler would put `heading: 'usage 1'` into the section's `lostValues`, and that's what the edit-time migration would consume).

For mass-migration, the operator runs against the stored data directly — `_wce_data` reflects what's on disk. The PHP walker reads the section's `values` (and `lostValues` if present) at the descent location and runs the migration.

## Section config — `header-5.yaml` after user's manual edits

- Field rename: `heading` → `header` (label "Heading" → "Header").
- Field rename: `primary_button_text` → `primary_button_text_2`.
- Migrations block at the bottom:

```yaml
migrations:
  - from: heading
    to: header
  - from: primary_button_text
    delete: true
```

When the mass-migration page is given handle `header-5`:

- `resolveScopeResources('section', 'header-5')` resolves the section config (with its `migrations` array) AND the post list via `findAffectedPagesByHandle('header-5')` (which returns posts 222 and 224, both indexed against `header-5`).
- The descent walker then visits each post, walks the resolved post-type config tree, finds every section instance with handle `header-5`, and invokes the runner against `(instance.values, instance.lostValues, sectionConfig.fields, sectionConfig.migrations)`.
- For each successful rule, a PendingChange is emitted with the section's `id`, `templatePath`, and `proposedValues`.

## Acceptance criterion for the PHPUnit integration test

Add at least one PHPUnit integration test that:

1. Seeds a fresh post with `_wce_data` mirroring the live shape (tabs → tab → sections nesting; one `header-5` section instance carrying `values.heading = 'test-value'` and `lostValues` either empty or matching the live shape).
2. Configures the post-type config with the same `page_tabs → content_tab → content` structure pointing at a stub section config that carries the same two migration rules as `header-5.yaml`.
3. Invokes `handleMigrationsPreview` with `?section=header-5`.
4. Asserts the response contains a PendingChange for the move rule (`heading → header`) AND a PendingChange for the delete rule (`primary_button_text`).
5. Asserts each PendingChange has the correct `sectionId`, `templatePath`, `pathFrom`, `pathTo`/omitted, and `proposedValues`.
6. Then invokes `handleMigrationsApply` with the same post + the move rule. Asserts the write-back lands at the section-instance depth (`page_tabs.content_tab.content[0].values.header`), not at the top level.

If the test setup is intractable inside PHPUnit (the WP test harness has known limits with tabs-wrapped meta), fall back to a more focused unit test that constructs a stub config tree + `_wce_data` array, invokes your descent walker directly, and asserts it visits the section instance at depth and invokes the runner. Document the trade-off in your handoff.

## Mass migration page acceptance — operator-facing

The Mass Migration admin page calls `GET /wce/v1/migrations/preview?section=header-5` on the premium docker site. After your fix:

- The page should return PendingChanges for both rules across both posts (222 and 224).
- Operator-visible: the page no longer says "no migrations" for handle `header-5`; instead it shows 2 rows (or 4, depending on per-rule vs per-post grouping — read the existing UI behaviour from `MassMigrationPendingChangeList.tsx`).

A Playwright spec covering this is not in scope for this task — Playwright lives on the TS side and the browser acceptance for the fix can be verified once both ifm-7.5-1 (TS edit-time) and ifm-7.5-2 (this task) land, via ifm-7.5-review's manual-test sweep or a follow-up if needed. Your PHPUnit integration test is the load-bearing acceptance signal for this task.

## Why the runner contract stays unchanged

The runner correctly transforms `(values, lostValues, fieldConfigs, migrations)`. The bug is purely callsite — WHERE we find sections to feed into the runner. parity-cases.json continues to pin the runner contract across TS/PHP byte-for-byte; if you touch the runner you break parity and the test suite catches it. Don't.
