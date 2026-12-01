# pds-4-3a generator: demo importer stores image fields in the editor's shape

Repo root: `/data/projects/wp-component-editor`. Spec: `.context/praxis/specs/plugin-directory-submission/`. Advisory template: `.context/praxis/templates/generator/general.md` (read it for the handoff format and process-reflection requirement).

## Why this task exists

At the pds-4-3 maker visual-approval gate, screenshot-1 (the starter demo page in the SEK editor) showed the hero's Backdrop Image field empty ("Select Image") while the live preview rendered the image. Cause:

- `site/web/app/plugins/section-editor-kit/includes/DemoImporter.php` `expandLeafValue()` → `case 'image'` returns a bare attachment ID.
- `src/components/fields/ImageField.tsx` `toImageData()` reads only the object shape `{id, url, alt, thumbnail}`, which is what the editor itself saves when an image is picked.

**Maker decision (binding):** the `{id, url, alt, thumbnail}` object is the canonical stored image shape, by design — it keeps templates simple and avoids ad-hoc attachment lookups. Fix the **importer** to store that shape. Do NOT change `ImageField.tsx` to accept bare IDs, and do not add attachment lookups to the field.

## What to do

1. **Importer.** Make the `image` leaf resolve to `{id, url, alt, thumbnail}` built from the resolved attachment, exactly as `resolveGalleryItem()` already builds each gallery item (same keys, same sources: `wp_get_attachment_url`, `_wp_attachment_image_alt`, `wp_get_attachment_image_url(..., 'thumbnail')`). Extract a shared private helper rather than duplicating the array. Unresolvable tokens keep today's pass-through behaviour. Check whether any other code path writes image values on import (repeater rows, children/nested sections such as `team-member.headshot`, the starter install via `StarterInstaller`/`DemoContentHandler`, any premium copy of the importer) and make every path produce the object shape. Keep the `expandLeafValue()` docblock truthful.
2. **Tests.** Update the assertions that lock in the bare ID — at least `tests/DemoImporterTest.php` (~104-107), `tests/DemoImporterClassicThemeTest.php` (~67), `tests/StarterDemoImporterTest.php` (~125) in the free plugin — to assert the object shape (int `id` > 0 matching the attachment, non-empty `url`, string `alt`, non-empty `thumbnail`). Sweep both plugins' tests for any other bare-ID expectation on image leaves (`rg` for `assertIsInt` / image handles such as `backdropImage`, `posterImage`, `portrait`, `headshot`).
3. **Consumers.** Confirm every renderer of imported image values handles the object shape. Known: theme helpers `sek_resolve_attachment_id()` (starterkit-classic, starterkit, sage) already accept arrays; `starter/sections/sek-hero.php` accepts both shapes. Leave the render logic tolerant (do not remove the bare-ID branch — stored data on existing sites may still be bare IDs), but fix comments that say "the demo importer stores a bare attachment id" (e.g. `starter/sections/sek-hero.php:42-43`, and the `sek-hero.php:12` / theme `blocks/hero.php` header comments where they describe the stored shape). Sweep for other such comments/docs with `rg -n -i 'attachment id'` across the plugins, themes, `docs-site/src/content`, and the vocabulary doc below.
4. **Docs of record.** Update the field-shape legend in `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` (the `image` row at ~40 and each image field row: `backdropImage`, `posterImage`, `portrait`, `headshot`) to `{id, url, alt, thumbnail}`. If `docs-site/` documents the stored image shape as a bare ID anywhere, correct it (nested repo — edit only, do not commit).
5. **Live check (agent-browser, free site).** Both Docker stacks are up. The free site runs `starterkit-classic`; the starter install's state bracket is documented in `.context/praxis/specs/plugin-directory-submission/tasks/pds-4-3/handoffs/generator-result-1.md` — reuse it. Record a before-state, switch to a throwaway stock classic theme (`twentytwentyone`), run `npm run build:free`, run the starter install (`admin.php?page=sek-starter-install` → Confirm), open the demo page in the SEK editor and confirm the Backdrop Image field shows the image (thumbnail + Remove/Change controls, not "Select Image"). Screenshot it to an ABSOLUTE path under this task's `handoffs/` (`agent-browser screenshot --full <abs-path>`; `snapshot -i` then `@ref`s). Also confirm the front end still renders the image. Then restore the before-state exactly (theme, deleted throwaway theme, removed install files/pages/options) and prove it with an identical after-state dump. If the premium site imports the Fieldwork showcase via the same importer, re-import it there only if it can be done and restored safely; otherwise cover it with the PHPUnit tests and say so.
6. **Gates, all exit 0** (commands in `.context/praxis/config/commands.json`): `make test` (both sites), `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run build:free`, `npm run build:premium`, `make check-pot`. Any red gate is in scope — fix it, never pass it through. Do not run Playwright projects concurrently.

## Boundaries

- In scope: DemoImporter (and any importer-adjacent writer of image values), the tests above, comments/docs describing the stored image shape, the vocabulary doc.
- Out of scope: `ImageField.tsx` behaviour, `wporg-assets/`, `readme.txt`, any pds-4-3 file, screenshot retakes (pds-4-3's revise round does that).
- Do NOT git commit in either repo. Use `rg`, never grep.

## Handoff

Write the result to the path the orchestrator gives you. Include: files changed, the before/after diff summary of the importer, test assertion changes, consumer sweep results (each hit and its disposition), live-check evidence (screenshot path, state-dump identity), every gate's exit code and counts, and any deviation (`pre_approved` true/false). Also write `handoffs/process-reflection-generator.md`.
