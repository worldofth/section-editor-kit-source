# Generator: psl-5-1 — Docs-site pages for the rename, schema refresh, slug check, docs stratum of check:prefix closed

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator bringing the docs site in line with the `sek` → `sekeditor` rename that shipped as free 1.0.1, so that psl-5-3 can deploy it and the spec's rename sweep returns zero hits with docs-site included. Follow `.context/praxis/templates/generator/product-docs-content.md` as **a rename-pass departure from its § "Line-edit adaptation"**. That adaptation's pin ("never a documented fact, path, count, or identifier") forbids this task's deliverable, which changes identifiers, so its pin is replaced by this one: every changed identifier, quoted line and behaviour sentence equals executing source. Keep Discipline 3 (with its per-path, step-and-actor and data-flow clauses), Discipline 4 (tier badge and leak grep) and Discipline 5 (voice), and the prose conventions; Discipline 2 (screenshot `consumedBy` reconcile) applies only as stated in step 6 below, because you add no image embeds. Its § Boundaries apply, with the additions in this prompt's Boundaries.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`, `DOCS` = `docs-site` (a nested git repo: search it with an explicit `docs-site/` path or from inside it, because root `rg` skips it; lesson `nested-repo-extraction-inheritance-breaks`).

## Why this task exists

Spec Requirements, Sites and launch: "Docs-site reflects the renamed API; any changed page slug redirects; `check:docs-links` and docs-site's own tests pass." Prefix rename: the sweep "returns zero hits across … docs-site". The Phase 2 slices renamed the monorepo only; docs-site is a nested repo owned by this task, and five open coordination notes are addressed to it. Spec What We Don't Know: "Whether any docs-site page slug changes with the rename and so needs a redirect." This task answers it with evidence.

## Predecessor output: read live before you plan

Read the open notes addressed to this task: `rg -n '^COORDINATION-NOTE \(open\): \[[^]]*→ psl-5-1' .context/praxis/specs/public-source-launch/progress/session-033.md`. At authoring there are five (re-carried at session-033, `:117` to `:121`): the `download.mdx` manual-update section; the docs-site schema copy; the six pages naming old functions and filters; the five old REST namespace hits; and the 73-hit docs stratum. Each is a deliverable below; quote each in your handoff with how you closed it.

Glob the newest `handoffs/generator-result-*.md` of psl-2-7, psl-3-3 and psl-3-5 under `.context/praxis/specs/public-source-launch/tasks/<id>/` and read each one's Deviations and any `For psl-5-1:` line (lesson `handoff-runtime-read`). At authoring each records no deviation; quote what you find. psl-3-3's `## For psl-5-1` section (its `generator-result-1.md`) is the download-page note's origin. psl-3-5 added `## 1.0.1 (current)` to `DOCS/src/content/docs/changelog.mdx`, and its pre-rename pair ("`sek()` or `sek_render_sections()`") is allowlisted on purpose by the `rename-notice-old-calls` rule (`scripts/prefix-rename/allowlist.yaml`, added at psl-3-review H2): do not rename it.

Read the current state of every file before changing it; locate by identifier, never by the line numbers quoted here.

## Read first (runtime-read list)

