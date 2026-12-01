# Generator: pds-2.5-1 — Docs-site: classic render default, template tag and first-run install

You are a generator authoring documentation in the nested `docs-site/` repo against the shipped free plugin. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`. Task context: `tasks/pds-2.5-1.md` (read it first).

Follow `.context/praxis/templates/generator/product-docs-content.md` in full: the truthfulness-against-live-source contract, the prose-only conventions, and the voice authority (`.context/brand/subjects/wp-component-editor/system/voice.yaml` and `voice-rulebook.md`, read live). Abbreviations below are prose only; run commands with full paths: `FREE/` = `site/web/app/plugins/section-editor-kit/`, `DOCS/` = `docs-site/src/content/docs/`.

## Why this task exists

pds-2-2 flipped the default render mode from `'sage'` to `'classic'`, made the two Sage themes opt in with `add_filter('sek/render_mode', fn () => 'sage')`, and added the `sek_render_sections()` template tag. pds-2-3 to pds-2-5 added the first-run install ("Install demo sections"). The docs site still says the default is `'sage'` (so a Sage-theme developer following it gets error divs), has no page for the template tag, and has no page for the first-run install. The human scheduled this task at the pds-2-review gate (task context quotes the decision).

## Step 0 — Read live state (Mode B; locate by identifier, never by line number)

Read in one batch:

- `FREE/includes/SectionRenderer.php`: the render-mode method (the `apply_filters('sek/render_mode', …)` call and which values select Blade).
- `FREE/includes/helpers.php`: `sek_render_sections()` and its docblock (signature, return contract, `''` cases, the `the_content()` fallback example).
- `FREE/includes/SectionRenderService.php`: the `renderPage()` docblock (wrapper, preview marker, nested-instance stop, the three stated deltas from the theme loops, empty-result rules).
- `FREE/starter/page-templates/sek-starter-template.php` (a complete, shipped example of the tag in a page template).
- `site/web/app/themes/starterkit/app/filters.php` and `site/web/app/themes/sage/app/filters.php` (the Sage opt-in as shipped); `site/web/app/themes/starterkit-classic/functions.php` (classic theme, no filter needed).
- `FREE/includes/StarterInstaller.php` (`plan()` items and blocker codes, `install()`, `uninstall()`, the `page.php` offer rules including the child-theme rule, `targetThemeName()`), `FREE/includes/AdminPages.php` (the `sek-starter-install` screen in install and remove modes, the empty-state card, the installed panel), `FREE/includes/DemoContentHandler.php` (the two handlers and their notices), and the `starter*` keys in `FREE/includes/Strings.php` (the exact UI copy to quote).
- `FREE/starter/**` and `FREE/demo-content/fixtures/starter-demo.json` (what is written and seeded).
- `.context/praxis/diagrams/architecture/first-run-install-flow.md` (a map of the flow; the code wins where they differ).
- In the nested repo: `DOCS/defining-sections/render-pipeline.mdx` (whole file), `DOCS/core-concepts/handles-and-blade.mdx`, `DOCS/defining-sections/sek-yml.mdx`, `DOCS/getting-started/install.mdx`, `DOCS/getting-started/your-first-section.mdx` (register and depth of siblings), `docs-site/astro.config.mjs` (the sidebar), and `docs-site/src/assets/screenshots/manifest.yaml` around the `mass-migration-test` record.

## Step 1 — Fix `render-pipeline.mdx` (stale default)

In the "Classic PHP vs Blade" section, state the shipped truth: the default is `'classic'` (plain-PHP templates); a Sage/Acorn theme registers `add_filter('sek/render_mode', fn () => 'sage')`, and only the literal `'sage'` selects Blade. Say what happens without the opt-in on a Blade theme (the templates resolve as `.php` and each section renders the inline error div), because that is the failure the stale text caused. Then sweep the whole page (and every other page under `DOCS/`) for any other statement of the old default or the old classic opt-in, with a positive control:

```
cd /data/projects/wp-component-editor && rg -n "render_mode" docs-site/src/content/docs; echo "--- default sweep"; rg -n -i "default[^.]*'sage'|fn \(\) => 'classic'" docs-site/src/content/docs; echo "sweep-done"
```

The first command must list `render-pipeline.mdx` (positive control). After your edit the second must print only `sweep-done`. Link the new template-tag page from this page where the page-level render is described.

## Step 2 — New page: the `sek_render_sections()` template tag

Author `DOCS/defining-sections/render-sections-template-tag.mdx` (slug `defining-sections/render-sections-template-tag`) and add it to the "Defining Sections · For developers" sidebar group in `docs-site/astro.config.mjs`, after the render-pipeline entry. Cover, true to `helpers.php` and `renderPage()`:

- what it returns (markup inside `<div data-sek-sections>`, returned not printed) and the `?int $postId` argument (defaults to the current post in The Loop);
- the `''` cases and the recommended `the_content()` fallback (quote the shipped pattern; the starter page template is a real example);
- live preview: any template that calls the tag previews live, because in preview each top-level section carries the editor's `data-section-id` marker and the empty wrapper is kept so a first section can be added;
- what it renders: every top-level section instance once, by its own template; nested sections are the instance template's to render; global sections render through their wrapper;
- the stated differences from a hand-written theme loop, from the `renderPage()` docblock (orphan instances are skipped, the config's template path wins, the error text for a missing file). Keep it to what a theme author needs to know;
- that it works in both render modes (it renders through the same template resolution as everything else).

## Step 3 — New page: the first-run install ("Install demo sections")

Author `DOCS/getting-started/demo-sections.mdx` (slug `getting-started/demo-sections`) and add it to the "Getting Started" sidebar group after "Install". It is for a site owner on a classic theme with no SEK configuration. Cover, true to the code and quoting the UI strings from `Strings.php` exactly:

- where the card appears (the Sections screen of an unconfigured theme) and that nothing is written until the user confirms a screen listing every change;
- what the install writes (the `.sek.yml` config, the section and post-type config files, the two section templates, the `sek-starter-template.php` page template), which theme receives them (the active theme's directory, or its parent's when a child theme is active, and the screens name that theme), and the demo page and image it creates;
- the optional `page.php` edit: unchecked by default, offered only when the theme's `page.php` has exactly one plain `the_content();` call, never when a child theme has its own `page.php`; a backup is written first and removal restores it only while both files are as the install left them;
- when the install is not offered and what the screen shows instead (read-only theme folder, block theme, existing files or config directories, an existing install; the manual setup instructions);
- removal ("Remove demo install"): edited files are kept and listed, untouched files go, the demo page and image are removed, and an install recorded for another theme must be removed from that theme;
- that the demo page renders on the front end through the page template and edits live in the editor.

Prose-only: embed no screenshot (no capture exists yet, and none is in this task's scope). Carry the deferred wiring as a token in your handoff for the documentation step: `COORDINATION-NOTE (open): [pds-2.5-1 → docs-site] docs-site getting-started/demo-sections.mdx — prose-only; no first-run install screenshot is captured or wired through manifest.yaml (deferred: needs a docs-site capture pass; no spec task owns docs-site screenshots)`. The owner is the named nested repo, not pds-4-3: pds-4-3 produces the wp.org SVN `/assets/` set, not docs-site captures (deviation.md Step 3b owner self-check).

## Step 4 — Fix the stale manifest comment

`docs-site/src/assets/screenshots/manifest.yaml` (the `mass-migration-test` record's comment, around line 483 at task creation) cites `site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php`. The fixture now lives at `tests/e2e/fixtures/views/blocks/mass-migration-test.blade.php` (verify with `ls`). Update the path in the comment only; change no record field.

## Verification before you hand off

From `/data/projects/wp-component-editor/`:

- `cd docs-site && npm run build > /tmp/pds-2.5-1-build.log 2>&1; echo "exit=$?"`, then the same for `npm test`, `npm run type-check` and `npm run check:field-reference`. All exit 0. Read each log.
- The Step 1 sweep prints only `sweep-done` for the default line.
- Both new slugs appear in the built output (`ls docs-site/dist/defining-sections/render-sections-template-tag/ docs-site/dist/getting-started/demo-sections/`) and in the sidebar of a built page (`rg -c 'render-sections-template-tag' docs-site/dist/getting-started/install/index.html`).
- Voice: run the template's Discipline 5 self-grep (em dash and banned terms) over the three edited/new `.mdx` files and report zero hits.
- Truthfulness table in the handoff: one row per factual claim on the new pages (claim → file and identifier it was traced to).

## Boundaries

Edit only `docs-site/` (the three `.mdx` pages, `astro.config.mjs`, the one manifest comment). Do not edit plugin, theme or test code, the marketing site, or `.context/` (the documentation step owns the register). Do not run state-changing git commands in either repo. Do not commit.

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`: files changed (all under `docs-site/`), the sweep output, the four gate results, the truthfulness table, the voice self-grep, any deviation, and the carry-forward token above. In "Lessons applied", enumerate by id the lessons you genuinely applied (expected: `handoff-runtime-read`, `test-failures-never-out-of-scope`, `verify-framework-specifics-against-installed-source`).

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` using `.context/praxis/templates/handoff/process-reflection.md`.
