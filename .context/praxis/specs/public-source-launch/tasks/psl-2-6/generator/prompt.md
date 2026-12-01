# Generator: psl-2-6 — Rename slice 5: prose-only forms, diagrams, `commands.json` prose, both `.pot` files and the starter-kit ZIP

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator running the last rename slice: a mechanical prose sweep plus the regeneration of the committed artefacts the rename makes stale. Follow `.context/praxis/templates/generator/mechanical-sweep.md` (its three-part contract: a frozen catalogue and inventory, a per-file grep after each edit, a full-tree post-sweep grep; its confounder and out-of-scope residual handling; its output format), with the adaptations below. Unlike a pure mechanical sweep, you also run the artefact generators, because their output is the deliverable.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`, `MKT` = `marketing-site` (a nested repo; commit with `git -C marketing-site …`).

## Why this task exists

Slices psl-2-2 to psl-2-5 renamed every identifier class across the sweep domain, prose included (the slice rule set at psl-2-1's task creation). Three things remain:

- the mapping rows assigned to `psl-2-6`: forms that occur only in prose and never in a theme file;
- the live praxis files outside the sweep domain that still name old identifiers: the diagrams under `.context/praxis/diagrams/` and the prose in `.context/praxis/config/commands.json`;
- the committed artefacts the rename makes stale: both `.pot` files and the starter-kit ZIP in `marketing-site`.

Spec requirement (Prefix rename): "The `.pot` files, the Composer locks and autoload, and the kit ZIP are regenerated and their freshness gates pass." (The Composer half was psl-2-2's.)

## Predecessor output: read live before you plan

Glob each predecessor's `handoffs/generator-result-*.md` under `.context/praxis/specs/public-source-launch/tasks/<id>/` (psl-2-1 to psl-2-5) and read the highest number, plus its progress session (lesson `handoff-runtime-read`). Take from them: the mapping and any rows added since psl-2-1; each slice's final `check:prefix` counts; every diagram a slice's documentation step marked `outdated` with psl-2-6 as the owner; every coordination note addressed to `psl-2-6`; and psl-2-5's "State for psl-2-6" note.

## The frozen catalogue and inventory (adapted)

The catalogue is `scripts/prefix-rename/mapping.yaml` as it stands when you start: every row's `old` → `new`. Do not edit it; a form it lacks is surfaced, not silently added. This task's catalogue covers **all** rows, not only the `psl-2-6` rows, because the out-of-domain files below never passed through the earlier slices.

The inventory cannot be frozen at task creation, because the slices before you change it. Freeze it as your first step, before any edit. Capture the per-file counts with `rg -c` (never by transcription; mechanical-sweep.md § Static Context Contract). Build the fixed-string token file from the `old` of every `match: literal` row; for each `match: regex` row, run its `pattern` separately with `rg -c -P -e`, because a regex in a `-F` file matches nothing. Write the result into your handoff under "Frozen inventory" (one line per file with its count, plus `(×N)` for any line carrying more than one form). The inventory has three parts:

1. **In-domain `psl-2-6` rows:** `npm run check:prefix -- --slice psl-2-6` (record the hit list).
2. **Diagrams:** every file under `.context/praxis/diagrams/` that the token file hits (`rg -c --hidden -F -f <token file> .context/praxis/diagrams`). At minimum the plan names `architecture/first-run-install-flow.md`, `architecture/release-pipeline.md`, `preview/initial-load-sequence.md` and `preview/live-update-cycle.md`; include any other diagram that hits.
3. **`commands.json` prose:** `rg -c -F -f <token file> .context/praxis/config/commands.json` and the hit lines (for example `docker-db-query`, `wp-eval-bootstrap-globals`, `classic-theme-testing`, `browser-testing.sek-preview-payload-capture`, and `notes.*`).

Report but do not edit:

- `.context/praxis/specs/`, `.context/praxis/lessons/` and `.context/praxis/research/`: historic records that describe the past (plan, psl-2-6). Never rewritten.
- `.context/praxis/templates/` and `.frameworks/`: templates and framework references that name project identifiers as examples. Count the hits per file (`rg -c --hidden -F -f <token file> .context/praxis/templates .frameworks`) and list them under "Template and framework residue" for the phase review to decide (template changes go through a review's Section 3, not a sweep). Do not edit them.
- `docs-site/` pages: psl-5-1's (the plan's docs stratum).
- **Diagrams that carry pre-brand `wce` identifiers.** These predate the sek-brand rename and contain no `sek` form, so your token file does not reach them. At task creation the counts were 31 for `architecture/overall-architecture.md`, 13 for `crud-operations.md`, 15 for `wordpress-integration-bridge.md`, 4 for `reconciliation-flow.md` and 10 for `recursive-nesting.md`, from `rg -c -i '\bwce|wceCurrentValues|wp-component-editor\.php' <diagram>`. psl-2-5's documentation step marks the first three `outdated`. Count all five and list them under "Pre-brand diagram residue" for psl-2-review. Do not edit them; rewriting `wce` names is outside the `sek` mapping.

### Confounders (do not rewrite)

- In `commands.json`: JSON **key names** that spell an old form (`sek-preview-payload-capture`, `sek-data-manual-seed`) stay. Other prompts, templates and lessons cite them by key, so renaming a key breaks every citation. Rewrite the prose values only. Docker container names (`sek_free_php_cli`, `sek_premium_mysql`) and the `CONTAINER_PREFIX` convention are allowlisted; keep them.
- In diagrams: file names, CSS classes, `data-sek-*`, `sek:*` events, `$sekAttr`, `window.sekInit`, `.sek.yml`, the `sek` CLI, and every other allowlist family. A diagram's own changelog or history entries that record what was true at an earlier date stay as written. Rewrite the current-state labels and notes.

## What to do

### 1. The prose sweep

For each inventory file: edit, then re-run the per-file grep (expected zero catalogue hits outside confounders), and diagnose any non-zero result before moving on. For diagrams, change only identifier text inside node labels, edge labels and notes; keep the mermaid structure, node ids and fences byte-identical otherwise (the documentation step validates each changed diagram with `/mermaid-diagram update`, and `mermaid-cli` is not run in dispatched steps). Then the full-tree post-sweep greps: `npm run check:prefix` (whole domain, no `--slice`) and the token-file sweep over the diagrams and `commands.json`.

### 2. Both `.pot` files

`make make-pot` (default `SITE=premium`, the only container with both plugins mounted), then `make check-pot`. Read the diff of each `.pot` (`git diff -- FREE/languages/section-editor-kit.pot PRO/languages/section-editor-kit-pro.pot`). Expected changes are `#:` line references and any translator comment that named a renamed identifier. No msgid should change, because no msgid contains a prefixed identifier (research §11). A changed msgid is surfaced in the handoff with its source line. Lesson `schema-generation-invariant`: run the generator, never hand-edit the artefact.