- `scripts/prefix-rename/mapping.yaml` (the committed D5/D6 mapping; each `check:prefix` hit names its row id in brackets) and `scripts/prefix-rename/allowlist.yaml` (what stays, and why).
- The voice authority, live: `.context/brand/subjects/wp-component-editor/system/voice.yaml` and `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md`.
- The shipped code each page describes (the truthfulness authority; index files over 500 lines with `rg -n 'function '` first): `FREE/section-editor-kit.php` (`function sekeditor()`), `FREE/includes/helpers.php` (`sekeditor_text`, `sekeditor_render_sections` and the other template helpers, and the `sekeditor/*` filters they apply), `FREE/includes/StarterInstaller.php` (`PAGE_PHP_REPLACEMENT`, quoted by `demo-sections.mdx`), `FREE/includes/Updater/GitHubUpdater.php` (the updater: `update_plugins_github.com` and `plugins_api` hooks, caching and fail-soft behaviour), the REST route registrations (`rg -n "register_rest_route|sekeditor/v1|sekeditorp/v1" FREE/includes PRO/includes`), and the theme-owned image helpers per plan decision P8 (`site/web/app/themes/starterkit/app/helpers.php` `starterkit_image`, `site/web/app/themes/sage/app/helpers.php` `sage_image`, `site/web/app/themes/starterkit-classic/inc/helpers.php` `starterkit_classic_image`).
- The pages and files the sweep names (see step 1), read in full before editing, and their sibling pages for register.
- `DOCS/src/lib/field-reference/generate.mjs` (`PREMIUM_ALLOWLIST`, `computeFragments`, the orphan removal near `rmSync`), `generate.test.ts`, `DOCS/scripts/check-field-reference.mjs`, and the two pages that import the `global-section` fragment: `DOCS/src/content/docs/reference/field-types-catalogue.mdx` and `DOCS/src/content/docs/defining-sections/global-sections-authoring.mdx` (each has the `GlobalSectionOptions` import and use); `DOCS/src/components/Premium.astro` (the premium badge).
- `DOCS/astro.config.mjs` (the sidebar; the label "The sek_render_sections() template tag"; no `redirects` key today).

## What to do

### 1. Baseline (before any edit)

Write each multi-line check to a scratch file (`mktemp -d`, path printed once and reused) and run it with `bash <file>`.

- `npm run check:prefix -- --include-docs > "$tmp/prefix-before.txt" 2>&1; echo "exit=$?"`. At authoring it ends `FAILED: 73 hits in 16 files` with per-slice counts psl-2-2 1, psl-2-3 49, psl-2-4 18, psl-2-5 5, psl-2-6 0. Record what you find; if the count differs, explain the difference before acting on it.
- The route list before: `cd docs-site && npm run build`, then `find dist -name index.html | sed 's#^dist##; s#index\.html$##' | sort > "$tmp/routes-before.txt"` (run from inside `docs-site`) and record the count. Confirm `git -C docs-site status --porcelain` is still empty after the build (the build rewrites `_generated/*.mdx`; a change there at baseline is a stop to report).

### 2. The rename pass

For every hit in `prefix-before.txt`, change the old form to its mapped form (`mapping.yaml`) and trace the new name to the shipped code that defines it, in a truthfulness table `docs file | old | new | defined at (file:line of the executing definition) | plugin`. Rules:

