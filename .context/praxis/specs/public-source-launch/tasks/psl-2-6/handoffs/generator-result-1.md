# psl-2-6 generator result (iteration 1)

Rename slice 5: the six `psl-2-6` prose hits, the four diagrams, the `commands.json` prose, both `.pot` files, the schemas and the starter-kit ZIP. Whole-domain `npm run check:prefix` exits 0 (0 hits, 1029 files scanned, 31 binary skipped). Nothing staged or committed. The kit ZIP is modified in the nested `marketing-site` repo (not committed).

## What was implemented

Predecessors read live: psl-2-5 `handoffs/generator-result-1.md` (its "State for psl-2-6": three theme paths, `commands.json` `sek-preview-payload-capture`, no row added for psl-2-6) and the live `mapping.yaml` (197 rows: 175 literal, 22 regex; the psl-2-6 rows are `prose-bare-sek-underscore`, `prose-bare-sek-slash`, `prose-wp-v2-sek-global`). psl-2-1 to psl-2-4 handoffs were not needed beyond the progress index; psl-2-5's is the latest and carries their state. No diagram was found marked `outdated` by a slice other than the four named in the prompt (the frontmatter on `initial-load-sequence.md` and `live-update-cycle.md` is psl-2-5's marker; the other two carry history entries only).

Method: a throwaway scratchpad script (written to `scripts/`, run, deleted; `git status -- scripts` is clean) imports the checker's own `loadContract` and `findLineHits` and replaces exactly each hit span with the row's `new`. That inherits the checker's longest-match resolution and allowlist. Three guards: `fn-sek` spans only the bare word `sek`, so its `new` is `sekeditor` (the `()` stays in the text); the frontmatter block of each diagram is skipped (history); `commands.json` line 143 is skipped (container names).

## Frozen inventory

