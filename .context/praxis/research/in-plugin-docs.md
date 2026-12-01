# Research: In-Plugin Docs

Codebase investigation conducted during `create-spec` for the in-plugin-docs feature (2026-09-17). Three read-only Explore agents mapped the help-tab wiring, the free/premium version-compat pattern, and the link registry plus inline-render extension points. Findings below are grounded against source with `file:line` references.

## Help-tab wiring (add_help_tab attach points)

Both plugins register everything under the free plugin's top-level menu (slug `sek-config`, menu title "Config Editor"). WordPress builds a submenu hook suffix as `sanitize_title(parent_menu_title) . '_page_' . menu_slug`, so the prefix is `config-editor`. The robust pattern is to capture the return value of `add_menu_page`/`add_submenu_page` and hook `load-{hook_suffix}`, then call `get_current_screen()->add_help_tab()`; the code currently discards these return values, so the implementation must add capture or hardcode the suffix strings.

| Screen | load hook to target | screen->id | gotcha |
|---|---|---|---|
| Sections list (top-level) | `load-toplevel_page_sek-config` | `toplevel_page_sek-config` | first submenu is a duplicate-slug alias, same screen |
| Content Types | `load-config-editor_page_sek-config-content-types` | same | — |
| Config Edit (hidden) | `load-admin_page_sek-config-edit` | `admin_page_sek-config-edit` | null-parent auto id; one screen for section + content-type (`$_GET['type']`) |
| Google Maps Settings | `load-config-editor_page_sek-config-settings` | same | — |
| Post edit (metabox) | `current_screen`/`add_meta_boxes`, gate on `hasConfig($screen->post_type)` | post-type slug | no fixed suffix; gate via `MetaBox::hasConfig` |
| Section Usage (pro) | `load-config-editor_page_sek-pro-section-usage` | same | — |
| Mass Migration (pro) | `load-config-editor_page_sek-mass-migration` | same | — |
| Global Sections list (pro) | `load-config-editor_page_sek-global-sections` | same | only exists if `global.yaml` valid |
| Global Sections edit (pro, hidden) | `load-admin_page_sek-global-sections-edit` | `admin_page_sek-global-sections-edit` | null-parent auto id; only exists if `global.yaml` valid |

Key file references: free registration `AdminPages.php:42-78` (registered on `admin_menu` at `section-editor-kit.php:78`); Google Maps `Settings.php:74-81`; hidden-page screen id hardcoded at `AdminPages.php:101,123`; premium registration `AdminPages.php:49-92` with the `global.yaml` gate `if ($this->globalConfig === null) return;` at `AdminPages.php:70`.

The null-parent hidden pages resolve to the bare `admin_page_{slug}` form (WordPress cannot prefix with a parent menu title), which is why the plugin already adds `parent_file`/`submenu_file` filters to fix sidebar highlighting (`AdminPages.php:82-85,98-131`). Prefer hooking `load-admin_page_sek-config-edit` over string-matching `screen->id`.

The MetaBox gate is `MetaBox::hasConfig(string $post_type): bool` (`MetaBox.php:120-123`), delegating to `ConfigLoader::getConfigForPostType()`. It is the single gate already reused for the edit-screen takeover (`section-editor-kit.php:128-130`), the block-editor disable (`use_block_editor_for_post`, `section-editor-kit.php:117-126`), and the asset enqueue (`section-editor-kit.php:163-168`). The post-edit screen has `$screen->base === 'post'` and `$screen->post_type` equal to the post-type slug; gate on `$screen->base === 'post' && $metaBox->hasConfig($screen->post_type)`. Capability is the post type's own edit capability.

## Free/premium version-compat pattern

The `plugins_loaded` priority hierarchy: priority 5 free owner-instantiates (`section-editor-kit.php:95-115`, `ExtensionRegistryImpl` + `do_action('sek/register_extensions', $registry)`); priority 10 premium consumer-registers (`section-editor-kit-pro.php:64-72`); priority 20 premium version-compat guard (`section-editor-kit-pro.php:79-102`).

The `version_compare` predicate appears twice deliberately, with a "duplicate-by-design" comment forbidding consolidation at `section-editor-kit-pro.php:41-63`. The autoload-safety early-return (priority 10) at `section-editor-kit-pro.php:66`:

```php
if (!defined('SEK_VERSION') || version_compare(SEK_VERSION, SEK_PRO_REQUIRES_SEK_VERSION, '<')) {
    return;
}
```

The user-visible deactivation (priority 20) at `section-editor-kit-pro.php:83-101` runs the same predicate, then `deactivate_plugins()` and an `admin_notices` callback rendering `\SEKPro\Strings::versionGuardNotice($required)`.

Versions: free `define('SEK_VERSION', '1.0.0')` at `section-editor-kit.php:23`; premium's floor `define('SEK_PRO_REQUIRES_SEK_VERSION', '1.0.0')` at `section-editor-kit-pro.php:26`.

Premium references free code with no per-call `function_exists`/`class_exists` guards; safety comes entirely from the priority-10 early-return gate (e.g. `new \SEK\ConfigLoader(...)` at `Bootstrap.php:80`). The free plugin's own loose global helpers `sek_text` and `sek_compose_shortcode_value` are each `function_exists`-wrapped in `includes/helpers.php:13,63`, loaded eagerly at `section-editor-kit.php:19`.

