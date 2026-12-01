# Generator Result — ds-6-1 (Defining Sections, developer track)

## What was implemented

Authored the body content for all seven `defining-sections/*.mdx` dev-track pages, in
place over ds-2-1's stubs, preserving every stub's two-key frontmatter (`title` quoted,
`description` one sentence) unchanged. Every technical claim was verified against the
live source named in `dev-track-sources.md` (README.md, `SectionRenderer.php`,
`SectionRenderService.php`, `helpers.php`, the live-preview theme-author guide, the CLI's
`bin.js`/`commands/*.js`/`lib/config.js`/`lib/strings.js`, both `AdminPages.php` files,
`global-section.yaml`, `src/types/index.ts`, `FieldRenderer.tsx`, and the generator itself
(`generate.mjs`)) rather than trusted from the task prompt's paraphrase — one of those
checks (below) caught the prompt's own pointer drifting from the live source.

- **`config-and-yaml.mdx`** — the section-config file format: the seven top-level keys
  (`label`/`handle`/`templatePath`/`category`/`icon`/`description`/`fields`), the shared
  field-entry shape (`label`/`handle`/`type`/`description`/`validation`/`showWhen`), the
  built-in validation rule types, and the `children`/`sections` nesting shape — grounded
  in README's "Section Config Format" section and the real `hero.yaml` block. Cross-links
  forward to `field-types.mdx` for per-type config and to `render-pipeline.mdx` for the
  render-side walk of the same nested structure.
