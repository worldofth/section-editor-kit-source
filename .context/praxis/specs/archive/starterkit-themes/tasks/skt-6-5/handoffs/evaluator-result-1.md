# Evaluator Result: skt-6-5

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  lint_config: passed
  browser: passed
  overall: passed

`validations` array confirmed as `[lint-config, browser]` at `.context/praxis/specs/starterkit-themes/tasks/index.yaml` (skt-6-5 entry, line 594). `lessons` array is `[cross-source-schema-parity]`. Conditional plugin regression gate: skipped, explicitly — the generator's Deviations record `None`, and independently confirmed via `git status --porcelain` that only the eight new files under `site/web/app/themes/fieldwork-classic/blocks/` (`related-articles.{php,yaml}`, `find-us.{php,yaml}`, `callout.{php,yaml}`, `cta.{php,yaml}`) plus the modified `public/css/app.css` changed (and this task's own handoff bookkeeping); no `.php` under `site/web/app/plugins/...` and no `.ts`/`.tsx` file was touched. This is the common "pure template port" case — `php-test`/type-check/lint/test/build were correctly not run.

## Phase 1 — Mechanical

**lint-config** (`npm run lint:config`): re-ran independently (not just trusted the generator's claim).

```
# site/web/app/themes/fieldwork-classic/blocks
✓ callout.yaml
✓ cta.yaml
✓ event.yaml
✓ faq.yaml
✓ feature-highlights.yaml
✓ find-us.yaml
✓ hero.yaml
✓ job-listing.yaml
✓ pricing.yaml
✓ related-articles.yaml
✓ showreel.yaml
✓ team.yaml
✓ testimonial.yaml

37 files checked, 37 passed, 0 failed
...
5 files checked, 5 passed, 0 failed
```

Exit 0. Confirmed via `package.json`'s `lint:config` script and skt-6-1's handoff (deviation: "`package.json` `lint:config` glob extension", `pre_approved: true`) that the root block-schema glob was extended with an explicit positional directory for `fieldwork-classic/blocks` — this is not a coverage-gap carry-forward; the four new YAMLs (`related-articles.yaml`, `find-us.yaml`, `callout.yaml`, `cta.yaml`) are genuinely gated by the wired CI command, and the output above shows all thirteen fieldwork-classic YAMLs (nine from skt-6-2/6-3/6-4, four new here) passing schema validation.

Also `diff`'d all four new `.yaml` files against their Sage twins (`site/web/app/themes/fieldwork/resources/views/blocks/{related-articles,find-us,callout,cta}.yaml`) directly: `related-articles.yaml` and `find-us.yaml` are byte-identical; `callout.yaml` and `cta.yaml` differ only in the `description:` prose (correctly updated to name `fieldwork-classic`/"ConfigLoader only discovers sections in the active theme" instead of `fieldwork`) — field structure, handles, types, and options are otherwise identical.

**CSS-rebuild verification (independent of the generator's claim).** Wrote a small Python matcher (CSS-escape-aware, same method as the generator's) that extracts every unique literal `class="..."` token from the four new `.php` files and checks each against the rebuilt `public/css/app.css`: **63/63 tokens present, 0 missing** — reproduces the generator's claimed count exactly, independently derived. The one non-utility token in the set, `sek-static-map` (a plain marker class on the map card, carrying no Tailwind utility styling itself — the visual styling comes from its sibling utility classes `flex items-center gap-3 rounded-lg border...`), correctly has no compiled selector and is not a coverage gap. `ls -la --full-time` confirms `app.css`'s mtime (13:34) postdates all four new `.php` files (13:32–13:33), i.e. the committed CSS was genuinely rebuilt after the templates were authored, not stale.

**PHP lint** (`php -l`, all four new files, inside `sek_free_php_cli`): all clean, zero syntax errors — reproduced independently.

## Phase 2 — Browser (agent-browser)

Free site (`config/commands.json` → `wordpress.free`). `make up SITE=free` → containers up; `make isAccessible SITE=free` → HTTP 200. Pre-task theme state: `sage` active, post 5 `_sek_data` unset (confirmed via `wp theme list` before starting). Reconstructed the `_sek_data` envelope independently from the vocabulary doc (`fieldwork-vocabulary.md` sections 10–12) in the `{page_tabs:{content_tab:{content:[{id,handle,templatePath,values}]}}}` shape, passed as a plain JSON string via `docker cp` + `wp eval` (`update_post_meta`) — not `--format=json`, per the documented gotcha. Activated `fieldwork-classic`.

**No PHP fatal / no blank compound fields — passed.** `curl`'d the live front-end page (`?page_id=5`, following the 301→home redirect): HTTP 200, case-insensitive grep for `fatal error|warning|deprecated|notice` against the response body returned zero matches.

**related-articles' four relational fields render — passed, none blank.** All three teaser cards rendered with post titles ("Why we split concerns by section", "Config that lives in git", "Nothing gets lost on handover") and hrefs (`post-object`); "BY SAM ELLERY" byline on every card (`user`); Architecture/Roots/Handover tag row (`taxonomy`, multiple); "More reading →" link with the menu's `name` (`menu`, `href="#"`, never a `.url` read). No blank on any of the four relational fields — confirmed both via full-page curl text-extraction and via the editor preview iframe screenshot.

**find-us renders the map statically, zero Google Maps JS/key — passed (A4).** Grepped the render path (`find-us.php`) and `sek_static_map()` (`inc/helpers.php`) for `googleapis`/`google.maps`/an API-key read: zero matches (the two `googleapis` hits in the full page are `fonts.googleapis.com` webfont preconnects, unrelated to Maps). Live render: `sek-static-map` card present with `51.4545, -2.5879` coordinates and the `Unit 4, Bench Works, Bristol BS1` address, rendered as **a single line** (no hardcoded `<br/>` — confirmed by reading the template: only `sek_text($address['formatted'] ?? '')` is emitted, no split). No network capture tooling was needed to confirm "no `maps.googleapis.com` request" since the helper itself contains no `<script>`/fetch/URL construction at all — a static-string grep is a stronger guarantee than a runtime network-log check here.

**callout holds the A8 three-field set, embedded cta renders, shortcode expands — passed.** `rg -n -i 'global-section' fieldwork-classic/blocks/callout.{yaml,php}` → the only hits are documentation prose explicitly noting the field's exclusion (`callout.php:4`, `callout.yaml:6` description), zero `type: global-section` field declarations. Live: the "Start a project with us." heading + "Tell us what you are building and we will come back with a plan." description rendered correctly, sourced from `embeddedCta[0].values` (not a top-level `$data['heading']` — verified by reading the template's `$ctaInstance['values']` access chain); "Start a project" button linking to `/contact`; the unregistered `sek_newsletter_signup` shortcode's raw-tag fallback text rendered verbatim, confirming skt-1-3's documented unregistered-shortcode fallback held in the classic dialect too.