Implication for `sek_docs_url()`: define it in `includes/helpers.php` wrapped in `if (! function_exists('sek_docs_url'))`, put the base-URL constant beside the other defines at `section-editor-kit.php:21-23`, expose the filter inside the helper body (same shape as `apply_filters('sek_text_value', ...)` at `helpers.php:89`). Premium calls it directly behind the existing gate; bump `SEK_PRO_REQUIRES_SEK_VERSION` to the free version that introduces it, and the version gate becomes the existence guard. Do not consolidate the duplicate version predicate.

## Link registry + inline-render extension points

### Docs-site slugs (source: `docs-site/astro.config.mjs:14-82`)

Slugs map to Starlight URL paths as `/<slug>/`. All 30 sidebar entries plus `index.mdx` have backing files.

Getting Started: `getting-started/install`, `getting-started/your-first-section`.
Core Concepts: `core-concepts/sections-and-fields`, `core-concepts/config-as-source-of-truth`, `core-concepts/handles-and-blade`, `core-concepts/reconciliation`, `core-concepts/lost-values`, `core-concepts/global-sections` (Premium).
Defining Sections (developers): `defining-sections/config-and-yaml`, `defining-sections/field-types`, `defining-sections/render-pipeline`, `defining-sections/sek-yml`, `defining-sections/global-sections-authoring` (Premium), `defining-sections/cli`, `defining-sections/config-editor`.
Editing (content editors): `editing/composing-pages`, `editing/editing-values`, `editing/history-and-clipboard`, `editing/lost-values`, `editing/live-preview`.
Schema Evolution: `schema-evolution/changing-config-safely`, `schema-evolution/migration-rules`, `schema-evolution/reconciliation-in-depth`, `schema-evolution/mass-migration` (Premium).
Reference: `reference/configuration`, `reference/field-types-catalogue`, `reference/json-schema`, `reference/sek-yml`, `reference/cli`.
Changelog: `changelog`.

### Field-type anchors are schema-stable

Anchors like `/reference/field-types-catalogue/#wysiwyg` are safe to hardcode. The catalogue page imports one generated fragment per field type; each fragment emits `### \`${type}\`` (`generate.mjs:190`), and Starlight's slugger strips the backticks to produce `#{type}`. Critically, `type` is the discriminator `const` read from `section.schema.json` (`generate.mjs:228`, iterating `SectionConfigField.oneOf` at `generate.mjs:223`), regenerated deterministically on every build. The anchor set equals the set of `type.const` values in the schema; an anchor only moves if a field type's schema `const` is renamed or removed.

### PHP render paths the inline links extend (free plugin)

The empty-state onboarding panel (`renderEmptyState`, `AdminPages.php:796`, called from `renderSectionsPage`:142 and `renderContentTypesPage`:217 when no config exists) renders its intro paragraph at `AdminPages.php:800` as a pure PHP echo. A "Learn more" link slots in right after it, before the create-config form at line 802. Natural targets: `defining-sections/sek-yml` / `reference/sek-yml` / `getting-started/install`.

The Google Maps settings section description (`renderSectionDescription`, `Settings.php:105`, body at `Settings.php:107`) is a pure PHP echo; a docs link attaches inside/after that `<p>`. Natural target: `reference/field-types-catalogue/#map`.

Excluded (React-rendered, not PHP): the config-editor field descriptions for File Path and Migrations (`AdminPages.php:335,347,376,388`) are packed into a `data-config` JSON blob (`AdminPages.php:361-362`) and rendered client-side by the React FieldRenderer. Attaching a link there would require touching the React app, which is out of scope. The config editor is covered by its Help tab instead.

### String convention

`Strings.php` uses `public static` methods calling `__('literal', self::DOMAIN)` inline (`self::DOMAIN = 'section-editor-kit'`, `Strings.php:36`), with escaping at the output call site. Existing help-text methods to mirror: `noConfigFileFoundDescription()` (`Strings.php:209`), `sectionsDirectoryDescription()` (`Strings.php:222`), `googleMapsSettingsSectionDescription()` (`Strings.php:446`). The premium plugin has its own `Strings.php` and text domain.

## Voice governance (source: `.context/brand/subjects/wp-component-editor/system/voice.yaml`)

Tone-by-context registers directly usable as the surface-to-register map: `docs` = "most precise register; jargon when it points precisely; the three-beat in full; depth deferred to links" (config screens); `onboarding` = "calm, matter-of-fact, warmth up; full shape on display"; `support` = "warmth highest, formality lowest; with-you, still equipping toward action"; `handover` = "the section speaks its meaning forward; legible, self-explaining" (editor MetaBox surface).

Banned words (claims): solution, page builder, component, block, custom, content type, seamless, frictionless, effortless, easy, simple, powerful, robust, and the hype cluster. Note "component" and "block" are retired in all brand copy (React code identifiers exempt). Punctuation: no em dashes ever (flagged as an AI-writing tell for this audience). Preferred terms: section, section type, field, config, post type (never "content type"), handle, lost values (UI label: Inactive Fields), reconciliation, global section. These bans are greppable and form the voice gate.
