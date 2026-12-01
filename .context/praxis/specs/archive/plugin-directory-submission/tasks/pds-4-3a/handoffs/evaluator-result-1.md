next_step: none
verdict: pass

# pds-4-3a evaluator result (iteration 1)

## Findings, by check
1. Shape: PASS. DemoImporter diff is +21/-9. `case 'image'` and each `gallery` item go through one shared `resolveImageValue()` (renamed from `resolveGalleryItem`). It returns `{id,url,alt,thumbnail}`, and unresolved values pass through unchanged. Every import path reaches it via `expandLeafValue()`. `ImageField.tsx` is not in `git status`, so it is unchanged.
2. Tests: PASS. I ran `make test` myself. Free: Tests 799, Assertions 4641, Skipped 1 (baseline 798, plus one new test). Premium: OK (317 tests, 1659 assertions), same as baseline. Bare-ID image assertions are replaced by `assertImageObject` (new trait, `tests/Support/AssertsImageObject.php`). The generator's negative control (4 failures against the old importer) is plausible given the changes. I did not re-run it.
3. Consumers and docs: PASS. I re-ran the `attachment id` sweep. The remaining hits are the `sek_resolve_attachment_id` helpers, the `SectionRenderer` `$attachmentId` API params, the importer's internal attachment-creation variable, `render-pipeline.mdx` (describes the method signature), and the `sek-hero.php:44` comment, which says a legacy bare id is still accepted. None claims the importer stores a bare ID. Render logic still accepts both shapes. The vocabulary legend line 40 reads `{id, url, alt, thumbnail}`.
4. Gates: PASS. Exit 0 for type-check, lint, `npm run test -- --run`, `build:free` (main-D5rPvyjM.js), `build:premium` (main-DhljsxRG.js), and `make check-pot`.
5. Live evidence: PASS. I viewed `live-editor-backdrop-image.png`. The Backdrop Image field shows the thumbnail with Change and Remove buttons, not "Select Image". `live-state-after.txt` shows `active_template=starterkit-classic` and the starter options ABSENT. `twentytwentyone` is absent from `site/web/app/themes`. `git status -- site/web/app/themes` lists only the 8 in-scope comment edits.
6. Scope: PASS. The monorepo changes are in scope: the importer, tests, the trait, comments, the vocabulary doc and the convention doc. The other modified or untracked files (`commands.json`, `package.json`, `package-lock.json`, `scripts/build-wporg-assets.mjs`, `wporg-assets/`, the pds-4-3 handoffs) are not touched by this task's diff. They look like pre-existing pds-4-3 work. `docs-site` changes are `handles-and-blade.mdx`, `your-first-section.mdx`, and also `demo-sections.mdx`, the screenshots manifest and a screenshot PNG. Those last three are not in the generator's list, so they are presumably pds-4-3 work.

## Notes
- Legacy bare IDs remain in the dev sites' showcase page 4. The generator documented this, and the editor shows "Select Image" there until a re-import. This is not a defect in the change.
- I did not re-run the live capture, per the lesson.