### 3. Schemas

`npm run check:schema`. Expected to pass with no regeneration, because the schemas embed no renamed name (their `$id` host is allowlisted). If it fails, run `npm run generate:schema`, read the diff, and record why a schema changed.

### 4. The starter-kit ZIP

1. Confirm `git status --porcelain -- site/web/app/themes/` is empty. The earlier slices' theme edits are committed, and no `psl-2-6` row lives in a theme file (psl-2-1's assignment rule). The builder (`marketing-site/scripts/build-kit-zip.mjs`) fails when the theme trees are dirty after packaging. If the trees are dirty, stop: record what is dirty and do not build.
2. `cd marketing-site && npm run build:kit` (run as `cd /data/projects/wp-component-editor/marketing-site && npm run build:kit`).
3. Prove the archive (lesson `git-listed-packagers-ship-only-tracked-files`). Run `unzip -l marketing-site/public/downloads/starterkit-kit.zip` and record the entry count. Then grep the archive's text entries for every catalogue `old` form (`unzip -p marketing-site/public/downloads/starterkit-kit.zip > <scratchpad>/kit.txt`, then `rg -a -n -F -f <token file> <scratchpad>/kit.txt`; `-a` because the archive also holds images, and `rg` treats a file with NUL bytes as binary): no hit, or only hits that an allowlist rule covers, each listed with its rule id. Name one renamed helper you expect in the archive (a theme helper under its P8 prefix) and show it is present.
4. `cd marketing-site && npm run test`.

The kit deploy is psl-5-3's, not yours.

## Gates you run yourself (sequential)

1. `npm run check:prefix` (whole domain): exit 0. Each slice's `--slice` alone also exits 0.
2. `make check-pot`, `npm run check:schema`.
3. `cd marketing-site && npm run test`.

## Boundaries

- Edit only the inventory files, the two `.pot` files (through `make make-pot`), and the ZIP (through `npm run build:kit`). Never edit the mapping, the allowlist, a historic record, a template, or a docs-site page.
- Never stage or commit; no sub-agents.

## Lessons to apply

The task's `lessons` array is `[schema-generation-invariant, git-listed-packagers-ship-only-tracked-files, cross-source-schema-parity, handoff-runtime-read]`. Read each detail file. `handoff-runtime-read`: the predecessors' handoffs, not the plan, tell you which diagrams were marked `outdated` for you and which theme paths psl-2-5 changed and committed. `cross-source-schema-parity`: each diagram and `commands.json` entry you rewrite mirrors live code; check every rewritten identifier against the code it names (`rg -n -F '<new identifier>'` over the plugin tree must hit), so the prose cannot name a form the code does not use.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`, following `mechanical-sweep.md` § Output Format: the "Frozen inventory"; files changed with per-file counts before and after; the per-file and full-tree sweep outputs; confounder resolutions with `file:line`; out-of-scope residuals; "Template and framework residue" (per-file counts, for the phase review); "Pre-brand diagram residue" (the five `wce` counts, for the phase review); the `.pot` diffs summarised; the schema result; the ZIP proof (entry count, the token sweep, the expected helper); the `## Gates` section; a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`); Lessons applied with each lesson id verbatim and the concrete step that applied it.

Write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