- **`field-types.mdx`** — scoped as the dev-track **guide**, not the 43-page catalogue.
  Explains the field-config shape, the true schema-level common base (`label`, `handle`,
  `description`, `validation`, `adornment`, `showWhen`, `triggersPreviewRefresh` —
  see Deviations below for why this differs from the task prompt's pointer), the three
  type-specific config shapes (required-`options`, optional-`options`, and sibling
  properties outside `options`), and the optionless case. Three worked examples embed
  their real generated fragment via the ds-3-2 include recipe: `select` (`SelectOptions`,
  option-bearing/required), `text` (`TextOptions`, optionless), and `children`
  (`ChildrenOptions`, non-`options` structural — `sections`/`multiple` as sibling props).
  Points to `/reference/field-types-catalogue/` for the full 43-type catalogue (ds-8-1's
  deliverable) rather than authoring more per-type pages.
- **`render-pipeline.mdx`** — the two `SectionRenderService` entry points
  (`renderSection()` per-section primitive vs `render()` whole-page walker), the
  config-driven recursive descent (mirrors reconciliation's own descent, orphan-skip
  behaviour, inline `sek-preview-error` decoration on a disallowed path or a render
  exception), the classic-PHP-vs-Blade render-mode filter (`sek/render_mode`) and the
  path-traversal-hardened classic template resolver, the plugin-provided template helpers
  (`sek()->imageTag()`/`imageUrl()`, the global `sek_text()`) and the shortcode-field
  pass-through through `do_shortcode()`, and a live-preview fidelity-contract summary
  (the `$sekAttr` empty-string-on-live guarantee, the three theme opt-in requirements,
  `sekInit`/`sekDestroy` idempotency) that points at the full theme-author guide rather
  than re-deriving its entire lifecycle/batch-ordering detail. Deliberately does not
  duplicate the `$data`/`$sekAttr` basics already covered in
  `core-concepts/handles-and-blade.mdx` — it links there instead and goes one level
  deeper (the service layer, the two render modes, the descent, the helpers).
- **`sek-yml.mdx`** — the two-key file format (`postTypes`/`sections`), both real worked
  examples (`starterkit-classic`'s theme-root convention vs the Sage `resources/views/`
  convention), how `postTypes`-directory files map to post-type slugs (basename match,
  `main.yaml` fallback), the CLI's and plugin's shared upward-search discovery mechanism
  (traced from `cli/lib/config.js`'s `findConfigFile()`), and the Config Editor's
  empty-state bootstrap form as an alternate (not different) way to create the same file.
- **`global-sections-authoring.mdx`** (Premium) — the `global-section` field type as a
  reference-picker field a developer adds to any section's `fields:` list; its config
  shape (common base only, no type-specific `options`, confirmed by both
  `global-section.yaml` and its generated fragment's "_No configuration options._"),
  embedded via the same include recipe (`GlobalSectionOptions`); a worked YAML snippet;
  and — because the field only creates the *picker* — a pointer to where the shared
  content itself is authored (the premium Global Sections admin pages, covered in
  `config-editor.mdx`) and to Mass Migration for rolling a structural change out across
  every usage. Tier badge via `<Premium />`/`<PremiumAside>` only; no build-flag or
  `global.yaml`-gating prose.
- **`cli.mdx`** — the real three-command surface (`add-section`, `add-type`, `edit-type`)
  read from `bin.js`, each command's actual scaffold output and validation behaviour
  traced from `cli/commands/*.js`, and a documented limitation: `add-section`'s
  `templatePath` computation assumes the Sage `resources/views/<dir>` convention and
  produces a broken dotted path for a classic theme like `starterkit-classic` whose
  `.sek.yml` points `sections` directly at a theme-root directory — traced by hand
  through `toTemplatePath()`'s `relative()` call and confirmed against
  `add-section.test.js` (which only exercises the Sage-convention case). This is recorded
  as a `:::note` callout rather than glossed over.
- **`config-editor.mdx`** — the free plugin's Config Editor: the Sections/Post Types
  list pages (edit/duplicate/delete), the shared hidden edit page and inline field
  config (including the `migrations:` repeater), the field-type-discovery-with-error-
  surfacing mechanism, the `.sek.yml` empty-state bootstrap form, the Import/Remove Demo
  Content panel (idempotent import, explicit-only removal), and the three premium
  submenus (Section Usage, Mass Migration, Global Sections — the last gated on
  `global.yaml`) badged `<Premium />` as tier only, grounded in both `AdminPages.php`
  files and the research doc's §2 table.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/config-and-yaml.mdx` — full page body authored over the placeholder.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/field-types.mdx` — full page body authored (dev-track guide, three embedded worked fragments).
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/render-pipeline.mdx` — full page body authored.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/sek-yml.mdx` — full page body authored.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/global-sections-authoring.mdx` — full page body authored (Premium, one embedded fragment).
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/cli.mdx` — full page body authored.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/config-editor.mdx` — full page body authored (Premium admin surfaces badged).

No other files were touched — `astro.config.mjs`, the `reference/` pages, and the
`_generated/` fragments are all untouched, per scope.

## Deviations

One correction to the task prompt's own pointer, surfaced by verifying against live
source rather than trusting the prompt (`spec-assumption-verification`):

- **`field-types.mdx`'s "common base fields" are NOT `COMMON_OPTION_HANDLES`.** Both
  `generator/prompt.md` and `dev-track-sources.md` point at
  `COMMON_OPTION_HANDLES`/`ALL_KNOWN_FIELD_TYPES` in `FieldRenderer.tsx` as "the
  `BaseFieldConfig` props the generator subtracts from each fragment." Reading the actual
  generator (`docs-site/src/lib/field-reference/generate.mjs`, `deriveBaseProperties()`)
  shows this is imprecise: the generator computes its base-property set from the schema
  itself (a ≥90%-of-arms frequency threshold over `SectionConfigField.oneOf`), yielding
  `{adornment, description, handle, label, showWhen, triggersPreviewRefresh, type,
  validation}` — and the function's own doc comment explicitly warns "Do NOT subtract by
  FieldRenderer.tsx's `COMMON_OPTION_HANDLES` — those are editor-FORM handles
  (`showWhenField`/`showWhenValue`/…), not schema property names." `field-types.mdx` uses
  the correct, schema-derived base-property set and explains the `showWhen: {field,
  value}` vs `showWhenField`/`showWhenValue` distinction explicitly as an editor-UI vs
  schema-property note, rather than repeating the prompt's imprecise framing. This is a
  content-accuracy correction, not a scope change — I still read `FieldRenderer.tsx` (for
  `ALL_KNOWN_FIELD_TYPES`, to confirm the 43-type count) as instructed.

No other deviations. All seven pages were authored at the exact stub slugs and
frontmatter `dev-track-sources.md` named; no stub had drifted. The build was run and is
clean (see Lessons applied).

## Lessons applied

- **`schema-generation-invariant`** (weight 3) — every reference to a `_generated/*.mdx`
  fragment (`select.mdx`, `text.mdx`, `children.mdx`, `global-section.mdx`) is a plain ESM
  component import + JSX render, exactly per the ds-3-2 recipe; no fragment was opened for
  editing. Where a table's content mattered for prose accuracy (e.g., confirming
  `global-section` truly has zero type-specific options), I read the fragment to *verify*
  a claim, never to *change* it.
- **`spec-assumption-verification`** (weight 3) — read every named live source rather than
  trusting the task prompt's or `dev-track-sources.md`'s frozen paraphrase, per the
  "verify every technical claim against source" instruction. This caught the
  `COMMON_OPTION_HANDLES` drift above (Deviations), confirmed the 43-type count directly
  against `ALL_KNOWN_FIELD_TYPES` (counted: 43, matching the `_generated/` fragment
  count), confirmed the real `showWhen` YAML syntax against actual usage in
  `sage/resources/views/blocks/showcase.yaml` and `kitchen-sink-arc-b.yaml` rather than
  assuming the admin-form's flat handle names were the YAML syntax, and confirmed the
  CLI's `add-section` `templatePath` behaviour against the Sage-only test coverage in
  `add-section.test.js` before writing the classic-theme caveat in `cli.mdx`. I also
  caught and removed a fabricated GitHub URL I had initially written in
  `render-pipeline.mdx` for the live-preview theme-author guide (the repo's README states
  "License: Private" — there is no public URL) and replaced it with the correct in-repo
  path reference.
- **`test-failures-never-out-of-scope`** (weight 5) — ran `cd docs-site && npm run build`
  after authoring all seven pages. It completed with exit code 0 and built all 35 pages
  (including the seven authored here and all four newly-embedded fragment imports)
  cleanly. Two pre-existing warnings appear in the output (`Entry docs → 404 was not
  found`, and the `@astrojs/sitemap` "requires the `site` config option" notice) — both
  are unrelated to this task's diff (confirmed via `git status --porcelain -- docs-site/`,
  which shows only the seven target `.mdx` files modified) and were present before this
  task's changes; they are warnings, not build errors, and the build gate is green.

## Coordination notes

None — this task only edits its own seven pages in place; no sibling-task deliverable
was touched.
