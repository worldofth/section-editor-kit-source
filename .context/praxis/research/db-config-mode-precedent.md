---
title: db-config-mode-precedent
spec: public-source-launch
created: 2026-11-24
source: create-spec Phase 2 research agent (web research)
---

> How ACF, SCF, Meta Box, Pods and CPT UI store, sync, import/export and render definitions, plus block-theme-safe rendering. Input for the wp.org-compliance spec (spec 2), not this spec.

# Research report: how ACF, SCF, Meta Box, Pods and CPT UI store and render definitions, with recommendations for SEK's database mode

**How this was checked.** Everything was gathered on **2026-11-24**. Where possible I checked behaviour in source code rather than in docs. I downloaded and searched the current releases:
- ACF 6.8.12, SCF 6.9.9, Pods 3.3.9.2, Meta Box 5.15.5, MB Custom Post Type 2.13.1, CPT UI 1.19.3
- The Events Calendar 6.18.4.1, WooCommerce 11.3.0, Elementor 4.4.1, WordPress core 7.1.5
- MB Builder from the master branch of `github.com/wpmetabox/meta-box-builder`

They are in the scratchpad at `/tmp/claude-1000/-data-projects-wp-component-editor/0d03ebe2-f316-418c-b609-728b2b2b0ee7/scratchpad/plugins/`. Where I quote docs pages, the quotes came through WebFetch summaries, so treat the code-backed claims as stronger. Nothing in the repo was edited.

---

## 1. How the definitions are stored

**ACF / SCF** (same code base; SCF forked it)
- Field groups are stored as posts of type `acf-field-group`. Each field is a separate `acf-field` post linked by `post_parent`. Post types, taxonomies and options pages are the CPTs `acf-post-type`, `acf-taxonomy` and `acf-ui-options-page`.
- In `ACF_Internal_Post_Type::update_post()`:
  - `post_name` holds the key.
  - `post_excerpt` holds the sanitised title.
  - All other settings go into `post_content` as `maybe_serialize($_post)`, i.e. a PHP-serialised array.
  - Source: `includes/class-acf-internal-post-type.php`, lines about 349–396.
- New in ACF 6.8.11 (released 2 Nov 2026): settings saved by a user without `unfiltered_html` are run through `_acf_kses_post_deep_with_keys()`. Sync and import paths skip that sanitisation using `acf_skip_internal_post_sanitization()`. See the changelog line "ACF now sanitizes field, field group, post type, taxonomy, and options page settings saved by users without the unfiltered_html capability".
- Why CPTs: each item gets its own ID, status, trash, modified time, list table and capability mapping for free, and nothing bloats autoloaded options.

**Meta Box**
- MB Builder stores field groups as `meta-box` posts. The data lives in **post meta** (`settings`, `meta_box`, `fields`, `data`), not in `post_content` (`src/LocalJson.php`, `src/Edit.php`).
- MB Custom Post Type stores `mb-post-type` / `mb-taxonomy` with **JSON in `post_content`** (`wp_json_encode`). It has a `migrate_data()` routine that moves the old `label_*` / `args_*` post meta into JSON (`src/PostTypeRegister.php`). This is a precedent for "JSON in `post_content`" over serialised meta.

**Pods**
- Uses the internal CPTs `_pods_pod`, `_pods_group` and `_pods_field` (`classes/PodsInit.php` around lines 930–968). Settings are in post meta; `post_content` holds only the description (`src/Pods/Whatsit/Storage/Post_Type.php`).
- Pods also has a separate `file` storage type for configs loaded from theme files (see §2).

**CPT UI**
- Stores everything in two option arrays, `cptui_post_types` and `cptui_taxonomies`.
- An import deletes and replaces the whole option (`inc/tools.php`, `cptui_import_types_taxes_settings`).
- Simple, but there is no per-item ID, modified time or trash.

Sources:
- https://raw.githubusercontent.com/AdvancedCustomFields/acf/master/includes/class-acf-internal-post-type.php
- https://developer.wordpress.org/secure-custom-fields/code-reference/acf-internal-post-type-functions-file/

---

## 2. Local JSON / file sync, and which copy wins

**ACF / SCF Local JSON**