**Parity with the Sage rendering — passed.** Switched the active theme to `fieldwork` (Sage) with the identical `_sek_data` still in place and re-rendered the same URL: HTTP 200. Text-extraction diff (tags stripped) of each section's content slice against the classic render: **related-articles and find-us are byte-identical** (automated `MATCH`). The **callout** slice initially diffed as `DIFF`, but manual inspection isolated the divergence entirely to the differing site-footer markup used as the end-marker for the extraction window (classic: `© 2026 SEK Free`; Sage: WP-core Archives/Categories widget) — the callout section's own text (`Start a project with us.` through the raw shortcode fallback) is identical up to that point in both extracted strings. This reproduces and confirms the generator's own documented finding about the false-`DIFF` cause.

**`$sekAttr` (`data-section-id`) in preview — passed.** Logged into wp-admin (`wp-login-flow`), opened `post.php?post=5&action=edit`. `agent-browser eval` against the preview iframe's `contentDocument` (excluding the wysiwyg iframe): `data-section-id` count = 3 (one per top-level section instance — related-articles, find-us, callout; `cta.php` correctly never renders as its own top-level section, since `callout.php` reads `$instance['values']` directly rather than invoking the `cta` template — confirmed by reading `callout.php`'s access chain), with `hasFatal: false` / `hasWarning: false`, `sectionsWrapper: true` (`data-sek-sections` present), `bodyClass` containing `wp-theme-fieldwork-classic`, `hasCalloutText: true`, `hasNewsletterFallback: true`, `hasFindUsMap: true` (`sek-static-map` class present), `hasGoogleMaps: false`, `relatedArticlesTags: true`, `findUsAddress: true`. The front-end curl render (above) correctly has zero `data-section-id` occurrences — `$sekAttr` is populated only in preview context (`SEK\SectionRenderer::isPreviewContext()`, `inc/render.php:84-88`), a pre-existing plugin-wide contract, not new to or broken by this task.

