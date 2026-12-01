# Manual-test reproduction — Phase 7.5 origin context

Captured 2026-05-18 by the human during Phase 7 review manual testing on the premium docker site. This file documents the live setup that surfaced MT-1..MT-5, and is the canonical reproduction source for ifm-7.5-1 and ifm-7.5-2 in particular. Phase 7.5 task prompts (authored by create-next-task) should pull from this file rather than re-deriving the reproduction.

The user explicitly left `header-5.yaml` and posts 222 / 224 in their manual-test state so that Phase 7.5 generators can validate against them. DO NOT revert the user's manual edits during Phase 7.5 implementation work — they are the live regression fixture until the recursive-descent fix lands and is validated against them.

## Site & post-type shape

Premium docker site, post-type config at [site/web/app/themes/sage/config/post-types/main.yaml](site/web/app/themes/sage/config/post-types/main.yaml):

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
              - tabs_container
              - cta
              - showcase
              - header-5
              - cta-1
              - content-22
              - feature-layout-3
              - kitchen-sink
              - kitchen-sink-arc-b
      - label: Settings
        handle: settings_tab
        ...
```

So the descent through `reconcileFields` for any section instance is:

```
top-level fields[]
  → tabs field "page_tabs"
    → tab "content_tab"
      → sections field "content"
        → section instance (e.g. handle "header-5")
          → field values (heading, description, primary_button_text, ...)
```

Four levels of nesting (`tabs → tab → sections → section`) before the section's own field values become visible. The migration callsite needs to reach that fourth level via the same recursive walk reconcileFields uses.

## Section config under test

[site/web/app/themes/sage/resources/views/blocks/header-5.yaml](site/web/app/themes/sage/resources/views/blocks/header-5.yaml) — the user modified this during manual testing. As of HEAD it carries:

- Field rename: `heading` → `header` (label "Heading" → "Header"). This is the source of inactive-field accumulation when migration fails to run.
- Field rename: `primary_button_text` → `primary_button_text_2`. Source of a second inactive field.
- Two migration rules at the bottom of the file:

```yaml
migrations:
  - from: heading
    to: header
  - from: primary_button_text
    delete: true
```

A move rule (heading → header) and a delete rule (primary_button_text).

## Posts holding live `_wce_data`

Two posts seeded in the premium docker site, both reachable via `wp-admin`:

- **Post 222** — https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post.php?post=222&action=edit
- **Post 224** — https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post.php?post=224&action=edit

Both posts carry an identical `_wce_data` shape (only the section instance id and the `heading` string differ). Snapshot captured 2026-05-18:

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
          "values": {
            "heading": "usage 1",
            "description": "",
            "primary_button_text": "label",
            "primary_button_url": "",
            "secondary_button_text": "label",
            "secondary_button_url": "",
            "background_image": null
          },
          "order": 0
        }
      ]
    },
    "settings_tab": {
      "bg_color": ""
    }
  }
}
```

Post 224's section id is `9ba40293-7220-4648-9e61-8714d5719b3c` and its heading is `"usage 2"`; everything else is identical.

To re-read the live payloads:

```bash
cd docker/premium-site
docker compose exec -T php-cli wp post meta get 222 _wce_data --allow-root
docker compose exec -T php-cli wp post meta get 224 _wce_data --allow-root
```

## What the user observed (canonical bug reports)

The user opened each post in the editor and ran the mass-migration admin page in parallel. Manual reports verbatim:

> i have a migration for heading to header, it's not working within the page edit, i still see the inactive field, i also added one to delete the old value of primary_button_text it's also not working.
>
> I also tried to load up mass migration and use these migrations to test there as well, but when i enter in the section handle header-5 it says there are no migrations.

**Symptom 1** (edit-time, TS side): the inactive-fields panel keeps showing `heading` and `primary_button_text` even though `header-5.yaml` declares the migrations that should consume them. Expected behaviour: after mount, the move rule rewrites `heading` → `header` and the delete rule clears `primary_button_text`; both lostValues disappear; the panel goes empty.

**Symptom 2** (mass-migration, PHP side): entering `header-5` into the mass-migration page handle field returns "no migrations". Expected behaviour: a PendingChange row per post (222 and 224) for the move rule, plus deletion entries for the delete rule.

## Root cause

Both symptoms have the same root cause: the migration callsite (`src/main.tsx:177` on the TS side, `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:1352` on the PHP side) does NOT mirror reconcileFields' recursive descent. They read top-level `data.sections` / `config.migrations` only and never descend into the `tabs → tab → sections → section` nesting that `main.yaml` defines.

Architectural constraint for the fix (load-bearing, captured as a weight-5 lesson):

- Lesson: [section-callsites-must-mirror-reconciliations-recursive-descent](../../lessons/section-callsites-must-mirror-reconciliations-recursive-descent.md)
- Rule: do NOT enumerate "places sections can live" or path-find-then-loop. The descent must be driven by the same config discriminators (`sections` / `children` / `tabs`) that `reconcileFields` uses.

## How Phase 7.5 tasks should use this file

- **ifm-7.5-1 (TS edit-time recursive migration application)** — Reference this file in the generator's static context. The reproduction shape above is the primary acceptance criterion: with `header-5.yaml` carrying both migrations and posts 222 / 224 carrying their current `_wce_data`, reloading the post editor MUST clear both inactive fields. Test corpus for the unit / vitest layer should include the `tabs → tab → sections → section` descent; the browser test should open one of the two live posts (or seed an equivalent via a Playwright fixture) and assert the inactive-fields panel goes empty after migration runs.

- **ifm-7.5-2 (PHP mass-migration recursive descent)** — Same. The PHPUnit corpus must include the same nesting shape so the PHP side never reads `data.sections` at the top level for a real fields-based page-type config. The browser-validation gate is the mass-migration page returning two pending changes (one per post) for handle `header-5` — not "no migrations".

- **Other 7.5 tasks** — Less load-bearing for them, but the dropdown task (ifm-7.5-3) gets its content surface from whatever the corrected mass-migration endpoint returns, so it should verify it surfaces section handles drawn from the same descent.

## DO NOT

- Do NOT revert the user's manual `header-5.yaml` edits during Phase 7.5 implementation. They are the live regression fixture.
- Do NOT delete posts 222 / 224 from the docker site during cleanup.
- Do NOT add path-and-loop walkers that re-derive nesting; the recursive descent shape is non-negotiable per the weight-5 lesson.