*Paths*
- At startup ACF sets `save_json` to `get_stylesheet_directory().'/acf-json'` and adds the same folder to `load_json` (`includes/local-json.php`, lines 47–48).
- Save-path lookup, most specific first: `save_json/key=`, then `save_json/name=`, then `save_json/type=`, then `save_json` (lines 195–198). There are also the `acf/json/save_paths` and `acf/json/save_file_name` filters, both ACF 6.2+.
- ACF writes only if the folder already exists and is writable (line 532 `is_writable`). A failed write shows an admin notice (`acf_local_json_save_failed`).

*Loading*
- On `acf/include_fields`, `include_post_types` and `include_taxonomies`, ACF scans the JSON files.
- Each item is tagged `local => 'json'` and `local_file`, then registered with `acf_add_local_field_group()`.
- **An item that exists only in JSON is fully active at runtime with no database row.**

*Which copy wins*
- At runtime, `get_post()` checks the in-memory store first, then the local registry (PHP or JSON), and only then the database.
- In list queries, the `acf/load_field_groups` filter `_acf_apply_get_local_internal_posts` does `array_merge($db, $local)`, so **local values override database values** for the same key.
- `acf_add_local_field_group()` returns false if that key is already registered locally, so **the first local registration wins** (PHP or JSON, depending on hook order).
- The admin edit screens call `acf_disable_filters()` and show the **raw database** version (`includes/admin/admin-internal-post-type.php`, line 90).
- Saving in admin writes the JSON file again. If that write fails, the database and the file drift apart and the **file keeps winning on the frontend**. This is a known pitfall.

*The "Sync available" UI* (`includes/admin/admin-internal-post-type-list.php`)
- An item is offered for sync if either:
  - it has no database ID (it exists only in JSON), or
  - the JSON `modified` value (a GMT unix timestamp written at save time from `get_post_modified_time('U', true)`) is newer than the database post's modified time.
- `"private": true` hides an item from sync. This is meant for plugins and themes that ship field groups.
- "Review changes" opens an AJAX diff modal.
- Sync calls `acf_import_internal_post_type()` with the existing ID kept, and with sanitisation skipped.
- ACF 6.8 also adds WP-CLI `wp acf json status|sync|import|export` (`src/CLI/JsonCommand.php`).

*PHP registration*
- `acf_add_local_field_group()` on `acf/include_fields` (or `acf/init`). Groups registered this way are "not visible/editable via the 'Edit Field Groups' admin page".
- If two groups share a key, the docs say "the later will override the original". The code, however, refuses duplicate local keys (first one wins). This is a small doc/code inconsistency.

*SCF difference*
- On multisite, SCF restricts Local JSON writes by non-super-admins to the current site's uploads directory (SCF `local-json.php`, around lines 210–237).

**Meta Box Local JSON** (in Meta Box Lite / AIO)
- Uses an `mb-json` folder in the theme, plus the `mb_json_paths` filter.
- The docs say JSON wins outright: "Meta Box loads field groups, settings pages, relationships, and custom models from the JSON files. It does **not** load those items from the database."
- Sync works the same way as ACF: a "Sync available" tab, comparison by the `modified` attribute, `private: true`, and published JSON schemas such as `https://schemas.metabox.io/field-group.json`.
- Code: `src/LocalJson.php` (`sync_json` writes the database and then writes the file back).

**Pods file config (since Pods 2.9)**
- Reads `pods.json` / `pods.yml` from the theme root, or `pods/{pods,templates,pages,…}.{json,yml}`, from both parent and child theme.
- YAML is parsed with Spyc.
- `pods_register_config_file()` registers extra file paths.
- The cache of found files lives in a transient for one week.
- Loaded items are registered with `object_storage_type = 'file'`.
- In `src/Pods/Config_Handler.php` the code still says `@todo Handle syncing changed configs to DB / DB to file`, so **there is no sync**.
- What happens when a file pod and a database pod share a name is **not documented, and I did not verify it**.
- This is the closest precedent to SEK: a plugin on wordpress.org that reads **YAML configs from the theme**.

