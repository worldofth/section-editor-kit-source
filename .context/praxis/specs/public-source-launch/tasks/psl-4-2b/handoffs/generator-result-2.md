old: picsum 1024 (Niko Virtanen, nikovirtanen.com)
new: picsum 1059 (Clark Street Mercantile, https://unsplash.com/photos/vC-GqGbakJo)
shortlist: 1059, 1068, 1060
files_identical: 0; dimensions: 800×600
refetch_identical: yes
tests: exit 0 on the final two runs (137 files / 3611 tests passed; one earlier run exited 1, see Gates); check_prefix: exit 0; php_test: exit 0, 342 tests / 1736 assertions (free + premium suites)
importer_source: 'source' => 'https://picsum.photos/id/1059/800/600.jpg' (DemoImporter.php:384)

## What was implemented

Iteration 1 replaced `gallery-03.jpg` (Picsum 1024, record links nikovirtanen.com, no Unsplash licence page) with Picsum 1059 in both the plugin and the archive copy, and updated both `manifest.yaml` entries. Iteration 2 kept all of that and made the one remaining change: the `@@att:gallery-03` row's `'source'` string in `DemoImporter.php:384` went from `https://picsum.photos/id/1024/800/600.jpg` to `https://picsum.photos/id/1059/800/600.jpg`, so it matches the manifest's `source_url`. Filename, token, title, alt, width, height and role are unchanged.

## Step evidence (carried forward from iteration 1, still true in the working tree)

1. Used ids (plugin manifest): 1015, 1016, 1018, 1024, 1025, 1035, 1043, 1050, 1027, 1005, 1012, 1074. The replacement is none of these.
2. Shortlist: I fetched `https://picsum.photos/id/<id>/info` for ids 1000 to 1084 (404s skipped), kept Unsplash-url, width > height, unused ids (65 passed), and narrowed by contact sheet to 1059, 1068, 1060.
3. Choice: 1059. A wood-planked wall with a work jacket, canoe paddle, framed prints and a steel-and-timber bench with folded goods reads as a maker's studio, which fits "Bench Works", and its warm wood tones sit beside the other gallery shots. 1068 (blue table, blue wall) is flatter and cooler than the set; 1060 (pour-over coffee) duplicates the "Ridgeline Coffee" shot's subject.
4. Licence page. `info` JSON verbatim:
   `{"id":"1059","author":"Clark Street Mercantile","width":5000,"height":3337,"url":"https://unsplash.com/photos/vC-GqGbakJo","download_url":"https://picsum.photos/id/1059/5000/3337"}`
   `curl -sSI https://unsplash.com/photos/vC-GqGbakJo` returned `HTTP/2 308`, `location: /photos/black-suit-jacket-hang-on-wall-vC-GqGbakJo` (a redirect to the canonical slug, not a block). Shortlist records: 1068 Padurariu Alexandru `https://unsplash.com/photos/iNmouRApXYM`; 1060 Karl Fredrickson `https://unsplash.com/photos/TYIzeCiZ_60`.
5. Replacement: before the copy, `cmp` of the old plugin and archive files was 0 (premise confirmed). After: `cmp` plugin vs archive exit 0; both sha256 `8d3c0fa57f8519546a4829f24b077ba49061ddbe5996597cd498647691bcf016`; `file`: JPEG, progressive, 800x600. (The `files_identical: 0` header is the `cmp` exit code, meaning identical.)
6. Manifests: both entries are `source_url: "https://picsum.photos/id/1059/800/600.jpg"`, `picsum_id: 1059`, nothing else changed. Importer (iteration 2): `git diff --stat` shows 1 file, 1 insertion, 1 deletion; `rg` confirms line 384 now holds the 1059 URL and no 1024 URL remains in the file.
7. Determinism: a second fetch of the `source_url` was `cmp`-identical (exit 0) to the committed file (iteration 1). The image bytes did not change in iteration 2.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/demo-content/images/gallery-03.jpg` — new photo
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/demo-content/images/manifest.yaml` — `gallery-03.jpg` entry
- `/data/projects/wp-component-editor/.context/praxis/specs/archive/starterkit-themes/assets/demo-images/gallery-03.jpg` — same bytes
- `/data/projects/wp-component-editor/.context/praxis/specs/archive/starterkit-themes/assets/demo-images/manifest.yaml` — same entry change
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/DemoImporter.php` — one `'source'` string (iteration 2)
- This task's `handoffs/generator-result-1.md`, `generator-result-2.md`, `process-reflection-generator.md`

## Gates (iteration 2 run)

1. `make test`: the stack was down (`make ps` empty), so I ran `make up`, waited 15 s, then `make test`: exit 0. Free suite `Tests: 942, Assertions: 8403, Skipped: 1` (PHPUnit "OK, but incomplete, skipped, or risky"; the skip is not from this change), premium suite `OK (342 tests, 1736 assertions)`. The 342/1736 totals in the header are the premium suite's final line; the free suite's are listed here.
   `npm run check:prefix`: exit 0 (`clean: 0 hits, 1038 files scanned`).
   `npm run test -- --run`: **the first iteration-2 run exited 1** with `Test Files 137 passed, Tests 3611 passed, Errors 1`. The error was an uncaught `ReferenceError: window is not defined` at `src/integrations/yoast/index.ts:250` (`yoastAppAvailable`, called from the `setInterval` at `:313`), attributed to `src/integrations/yoast/index.test.ts`: a poll timer outliving the test environment's teardown. I reran twice; both runs exited 0 with 137 files / 3611 tests passed and no errors. I changed nothing under `src/` (git status confirms), so this is an intermittent pre-existing race, not caused by this task. It is outside my permitted files, so I did not fix it; routed under psl-4-review below.
2. `rg -n --hidden -F 'picsum.photos/id/1024' -g '!node_modules' -g '!**/handoffs/**' -g '!**/progress/**' .`: three hits, all in this task's own `generator/prompt.md` (lines 15, 17, 33), a historical record of the task. No live hit remains; `DemoImporter.php:384` is cleared. `release-source/THIRD-PARTY.md` has the old row in a different text form (see `For psl-4-2:`).
3. `git status --porcelain` before vs after this iteration: the only new line is ` M site/web/app/plugins/section-editor-kit/includes/DemoImporter.php`. psl-4-2's and psl-4-2a's uncommitted work was untouched. No git write commands were run.
4. Scratch: only files I created in the shared scratchpad (status snapshot, logs); no repo files.

## Deviations

None. The importer edit is the boundary the corrected prompt allows.

## Lessons applied

`spec-assumption-verification` (iteration 1 caught the importer premise; iteration 2 verifies the fix by `rg` and diff stat). `enumerate-then-reconcile-for-completeness-contracts` (distinct-token sweep for the old id). Test-failure rule: the one Vitest exit 1 was investigated, reproduced as intermittent, and routed rather than ignored.

For psl-4-2: replace the `gallery-03.jpg` row (line 26 of `release-source/THIRD-PARTY.md`) with:
`| `gallery-03.jpg` | 1059 | Clark Street Mercantile | https://unsplash.com/photos/vC-GqGbakJo |`

For the maker: `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/demo-content/images/gallery-03.jpg`

For psl-4-review: refetch determinism held (`cmp` of two fetches of `https://picsum.photos/id/1059/800/600.jpg` exit 0), so the manifest's byte-for-byte contract is met. The importer's `'source'` now agrees with the manifest. Separately, route the intermittent Vitest failure: the leaked `readyPollTimer` interval in `src/integrations/yoast/index.ts` (`:310-314`) can call `window` after teardown and fail a run with exit 1 even when every test passes (1 failure in 3 runs here, 0 for the evaluator's expected reruns).
