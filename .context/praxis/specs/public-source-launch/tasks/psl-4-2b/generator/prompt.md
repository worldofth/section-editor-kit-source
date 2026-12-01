# Generator: psl-4-2b — Replace demo image `gallery-03.jpg` with an Unsplash-linked Picsum photo

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator replacing one demo photo whose licence cannot be established. Follow `.context/praxis/templates/generator/general.md`: § How to Work (including § Verifying framework specifics: a photo's provenance comes from its fetched Picsum record, never memory), § Boundaries and § Output Format. The evaluator re-runs everything.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`. `FREE` = `site/web/app/plugins/section-editor-kit`.

## Why this task exists

psl-4-2's licence audit (A6) found the problem (`tasks/psl-4-2/handoffs/generator-result-1.md`, decision item 2). `FREE/demo-content/images/gallery-03.jpg` is Picsum id 1024. The other eleven demo photos' Picsum records (`https://picsum.photos/id/<id>/info`) link an `unsplash.com/photos/…` page, which establishes the Unsplash License for them. Id 1024's record links `https://nikovirtanen.com` instead. On 2026-12-01 the maker chose option (b): replace it. The published free 1.0.1 ZIP still carries the old photo; the replacement lands in source now and ships with the next free release.

## Read first

- `FREE/demo-content/images/manifest.yaml` (header: the pinned-by-id determinism contract; the `gallery-03.jpg` entry at `:39-44` at task creation: `source_url: "https://picsum.photos/id/1024/800/600.jpg"`, `picsum_id: 1024`, 800×600, role "block-3 showreel — gallery field, shot 3 of 6 (\"Bench Works\", placeholder id 203)").
- `.context/praxis/specs/archive/starterkit-themes/assets/demo-images/manifest.yaml` and `gallery-03.jpg` there: a byte-identical copy of the plugin's file (`cmp` exit 0 at task creation) and the same manifest entry.
- How the importer uses it: `FREE/includes/DemoImporter.php` (`'@@att:gallery-03'`, `'file' => 'gallery-03.jpg'`, title and alt "Bench Works project shot", and `'source' => 'https://picsum.photos/id/1024/800/600.jpg'` at `:384`, stored as the attachment's `_source_url`), `FREE/includes/DemoDescriptor.php`, `FREE/demo-content/fixtures/starterkit-showcase.json`. The filename, token, title and alt stay. **Correction (orchestrator, after iteration 1):** the task-creation brief wrongly said the importer needs no change; its `'source'` string for `@@att:gallery-03` must match the manifest's new `source_url` (step 6).
- The other five gallery shots and the hero (`gallery-01.jpg` … `gallery-06.jpg`, `hero.jpg`): view them with the Read tool so the replacement fits the set.

## What to do

1. **Collect the used ids.** List every `picsum_id` in the plugin manifest. The replacement must not be one of them.
2. **Shortlist candidates.** Fetch `https://picsum.photos/id/<id>/info` (with `curl -sS --max-time 20`) for candidate ids. Keep only those whose `url` field is an `https://unsplash.com/photos/…` page and whose `width` > `height`. Shortlist three.
3. **Choose one.** Download each shortlisted photo at the manifest's size (`https://picsum.photos/id/<id>/800/600.jpg`, `curl -sSL`) into a scratch dir outside the repo, view it with the Read tool, and pick the one that best fits the role (a studio's project shot for a client called "Bench Works", for example furniture, craft, a workshop or an interior) and sits well beside the other gallery shots. Say why in one or two sentences.
4. **Confirm the licence page.** Record the chosen id's `author`, its `url` (the Unsplash page) and the `info` JSON verbatim. Fetch the Unsplash page URL with `curl -sSI` (status only; Unsplash may block bots, so a 403 is recorded as-is, not worked around).
5. **Replace both copies.** Write the 800×600 file to `FREE/demo-content/images/gallery-03.jpg`, then copy the same bytes to the archive copy. `cmp` the two (exit 0). `file` on the result: JPEG, 800×600.
6. **Update both manifests and the importer's source URL.** In each `manifest.yaml`, the `gallery-03.jpg` entry gets the new `source_url` and `picsum_id`. Width, height and role are unchanged. In `FREE/includes/DemoImporter.php`, the `@@att:gallery-03` row's `'source'` value becomes the same new `source_url`. Change nothing else.
7. **Check determinism.** Fetch the `source_url` again into scratch and `cmp` it with the committed file. If the bytes differ between two fetches, record it (the manifest's contract says "byte-for-byte-equivalent (same source photo, same crop/size)"), confirm the dimensions and the photo are the same, and note it for psl-4-review instead of failing.

## Gates you run yourself

1. `npm run test -- --run` (the whole suite), `npm run check:prefix` (exit 0) and `make test` (the PHP suite, which covers `DemoImporter`; bring the stack up first if it needs it, per `.context/praxis/config/commands.json` → `php-test` and its notes).
2. `rg -n --hidden -F 'picsum.photos/id/1024' -g '!node_modules' -g '!**/handoffs/**' -g '!**/progress/**' .`: outside `release-source/THIRD-PARTY.md` (psl-4-2's file, updated by psl-4-2) and historical records (archive, handoffs, progress), there are no hits; list each one.
3. `git status --porcelain`: record it before you start. The only new changes are the two images, the two manifests, `FREE/includes/DemoImporter.php` (one string) and this task's `handoffs/`. psl-4-2's uncommitted work (`scripts/export-source*`, `scripts/check-package-pro*`, `scripts/check-prefix-sweep*`, `.context/praxis/config/commands.json`, `release-source/THIRD-PARTY.md`, psl-4-2's handoffs) and psl-4-2a's skill edits, if present, are not yours. Do not touch them.
4. Remove the scratch dir.

## Boundaries

- Files you may change: the two `gallery-03.jpg` files, the two `manifest.yaml` files (the `gallery-03.jpg` entry only), `FREE/includes/DemoImporter.php` (the `@@att:gallery-03` row's `'source'` string only), and this task's `handoffs/`.
- Do not edit `release-source/THIRD-PARTY.md`. Put the replacement row in your `For psl-4-2:` line.
- Do NOT run `git commit`, `git add`, `git stash`, `git rebase`, `git merge`, `git checkout` or `git restore`. The orchestrator owns all git operations. No sub-agents.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`. Open it with bare header lines:

old: picsum 1024 (Niko Virtanen, nikovirtanen.com)
new: picsum <id> (<author>, <unsplash url>)
shortlist: <id, id, id>
files_identical: <cmp exit>; dimensions: <w×h>
refetch_identical: <yes|no>
tests: <exit, totals>; check_prefix: <exit>; php_test: <exit, totals>
importer_source: <the new string at DemoImporter.php:384>

Then the evidence per step, `## Gates`, and these lines:

- `For psl-4-2:` the `THIRD-PARTY.md` demo-photo row for the new photo, in that table's column format.
- `For the maker:` the absolute path of the new `gallery-03.jpg`, so they can look at it.
- `For psl-4-review:` anything about refetch determinism.

Add a Deviations section per `handoff/generator-result.md` § Deviations, and a process reflection at `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