**Callout→cta embed reachability — passed, the phase's explicitly-flagged plausible-bug surface.** Expanded the Callout accordion in the editor: a "Call to Action" nested accordion shows the pre-seeded embedded instance as editable, **and an "Add Call to Action" button is present and enabled** — direct confirmation that `resolveSections(config.sections, sectionLists)` returned a non-empty `availableSections` for the `sections: [cta]` restriction (i.e. `AddComponentButton.tsx` did not return `null`). This is the live test of the one defect surface the Sage kit hit in skt-5-6 iteration 1 (cross-theme `sections:` restriction resolving to `[]`); it held clean here because `cta.yaml`/`cta.php` were authored theme-local from the outset.

Screenshots (all under `<task-folder>/handoffs/screenshots/`):
- `checkpoint-01-editor.png` — editor Content tab (Related Articles, Find Us, Callout listed) + preview iframe rendering "MORE READING / From the studio / More reading →" and the first two teaser cards.
- `checkpoint-02-callout-preview.png` — Callout accordion expanded: "Call to Action" nested accordion, enabled "Add Call to Action" button, Newsletter Form fields (tag, `source=fieldwork-showcase` attribute, inner content), Primary Link fields (`Start a project` / `/contact`).
- `checkpoint-04-findus-callout.png` — preview iframe scrolled: third teaser card + tag row (Architecture/Roots/Handover), Find Us heading/address/mailto/phone.
- `checkpoint-05-map-callout.png` — preview iframe scrolled further: static map card (pin icon, address, `51.4545, -2.5879` coordinates, no Google Maps JS) and the callout dark band ("Start a project with us." + description).

Cleanup performed: `wp post meta delete 5 _sek_data` (confirmed), theme switched back to `sage` (confirmed via `wp theme list`), agent-browser session closed, `make down SITE=free`. `git status --porcelain` after the session shows only the generator's eight new theme files plus the modified `app.css` and this task's own handoff/screenshot bookkeeping — no source file was modified by the evaluator.

browser_checkpoints:
  - description: "Editor content tab + preview iframe (post.php?post=5&action=edit) — Related Articles/Find Us/Callout sections listed, first teaser cards rendering visible in iframe"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-6-5/handoffs/screenshots/checkpoint-01-editor.png"
  - description: "Callout accordion expanded — embedded Call to Action nested accordion, enabled Add Call to Action button (embed-reachability confirmation), Newsletter Form + Primary Link fields"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-6-5/handoffs/screenshots/checkpoint-02-callout-preview.png"
  - description: "Preview iframe scrolled — third teaser card, tag row, Find Us address/mailto/phone all render"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-6-5/handoffs/screenshots/checkpoint-04-findus-callout.png"
  - description: "Preview iframe scrolled further — static map card (no Google Maps JS) and callout dark band both render"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-6-5/handoffs/screenshots/checkpoint-05-map-callout.png"

## Phase 3 — Qualitative review

