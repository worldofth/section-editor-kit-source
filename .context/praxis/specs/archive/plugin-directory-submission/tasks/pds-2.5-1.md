# pds-2.5-1 — Docs-site: classic render default, `sek_render_sections()` and first-run install pages

**Source:** pds-2-review (Phase 2 review), Decision 1 sign-off point "Docs-site notes". This is not a numbered finding; it is a review-fix Task Creation Path item. The human's decision (`tasks/pds-2-review/handoffs/human-decision-result-1.md`):

> **Docs-site notes**: schedule a docs-site task now (review-fix **Task Creation Path** item, run in the nested docs-site repo) covering: `render-pipeline.mdx:60-61` stale `'sage'` default and the now-required `fn () => 'sage'` opt-in; a docs page for the `sek_render_sections()` template tag; a docs page for the first-run install flow; and `docs-site/src/assets/screenshots/manifest.yaml:483`, which still cites the moved `mass-migration-test.blade.php` path. Place it as a fractional task ahead of Phase 3/4 per the reviewer's recommendation. The related open coordination notes (including the L9 re-addressed note) route to it.

**Reviewer analysis** (`reviews/phase-2-review.md`, Sign-off points → Docs-site notes): `render-pipeline.mdx` still says the render-mode default is `'sage'`. After pds-2-2 the default is `'classic'` and only the literal `'sage'` selects Blade, so a Sage-theme developer following the page will not add the now-required `fn () => 'sage'` opt-in and will get error divs. It is "actively wrong for an existing audience, not merely incomplete". The `sek_render_sections()` template tag and the first-run install have no docs page.

**Coordination notes routed here** (all `→ docs-site`; this task's documentation step flips them to `(closed: pds-2.5-1)` in place):

- `progress/session-009.md:72` `[pds-2-2 → docs-site]` render-pipeline.mdx:60-61 stale default.
- `progress/session-009.md:74` `[pds-2-2 → docs-site]` manifest.yaml:483 stale fixture path.
- `progress/session-009.md:76` `[pds-2-2 → docs-site]` `sek_render_sections()` template-tag docs page (re-addressed from pds-2-3 by pds-2-review L9).
- `progress/session-012.md:72` `[pds-2-5 → docs-site]` first-run install docs page.

**Behaviour to document is the post-review-fix behaviour.** The pds-2-review review-fix changed the first-run install after the reviewer's notes were written: the blocked screen shows only the blockers and manual setup; every screen names the theme the files go into (the parent under a child theme); the optional `page.php` edit is not offered when a child theme has its own `page.php`; `uninstall()` restores `page.php` only from an intact backup; the starter hero CTA reads "See how it works" and links to the features section. The live code is the authority.

**Files to examine:** `site/web/app/plugins/section-editor-kit/includes/{SectionRenderer.php (renderMode), SectionRenderService.php (renderPage() docblock), helpers.php (sek_render_sections()), StarterInstaller.php, AdminPages.php (starter screen), DemoContentHandler.php (starter handlers and notices), Strings.php (starter* keys)}`, `site/web/app/plugins/section-editor-kit/starter/**`, `site/web/app/themes/{starterkit,sage}/app/filters.php` (the `sek/render_mode` opt-in), `.context/praxis/diagrams/architecture/first-run-install-flow.md`, and in the nested repo `docs-site/src/content/docs/defining-sections/render-pipeline.mdx`, `docs-site/astro.config.mjs` (sidebar), `docs-site/src/assets/screenshots/manifest.yaml`.

**Patterns to follow:** `templates/generator/product-docs-content.md` (truthfulness against live source; prose-only conventions; voice authority). Sibling pages in `docs-site/src/content/docs/defining-sections/` and `getting-started/` for register and depth.

**Out of scope:** any plugin or theme code change; screenshots (prose-only, deferred wiring carried as a token); the marketing site; the readme (Phase 4).