Sources:
- https://www.advancedcustomfields.com/resources/local-json/
- https://www.advancedcustomfields.com/resources/synchronized-json/
- https://www.advancedcustomfields.com/resources/register-fields-via-php/
- https://raw.githubusercontent.com/AdvancedCustomFields/acf/master/includes/local-json.php
- https://raw.githubusercontent.com/AdvancedCustomFields/acf/master/includes/local-fields.php
- https://developer.wordpress.org/secure-custom-fields/features/local-json/
- https://docs.metabox.io/local-json/
- https://docs.pods.io/code/registering-configurations/

---

## 3. Import / export

**ACF Tools** (Tools page; capability is the `acf_get_setting('capability')` setting, default `manage_options`, plus `acf_verify_nonce`)
- *Export*: JSON download of field groups, post types, taxonomies and options pages, plus "Generate PHP", which outputs `acf_add_local_field_group()` / `register_post_type()` code.
- *Import* (`class-acf-admin-tool-import.php`):
  - checks the `.json` extension, upload errors and empty files;
  - runs `json_decode`, then checks it is an array;
  - for each item, `acf_determine_internal_post_type()` picks the type;
  - **if the key already exists, the existing item is updated silently** (no preview, no conflict prompt);
  - `import_post()` → `get_valid_post()` → `prepare_post_for_import()` → `update_post()`, where kses applies to users without `unfiltered_html`.
- ACF can also import from CPT UI's options.

**Meta Box**
- MB Builder: JSON export as a bulk action, an Import screen, and a "Get PHP Code" tab. The docs never name the file format; it is JSON in code.
- MB Custom Post Type `src/Import.php` is a **counter-example**:
  - it checks a nonce but has **no explicit capability check**;
  - it calls `wp_insert_post()` straight from the decoded array, so the file controls `post_type`.
- Don't copy this pattern.

**Pods**: the "Migrate: Packages" component exports and imports JSON.

**CPT UI**: you paste JSON into a textarea; it checks a nonce, and the capability is filterable through `cptui_required_capabilities` (default `manage_options`). An import replaces the whole option. "Get Code" outputs PHP.

Sources:
- https://raw.githubusercontent.com/AdvancedCustomFields/acf/master/includes/admin/tools/class-acf-admin-tool-import.php
- https://www.advancedcustomfields.com/resources/wp-acf-json-export/
- https://docs.metabox.io/tutorials/export-import-custom-fields-meta-box-builder/
- https://docs.metabox.io/extensions/meta-box-builder/

---

## 4. What each plugin does on a fresh install with no theme work, and wordpress.org review history

**What renders with no theme integration**
- **ACF**: nothing renders automatically. Its wordpress.org pitch is literally "Show them everywhere… in any theme template file". There are opt-in ways to output values:
  - the `[acf]` shortcode (`enable_shortcode` defaults to true);
  - block bindings (`acf/field` source, since 6.2.8);
  - JSON-LD output, behind the `enable_schema` flag (off by default);
  - ACF Blocks (a PRO feature) need `block.json` plus a PHP render template.
- **SCF**, run by WordPress.org itself, makes the same pitch: "display custom field data in your templates".
- **Meta Box (core plugin)**: its wordpress.org readme calls it a "Developer framework… No admin UI". It provides the `[rwmb_meta]` shortcode and a block bindings source. MB Views is premium.
- **Pods**: renders without theme edits through Pods Blocks, shortcodes, widgets and Pods Templates with "Auto Templates". Auto Templates hook a filter the user picks per pod, `the_content` by default, in `Pods_Templates_Auto_Template_Front_End.php`. Pods turned PHP-in-templates off by default in 3.2.7 and is removing it in 3.3 (`PODS_DISABLE_EVAL`). That is a useful precedent for "no arbitrary code editors".
- **CPT UI**: renders nothing itself. Registered CPTs simply fall back to the theme's generic `single`/`singular`/`index` template.

