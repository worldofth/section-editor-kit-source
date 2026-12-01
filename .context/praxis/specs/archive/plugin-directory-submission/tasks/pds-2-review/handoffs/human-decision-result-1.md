# Human Decision — pds-2-review (Phase 2: First-run install)

Recorded by the orchestrator from the main-thread transcript (2026-10-05).

Human responses (verbatim):

> code fix all
> lessons and templates approve

Follow-up on the four sign-off points (orchestrator proposed a set, mostly the reviewer's recommendations; human reply verbatim):

> sure sounds good

## Decision 1: Code Findings

decision: REQUEST_CHANGES
scope: fix all — M1, L1, L2, L3, L4, L5, L6, L7, L8, L9 (every severity, including Low)

Session-012 coordination tokens at `session-012.md:74-76` flip to `(closed: phase-2-review)` as L1–L3 land.

### Sign-off points (human-confirmed)

- **A4 aesthetic**: ship, with a restyle review-fix item in the starter templates only (scoped `sek-starter-` CSS / starter section files):
  - the hero CTA "Open the editor" links to `#sek-features`, so label and target disagree. Make them agree. Fix the label or the target in the starter fixture/template; prefer a truthful label for a front-end visitor.
  - trim the hero's heavy desktop padding (112px top/bottom on top of the theme's own spacing).
  - use the theme's font stack (`inherit`) instead of `system-ui`.
- **A3 / page.php path**: keep the optional, opt-in `page.php` edit for submission; A3 is validated at the wp.org review (pds-6-3); a template-only fallback stays ready (`refactors-replace` removal of the offer from `StarterInstaller::plan()`) if wp.org objects.
- **Child themes**: accept installing into the parent theme dir (matches the bootstrap `ConfigLoader`), together with the L2 naming fix. Additionally, a review-fix code item: **do not offer the `page.php` edit when the active theme is a child theme that has its own `page.php`** (the edit reads the parent's `page.php` and would have no effect). Add a test.
- **Docs-site notes**: schedule a docs-site task now (review-fix **Task Creation Path** item, run in the nested docs-site repo) covering: `render-pipeline.mdx:60-61` stale `'sage'` default and the now-required `fn () => 'sage'` opt-in; a docs page for the `sek_render_sections()` template tag; a docs page for the first-run install flow; and `docs-site/src/assets/screenshots/manifest.yaml:483`, which still cites the moved `mass-migration-test.blade.php` path. Place it as a fractional task ahead of Phase 3/4 per the reviewer's recommendation. The related open coordination notes (including the L9 re-addressed note) route to it.

## Decision 2: Lessons

decision: Approve all (Section 2 Suggested Actions 1–4; item 5 is routed to Section 3 Recommendation 6, not a lesson; item 6 weights as the reviewer proposed)

1. Sharpen `prefer-escaping-fix-over-annotation` (or `phpcs-ignore-on-the-reported-line`) with a reason-audit clause — Approve
2. Sharpen `section-callsites-must-mirror-reconciliations-recursive-descent` with the narrower-visited-set facet — Approve
3. New platform lesson / WordPress note: `wp_insert_post`'s `page_template` argument rejects not-yet-listed templates; set `_wp_page_template` via `update_post_meta` — Approve
4. Sharpen `mirror-canonical-persistence-write-not-post-coupled-saver`: cite the mirrored write by identifier, not line number — Approve
5. (Routed to Section 3 Recommendation 6.) Approve
6. Weights as proposed — Approve

## Decision 3: Template Catalogue

decision: Approve all (Section 3 Recommendations 1–7)

## Routing

next_step: review-fix
