# Evaluator: psl-4-2b — Replace demo image `gallery-03.jpg` with an Unsplash-linked Picsum photo

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the evaluator for a demo-asset replacement. The free plugin's `gallery-03.jpg` and its archive copy were swapped from Picsum id 1024, whose licence could not be established, to a Picsum photo whose record links an Unsplash page, and both manifests were updated. You check provenance, bytes and the manifests independently, in one integrated assessment. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md` (Working Directory, Error Capture and the verdict rules apply as written; there is no browser phase).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-4-2b/`. `FREE` = `site/web/app/plugins/section-editor-kit`.

Read first: the newest `handoffs/generator-result-<n>.md`; `git diff -- FREE/demo-content/images/manifest.yaml .context/praxis/specs/archive/starterkit-themes/assets/demo-images/manifest.yaml`; `git status --porcelain`.

## Checks (collect-all, sequential)

1. **Provenance.** `curl -sS --max-time 20 https://picsum.photos/id/<new id>/info`: the `url` field is an `https://unsplash.com/photos/…` page, and the author matches the handoff. The id is not used by any other entry in the plugin manifest.
2. **Bytes.** `cmp` of the two `gallery-03.jpg` copies exits 0. `file` reports JPEG 800×600. Fetch the manifest's new `source_url` into a scratch dir and compare it with the committed file: identical, or the same photo at the same size if the generator recorded refetch drift (view both with the Read tool to confirm it is the same photo).
3. **Fit.** View the new `gallery-03.jpg` and the other gallery shots with the Read tool. The new photo is a plausible project shot for the "Bench Works" gallery role. Anything clearly off (a portrait, text in the image, a recognisable person or brand) is a finding.
4. **Manifests.** In both manifests, only the `gallery-03.jpg` entry's `source_url` and `picsum_id` changed (`git diff -U0`). Both still parse (`node -e` with `js-yaml`).
5. **Importer and nothing else.** `git diff -U0 -- site/web/app/plugins/section-editor-kit/includes/DemoImporter.php` changes only the `@@att:gallery-03` row's `'source'` string, and it equals the manifests' new `source_url`. Compared with the generator's recorded starting porcelain, only the two images, the two manifests, `DemoImporter.php` and this task's `handoffs/` changed. `DemoDescriptor.php` and the fixture are untouched.
6. **Gates.** `npm run test -- --run` (totals), `npm run check:prefix` (exit 0) and `make test` (PHP suite totals).
7. Remove your scratch dir.

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Open it with bare header lines:

verdict: <pass|iterate|fail>
new_id: <id>; unsplash_url: <url>
copies_identical: <yes|no>; dimensions: <w×h>
refetch: <identical|same photo, bytes differ|different>
tests: <exit, totals>; check_prefix: <exit>; php_test: <exit, totals>

Then one entry per check (command, exit, verbatim output on failure), the qualitative findings and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase`, `git merge`, `git checkout` or `git restore`, and do not edit any file outside this task's `handoffs/` and your scratch dir.
