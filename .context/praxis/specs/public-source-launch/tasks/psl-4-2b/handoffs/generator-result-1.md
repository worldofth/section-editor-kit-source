old: picsum 1024 (Niko Virtanen, nikovirtanen.com)
new: picsum 1059 (Clark Street Mercantile, https://unsplash.com/photos/vC-GqGbakJo)
shortlist: 1059, 1068, 1060
files_identical: 0; dimensions: 800×600
refetch_identical: yes
tests: exit 0, 137 files / 3611 tests passed; check_prefix: exit 0

## What was implemented

`gallery-03.jpg` (Picsum 1024, whose record links nikovirtanen.com and so gives no Unsplash licence page) was replaced by Picsum 1059, whose record links an `unsplash.com/photos/…` page. The same bytes went to the plugin copy and the archive copy, and the `gallery-03.jpg` entry in both `manifest.yaml` files now names id 1059. Filename, token, title, alt, width, height and role are unchanged.

## Step evidence

1. Used ids (plugin manifest): 1015, 1016, 1018, 1024, 1025, 1035, 1043, 1050, 1027, 1005, 1012, 1074. The replacement is none of these.
2. Shortlist. I fetched `https://picsum.photos/id/<id>/info` for every id 1000 to 1084 (404s skipped), kept those with an `https://unsplash.com/photos/…` url, width > height and an unused id (65 passed). Contact sheets of the 400×300 renders narrowed these to three subject-fit candidates: 1059, 1068, 1060.
3. Choice: **1059**. It shows a wood-planked wall with a black work jacket, a canoe paddle, framed prints and a steel-and-timber bench with folded goods on it. That reads as a maker's studio or workshop interior, which fits a client called "Bench Works", and its warm wood tones and muted palette sit beside the other gallery shots. 1068 (a blue table against a blue wall) is flatter and cooler than the set; 1060 (pour-over coffee) duplicates the "Ridgeline Coffee" shot's subject.
4. Licence page. `info` JSON verbatim:
   `{"id":"1059","author":"Clark Street Mercantile","width":5000,"height":3337,"url":"https://unsplash.com/photos/vC-GqGbakJo","download_url":"https://picsum.photos/id/1059/5000/3337"}`
   `curl -sSI https://unsplash.com/photos/vC-GqGbakJo` returned `HTTP/2 308`, `location: /photos/black-suit-jacket-hang-on-wall-vC-GqGbakJo` (a redirect to the canonical slug, not a block).
   Shortlist records: 1068 Padurariu Alexandru `https://unsplash.com/photos/iNmouRApXYM`; 1060 Karl Fredrickson `https://unsplash.com/photos/TYIzeCiZ_60`.
5. Replacement. Before the copy, `cmp` of the old plugin and archive files was 0 (confirmed the premise). After: `cmp` plugin vs archive exit 0; both sha256 `8d3c0fa57f8519546a4829f24b077ba49061ddbe5996597cd498647691bcf016`; `file`: JPEG, progressive, 800x600, 3 components.
6. Manifests: both entries changed to `source_url: "https://picsum.photos/id/1059/800/600.jpg"`, `picsum_id: 1059`; nothing else in either file changed (`git diff --stat`: 4 lines changed in each manifest).
7. Determinism: a second fetch of the `source_url` was `cmp`-identical (exit 0) to the committed file.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/demo-content/images/gallery-03.jpg` — new photo (43928 to 72880 bytes)
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/demo-content/images/manifest.yaml` — `gallery-03.jpg` entry: source_url and picsum_id
- `/data/projects/wp-component-editor/.context/praxis/specs/archive/starterkit-themes/assets/demo-images/gallery-03.jpg` — same bytes
- `/data/projects/wp-component-editor/.context/praxis/specs/archive/starterkit-themes/assets/demo-images/manifest.yaml` — same entry change
- `.../tasks/psl-4-2b/handoffs/generator-result-1.md` and `process-reflection-generator.md` — this handoff

## Gates

1. `npm run test -- --run`: exit 0, 137 files, 3611 tests passed. `npm run check:prefix`: exit 0 (`clean: 0 hits, 1038 files scanned`).
2. `rg -n --hidden -F 'picsum.photos/id/1024' …` hits, each listed:
   - `.context/praxis/specs/public-source-launch/tasks/psl-4-2b/generator/prompt.md:15` and `:33` — this task's own prompt (historical record).
   - `site/web/app/plugins/section-editor-kit/includes/DemoImporter.php:384` — **unexpected, a live source reference, not a historical record** (see Coordination notes). Not changed: outside my permitted files.
   - `release-source/THIRD-PARTY.md` does not contain the URL form, but its row `gallery-03.jpg | 1024 | Niko Virtanen | https://nikovirtanen.com …` (line 26) is stale (see `For psl-4-2:`). A broader sweep (`nikovirtanen|Niko Virtanen|picsum[^ ]*1024`) hits only that row, DemoImporter.php:384, and this task's own prompt/manifest.
3. `git status --porcelain` before vs after: the only new entries are the two `gallery-03.jpg` and two `manifest.yaml` files (plus this task's handoffs). psl-4-2's uncommitted work was untouched.
4. Scratch: the session scratchpad is shared with other work, so I deleted only the files I created (thumbnails, info JSON, contact sheets, refetch copy, logs) rather than the whole directory.

## Deviations

None.

## Coordination notes

- `site/web/app/plugins/section-editor-kit/includes/DemoImporter.php:384` still carries `'source' => 'https://picsum.photos/id/1024/800/600.jpg'` for `@@att:gallery-03`. The prompt said the importer needs no change ("filename, token, title and alt stay"), but this `source` value is the importer's `_source_url` attachment meta and its find-by-source key (`findAttachmentBySourceUrl`, line 403; `update_post_meta … '_source_url'`, line 434), and it is the same value the manifest header says the importer should agree with. It now disagrees with the manifest (1059). Runtime impact: the file comes from the local `gallery-03.jpg`, so import still works and the tests pass; an existing site that already imported the demo keeps its attachment keyed to the 1024 URL, and a fresh import records a source URL for a photo it no longer sideloads. Recommend a follow-up edit of that one string to `https://picsum.photos/id/1059/800/600.jpg`, plus a check of `DemoImporterTest.php` and the sibling importer tests for a pinned 1024 expectation (the suite passes today, so none asserts it). I left it because the boundaries restrict me to the images and manifests.
- `release-source/THIRD-PARTY.md` is psl-4-2's file; see below.

## Lessons applied

`spec-assumption-verification`: the prompt's premise "the importer does not change" was checked against the source and found false for one string (DemoImporter.php:384). `enumerate-then-reconcile-for-completeness-contracts`: the sweep for the old id was run as an inventory-independent distinct-token search over the repo including hidden paths, which is what found the importer hit. `handoff-runtime-read`: no predecessor files edited here; not applicable beyond reading psl-4-2's context named in the prompt.

For psl-4-2: replace the `gallery-03.jpg` row (line 26 of `release-source/THIRD-PARTY.md`) with:
`| `gallery-03.jpg` | 1059 | Clark Street Mercantile | https://unsplash.com/photos/vC-GqGbakJo |`

For the maker: `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/demo-content/images/gallery-03.jpg`

For psl-4-review: refetch determinism held (`cmp` of two fetches of `https://picsum.photos/id/1059/800/600.jpg` exit 0), so the manifest's byte-for-byte contract is met for this id. Also route the DemoImporter.php:384 stale source URL (above) if it is not fixed before then.