**Review history**
- The plugin team's rule: "If your plugin has to require other plugins or themes to edit themselves in order to use your plugin, it's a library." The review checklist also forbids "Plugins that require themes or plugins to be edited for use" and "Plugins that allow users to paste in raw JS/CSS/HTML/PHP without sanitization".
- ACF, Meta Box, CMB2, Redux and Pods were already in the directory before the March 2016 "no frameworks" policy and were **grandfathered**. Mika Epstein said "CMB2 shouldn't have been approved". So **these plugins are not a precedent a new submission can lean on**.
- I found no public example of one of these specific plugins being rejected for needing theme edits. That is expected, given they were grandfathered.

Sources:
- https://developer.wordpress.org/plugins/wordpress-org/plugin-developer-faq/
- https://make.wordpress.org/plugins/handbook/performing-reviews/review-checklist/
- https://make.wordpress.org/plugins/2016/03/01/please-do-not-submit-frameworks/
- https://wptavern.com/the-wordpress-plugin-directory-will-no-longer-accept-frameworks
- https://wordpress.org/plugins/meta-box/
- https://wordpress.org/plugins/advanced-custom-fields/

---

## 5. Rendering on block themes and classic themes

**What WordPress core 7.1.5 does**

- **`the_content` works on both theme types.** Classic templates call `the_content()`. In block themes, `core/post-content` runs `apply_filters('the_content', …)` (`wp-includes/blocks/post-content.php`, line 50). This is the one hook that reaches every theme.
- **`get_header()` breaks in block themes.** Block themes have no `header.php`, so `get_header()` loads `wp-includes/theme-compat/header.php`. That calls `_deprecated_file('Theme without header.php', '3.0.0')` and prints a bare legacy header (core Trac tickets #55023 and #55317). The workaround in block themes is `block_template_part('header')` / `block_footer_area()` with your own `wp_head()` and document wrapper.
- **The `template_include` / `{type}_template` filters** still fire in block themes, after `locate_block_template()` has already resolved the block template. A plugin PHP file returned from them replaces the block canvas.
- **`register_block_template()` (WordPress 6.7+).**
  - It takes the arguments `title`, `description`, `content` and `post_types`; names must be namespaced as `plugin//slug`.
  - Precedence: a user's database customisation beats a theme file, which beats a plugin-registered template ("Theme templates take priority over plugin-registered templates"). In `get_block_templates`, registered templates that have a theme file with the same slug are filtered out.
  - Registering the slug `single-{post_type}` applies the template automatically.
  - Custom slugs (`is_custom`) show up in the per-post template dropdown for the listed `post_types` (`WP_Theme::get_post_templates()`, block-template branch).
  - **It only applies when the theme supports `block-templates`.** `locate_block_template()` and the dropdown merge both check `current_theme_supports('block-templates')`, so classic themes need a PHP path as well.

**What popular plugins do**

- **WooCommerce**
  - Block themes: `register_block_template('woocommerce//…')` from `.html` files, plus `get_block_templates` / `pre_get_block_file_template` filters (`src/Blocks/BlockTemplatesRegistry.php`, `BlockTemplatesController.php`).
  - Classic themes that declare support: `template_include`.
  - Classic themes without support: a `the_content` filter on the shop and product pages (`unsupported_theme_init`).
- **The Events Calendar**
  - Block themes: injects its own block templates through `get_block_templates` / `get_block_template` and the `*_template_hierarchy` filters (`src/Events/Block_Templates/Controller.php`).
  - Classic themes: `template_include` with `default-template.php`, which calls `get_header()`. It can also take over the page template through `the_content` (`Views/V2/Template/Page.php`).
- **Elementor**
  - Adds "Canvas" / "Full Width" through `theme_{$post_type}_templates` and `template_include`.
  - Its `header-footer.php` calls `get_header()` unconditionally, which hits the block-theme deprecation above. "Canvas" writes its own `<html>` and `wp_head()`.
- **Pods**: `the_content` (Auto Templates) plus blocks.
- **ACF / Meta Box / CPT UI**: no template handling at all.

**Recommended approach for "plugin registers a default page type with a basic template that renders sections"**

1. **Use one renderer everywhere.** It takes a post and returns the HTML for its sections: the theme template if one exists, otherwise the built-in renderer per field type.
2. **Hook it into `the_content`** for posts that use SEK. Guard it with:
   - `is_singular()`
   - `in_the_loop()`
   - `is_main_query()`
   - `get_the_ID() === get_queried_object_id()`
   - a re-entrancy flag
   - skipping feeds, REST and excerpts

   Use a priority after `do_blocks`. WooCommerce uses 10 and TEC uses 25. This alone makes SEK work on every theme with zero integration.
3. **Add a dynamic block `sek/sections`** (with a `render_callback`) so users of block themes can place the sections inside their own templates.
4. **The toggleable "basic template":**
   - Block themes: `register_block_template('sek//sek-canvas', ['post_types' => [...], 'content' => '<!-- wp:template-part {"slug":"header","tagName":"header"} /--><!-- wp:group {"tagName":"main","layout":{"type":"constrained"}} --><!-- wp:sek/sections /--><!-- /wp:group --><!-- wp:template-part {"slug":"footer","tagName":"footer"} /-->'])`. Also register `single-sek_page` if you use a CPT. Themes and users can override it in the Site Editor.
   - Classic themes only (`! wp_is_block_theme()`): a `theme_{$post_type}_templates` entry plus `template_include` returning a plugin PHP file that uses `get_header()` / `get_footer()`.
   - Never call `get_header()` when `wp_is_block_theme()` is true.
   - When the toggle is off, register neither path and leave only `the_content`.
5. **Theme template per section** (path relative to the theme root): resolve it with `locate_template()`, so a child theme beats its parent.

Sources:
- https://make.wordpress.org/core/2024/10/20/new-plugin-template-registration-api-in-wordpress-6-7/
- https://developer.wordpress.org/news/2024/08/registering-block-templates-via-plugins-in-wordpress-6-7/
- https://core.trac.wordpress.org/ticket/55023
- https://core.trac.wordpress.org/ticket/55317

---

## 6. Own custom post type (`sek_page`) vs the core `page` type with a page template

**Choosing a static front page**
- Own CPT: **not possible** through core Reading settings, which list `page` only.
- Core `page`: yes, works natively.

**URLs**
- Own CPT: needs a `/base/slug` prefix and rewrite flushes, and links 404 if the plugin is deactivated.
- Core `page`: keeps the site's existing page URLs.

**Template targeting on block themes**
- Own CPT: registering `single-sek_page` applies to every such post with no user action. Very clean.
- Core `page`: needs a custom template with `post_types => ['page']`. It shows in the dropdown, and the user or a default meta value picks it.

**Template targeting on classic themes**
- Own CPT: `single_template` / `template_include`, or the theme's `single.php` (which may show a byline, date or comments).
- Core `page`: `theme_page_templates` plus `template_include` (the Elementor pattern).

**How `theme_page_templates` behaves on block themes**
- Own CPT: does not apply.
- Core `page`: the filter still runs. A PHP-file entry, though, resolves through `resolve_block_template` (with `.php` stripped). With no block template of that slug, the page falls back to `page.html` unless `template_include` intercepts, and then the `get_header()` problem appears. So on block themes use `register_block_template`, not a PHP page template.

**Menus, editor familiarity, SEO plugins**
- Own CPT: works, with an extra admin menu.
- Core `page`: everything already treats pages as first-class.

**After the plugin is deactivated**
- Own CPT: content becomes unreachable.
- Core `page`: the page still exists, though it shows empty `post_content` unless SEK also saves a static fallback.

**Recommendation:** make SEK's default page type a SEK-level concept attached to **core `page`** (and optionally to other post types), using a per-page meta value like `_sek_page_type`. The page becomes the editable surface and stays usable as the front page. If you also want a dedicated type, register a CPT with `show_in_menu` off by default. Consider writing a static HTML snapshot into `post_content` on save so content survives deactivation and shows in RSS/search. That last idea is my own suggestion, not a pattern I saw in the plugins above.

---

## 7. Uninstall and cleanup

**What the plugins do today**
- ACF free 6.8.12: **no `uninstall.php` and no `register_uninstall_hook`.** I found no "delete on uninstall" setting, so the brief's assumption that ACF has one is **wrong**, at least for the free version. ACF PRO source was not checked, but its docs and forums show no such setting.
- SCF: its uninstall hook only deletes `scf_beta_feature_*` options and keeps the definitions.
- CPT UI: on deactivation it only deletes upsell-dismissal options.
- TEC: its `uninstall.php` is effectively empty.
- MB CPT: its uninstall drops only the `term_order` column and the option.
- Pods: offers an explicit, opt-in **Settings → Reset** tool: "Reset Pods entirely" or "Deactivate and Delete Pods data". It deletes pods, templates, pages and the `wp_pods*` tables (`ui/admin/settings-reset.php`, `PodsInit::reset()`).

**Convention**: keep definitions by default, and offer an explicit opt-in purge.

Sources:
- https://wordpress.org/support/topic/plugin-advanced-custom-fields-how-to-remove-the-fields-entry-in-database
- https://developer.wordpress.org/plugins/plugin-basics/uninstall-methods/

---

## 8. Example content imported on activation

- **No plugin guideline explicitly addresses creating content on activation.** I checked guidelines 1–18 (`github.com/WordPress/wporg-plugin-guidelines`) and the Developer FAQ. The nearest rules are:
  - #7, consent for anything external;
  - #10, no front-end credits without opt-in;
  - #11, don't hijack the admin; notices must be dismissible.
- The **theme** rules say it directly: "Inserting posts/pages via wp_insert|update_post() can be used if the action is done with user consent". Admin notices must be one-time or dismissible. Reviewers commonly apply the same spirit to plugins.
- A plugin precedent for automatic creation exists: WooCommerce's `WC_Install::maybe_create_pages()` creates Shop, Cart and Checkout pages on first install (when `woocommerce_db_version` is empty). Those are pages the plugin needs to work, not demo content.
- **Uncertain:** whether a reviewer would object to auto-importing example *definitions*. Definitions are invisible on the frontend, like ACF field groups, so the risk looks low. Auto-creating published *pages* or posts is the riskier act.

Sources:
- https://make.wordpress.org/themes/handbook/review/required/
- https://developer.wordpress.org/plugins/wordpress-org/detailed-plugin-guidelines/

---

## Comparison

| | ACF / SCF | Meta Box (Builder) | Pods | CPT UI |
|---|---|---|---|---|
| Where definitions live in the database | CPTs; settings serialised in `post_content`; fields are child posts | `meta-box` CPT plus post meta (MB CPT uses JSON in `post_content`) | `_pods_*` CPTs plus post meta | 2 option arrays |
| Theme file configs | `acf-json/*.json` (load/save filters) | `mb-json/*.json` (`mb_json_paths`) | `pods.yml` / `pods.json` in theme | none |
| Which copy wins | Local (PHP/JSON) beats database at runtime; admin edits the database copy | JSON wins; database not loaded | file storage type; conflicts undocumented | n/a |
| Sync UI | "Sync available", `modified` vs post modified time, diff modal, `private` flag, WP-CLI | same model, plus schemas | none (@todo) | n/a |
| Import / export | JSON plus Generate PHP; update by key; kses for users without `unfiltered_html` | JSON plus Get PHP Code | JSON packages | JSON paste plus Get Code |
| Output with no theme work | shortcode, block bindings (opt-in), JSON-LD flag | shortcode, block bindings | blocks, shortcodes, Auto Templates (`the_content`) | theme default templates |
| Uninstall | keeps everything | keeps (MB CPT) | opt-in Reset tool | keeps |
| Review status | grandfathered (SCF is a fork) | grandfathered; describes itself as a framework | grandfathered | n/a |

---

## Recommendations for SEK's database mode

**1. Storage**
- Use two non-public CPTs, e.g. `sek_section` and `sek_page_type` (`public => false`, `show_ui` under the SEK menu, `capability_type` mapped to a filterable `sek_capability`, default `manage_options`).
- Map the post fields:
  - `post_name` = handle (unique);
  - `post_title` = label;
  - `post_content` = canonical **JSON**, not PHP-serialised;
  - `post_status` `publish` / a custom `sek-disabled` for active/inactive (ACF uses `acf-disabled`);
  - `post_modified_gmt` = the sync clock.
- Why JSON: it round-trips cleanly to YAML/JSON and avoids `unserialize`; MB CPT migrated to it.
- YAML comments are lost on round-trip through the database. Optionally store the original imported YAML in meta for display only.

**2. Sync and precedence (same model as ACF and Meta Box)**
- Source tags:
  - `.sek.yaml` theme file = local source;
  - examples bundled with the plugin = local with `private`;
  - database = editable source.
- At runtime, **local beats database by handle**, so existing theme-based sites keep working unchanged.
- In the UI:
  - show a "From theme" badge;
  - make file-backed items **read-only**, with "Sync to database" plus a diff;
  - offer "Sync available" when the item is not in the database, or when the YAML `modified` is newer than `post_modified_gmt`;
  - support a `private: true` flag.
- Avoid ACF's drift problem:
  - by default, **do not write back into the theme**;
  - export downloads instead;
  - allow write-back only behind a filter or setting, when the folder exists and is writable;
  - on multisite, allow it for super admins only (the SCF precedent).
- Scan both child and parent theme (Pods precedent), and cache the file list in a transient keyed on the theme plus a hash of file modification times.

**3. Import / export**
- Accept a YAML or JSON upload or paste, behind a capability check, a nonce, and a size limit.
- Parse with a safe parser that has object/PHP tags off.
- Validate against SEK's field-type registry: reject unknown types and keys, and coerce scalars.
- Apply kses to HTML-capable strings unless the user has `unfiltered_html` (ACF 6.8.11 precedent).
- Show a **preview listing create / update / skip by handle**. This is better than ACF's silent update-by-key.
- Export each item or a bundle as `.sek.yaml` that includes `modified`.
- Add WP-CLI `wp sek config status|sync|import|export` (ACF 6.8 precedent).
- Never accept raw PHP/JS/HTML templates, so SEK does not trip the "paste in raw code" checklist item. Pods dropped PHP in templates for the same reason.

**4. Template paths**
- Store a theme-relative path only.
- Reject absolute paths, `..`, stream wrappers and anything that is not `.php`.
- Resolve with `locate_template()`, then check that `realpath()` sits under the stylesheet or template directory.
- If missing, fall back to the plugin's renderer per field type.

**5. Rendering**
- One renderer, reached three ways:
  - `the_content` (guarded as in §5, works everywhere);
  - the `sek/sections` dynamic block;
  - the toggleable basic template: `register_block_template()` on block themes (WordPress 6.7+, which matches SEK's 6.7 floor) and a PHP page template plus `template_include` on classic themes only.
- Never `get_header()` on a block theme.

**6. Default page type**
- Attach it to core `page` (front page, URLs, menus, survives deactivation).
- A dedicated CPT stays optional.
- Ship the basic template as the default choice for pages using the SEK page type, and let the toggle remove it.

**7. Example configs on first install**
- Import the bundled example **definitions** once, with an option flag such as `sek_examples_imported`. Don't re-import on every activation, and handle multisite activation per site.
- Tag them `origin: example` so they can be filtered and removed in bulk.
- Show a one-time, dismissible notice offering "Keep" or "Remove examples".
- Create no front-end pages or posts without an explicit click, e.g. a "Create demo page" button.
- An alternative with less risk is to keep the examples as `private` local items shipped with the plugin, shown in an "Examples" tab with "Import" buttons. This mirrors ACF/Meta Box `private` JSON and needs no database writes at all.

**8. Uninstall**
- Ship `uninstall.php`.
- **Keep data by default.**
- Add an opt-in setting, "Delete all SEK data when the plugin is deleted", that removes:
  - SEK CPT posts;
  - `_sek_*` post meta;
  - options and transients;
  - on multisite, the same per site.
- Never touch theme files.

**9. The review argument**
With database mode, the default page type, the fallback renderer and `the_content`/block output, SEK does something useful on any theme with zero edits, and theme YAML or templates become optional enhancements. That is the line the "library plugin" FAQ draws. Don't rely on ACF, Meta Box or Pods as precedent, because they were grandfathered.

**Uncertainties**
- How Pods resolves a file pod and a database pod with the same name.
- ACF PRO uninstall behaviour (only the free version's source was checked).
- How reviewers treat auto-imported definitions; no written rule covers it.
- That the Meta Box export format is JSON (inferred from code, not stated in its docs).

