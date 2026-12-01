# Visual approval result: pds-4-3 (gate 1)

decision: revise
routing: generator   # unblocked: the importer fix landed in pds-4-3a (commit 6346cd85); a FRESH starter install is required for the retake, since installs made before the fix keep a bare ID

## Maker's words (verbatim)

> happy with all the images, approve

Then, before the documentation step ran, the maker withdrew the approve:

> oh i didn't see the product bug with the image select being empty, if this is a bug then it makes sense to fix and retake the screenshot.

## Revise notes (concrete changes for the generator's revise round)

1. Retake screenshot-1 (editor on the demo page) after the image-field fix has landed, so the Backdrop Image field shows the selected image. Change nothing else: every other image is approved as-is.

## Bug confirmed (orchestrator check)

The importer stores `backdropImage` as a bare attachment ID (DemoImporter::expandLeafValue `case 'image'`), which matches the vocabulary legend (`image` = attachment id), the tests (DemoImporterTest:104-107, DemoImporterClassicThemeTest:67, StarterDemoImporterTest:125) and the render contract (starter/sections/sek-hero.php:12 accepts `{id,url,alt,thumbnail} | attachment id`). Only `src/components/fields/ImageField.tsx` `toImageData()` rejects it: it reads the object shape only, so a bare ID shows as empty.

## Images presented

- /data/projects/wp-component-editor/wporg-assets/icon-256x256.png (chosen icon: green ground, white Bitter 600 "SEK")
- /data/projects/wp-component-editor/wporg-assets/icon-128x128.png
- /data/projects/wp-component-editor/wporg-assets/source/icon-alternative-256.png (alternative, not chosen; chosen icon stands)
- /data/projects/wp-component-editor/wporg-assets/banner-1544x500.png
- /data/projects/wp-component-editor/wporg-assets/banner-772x250.png
- /data/projects/wp-component-editor/wporg-assets/screenshot-1.png
- /data/projects/wp-component-editor/wporg-assets/screenshot-2.png
- /data/projects/wp-component-editor/wporg-assets/screenshot-3.png
- /data/projects/wp-component-editor/wporg-assets/screenshot-4.png
- /data/projects/wp-component-editor/docs-site/src/assets/screenshots/first-run-install-confirmation.png (embedded at docs-site/src/content/docs/getting-started/demo-sections.mdx:44)

## Observations presented to the maker (all except screenshot-1 accepted as-is)

- screenshot-1: empty Backdrop Image field in the editor while the preview renders the image (product defect: DemoImporter stores a bare attachment ID, ImageField expects an object). Out of this task's boundaries; a retake after the fix remains an open coordination item. Preview pane ends about two-thirds down.
- screenshots 2, 4 and the docs shot: dev-only "Bedrock: search engine indexing discouraged" notice; screenshot-2 shows a "3 updates" admin-bar badge and an empty lower half.
- screenshot-3: the site title reads "SECTION EDITOR KIT — STARTER KIT CLASSIC SHOWCASE" (dev site's own name, em dash).
- screenshot-4: type-labelled collapsed cards, "Block Padding", "Add a section" (adds a field), em dash in the Migrations description.
- banner: wp.org overlays the plugin name at the lower left (kept clear), so the name will appear twice; exact overlay placement not confirmed.

No task_status_intent here: a revise is not a failure and does not count toward the guardrail.
