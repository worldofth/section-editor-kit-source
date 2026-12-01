## Session 10 - 2026-02-25T16:30:00Z

### Task: wi-4-1 - Create plugin directory structure and main file
**Status**: passed
**Complexity**: 1hr

### What was done

Created the `wp-component-editor` plugin skeleton at `site/web/app/plugins/wp-component-editor/`. The main plugin file `wp-component-editor.php` includes the standard WordPress plugin header with name, version 1.0.0, author, description, and GPL-2.0-or-later license. It guards against direct access with an `ABSPATH` check, requires the Composer autoloader, defines three constants (`WCE_PLUGIN_DIR`, `WCE_PLUGIN_URL`, `WCE_VERSION`), and hooks into `plugins_loaded` to register a `use_block_editor_for_post` filter that returns false, forcing the classic editor globally across all post types.

The `composer.json` declares `symfony/yaml ^7.0` as a dependency (needed for the config resolution system that will parse component YAML files) and configures PSR-4 autoloading with the `WCE\` namespace mapping to the `includes/` directory. Composer dependencies were installed via Docker to match the PHP 8.2 environment. The generated `vendor/` directory is excluded from version control via a plugin-level `.gitignore` that also excludes a future `dist/` directory.

Directory scaffolding includes `includes/.gitkeep` for PHP classes, `configs/components/.gitkeep` for component YAML definitions, and `configs/post-types/.gitkeep` for post-type configuration references. The placeholder `.gitkeep` that previously existed at the plugin root was removed since the directory now has real content.

The plugin was activated via WP-CLI and verified to be active. The classic editor filter was confirmed as registered.

### Decisions Made

- Used `plugins_loaded` hook rather than registering the filter at file include time to follow WordPress best practices for timing and to allow other plugins to interact with the hook priority system.
- Placed `.gitignore` at the plugin level to exclude `vendor/` and `dist/` rather than adding rules to the project-root `.gitignore`, keeping the plugin self-contained and portable.
- Required `symfony/yaml ^7.0` from the start even though config resolution is a later task, because the autoloader needs to be established early and Composer install is best done once during skeleton creation.

### Validations

No automated validation commands were defined for this task. Manual verification confirmed plugin status is Active, `symfony/yaml` autoloads correctly, and the `use_block_editor_for_post` filter is registered.

### Learnings

- The Bedrock structure places plugins at `site/web/app/plugins/` rather than the standard `wp-content/plugins/` path. The `WCE_PLUGIN_DIR` and `WCE_PLUGIN_URL` constants abstract this away so downstream code does not need to know the Bedrock layout.
- PSR-4 autoloading under the `WCE\` namespace maps cleanly to `includes/`, establishing the convention that all PHP classes will live under `includes/` in a namespace-mirrored directory structure.

### Next action

Proceed to wi-4-2, which will register the `wce_component` custom post type and its associated meta boxes within this plugin skeleton.