- **Facet (a) of lesson `trace-docs-claims-per-execution-path`, per identifier:** each hit takes the name its own `mapping.yaml` row gives (the row id is in brackets on the hit), traced to the plugin that defines that name: free's rows give `sekeditor_*`, `SEKEDITOR_*`, `sekeditor/v1/...`; Pro's rows give `sekeditorp_*`, `SEKEDITORP_*`, `sekeditorp/v1/...`. A page's subject does not choose the prefix. A Pro page may name a free-owned name when the sentence is about free's data: `core-concepts/global-sections.mdx` names `_sek_data`, free's post meta (row `meta-sek-data` → `_sekeditor_data`, written by free and read by Pro), so it becomes `_sekeditor_data`, never a `sekeditorp` form (change only the name; the sentence, "its values live in that page's `_sek_data`", stays true and needs no plugin attribution, which Discipline 4 would not allow anyway). For REST routes the page's plugin does decide: a route a Pro page documents must be one Pro registers. The notes' REST forms are `sekeditor/v1/render-content`, `sekeditorp/v1/usage` and `sekeditorp/v1/migrations`; confirm each against `register_rest_route` (Pro registers sub-routes under `/usage/` and `/migrations/`, no bare `/usage` route, so keep whatever sub-path the page names and check it exists).
- **Theme helpers (plan P8):** a `sek_image*` call on a page takes the prefix of the theme that page's example belongs to (`starterkit_`, `sage_`, `starterkit_classic_`). Read the surrounding example to decide which theme it is, and say so in the table row.
- **Quoted code must equal shipped code.** Where a page quotes source verbatim (`demo-sections.mdx` quotes `StarterInstaller::PAGE_PHP_REPLACEMENT`, including variable names such as the renamed `$sek_out`), copy the live constant's text, not a hand-renamed version.
- **The sidebar label** at `DOCS/astro.config.mjs` ("The sek_render_sections() template tag") is renamed; its `slug` is not touched.
- **Prose around a renamed name stays true.** If a sentence describes behaviour (a filter's arguments, a default, when a hook fires), re-read the executing code and correct the sentence if it is false today; record each such change as a row.
- Text inside the allowlist (the changelog pair, CSS classes, `data-sek-*`, `.sek.yml`, the `sek` CLI, DOM ids under `slug-prefixed-dom-names`) stays. If you believe a hit should be allowlisted rather than renamed, stop and record it as `decision: needed` in your handoff; never edit `allowlist.yaml` yourself.

### 3. The download page (`DOCS/src/content/docs/getting-started/download.mdx`, `## Update the plugin`)

The section says "Updates are manual for now" and ends "Until that is settled, update by uploading the new ZIP." Both are false for copies at 1.0.1 or later installed from the GitHub release, which find updates through WordPress (`GitHubUpdater.php`: `update_plugins_github.com`, `plugins_api` for "View details"); a 1.0.0 copy has no updater and is updated once by hand. Rewrite the section to say exactly that, traced row by row to the updater's executing lines (step-and-actor clause: name what the reader sees and where, credit WordPress core for the Updates screen and the plugin for the check). Keep the existing true parts (the upload-ZIP steps, WordPress's requirement check) for the 1.0.0 case. Do not promise a check frequency or timing the code does not set; if you state one (for example the cache lifetime), cite the constant. The page describes the GitHub download only (the wp.org channel has no updater and is out of scope for this spec).

### 4. The docs-site schema copy and the generated field reference

