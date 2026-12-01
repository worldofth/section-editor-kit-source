# Task Creation Result — pds-2-4

## Task overview

pds-2-4 parameterises the existing `DemoImporter` with an immutable `DemoDescriptor`, so the first-run install can seed its own demo (one page using the starter page template, plus the hero image) from pds-2-1's `starter-demo.json`. The tokens remap against the bundled `sek.yml` tree (D3). The demo can be removed completely, including deletion of the page. The starterkit showcase becomes the default descriptor and behaves exactly as before, on fresh and already-installed sites. pds-2-5 calls both the installer and this importer from its admin handlers.

## Template catalogue patterns referenced

`generator/general.md` is the backbone. The plan classifies this as an extension rather than a replacement refactor, because the old path survives as one descriptor. The two architecture lessons are embedded as hard constraints: `remapFields()` stays the single, byte-unchanged walker, and the `_sek_data` write stays one anchored line. The evaluator adapts `evaluator/php-evaluator.md`, with bespoke regression-net, single-write, single-walker and scoping checks. Documentation uses `documentation/deviation.md`.

## Validations rationale

`[php-test]`, present in `commands.json`. The behaviour lives entirely in PHP and the test DB. The two existing importer test files are the regression net and must pass unmodified. The new `StarterDemoImporterTest` covers the starter import and removal, pre-existing-slug survival, cross-demo isolation in both removal orders, the bundled-loader remap, and idempotency. Plugin Check Pass S runs as a bespoke check, because the importer's SlowDBQuery annotations may need to follow new query args.

## Prompt design choices

Reading the live importer at authoring time exposed a cross-demo hazard the plan did not mention. Removal deletes every entity carrying the marker key regardless of its value, attachments are reused across imports by source URL alone, and the showcase page is adopted by slug. Unchanged, removing the starter would delete the showcase's entities, and a starter that adopted a user's same-slug page would delete it on removal. The maker approved scoping by marker value (the showcase keeps `'1'` for back-compat), never adopting a page for the starter, and deleting only a page that carries the starter's own marker. The maker also decided the starter creates no nav menu, because nothing in its two sections renders one. The generator records that in `spec.md` without editing the Requirements text.

Three smaller corrections: `_wp_page_template` is set with `update_post_meta`, because `wp_insert_post`'s `page_template` argument rejects a template the theme does not list yet; the stale line-number citation in the canonical-write anchor is replaced by an identifier; and the public methods keep argument-free showcase defaults, so no caller or existing test changes.

## Concerns and risks

The back-compat claim rests on nothing but the showcase ever having written `_sek_demo_content`. The evaluator confirms it by reading the queries, but a site with hand-seeded marker meta of another value would no longer have those rows removed by the showcase. That is acceptable, and the reviewer may note it. Duplicating the hero attachment when both demos are imported is the intended price of separability. Both demos coexisting is rare in practice, since pds-2-5 hides the showcase import while a starter install exists.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

pageId() is now mandatory, and the importer's option is the authoritative demo-page record (L6, M2). The single-write count anchors on code lines (^\s*), because the class docblock quotes the same call (M1). The isolation test's expectation now states that the showcase page survives with its meta stripped (L7). The doc note's wiring text was aligned.

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

Starter removal deletes every page carrying the descriptor's marker value, not only the recorded id (N2). import() creates the page before it records the id, so a mid-import throw leaves a marked page with no recorded id, and pds-2-5's rollback depends on remove() cleaning it up. A remove-after-partial-import test and the matching evaluator checks were added.

## Third post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The partial-import premise was corrected. A missing image is skipped by importAttachments(), not thrown; the failure that leaves a marked but unrecorded page is a missing or invalid fixture (loadFixtureRecord() runs after the page and attachments exist) or a wp_insert_post error. The test now uses a descriptor with a non-existent fixturePath, and the evaluator's failure-handling line was corrected.

## Fourth post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

DemoDescriptor's constructor is stated to be public, so the partial-import test can build a descriptor with a non-existent fixturePath. The factories remain the only production call sites.
