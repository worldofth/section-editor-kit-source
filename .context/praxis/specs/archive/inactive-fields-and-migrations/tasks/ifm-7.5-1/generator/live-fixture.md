# Live regression fixture — ifm-7.5-1

The authoritative reproduction document lives at:

`/data/projects/wp-component-editor/.context/praxis/specs/inactive-fields-and-migrations/manual-test-reproduction.md`

Read it in full before designing your Playwright spec. The short version is captured below for quick reference; the file above is the source of truth and includes the user's verbatim symptom reports.

## DO NOT

- DO NOT revert the user's manual edits to `site/web/app/themes/sage/resources/views/blocks/header-5.yaml`. The renamed fields (`heading → header`, `primary_button_text → primary_button_text_2`) and the two migration rules in the `migrations:` block at the bottom of the file are the regression fixture.
- DO NOT delete posts 222 / 224 on the premium docker site (`wp-component-editor.dev.tom-hopkins.com`). Their `_wce_data` payloads carry the pre-rename values needed to exercise the recursive-descent fix.
- DO NOT edit the user's `_wce_data` on those posts directly. If your Playwright test needs an isolated fixture, seed a NEW post via globalSetup; do not touch 222 / 224.

## Quick reference — the descent shape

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

Descent for a `header-5` section instance: `top-level fields → tabs (page_tabs) → tab (content_tab) → sections (content) → section (header-5) → field values`.

Four levels of nesting before the section's own field values are visible. The current top-level migrate at `src/main.tsx:172-182` does NOT descend; that's the bug.

## Section config under test — `header-5.yaml`

After the user's manual edits:

- Fields `heading` and `primary_button_text` have been renamed to `header` and `primary_button_text_2` respectively.
- A `migrations:` block at the bottom of the file declares:

```yaml
migrations:
  - from: heading
    to: header
  - from: primary_button_text
    delete: true
```

These migrations are SUPPOSED to fire at edit-time and consume the orphaned values from `lostValues` (which is where reconciliation puts data whose handle no longer matches the config). Currently they don't fire because the callsite is too narrow.

## Posts holding the live `_wce_data`

- **Post 222** — https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post.php?post=222&action=edit
- **Post 224** — https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post.php?post=224&action=edit

Read the live payloads:

```bash
cd docker/premium-site
docker compose exec -T php-cli wp post meta get 222 _wce_data --allow-root
docker compose exec -T php-cli wp post meta get 224 _wce_data --allow-root
```

The shape is wrapped (`{values, lostValues}` discriminator at the TS side) at the top level; the section instance lives at `page_tabs.content_tab.content[0]` with `handle: 'header-5'` and `values.heading: 'usage 1'` (post 222) / `'usage 2'` (post 224).

## Acceptance criterion for the browser test

With `header-5.yaml` carrying both migrations and posts 222/224 carrying their current `_wce_data`, reloading the post editor for either post MUST clear both inactive fields (`heading` and `primary_button_text`) and migrate the `heading` value into `header`. The InactiveFieldsPanel for that section instance should go empty.

The Playwright spec asserts:

- **Layer 1**: navigate to the post edit URL; wait for the editor to mount; assert the InactiveFieldsPanel inside the header-5 section accordion does NOT render the `heading` or `primary_button_text` entries.
- **Layer 2**: read the HiddenInput textContent (or re-fetch `_wce_data` via `wp post meta get`) and assert `values.header` carries the migrated value AND `lostValues.heading` is absent AND `lostValues.primary_button_text` is absent.

If you choose to seed a Playwright fixture page rather than using posts 222/224, the fixture must use the same `tabs → tab → sections → section` nesting shape. A simpler shape (top-level `sections` without `tabs` wrapping) is insufficient — the bug is specifically about descent through the nesting.

## Why Playwright over component tests for this acceptance

Lesson `playwright-spec-multi-layer-assertion-shape` (weight 4) and `regression-net-layer-2-surfaces-real-production-bugs` (weight 4) both apply. The bug shipped because Phase 7's tests covered the top-level case and didn't exercise nested descent; component-level unit tests can prove the walker recurses, but only Layer 2 readback against real `_wce_data` proves the end-to-end pipeline works.

## Free site vs premium site

The reproduction posts live on the PREMIUM docker site. The recursive descent fix itself ships in the FREE plugin (the editor's main.tsx + sectionsDataLayer.ts are free-plugin source). The premium docker site uses the free editor with the premium plugin extension; the bug reproduces there because that's where the user happened to test.

If you prefer to run the Playwright test against the free docker site, you'll need a free-site equivalent fixture (a post-type config with the same descent shape plus a section config carrying migrations). The free site has its own test fixtures under `tests/e2e/fixtures/`. Whichever site you target, document the choice and the trade-off in your Deviations section.
