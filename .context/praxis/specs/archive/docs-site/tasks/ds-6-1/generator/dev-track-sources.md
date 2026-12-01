# Dev-track sources — ds-6-1 (Defining Sections)

This file consolidates the scattered signal ds-6-1 needs: the seven stub pages you author
over, the generated-fragment include recipe recomputed for the `defining-sections/` depth,
the source anchor per dev-track topic, the Premium tier-label rule, and the field-type
count discipline. Every anchor below is a *file to read live at runtime* — do not trust the
line-level detail frozen here; open the file and read the current source (SEK is
config-as-source-of-truth; remembered facts and stale docs drift).

## The seven pages you author (IN PLACE, over ds-2-1's stubs)

All under `docs-site/src/content/docs/defining-sections/`:

| Slug | Topic | Primary source(s) to read |
| --- | --- | --- |
| `config-and-yaml.mdx` | Section config + YAML reference | `README.md` §"Section Config Format" (167), §"Field Types" (142); a worked block e.g. `site/web/app/themes/starterkit-classic/blocks/hero.yaml` |
| `field-types.mdx` | Field-types **guide** (see scope note below) | the `_generated` fragments dir; `README.md` §"Field Types"; `src/components/fields/FieldRenderer.tsx` (`ALL_KNOWN_FIELD_TYPES`, `COMMON_OPTION_HANDLES`) |
| `render-pipeline.mdx` | Blade/PHP render pipeline (`sekAttr`, helpers, shortcode pass-through) | `site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php`; `site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md`; `README.md` §"WordPress Plugin" (211), §"DOM Contract" (233) |
| `sek-yml.mdx` | The `.sek.yml` theme opt-in | `site/web/app/themes/starterkit-classic/.sek.yml` (worked example); `README.md` §"Theme Configuration" (222) |
| `global-sections-authoring.mdx` | Global-sections authoring (**Premium**) | `site/web/app/plugins/section-editor-kit-pro/configs/field-types/global-section.yaml`; `.context/praxis/research/docs-site-research.md` §2 |
| `cli.mdx` | The `sek` CLI | `cli/bin.js` (entrypoint); `cli/commands/{add-section,add-type,edit-type}.js`; `README.md` §"CLI" (266) |
| `config-editor.mdx` | The Config Editor admin UI | `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` (free plugin = Config Editor); `site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php` adds premium admin surfaces |

Author-in-place discipline (from ds-2-1 / ds-5-1 precedent): preserve each stub's two-key
frontmatter — `title` (quoted) + `description` (one sentence). Do **not** add
`sidebar`/order/`template` keys, do **not** re-slug, and do **not** touch
`docs-site/astro.config.mjs` — the explicit `items` arrays there own sidebar order and
labels, and a re-slug would orphan the sidebar entry. Replace the placeholder body only.

## Scope note — `field-types.mdx` is the dev-track GUIDE, not the 43-page catalogue

The exhaustive per-type catalogue (every one of the 43 types getting its own reference page
with its included fragment) is **ds-8-1's** Reference deliverable, not this task. Here,
`defining-sections/field-types.mdx` is the developer's *guide* to field types: how a field
config is shaped, what the common base fields are (the `BaseFieldConfig` props every type
shares, which the generator subtracts from each fragment — see `COMMON_OPTION_HANDLES` in
`FieldRenderer.tsx`), how to read a generated options table, and how the three structural
shapes differ. Illustrate with a few **worked** examples that include their real generated
fragment — one option-bearing type (`select`), one optionless type (e.g. `text`), and one
non-`options` structural type (e.g. `children`) is enough — then point the reader at the
full generated catalogue that ds-8-1 builds under `reference/`. Do not attempt to author
all 43 pages here.

## Generated-fragment include recipe (recomputed for `defining-sections/` depth)

ds-3-2 settled the mechanism and left a reusable recipe on
`docs-site/src/content/docs/reference/field-types/select.mdx` (read it — the recipe is the
in-page section "Include recipe (for ds-6-1 / ds-8-1)"). Applied to a page at
`src/content/docs/defining-sections/<slug>.mdx`:

- The fragments live at `docs-site/src/lib/field-reference/_generated/<field-type>.mdx`
  (43 of them, one per field type). They are **outside** the `docs` content collection glob,
  so a content-collection reference cannot reach them — the mechanism is a plain **ESM
  component import**.
- A `defining-sections/` page sits **three** levels below `src/`
  (`content/` → `docs/` → `defining-sections/`), so the import prefix is `../../../`:

  ```mdx
  import SelectOptions from '../../../lib/field-reference/_generated/select.mdx';
  ```

  (Contrast ds-3-2's worked page under `reference/field-types/`, which is four levels deep
  and uses `../../../../`. Count levels from the page's own folder — do not copy the
  four-dot prefix.)
- Name the binding `<PascalCase(fieldType)>Options` (e.g. `SelectOptions`, `TextOptions`,
  `ChildrenOptions`). Put the import on its own line directly below the closing frontmatter
  `---`, and render `<SelectOptions />` where the table belongs — typically right after the
  hand-authored intro prose. No props are needed or supported; each fragment is a
  self-contained partial (do-not-edit header + one `###` heading + one options table).
- **Never hand-edit a `_generated/*.mdx` fragment.** They are script-emitted by
  `docs-site/src/lib/field-reference/generate.mjs` and guarded by
  `npm run check:field-reference`; hand edits get clobbered on the next build and fail the
  freshness gate. If a table looks wrong, that is a schema/generator matter, not a docs
  edit — regenerate via `cd docs-site && npm run generate:field-reference`, never patch the
  output.

## Premium = product-tier label only

Any premium mention (chiefly `global-sections-authoring.mdx`, and the premium admin
surfaces in `config-editor.mdx`) uses the established tier-label idiom and says **only**
"is this in the free or the premium download." Use the existing components — inline
`<Premium />` (`docs-site/src/components/Premium.astro`) or the `<PremiumAside>` aside
(`docs-site/src/components/PremiumAside.astro`); do **not** invent a new one. From a
`defining-sections/` page the import is three levels up:

```mdx
import Premium from '../../../components/Premium.astro';
```

NEVER describe build flags, feature-flag groups, `global.yaml` gating, cross-plugin
mechanics, licensing, or the absence of a licensing layer. The spec forbids all build/tier
*mechanics* exposition; the badge answers the one download-tier question and nothing more.

## Field-type count discipline

There are **43** field types at authoring (verified against the `FieldType` union and
`ALL_KNOWN_FIELD_TYPES` in `src/components/fields/FieldRenderer.tsx`, and the count of
`_generated/*.mdx` fragments). `README.md` §"Field Types" says "32" — that is **stale**.
If you state a count, frame it as a verified snapshot ("43 at the time of writing") or
point at the generated catalogue; never freeze README's bare stale number.

## MDX-comment hazard (from ds-3-2)

If you need to *show* an MDX/JSX comment `{/* ... */}` as an example in prose, put it inside
a fenced ```` ```mdx ```` code block — never inside a live `{/* ... */}` comment. The
embedded `*/` closes the outer comment early and breaks the build
(`mdx-jsx:unexpected-character`). This bit ds-3-2; do not repeat it.
