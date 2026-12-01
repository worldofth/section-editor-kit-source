# Generator — skt-7-1: SEK_Demo_Importer service + token fixtures + media sideload + _sek_data remap

You are a generator building the **optional demo-content importer** for the Section Editor Kit — a
plain-PHP service that seeds the twelve-section "Fieldwork" showcase page with real media, relational
entities, and a nav menu, so the showcase can be screenshotted for the marketing site and the in-plugin
admin docs. This task builds the **service class + static token fixtures + the bundled demo images**.
The admin button, capability/nonce, and remove action that trigger it are the next task (skt-7-2) — you
build the service so those hook cleanly onto it, but you do **not** register admin hooks here.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Read first

- `generator/importer-contract.md` (static context, in this task folder) — the plugin-side contract
  surface you code against. Read it before writing any remap or write code. It carries the load-bearing
  facts: the canonical `_sek_data` write shape (mirrored from `PostMeta::save()` line 47, NOT a call to
  `save()`), the `descendFields` recursive-descent visited-set contract your remap must mirror, the
  demo-images placeholder-id map, the canonical demo-content source, and the media/idempotency
  technique.
- `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` — the canonical
  demo-content source (per-section `_sek_data` shapes + demo values). Read the sections you author
  fixtures for.
- `.context/praxis/specs/starterkit-themes/assets/demo-images/manifest.yaml` — the authoritative
  filename → placeholder-id map (read it; do not hard-code the table from the contract doc).

## Placement (decided at task-creation time)

The importer is **plugin-side and self-contained**. The service class, the token `_sek_data` fixtures,
and a **copy** of the 12 demo images all land in the **free plugin** under a `demo-content/` home:

- `site/web/app/plugins/section-editor-kit/includes/DemoImporter.php` — the `\SEK\DemoImporter`
  service class (codebase convention: `\SEK\`-namespaced PascalCase, NOT a WP-global
  `SEK_Demo_Importer` — that name in the plan/research is the conceptual name only).
- `site/web/app/plugins/section-editor-kit/demo-content/` — the token fixtures (the placeholder-token
  `_sek_data` record, plus any relational-entity fixture data) and `demo-content/images/` (the copied
  demo image set). Copy the 12 JPEGs + `manifest.yaml` from
  `.context/praxis/specs/starterkit-themes/assets/demo-images/` here — do **not** sideload from the
  spec-assets path at runtime (it does not exist in a real install; the seeder must be self-contained).

This is theme-agnostic — the same seeder works whichever theme is active, which is what "wired for both
themes" (skt-7-2) means. Do not put the service in a theme.

## What to build

1. **`\SEK\DemoImporter` service class** with a clean public surface skt-7-2 can hook onto — at minimum:
   - `import(): array` (or a result object) — runs the full seed: insert entities in dependency order,
     build the `token → new ID` map, remap the `_sek_data` record, write it once to the showcase page.
     Returns a summary (created ids, the target page id) for the admin notice.
   - `remove(): array` — deletes exactly the entities carrying the `_sek_demo_content` marker and clears
     the showcase page's seeded `_sek_data` (skt-7-2 wires the opt-in action; the method lives here).
   - `isImported(): bool` — reads the version option / marker so the admin surface can show the right
     state and so a re-run is idempotent.
   Keep the class free of `admin_post` / nonce / capability wiring — that is skt-7-2's surface. The
   method bodies do the work; the hooks come later.

2. **Token fixtures** — author the placeholder-token `_sek_data` record fresh from the vocabulary doc's
   demo content. Use the `@@att:` / `@@post:` / `@@term:` / `@@user:` / `@@menu:` scheme (contract §3).
   Reproduce the page envelope `{page_tabs: {content_tab: {content: [{id, handle, templatePath,
   values}]}}}` so the seeded page renders through the same loop the section templates use. Block-12
   `embeddedCta` uses `handle: 'cta'` (the skt-5-6 iteration-2 correction — never `cta-1`), and its
   values nest under `values`, never flat.

3. **Media sideload** — copy the bundled images into `demo-content/images/`, then sideload each into
   the media library (contract §5). Note the local-vs-remote distinction: `media_handle_sideload()`
   takes a `$file_array` pointing at a **local temp file**, and `download_url()` is the helper that
   fetches a **remote URL** into such a temp file. Because your images are already local bundled files,
   the direct path is to copy each bundled file into a temp path (`wp_tempnam()`) and pass that to
   `media_handle_sideload()` — you do NOT need `download_url()` for a file that is already on disk. (If
   you deliberately choose to re-fetch from the manifest's pinned Picsum `source_url` at import time
   instead, that is `download_url()` + `media_handle_sideload()`, but it adds a network dependency the
   bundled copy exists to avoid; prefer the local path and record the choice as a deviation either way.)
   Set `_source_url` and the `_sek_demo_content` marker on every created attachment. Handle each image
   with per-image error handling; run sequentially (bundle is small).

4. **Relational entities** — insert the terms / author / posts / menu the relational fields
   (`post-object`, `taxonomy`, `user`, `menu` — see the `related-articles`, `find-us`, `callout`
   vocabulary sections) reference, each carrying the `_sek_demo_content` marker, looking up
   terms/menus by slug before creating (idempotency, contract §5).

5. **The remap + single write** — this is the load-bearing correctness surface:

   **`section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5, prescribed).** The
   token → ID remap walks the `_sek_data` tree and MUST recurse the config/data tree by the same
   discriminators `descendFields` uses (`sections` / `children` / `tabs`), acting on token-bearing
   leaves at every nesting level — do NOT write a flat top-level scan or a find-paths-then-loop walker.
   Section instances (and their token-bearing leaves) live at arbitrary depth; the real Fieldwork
   content already nests tokens inside block-12's `embeddedCta` `sections` instance, so the recursion is
   exercised, not hypothetical. `descendFields` is `private` — write your own recursive walker that
   visits the same set of leaves (parity is on the visited set, not the code). After remapping, write
   **once** via the canonical shape from contract §1:
   `update_post_meta($pageId, '_sek_data', wp_slash(wp_json_encode($remapped)))`. Do **not** call
   `PostMeta::save()` (it is `$_POST`-coupled and returns silently for a non-form caller — record this
   resolution of the spec's open "canonical writer?" question in your handoff).

6. **Idempotency scaffolding** — a version option + the marker meta so `isImported()` is truthful and a
   second `import()` does not duplicate (slug lookups before create; skip already-seeded entities).

## Predecessor Output & current state

Read these predecessor handoffs at runtime before writing — the drift they carry is load-bearing
(`handoff-runtime-read`, weight 5). Enumerate which you read in your process reflection's
`predecessor_reads`.

- **skt-4-3 (passed) — the demo image set.** `handoffs/task-creation-result.md` +
  `generator-result-1.md` under `tasks/skt-4-3/`. The 12 pinned Picsum images + `manifest.yaml` landed
  at `.context/praxis/specs/starterkit-themes/assets/demo-images/` — the **spec-assets dir**, NOT a
  theme fixtures dir (the plan's "shared theme fixtures location" resolved to the spec-assets dir).
  Copy them into the plugin's `demo-content/images/`; the manifest's `role` field is the
  filename → placeholder-id map.
- **skt-5-6 (passed) — block-12 callout demo shape.** `tasks/skt-5-6/handoffs/generator-result-2.md`
  (iteration 2 is the passing one — read it, and iter-1 if it carries the base shape). The
  `embeddedCta` demo instance is `[{id, handle: 'cta', values: {heading, description}}]` (nested under
  `values`, never flat); the vocabulary doc's block-12 demo JSON was corrected `cta-1` → `cta` in
  iteration 2 and is the canonical source.
- **skt-6-5 (passed) — relational shapes (theme-agnostic).**
  `tasks/skt-6-5/handoffs/generator-result-1.md`. Confirms the stored shapes are identical across both
  engines; the `related-articles` relational fields (`post-object` `{id,title,type,url}`, `taxonomy`
  `[{id,name,slug,taxonomy}]`, `user` `{id,name,avatar}`, `menu` `{id,name,slug,locations}`) are the
  token-bearing fields the importer seeds and remaps.

## Boundaries

- All service + fixture + image work lands under
  `site/web/app/plugins/section-editor-kit/` (`includes/DemoImporter.php`, `demo-content/**`) and its
  wiring line in `section-editor-kit.php`. Do **not** author admin-button / nonce / capability /
  `admin_post_*` wiring — that is skt-7-2 (build the `import()`/`remove()`/`isImported()` surface it
  hooks onto).
- Do not edit the themes (`sage/`, `fieldwork/`, `fieldwork-classic/`).
- Do not run git staging/commits — the orchestrator commits after the pipeline. You may run the
  seeder via `wp eval`/agent-browser during development to verify your work; the evaluator re-runs the
  gate.
- `> grep is aliased to rp` — use the Grep tool or `rg` directly; never `grep`/`grep -E` from Bash.

## Output

Return a summary in the generator-result handoff format
(`.context/praxis/templates/handoff/generator-result.md`): what was implemented; files changed (the
service, the fixtures, the copied images, the wiring line); **deviations** (the plugin-side placement
if you departed from it, the images copy-from-spec-assets reconciliation, the resolved canonical-writer
question, the token scheme, any relational-entity or idempotency design choice); and **lessons applied**
— enumerate BOTH prescribed lessons by id with concrete evidence: where the remap recursively descends
the tree (`section-callsites-must-mirror-reconciliations-recursive-descent`), and which predecessor
handoffs you read and what drift they carried (`handoff-runtime-read`). Surface any carry-forward for
skt-7-2 (the `import()`/`remove()`/`isImported()` signatures it must hook; the marker meta key it
filters on; the target showcase page id/slug convention).

After completing all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`, including the `predecessor_reads` list.