Token file: 175 literal `old` forms (`tokens.txt`), plus the 22 regex rows run separately (a regex in a `-F` file matches nothing; the PCRE2 flag cannot compile the variable-length lookbehinds, so the regex rows were run through the checker's own JS matcher).

1. **In-domain `psl-2-6` rows** (`npm run check:prefix -- --slice psl-2-6`, 6 hits, 2 files):
   - `operations/release-wporg-svn.md`: 520 (x1, `sek_`), 522 (x2, `sek/` and `sek_`), 537 (x2, `sek/` and `sek_`)
   - `tests/e2e/premium/kitchen-sink.spec.ts`: 1355 (x1, `wp/v2/sek_global`)
2. **Diagrams** (`rg -c --hidden -F -f tokens.txt .context/praxis/diagrams`, literal rows) and the checker's span counts (literal and regex rows together):
   - `architecture/first-run-install-flow.md`: 6 lines / 10 spans (lines 11 x2, 18, 28, 84, 92, 94, 101, 132, 134); line 11 is frontmatter
   - `architecture/release-pipeline.md`: 3 lines / 3 spans (23, 210, 229); line 23 is frontmatter
   - `preview/initial-load-sequence.md`: 4 lines / 8 spans (18 x3, 37, 67, 76, 80, 126); line 18 is frontmatter
   - `preview/live-update-cycle.md`: 1 line by literal rows, 6 spans by the checker (20 x3, 41, 86, 112); line 20 is frontmatter. The four `sek-preview` spans are the regex row, hence the lower literal count.
   - No other diagram hits the token file.
3. **`commands.json`**: `rg -c -F -f tokens.txt` = 11 lines; the checker's span count = 34 spans over the lines 97, 98, 105, 127, 129, 134, 135, 143, 146, 147, 156, 163, 165, 173, 178 (the `rg -c` line count of 11 is lower because the regex-row hits, such as `sek()` and `sek-preview`, are not in the token file).

## Files changed (per-file counts before and after)

Counts are checker spans, before / after (after counts the kept confounders).

| File | Before | After | Note |
|---|---|---|---|
| `/data/projects/wp-component-editor/operations/release-wporg-svn.md` | 5 | 0 | heading line 520, prose 522, paste-ready reply 537 |
| `/data/projects/wp-component-editor/tests/e2e/premium/kitchen-sink.spec.ts` | 1 | 0 | comment line 1355 (`wp/v2/sekeditorp_global`, per the row) |
| `/data/projects/wp-component-editor/.context/praxis/diagrams/architecture/first-run-install-flow.md` | 10 | 2 | 8 body spans rewritten; 2 in frontmatter history kept |
| `/data/projects/wp-component-editor/.context/praxis/diagrams/architecture/release-pipeline.md` | 3 | 1 | 2 body; 1 history kept |
| `/data/projects/wp-component-editor/.context/praxis/diagrams/preview/initial-load-sequence.md` | 8 | 3 | 5 body; 3 history kept |
| `/data/projects/wp-component-editor/.context/praxis/diagrams/preview/live-update-cycle.md` | 6 | 3 | 3 body; 3 history kept |
| `/data/projects/wp-component-editor/.context/praxis/config/commands.json` | 34 | 1 | 33 prose values; 1 container-name hit kept; JSON parses |
| `/data/projects/wp-component-editor/marketing-site/public/downloads/starterkit-kit.zip` | stale | rebuilt | via `npm run build:kit` (nested repo) |

Both `.pot` files: no byte change (see below). Schemas: no change. Mermaid structure, node ids and fences are unchanged; only text inside node labels, edge labels, notes and prose bullets moved (the diff is 32 lines changed across the four diagrams, none structural).

## Sweep verification outcomes

Per-file (checker-matcher over each inventory file, after the edit):

- `first-run-install-flow.md`: 2 (frontmatter line 11, history entry) ; `release-pipeline.md`: 1 (frontmatter line 23); `initial-load-sequence.md`: 3 (frontmatter line 18); `live-update-cycle.md`: 3 (frontmatter line 20); `commands.json`: 1 (line 143). Every non-zero result is a confounder listed below; each was diagnosed before moving on.
- Token-file sweep (`rg -n -F -f tokens.txt .context/praxis/diagrams .context/praxis/config/commands.json`): exactly four hits, the four frontmatter `reason:` lines above. `commands.json`: 0 literal hits.
- `npm run check:prefix -- --slice psl-2-6`: 0 hits. Whole-domain `npm run check:prefix`: exit 0, `psl-2-2: 0 hits` through `psl-2-6: 0 hits`, `clean: 0 hits (1029 files scanned, 31 binary skipped)`.

## Confounder resolutions

- `commands.json:143`: `"container-names": "Do not hardcode container names beyond the sek_<site>_<service> convention (sek_premium_php_cli, sek_premium_mysql, sek_free_php_cli, sek_free_mysql); …"`. The `prose-bare-sek-underscore` regex matched `sek_` in `sek_<site>_<service>`. This is the Docker `CONTAINER_PREFIX` convention (allowlisted per the prompt), so the rewrite was deliberately suppressed.
- JSON key names: `sek-preview-payload-capture` (line 105 region and the `notes` key), `sek-data-manual-seed` (cited in line 156 as `classic-theme-testing.sek-data-manual-seed`) and the key `sek-preview-payload-capture` in `notes`: untouched; they are citation keys. Neither is a catalogue hit under the checker.
- Diagram history (kept as written, each a `reason:` line inside the frontmatter changelog): `first-run-install-flow.md:11` (the pds-2-5 creation entry, naming `sek-starter-install` and `sek_render_sections`), `release-pipeline.md:23` (the gl-1-2 entry naming `SEK_DOCS_BASE_URL`), `initial-load-sequence.md:18` and `live-update-cycle.md:20` (psl-2-5's `outdated` reasons, which state "/sek-preview/... is now /sekeditor-preview/..."). A first apply run rewrote these, which made the psl-2-5 entries read "/sekeditor-preview is now /sekeditor-preview"; I reverted the four diagrams with `git checkout -- .context/praxis/diagrams` (my own uncommitted edits only; the tree was clean at the start) and re-ran with the frontmatter skipped.
- Allowlist families in diagram bodies untouched: `sek-hero`, `sek-starter-template.php`, `partials.sek-sections`, `partials.sek-section`, `$sekAttr`, the `sek` CLI.

## Out-of-scope residuals

- None outside the rewritten files. The `outdated` status and the psl-2-5 reasons in `initial-load-sequence.md` and `live-update-cycle.md` are the documentation step's (`/mermaid-diagram update`): their bodies now carry the new names, so the documentation step can flip them to current.

## Template and framework residue (reported, not edited; for the phase review)

`rg -c --hidden -F -f tokens.txt .context/praxis/templates .frameworks` (lines):

- `.context/praxis/templates/evaluator/prompt.md`: 7
- `.context/praxis/templates/composition-diagram.md`: 3
- `.context/praxis/templates/generator/general.md`: 3
- `.frameworks/praxis/routes/create-next-tasks/SKILL.md`: 1
- `.context/praxis/templates/evaluator/php-evaluator.md`: 1
- `.context/praxis/templates/generator/product-docs-content.md`: 1
- `.context/praxis/templates/evaluator/prompt-markdown-only.md`: 1
- `.context/praxis/templates/generator/refactor.md`: 1
- `.context/praxis/templates/generator/provisioning-runbook.md`: 1
- `.context/praxis/templates/documentation/deviation.md`: 1

## Pre-brand diagram residue (reported, not edited; for psl-2-review)

`rg -c -i '\bwce|wceCurrentValues|wp-component-editor\.php'` (line counts, measured now; the prompt's task-creation counts were 31, 13, 15, 4, 10):

- `architecture/overall-architecture.md`: 32
- `architecture/crud-operations.md`: 14
- `architecture/wordpress-integration-bridge.md`: 16
- `architecture/reconciliation-flow.md`: 4
- `architecture/recursive-nesting.md`: 10

The first three differ from the prompt by one each (psl-2-5's documentation step has since added history lines that name the old forms; not investigated further).

## The `.pot` files

`make make-pot` (default `SITE=premium`) exit 0, both `.pot` regenerated; `make check-pot` exit 0 (`section-editor-kit.pot` and `section-editor-kit-pro.pot` up to date). `git diff -- site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot site/web/app/plugins/section-editor-kit-pro/languages/section-editor-kit-pro.pot`: empty. The regeneration produced byte-identical files: the rename was same-line, so no `#:` line reference moved, and no msgid or translator comment names a renamed identifier. No msgid changed. The remaining `sek`-shaped msgids (`SEK Config Editor`, `.sek.yml`) are allowlisted brand and CLI forms. Neither `.pot` hits the token file. Lesson `schema-generation-invariant`: the generator was run, nothing hand-edited.

## Schemas

`npm run check:schema` exit 0, no regeneration (the schemas embed no renamed name).

## The starter-kit ZIP

1. `git status --porcelain -- site/web/app/themes/` was empty before the build and is empty after (psl-2-5's three theme paths are committed in `e77fcb8b`).
2. `npm run build:kit` exit 0: `starterkit (Sage): 72 tracked, 0 hard-excluded, +7 pre-built public/build/ -> 79 files`; `starterkit-classic: 51 tracked -> 51 files`; `total size: 238.8 KB`; `committed theme trees confirmed byte-clean`.
3. Archive proof: `unzip -l` reports **167 entries** (1201349 bytes uncompressed; `unzip -Z1 | wc -l` = 167). The 167 are the 79 + 51 theme files plus the kit root files (for example `README.md`) and directory entries. Token sweep: `unzip -p … > kit.txt` (1.2 MB), then `rg -a -n -F -f tokens.txt kit.txt`: **0 hits**; the checker's matcher over the same text (all 22 regex rows plus the allowlist): **0 hits**. Expected renamed helpers present: `starterkit_classic_image`, `starterkit_classic_image_url`, `starterkit_classic_resolve_attachment_id` and `starterkit_classic_static_map` in `starterkit-classic/inc/helpers.php` (the P8 prefix); `starterkit_classic_url` appears once (the docblock psl-2-5 fixed); `sekeditor_text` appears 172 times; `starterkit/composer.json` is in the archive and `sekeditor/starterkit` appears once.
4. `cd marketing-site && npm run test`: exit 0, 6 files, 144 tests passed. The ZIP's sha256 was unchanged by the test run (`sha256sum -c` OK). `git -C marketing-site status --porcelain` shows only ` M public/downloads/starterkit-kit.zip`. The kit deploy is psl-5-3's.

## Gates

1. `npm run check:prefix` (whole domain): exit 0, 0 hits. `--slice psl-2-2`, `psl-2-3`, `psl-2-4`, `psl-2-5`, `psl-2-6` each exit 0.
2. `make check-pot` exit 0; `npm run check:schema` exit 0.
3. `cd marketing-site && npm run test` exit 0 (6 files, 144 tests).
4. `commands.json` parses as JSON (`JSON.parse`). Not run: `make test`, Playwright and the build gates, because this slice edits no runtime code (a comment in a test file and prose); the `check:prefix` gate covers the one `.spec.ts` edit.

## Cross-source check of rewritten identifiers (lesson `cross-source-schema-parity`)

Each new form in the diagrams and `commands.json` was searched in the plugin tree, `src`, `pro/src` and `scripts` (`rg -l -F`): `sekeditor_render_sections` 12 files, `sekeditor-starter-install` 6, `sekeditor-preview` 8, `_sekeditor_data` 35, `sekeditor/theme_directory` 17, `SEKEDITOR_DOCS_BASE_URL` 9, `sekeditor_bootstrap` 4, `sekeditor_extension_registry` 5, `sekeditor_section_renderer` 2, `sekeditorp/v1` 34, `sekeditorp-global-sections-edit` 10, `sekeditor-config` 20, `sekeditor_data` 37, `__sekeditorPreviewCleanup` 2. Every one hits. `wp/v2/sekeditorp_global` has no code hit by design: the row's note says the comment names "a REST path that never existed".

## Deviations

None.

- In-scope fix: four diagrams reverted once and re-applied with the frontmatter skipped (described under Confounder resolutions); not a deviation, because the prompt says history entries stay as written.

## Coordination notes

- psl-2-6 documentation step: the four diagrams' bodies now carry the new names. `initial-load-sequence.md` and `live-update-cycle.md` are `status: outdated` (psl-2-5's marker); the `/mermaid-diagram update` step can flip them. The documentation step must also stage the kit ZIP through `git -C marketing-site`.
- Kit ZIP and `commands.json`/diagrams are in different repos or trees: the ZIP is in the nested `marketing-site` repo.
- psl-5-1 keeps the five `--include-docs` hits psl-2-5 listed; psl-5-3 owns the kit deploy.

## Lessons applied

- **schema-generation-invariant**: ran `make make-pot` and `make check-pot` and `npm run check:schema` rather than editing an artefact; the generators produced no diff, confirmed with `git diff` over both `.pot` files. Rebuilt the ZIP only through `npm run build:kit`. The mtime-guard facet: I did not rewrite-restore any artefact.
- **git-listed-packagers-ship-only-tracked-files**: confirmed `git status --porcelain -- site/web/app/themes/` empty before the build, listed the archive (`unzip -l`, 167 entries), and named present helpers by path (`starterkit-classic/inc/helpers.php`, `starterkit/composer.json`) instead of trusting the builder's green.
- **cross-source-schema-parity**: searched every new identifier against the plugin and `src` trees (counts above) so no diagram or `commands.json` entry names a form the code does not use; the one exception is the never-existed REST path, per its row.
- **handoff-runtime-read**: read psl-2-5's `generator-result-1.md` ("State for psl-2-6") and the live `mapping.yaml`; took the diagram and `commands.json` scope from the token file and the checker, not the prompt's lists (the prompt listed four diagrams; the token file confirmed exactly those four).