`cmp docs-site/src/lib/field-reference/section.schema.json FREE/schemas/section.schema.json` differs at authoring only by the `global-section` arm (psl-1-5 D1 removed it from free's union; the psl-1-review maker decision accepts the loss with no Pro-side schema extension). Then:

1. Copy free's committed schema over the docs-site copy (`cp`), and prove `cmp` exits 0.
2. `cd docs-site && npm run generate:field-reference`. The generator removes orphaned fragments, so `_generated/global-section.mdx` is deleted (a tracked deletion; correct, lesson `schema-generation-invariant`: regenerate, never hand-edit).
3. Make the consumers true, because the deletion breaks them as written. There are two pages that import the fragment (`rg -n 'global-section\.mdx|GlobalSectionOptions' docs-site/src` lists them; re-run it and handle every hit):
   - `DOCS/src/content/docs/reference/field-types-catalogue.mdx` imports `GlobalSectionOptions` from that fragment (its import block) and renders `<GlobalSectionOptions />` after `<SectionPickerOptions />`. Remove the import and the element. In its place write a short prose entry for `global-section` that keeps the field type findable and points to `defining-sections/global-sections-authoring` for the field type, badged with the site's premium component, `<Premium />` (`DOCS/src/components/Premium.astro`, imported as `defining-sections/config-editor.mdx` does; Discipline 4: the badge says only that it is in the premium download, nothing about how the split is built). Say nothing about schemas or builds to the reader. The page's frontmatter `description` ("The generated catalogue of every field type and its valid config options.") is no longer wholly true once one entry is prose: adjust it so it is.
   - `DOCS/src/content/docs/defining-sections/global-sections-authoring.mdx` imports the same fragment (its import block) and renders `<GlobalSectionOptions />` under `## The \`global-section\` field type`. Remove both. The paragraph after the element already states the field's config (the common base only, "nothing more", no `options` object), so no replacement table is needed; re-read it once the element is gone and keep it true. No page links a `#global-section` anchor (checked at task creation; re-check with `rg -n '#global-section' docs-site/src`).
   - `generate.test.ts` "marks the premium arm (global-section) with a tier label" now asserts a fragment that cannot exist. Replace it with a test that is true and still guards the tier-label path: for example, call `computeFragments` with a small inline schema holding one allowlisted arm and assert the `**Premium**` label, and assert that the real schema yields no `global-section` fragment. Decide what `PREMIUM_ALLOWLIST` and the comment above it (`generate.mjs`, "`global-section` is already an arm in the committed schema …") should say now that the arm is absent, make the comment true, and record the decision.
   - `defining-sections/global-sections-authoring.mdx` keeps documenting the type in prose (plan bullet from psl-1-review M1).
4. `cd docs-site && npm run check:field-reference` exits 0 (no orphaned fragment, every fragment fresh).

### 5. Slugs

After all edits, build again and list routes the same way into `routes-after.txt`; `diff routes-before.txt routes-after.txt; echo "exit=$?"`. Expected `exit=0` (the rename changes identifiers, not file names). If any route changed, add a host redirect for it: create `DOCS/public/_redirects` with one line per changed route, `/<old>/ /<new>/ 301`, and a `#` comment line saying why (Netlify reads it; Astro copies `public/` into `dist/`, so prove it with `cmp public/_redirects dist/_redirects`). Do not use Astro's `redirects` config: with no adapter the installed Astro emits a `<meta http-equiv="refresh">` page with no status code (its `config.d.ts`), which is not a 301. psl-5-2 adds its platform-host rule to the same file later. Record old → new. Record the diff output either way: it is the spec's open-question answer.

### 6. Screenshot texts

`DOCS/src/assets/screenshots/RECIPE.md` and `manifest.yaml` carry sweep hits (the old REST namespace, `_sek_data` in a manifest comment). Edit the text only; add, move or remove no embed or record, so the `consumedBy` index is unchanged (prove it: `git -C docs-site diff -- src/assets/screenshots/manifest.yaml` touches no `consumedBy`, `path` or `id` line). A capture whose pixels show a pre-rename name (an admin URL, a page slug) is not re-shot here: list each one you can identify from the manifest's `source.url` and the page text in a `For psl-5-review:` line.

### 7. Close the stratum

Before the orchestrator commits, the full gate cannot exit 0: `check-prefix-sweep.mjs` lists docs-site files from `git -C docs-site ls-files`, which still lists the deleted (unstaged) `_generated/global-section.mdx`, and reading it fails. So run two checks:

1. `npm run check:prefix -- --include-docs > "$tmp/prefix-after.txt" 2>&1; echo "exit=$?"`: expected `exit=2` with exactly one error line, on stderr, `[check-prefix] could not run: cannot read docs-site/src/lib/field-reference/_generated/global-section.mdx: ENOENT…`. npm's two `>` header lines and blank lines are expected and are not findings; any other line (a hit, another file) or another exit is a finding to resolve.
2. The stratum proved clean in process, over the files that exist: write a scratch `.mjs` script (run from the repo root with `node <file>`) that imports `REPO_ROOT`, `loadContract`, `listDomainFiles`, `isBinaryFile` and `findLineHits` from `/data/projects/wp-component-editor/scripts/check-prefix-sweep.mjs` and mirrors `runCheck`'s per-file loop (read it in that file: `const { rows, rules } = loadContract()`, skip `isBinaryFile(file.abs)`, split the text on `\n`, `findLineHits(line, rows, rules)` per line), with one change: from `await listDomainFiles(REPO_ROOT, { includeDocs: true })` keep only entries whose `display` starts with `docs-site/` and whose `abs` passes `existsSync`. It prints `docs hits <n> files <m>`. Run it on the baseline first (before any edit, at step 1) to prove it reproduces the gate (`docs hits 73 files 16` at task creation), then after the edits: `docs hits 0`. Quote the script and both outputs.

The full gate's `clean: 0 hits` with exit 0 is re-proved after the commit (psl-5-2's gate 3 and psl-5-3's verifier). Then the gates below.

## Gates you run yourself (sequential)

1. `cd docs-site && npm run type-check`, `npm test` (the voice gate `no-emdash.test.ts` included), `npm run build`, `npm run check:field-reference`: exit 0 each; record the test totals and the page count.
2. `npm run check:docs-links` (root): exit 0, `docs-links.json is up to date` (lesson `nested-repo-extraction-inheritance-breaks`, root-suite-coupling facet: it reads the docs checkout).
3. Step 7's two checks (the full `--include-docs` gate at `exit=2` naming only the deleted fragment; the in-process docs stratum at `docs hits 0`). Then `npm run check:prefix` (no flag): `exit=0` (the monorepo stratum stays clean; it does not read docs-site).
4. `NO_COLOR=1 npx vitest run scripts/check-prefix-sweep.test.ts` from the root: green (it covers the checker, including its `--include-docs` fixture case).
5. Discipline 4 leak grep and Discipline 5 voice grep over every changed `.mdx` (`git -C docs-site diff --name-only -- '*.mdx'`): each hit classified per the template. Write the em-dash check by codepoint (`rg -c '\x{2014}'`), never a pasted glyph (lesson `detector-must-not-contain-its-own-token`); a test you write that bans a token builds the token from parts.
6. `git -C docs-site status --porcelain` lists only the pages (both fragment consumers included), `astro.config.mjs`, `public/_redirects` if step 5 created it, the schema copy, the regenerated `_generated/` changes (the `global-section.mdx` deletion; any other fragment change explained), `generate.mjs` and `generate.test.ts`, `field-types-catalogue.mdx`, the two screenshot text files; `git status --porcelain` in the monorepo lists only this task's `handoffs/`.

## Boundaries

- Files you may change: docs-site pages under `src/content/docs/`, `astro.config.mjs` (the sidebar label only), `public/_redirects` (new, only if step 5 found a changed route), `src/lib/field-reference/section.schema.json` (copied, never hand-edited), the regenerated `_generated/` tree (by the generator only), `generate.mjs` (comment and allowlist constant only) and `generate.test.ts`, `src/assets/screenshots/RECIPE.md` and `manifest.yaml` (text only), and this task's `handoffs/`. Nothing in the monorepo outside `handoffs/`: a fault in shipped code, `mapping.yaml` or `allowlist.yaml` goes in your handoff as `decision: needed` or a `For psl-5-review:` line.
- The changelog page's 1.0.1 and 1.0.0 entries are history: no edit.
- Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`, in the monorepo or in docs-site. The orchestrator commits. No sub-agents.

## Lessons to apply

The task's `lessons` array is `[trace-docs-claims-per-execution-path, nested-repo-extraction-inheritance-breaks, detector-must-not-contain-its-own-token]`. Read each detail file under `.context/praxis/lessons/`. In this task: every renamed name and every behaviour sentence you touch is traced to its executing line in the plugin the page documents (facet (a)), the updater sentences along the reader's steps (facet (d)); every search of docs-site names the path explicitly; every banned-token check is written by escape.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`. Open it with bare header lines:

docs_head_before: <git -C docs-site rev-parse --short HEAD before any edit>
prefix_before: <the FAILED line, exit>
prefix_after_gate: <exit 2; the one cannot-read line>
prefix_after_inprocess: <docs hits 0 files 0>
schema_cmp: <exit after the copy>
fragments_removed: <list, expected global-section.mdx>
routes_before: <count>
routes_after: <count>
routes_diff_exit: <0|1>
redirects_added: <none | old -> new, ...>
docs_gates: <type-check exit; test totals; build pages; check:field-reference exit>
check_docs_links: <exit>

Then: the five notes quoted with how each closed; predecessor Deviations quoted; the truthfulness table (every rename row and every behaviour row); the download-page rewrite (before and after, with its trace rows); the catalogue entry and the test and comment decisions; the screenshot text edits and any `For psl-5-review:` capture list; the leak and voice grep evidence per file; the `## Gates` section; a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`); Lessons applied, each lesson id verbatim with the concrete step that applied it; and a `## For psl-5-3` section giving a `<LIVE_CHECK_PATH>` and `<LIVE_CHECK_NEEDLE>` (a renamed identifier on a renamed page, for example `/defining-sections/render-sections-template-tag/` and `sekeditor_render_sections`, confirmed present at least once in your built `dist/` page, which is what Block D's `rg -qF` checks), and the list of rename pages whose served text psl-5-3's verifier will compare.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
