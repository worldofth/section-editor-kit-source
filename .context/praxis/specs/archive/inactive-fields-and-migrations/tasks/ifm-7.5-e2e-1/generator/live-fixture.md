# Live Fixture — DO NOT MUTATE

This task explicitly avoids the live regression anchor that ifm-7.5-1 / ifm-7.5-2 validated against. The reasons live here so the generator does not have to re-derive them.

## The anchor

- **Posts 222 and 224** on the premium docker site (URL: `wp-component-editor.dev.tom-hopkins.com`).
- Each post carries a `header-5` section instance, nested at `page_tabs.content_tab.content[0]` in the resolved post-type config (`site/web/app/themes/sage/config/post-types/main.yaml`).
- `header-5` section config (`site/web/app/themes/sage/resources/views/blocks/header-5.yaml`) declares two migrations:
  - `heading` → `header` (rename)
  - `primary_button_text` → `delete`
- The posts carry pre-migration `_wce_data` keys (`heading`, `primary_button_text`) so the migrations actually fire on load.

The full reproduction is in `.context/praxis/specs/inactive-fields-and-migrations/manual-test-reproduction.md`. Read it for context, not as a target.

## Why the spec uses seeded fixtures instead

Two reasons:

1. **The anchor is the manual-test regression target.** It is the user's hand-curated reproduction. Phase 7.5's MT-4 fix landed because the user reported the symptom on these posts. Future manual tests against MT-4 also rely on these posts. Any automated test that runs the editor's save path against post 222 or 224 risks mutating `_wce_data` in ways that invalidate the manual-test reproduction. The `fixture-isolation-for-round-trip-tests` lesson (weight 2) is the formal precedent.

2. **The earlier carve-out tried live posts and failed.** ifm-7.5-1 iter-1 attempted to use live post 222 directly. Failed because `WCE_E2E_FIXTURES=1` redirects `ConfigLoader` to `tests/e2e/fixtures/`, and `tests/e2e/fixtures/post-types/page.yaml` doesn't exist — MetaBox rendered the no-config empty state. Iter-2 navigated to the live post on the live site (env var unset). Same outcome — fixture isolation was still active in the Playwright dispatch context. The lesson: **the Playwright dispatch always runs under `WCE_E2E_FIXTURES=1`, so the spec must operate inside that fixture topology**. Live posts cannot work without configuration churn.

## Do NOT

- Do NOT navigate to `post.php?post=222` or `post.php?post=224` from this spec.
- Do NOT modify `site/web/app/themes/sage/resources/views/blocks/header-5.yaml`.
- Do NOT modify `site/web/app/themes/sage/config/post-types/main.yaml`.
- Do NOT run `wp post delete` against any post ID under 1000 (a defensive guard — production-IDs are in that range).
- Do NOT clear the `wp_wce_section_usage` table (the manual reproduction depends on rows being present).

## Do

- Seed posts via `wp post create --post_type=<seeded-fixture-post-type> --post_status=publish --porcelain` and capture the returned ID.
- Insert usage-index rows for seeded posts via `wp eval` with the row schema documented in `predecessor-output.md`.
- Place test section fixtures under `tests/e2e/fixtures/sections/` and test post-type fixtures under `tests/e2e/fixtures/post-types/`.
- Delete seeded posts in `afterAll` via `wp post delete <id> --force`. Delete usage-index rows in `afterAll` via `wp eval $wpdb->delete(...)` against `wp_wce_section_usage`.
- After the spec passes, `git status site/web/app/` MUST be clean and `git diff site/web/app/` MUST be empty.

If you find yourself wanting to read the live posts' `_wce_data` to inspect the migration behaviour, use `agent-browser` against the live site OUTSIDE the spec — not from within it.
