# Generator Result — skt-7-1

## What was implemented

Built the optional demo-content importer for the Fieldwork showcase: a plain-PHP `\SEK\DemoImporter`
service class, a static placeholder-token `_sek_data` fixture, and the plugin's own copy of the
twelve-image demo bundle. The service seeds a real, screenshot-ready twelve-section showcase page —
sideloading the bundled images into the media library, creating the small set of relational entities
the showcase's `post-object`/`taxonomy`/`user`/`menu` fields reference, remapping the fixture's
`@@att:`/`@@post:`/`@@term:`/`@@user:`/`@@menu:` placeholder tokens to the freshly-created real IDs,
and writing the result once to the page's `_sek_data` post meta.

**Placement** follows the plugin-side resolution the task prompt itself already pins (not a
deviation): the service class, the token fixture, and the copied images all live under
`site/web/app/plugins/section-editor-kit/`, theme-agnostic and self-contained. It is instantiated
alongside the plugin's other services and registers no `admin_post_*`/nonce/capability hooks — that
is skt-7-2's surface, which hooks onto the `import()` / `remove()` / `isImported()` methods built here.

**The token remap (the load-bearing correctness surface).** `DemoImporter::remapFields()` recurses the
*resolved* post-type config tree (fetched via the shared `ConfigLoader` instance, same one
`SectionRenderService` uses) driven by the same `sections` / `children` / `tabs` discriminators
`SectionRenderService::descendFields()` uses — never a hardcoded `page_tabs.content_tab.content[]`
scan. At each leaf it dispatches to a type-aware expansion (`expandLeafValue()`) that rebuilds the
field's full stored shape (per the vocabulary doc's shape legend) from the real WordPress entity now
that a real ID exists, rather than doing a partial in-place scalar substitution: an `image` token
resolves to a plain int; a `gallery` token resolves to `{id,url,alt,thumbnail}`; a `file` token to
`{id,url,filename,mime}`; a `post-object` token to `{id,title,type,url}`; a `taxonomy` token to
`{id,name,slug,taxonomy}`; a `user` token to `{id,name,avatar}`; a `menu` token to
`{id,name,slug,locations}`. One discriminator is added beyond `descendFields()`'s own visited set:
`repeater` — the render walker treats a repeater as an opaque leaf (its markup is emitted by the
block template's own loop), but the token remap must still open it because `related-articles`'
`articles` repeater has a `post-object` row sub-field carrying a token. This is documented explicitly
in the class docblock and in Lessons Applied below as an additive extension for a different consumer,
not a deviation from the render walker's contract.

**Canonical write.** `update_post_meta($pageId, '_sek_data', wp_slash(wp_json_encode($remapped)))`,
written exactly once after all entity creation and remap is complete — mirrors `PostMeta::save()`
line 47 directly (see Deviations/resolved-question below), never calling `save()` itself.

**Showcase page.** `import()` finds a page by the fixed slug `fieldwork-showcase` (creating one,
titled "Fieldwork", if absent — idempotent by slug lookup). `remove()` deletes every entity carrying
the `_sek_demo_content` marker and clears the page's `_sek_data` via `delete_post_meta()`, but does
**not** delete the page itself — an operator may already have linked to it or set it as the front
page, so an empty page is the safer default than deletion. This is a design decision, not something
the contract dictated outright; see Deviations.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/DemoImporter.php`
  — new. The `\SEK\DemoImporter` service class: `import()` / `remove()` / `isImported()` public
  surface, entity creation (terms, a demo author user, the 12 sideloaded attachments, 3 blog posts, a
  nav menu — each independently idempotent via slug/meta lookup before create), the discriminator-
  mirroring token remap (`remapFields()`), and the type-aware leaf expansion
  (`expandLeafValue()` + six `resolve*Value()` helpers + `tokenIdFor()`).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/demo-content/fixtures/fieldwork-showcase.json`
  — new. The placeholder-token `_sek_data` record, authored fresh from
  `vocabulary/fieldwork-vocabulary.md`'s twelve "Fieldwork demo content" blocks, reproducing the
  `{page_tabs: {content_tab: {content: [{id, handle, templatePath, values}]}}}` envelope. Block 12's
  `embeddedCta` uses `handle: 'cta'` (never `cta-1`, per the skt-5-6 iteration-2 correction), nested
  under `values`. `showreel.deckFile` is `null` (see Deviations — no PDF asset exists in the bundled
  image set).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/demo-content/images/*.jpg`
  (12 files) + `manifest.yaml` — new. Byte-identical copies (verified via `cmp`) of the skt-4-3
  deliverable at `.context/praxis/specs/starterkit-themes/assets/demo-images/`, landed in the plugin's
  own self-contained `demo-content/images/` home per the task's explicit placement instruction — the
  importer never reads the spec-assets path at runtime.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/section-editor-kit.php`
  — added one line instantiating `$demoImporter = new \SEK\DemoImporter($configLoader);` alongside the
  plugin's other services (reusing the existing `$configLoader` instance so the importer targets
  whichever theme is active, same scoping every other service already uses). No hooks registered.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/DemoImporterTest.php`
  — new. Integration test suite (`WP_UnitTestCase`) exercising the full pipeline against the REAL
  fieldwork (Sage) theme's `ConfigLoader` and the REAL bundled fixture/images (deliberate choice — a
  synthetic minimal fixture would not catch drift between this fixture and the theme's actual YAMLs).
  Covers: `isImported()` state transitions, page creation, entity counts (3 terms / 1 user / 12
  attachments / 3 posts / 1 menu), remap correctness for every leaf type including the two exercised
  discriminators beyond the top level (`embeddedCta` nested `sections`, `faq.detailTabs` nested
  `tabs`, `related-articles.articles` `repeater`+`post-object`), idempotent re-import, page-reuse when
  a page with the showcase slug already exists, and `remove()`'s deletion/preservation contract.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/DemoImporterClassicThemeTest.php`
  — new. A lighter companion test re-running the remap correctness assertions against the
  fieldwork-classic theme's `ConfigLoader`, concretely proving the "same seeder works whichever theme
  is active" claim rather than asserting it only against Sage.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/bin/install-wp-tests.sh`
  — one-line fix inside `download()` (`curl -sL` → `curl -sfL`), see Deviations. Unrelated to this
  task's feature surface but required to run the validation gate at all in this environment.

## Deviations

1. **`deckFile` demoted to `null` instead of a fabricated PDF attachment.** The showreel section's
   `deckFile` field (type `file`, stored shape `{id,url,filename,mime}`) has no corresponding asset in
   skt-4-3's bundled image manifest — that manifest is deliberately images-only (hero, 6 gallery
   shots, poster, portrait, 3 headshots = 12 files, matching the manifest's own count exactly).
   Fabricating a synthetic PDF at import time was considered and rejected: it is an ungoverned binary
   the predecessor task never produced, and generating one introduces WP media-validation surface
   (finfo mime-sniffing against a hand-rolled minimal PDF) with no upstream sourcing to justify it.
   `deckFile: null` is the honest, in-scope choice — the showreel template's download-link branch is
   already guarded for the empty case (confirmed by reading the Blade/PHP twins before deciding), so
   the showcase degrades to "no deck download link" rather than breaking.
2. **`remove()` does not delete the showcase page.** The task prompt's own item 1 already phrases this
   distinction ("deletes exactly the entities carrying the marker... and clears the showcase page's
   seeded `_sek_data`" — the page is named separately from "entities" and only its meta is cleared).
   I made this an explicit, tested design choice (`test_remove_deletes_marked_entities_clears_data_but_keeps_the_page`)
   rather than leaving it implicit: an operator may already have linked to the showcase page from a
   menu, or set it as the site's front page, so deleting it on every remove-then-reimport cycle is a
   worse default than leaving an empty, still-valid page in place. `import()` still creates the page
   only if a page with the `fieldwork-showcase` slug does not already exist (idempotent reuse).
3. **`remapFields()` visits one discriminator beyond `descendFields()`'s own set (`repeater`).**
   Documented in depth above and in the class docblock. This is an intentional superset for a
   different consumer's correctness requirement (token substitution needs to reach a repeater row's
   `post-object` sub-field; rendering does not, since the block template's own loop emits repeater
   markup directly) — not a departure from the "mirror `descendFields`'s discriminators" contract for
   the sections/children/tabs visited set, which is byte-for-byte mirrored (same orphan-skip, same
   handle-matching, same values-nesting).
4. **Resolved the spec's open "canonical writer?" question** exactly as the contract pre-resolves it:
   `PostMeta::save()` is `$_POST`-coupled and returns silently for a non-form caller, so `import()`
   mirrors the canonical write line directly (`update_post_meta($pageId, '_sek_data',
   wp_slash(wp_json_encode($remapped)))`) rather than calling `save()`. No new resolution was needed —
   recorded here per the prompt's explicit request to record it.
5. **Token scheme: whole-leaf tokens, not partial-object tokens.** Contract §3 names the four token
   prefixes but doesn't pin whether a token replaces an entire compound leaf or just an `id` sub-key
   inside one. I chose whole-leaf tokens (e.g. `"backdropImage": "@@att:hero"`, `"gallery": ["@@att:gallery-01", ...]`,
   `"articles": [{"post": "@@post:article-1"}, ...]`) because the alternative (a token embedded inside
   a partially-populated stub object) would require the fixture to also hand-author placeholder
   `title`/`url`/`avatar`/etc. values that the remap would then have to overwrite anyway — every one of
   those fields is fully derivable from the real WordPress entity once its ID is known, so authoring
   them twice would only invite drift. This also keeps the JSON fixture markedly more readable/diffable,
   which is the contract's own stated rationale for tokens in the first place.
6. **Fixed a pre-existing, unrelated bug in `bin/install-wp-tests.sh`** that blocked running the
   validation gate in this environment at all: `download()`'s `curl -sL` doesn't fail on a 4xx
   response, so when `api.wordpress.org`'s version-check API returned bare `"7.1"` but
   `wordpress-develop`'s actual GitHub tag is `7.1.0`, the exact-tag download "succeeded" with a
   14-byte 404 error-page body, the `[ -s "$ARCHIVE_FILE" ]` non-empty check passed trivially, the
   trunk fallback never fired, and `tar xzf` failed on the HTML body. Fixed by adding `-f` (fail on
   HTTP error) to the curl invocation, which lets the already-coded trunk-fallback branch do its job.
   This is completely outside this task's feature surface, but per `test-failures-never-out-of-scope`
   (weight 5) a broken validation gate is not a pass-eligible state to defer, and the bug would have
   blocked every other task's `make test` in this environment identically. One line changed; verified
   the full 522-test suite (521 pre-existing + this task's tests) runs green after the fix.

## Coordination notes

None. This task does not touch any sibling task's deliverable (the theme trees, `config/post-types/main.yaml`,
and the plugin's other services are all read-only from this task's perspective) and does not surface a
cross-task prerequisite beyond the carry-forward named below for skt-7-2.

## Carry-forward for skt-7-2

- **Hook onto**: `\SEK\DemoImporter::import(): array` (returns `{page_id, created, already_imported}`),
  `::remove(): array` (returns `{attachments, posts, terms, menus, users}` — arrays of deleted IDs),
  `::isImported(): bool`.
- **Marker meta key**: `_sek_demo_content` (post meta on attachments/posts/the showcase page; term
  meta on the three tags and the nav-menu term; user meta on the demo author).
- **Showcase page convention**: fixed slug `fieldwork-showcase`, title "Fieldwork", post type `page`.
  `import()` creates it if absent; `remove()` never deletes it, only clears its `_sek_data`.
- **Idempotency options**: `sek_demo_content_version` (int, current value `1`) and
  `sek_demo_content_page_id` (int) — both `delete_option()`-cleared by `remove()`.

## Lessons applied

- **`section-callsites-must-mirror-reconciliations-recursive-descent`** (weight 5, prescribed).
  `DemoImporter::remapFields()` (includes/DemoImporter.php) recurses the config/data tree via the same
  `sections`/`children`/`tabs` discriminators `SectionRenderService::descendFields()` uses — matching
  orphan-skip (unmatched instance handles silently skipped), matching handle-to-config resolution, and
  matching values-nesting for `sections`/`children` instances. Concrete exercised evidence: block 12's
  `embeddedCta` is a `sections`-type field nested inside the `callout` section instance's own
  `values` — not top-level content — and both `DemoImporterTest::test_import_remaps_every_token_type_in_sek_data`
  and `DemoImporterClassicThemeTest` assert the nested `cta` instance's `heading` is reached and
  correct, proving the recursion actually descends rather than being hypothetical. `faq.detailTabs`
  (a `tabs`-type field nested inside a section instance, not the top-level `page_tabs`) is a second,
  independent exercise of a discriminator below the top level. I documented, both in the class docblock
  and in Deviations item 3 above, the one place my walker's visited set is a deliberate superset of
  `descendFields()`'s own (`repeater`, for a token-substitution-specific reason) — parity is on the
  visited set for the discriminators `descendFields()` itself uses, which is exact.
- **`handoff-runtime-read`** (weight 5, prescribed). Runtime-read all three named predecessor handoffs
  before writing any remap/fixture code: `tasks/skt-4-3/handoffs/task-creation-result.md` +
  `generator-result-1.md` (confirmed the 12-image manifest's role→placeholder-id table is the
  authoritative filename↔field↔attachment-id map — read `manifest.yaml` directly rather than
  hardcoding from the contract doc's "representative rows" table, per the contract's own instruction);
  `tasks/skt-5-6/handoffs/generator-result-2.md` (confirmed `embeddedCta`'s instance handle is `cta`,
  never `cta-1`, and that the demo values nest under `values`, and that the fieldwork-local `cta`
  section — not sage's `cta-1` — is the embed target, since `ConfigLoader` scopes section discovery to
  the active theme only); `tasks/skt-6-5/handoffs/generator-result-1.md` (confirmed the four relational
  field shapes — `post-object`/`taxonomy`/`user`/`menu` — are identical across both themes, and that
  the classic theme's own `cta.yaml`/`cta.php` is theme-local from the outset, avoiding the skt-5-6
  iteration-1 cross-theme-discovery defect — this is exactly why `DemoImporterClassicThemeTest`
  re-verifies the callout/cta nesting against the classic theme's `ConfigLoader` rather than assuming
  parity). I also independently re-read the current `PostMeta.php` and `SectionRenderService.php`
  source at runtime (not trusting the contract doc's advisory line numbers) before writing the write
  line and the remap walker, and diffed all three theme-pair YAMLs the fixture depends on
  (`callout.yaml`, `cta.yaml`, `hero.yaml`) to confirm field handles/types are identical between
  `fieldwork` and `fieldwork-classic` (only description text differs) before relying on that parity in
  `DemoImporterClassicThemeTest`.

Predecessor reads are also enumerated in `handoffs/process-reflection-generator.md`.

## Verification performed

- **Unit**: `make test SITE=free` — full suite green, 522 tests / 1728 assertions / 1 pre-existing,
  unrelated skip (`AssetLoaderTest::test_enqueue_yoast_integration_enqueues_when_wpseo_current`, a
  same-process constant-redefinition limitation, not caused by this task). `--filter DemoImporter`
  isolates the 8 new tests (7 in `DemoImporterTest`, 1 in `DemoImporterClassicThemeTest`), all passing,
  112 + 12 assertions.
- **PHP lint**: `php -l` clean on `DemoImporter.php`, the edited `section-editor-kit.php`, and both new
  test files.
- **Live crucible** (Docker `free` site, `wp eval-file` — no admin-button UI exists yet, skt-7-2 builds
  it): activated `fieldwork`, ran `import()` for real. Result: page id 152 created at slug
  `fieldwork-showcase`; 3 terms, 1 user, 12 attachments, 3 posts, 1 menu created (ids logged in the
  eval output). Curled the published page: HTTP 200, zero `fatal error`/`warning:`/`notice:`/`deprecated`
  strings in the response body. Confirmed real sideloaded media renders with full WordPress-generated
  `srcset` (hero backdrop, all 6 gallery thumbnails, testimonial portrait, all 3 team headshots — all
  under `app/uploads/2026/09/...`, Bedrock's uploads path). Confirmed relational content renders:
  related-articles tag row (Architecture/Roots/Handover), "More reading" link, find-us's
  `sek-static-map` card (zero Google Maps JS/API references — A4 held), the callout's embedded-`cta`
  heading/description sourced correctly from the nested instance, and the unregistered
  `sek_newsletter_signup` shortcode's documented raw-text fallback. Then ran `remove()` for real:
  confirmed all 12 attachment files actually unlinked from `app/uploads/2026/09/` (directory listing
  empty afterward), the showcase page (152) still existed with `_sek_data` meta absent
  (`wp post meta get` errored — key gone), `isImported()` returned `false`. Cleaned up: deleted the
  test page, reactivated `sage` (pre-task active theme, confirmed via `wp theme list`), `make down
  SITE=free`. Final `git status --porcelain` shows only the files listed above — no theme file, no
  `config/post-types/main.yaml`, no other plugin service touched.