- **Cross-source parity (highest-value, weight 5).** Direct read of all four `.php` files against their `.blade.php` twins — dialect-only translation (`{{ }}`/`{!! !!}`/`@php`/`@if`/`@foreach`/`@endforeach` → `<?= ?>`/`<?php ... ?>`/`<?php ... endif/endforeach; ?>`); every field access, nesting level, and escaping composition matches byte-for-byte modulo dialect (confirmed by direct side-by-side read, not just the generator's claim). Spot-checked each of the four relational fields against its own React field component, independently of the generator's parity table:
  - `PostObjectField.tsx`: `PostObjectData` interface + `DEFAULT_POST`/`toPostData()` confirm `{id,title,type,url}`, no `multiple` option anywhere in the file — matches the `articles` repeater's flat `$row['post']` access and the "single-select only" claim.
  - `TaxonomyField.tsx`: `toMultipleTerms()` returns `value as TaxonomyTermData[]` (plain array, no null branch) — matches `tags`' `is_array(...) ? ... : []` guard (never a null-coalesce to `null`).
  - `UserField.tsx`: `DEFAULT_USER`/`toUserData()` confirm `{id,name,avatar}` with an all-empty default rather than an explicit null case — matches `author`'s `is_array(...) ? ... : null` PHP-side guard, which correctly treats an absent/never-populated field as `null` upstream of the React default.
  - `MenuField.tsx`: `DEFAULT_MENU`/`toMenuData()` confirm `{id,name,slug,locations}` — no `.url` key anywhere in the interface, matching `readingMenu`'s `href="#"` choice (never a `.url` read).
  - `SectionsField.tsx` (`value: Section[]`) + `src/types/index.ts`'s `Section` interface (`values?: Record<string, Field>`) — confirms the `embeddedCta` nesting is `$instance['values']['heading']`, never `$instance['heading']`, matching `callout.php`'s access chain exactly.
  All four relational fields, plus the `embeddedCta` nesting, have their own explicit row in the generator's parity table, as required.
- **A4 (find-us static map).** Confirmed zero `googleapis`/`google.maps`/key reads in `find-us.php` and `sek_static_map()` (`inc/helpers.php`); `address.formatted` renders as a single line via a bare `sek_text()` call, no forced `<br/>` split anywhere in the template.
- **A8 (callout).** Confirmed the three-field set (`embeddedCta`/`sections`, `newsletterForm`/`shortcode`, `primaryLink`/`link`) with zero `global-section` field usage; the theme-local `cta` embed target exists (`blocks/cta.php` + `cta.yaml`), is **not** in the top-level `content` sections allowlist (`config/post-types/main.yaml` lists exactly the twelve showcase handles, no `cta`), and renders through the `sections` field as confirmed live.
- **`$sekAttr` on every root.** `rg -Fn 'sekAttr' fieldwork-classic/blocks/{related-articles,find-us,callout,cta}.php` — all four top-level `<section>` tags emit `<?= $sekAttr ?>` raw (no `esc_attr()`, no added space), matching the Blade twins' `{!! $sekAttr !!}` placement exactly.
- **Convention adherence.** All four templates carry the fixed three-part header comment (`Config:` field-shape table → `Parity source:`/A4/A8 notes → any theme-specific note), terse and accurate; stored shapes verified against the vocabulary doc (sections 10–12) verbatim with zero discrepancies.
- **Block-include contract.** Read all four files in full: every variable beyond `$data`/`$sekAttr` (`$articles`, `$tags`, `$author`, `$authorName`, `$readingMenu`, `$post`, `$row`, `$tag`; `$address`, `$locationMap`, `$email`, `$mapMarkup`; `$embeddedCta`, `$ctaInstance`, `$ctaValues`, `$ctaHeading`, `$ctaDescription`, `$primaryLink`, `$primaryUrl`, `$primaryLabel`, `$formMarkup`) is locally derived inside the template via `??`-fallback and `is_array()` guards or loop assignment — no variable leaks from an enclosing scope. Only global helper functions referenced: `sek_text()`, `esc_html()`, `sek_static_map()`.
- **Icon.** No `icon()` call in the body of any of the four templates (confirmed via `rg`); `find-us.php` reaches `icon('map-pin')` only transitively through `sek_static_map()`, which was already authored in skt-6-1 — no new icon-manifest reconciliation was needed, and `map-pin` is confirmed present in `resources/icons/manifest.json` (unmodified by this task's diff). The YAML `icon:` front-matter keys are the section-picker's own display icon, a separate mechanism, correctly untouched.
- **New-theme boundary + registration.** `git status --porcelain` confirms zero changes under `sage/`/`fieldwork/`/any plugin directory; `config/post-types/main.yaml` untouched (no diff on that path); `cta` correctly absent from the top-level allowlist.

No qualitative issues found.

# Verdict
verdict: pass
iteration: 1
