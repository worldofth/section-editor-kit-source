# Feature: WordPress Integration

**Status**: Ready — all five preceding specs are complete (832 tests passing). The React app's WordPress DOM contract (`main.tsx`) is implemented and tested. The dev harness validates the full field system works standalone.

## Problem Statement

The component editor exists as a standalone React application with a dev harness for development and testing. To be useful in production it needs to run inside WordPress — mounted on the post edit screen, reading config from YAML files on disk, persisting section data as post meta, and surviving page reloads.

This spec sets up the complete WordPress development environment (Docker with MySQL, nginx, PHP, Traefik), installs Bedrock (Roots' Composer-managed WordPress boilerplate) and a fresh Sage theme (scaffolded for future frontend rendering work), then creates a WordPress plugin that bridges the React app into the admin interface.

The spec also introduces a config resolution system where individual component YAML files are composed into post-type configs via reference files. This establishes the pattern that will later move into the active theme for co-location with Blade templates. A universal `main.yaml` fallback provides a default component set across all post types unless a post-type-specific file overrides it.

## Epistemic Humility

### What We Know (HIGH confidence)

The React app's WordPress integration contract is already designed and implemented in `main.tsx`. It expects `.cf-section-editor` containers in the DOM, each with a `<script type="application/json" data-config>` tag containing the `PageTypeConfig` JSON, a `<input type="hidden">` holding the serialized `Section[]` JSON, and a `.cf-section-editor__root` div as the React mount point. The hidden input is a single field — the architecture diagram documents the one-way write pattern where React writes `JSON.stringify(sections)` to the input and WordPress reads it on form submit.

The reference Docker setup at `/data/projects/wordpress/docker` provides a proven nginx + php-fpm + php-cli architecture with Traefik labels, Makefile commands, and user permission mapping (1000:1000). This can be adapted for our setup with the addition of a MySQL container (the reference uses an external MySQL network).

Bedrock installs via `composer create-project roots/bedrock` and Sage via `composer create-project roots/sage`. Both are well-documented Roots projects. WordPress's `register_post_meta` and `save_post` hook handle meta persistence. The `wp_enqueue_script`/`wp_enqueue_style` API loads assets on admin screens. Forcing classic editor globally is a single filter: `add_filter('use_block_editor_for_post', '__return_false')`.

The existing component YAML files (`hero.yaml`, `cta.yaml`, `showcase.yaml`, etc.) define individual `SectionConfig` objects. The dev harness loads these via Vite `?raw` imports and `js-yaml` parsing. The same YAML structure can be parsed by PHP using `symfony/yaml`.

### What We're Assuming (MEDIUM confidence)

`symfony/yaml` will parse our existing YAML config files without issues. The YAML we use is straightforward — no anchors, no custom tags, no multi-document streams.

The Vite build can be configured to output assets with stable filenames (or a manifest.json that PHP reads) suitable for enqueueing. The current build produces hashed filenames (`index-[hash].js`), which would require either a manifest lookup in PHP or a config change to use stable names.

PHPUnit with the WordPress test suite will work inside the Docker php-cli container with a separate test database. The `wp scaffold plugin-tests` command generates the bootstrap and install script, but the Bedrock directory structure (WordPress core at `web/wp/` rather than the root) may require adjustments to the test bootstrap.

Gitignore nesting (project root `.gitignore` + Bedrock's `site/.gitignore` + Sage's theme-level `.gitignore`) will work without conflicts. Bedrock excludes `web/wp/` (WordPress core), `vendor/`, `.env`, and other generated content. Sage excludes `node_modules/`, `vendor/`, and `public/build/`.

### What We Don't Know (Questions to resolve)

The exact Vite build output strategy — stable filenames vs manifest.json that PHP reads. The manifest approach is more robust for cache busting but adds PHP complexity. Stable filenames are simpler but sacrifice cache invalidation on deploy. We'll decide during implementation based on what Vite supports easily.

Whether `wp scaffold plugin-tests` generates everything we need or if the Bedrock directory structure (`web/wp/` instead of root-level WordPress) requires custom test bootstrap configuration.

How the PHP config loader should handle YAML parse errors — silently fall back to the empty-state message, log an admin notice, or both. Malformed YAML shouldn't crash the admin screen.

### How We'll Learn

Docker environment is built first to validate the infrastructure works before any WordPress installation. Bedrock installation follows, confirming WordPress loads in the browser at the configured domain. The plugin starts with asset enqueuing and classic editor forcing — we'll see the empty-state message first, confirming the React app mounts in the WordPress admin. Config loading comes next, tested with existing component YAML files copied into the plugin. PHPUnit setup runs after the plugin is functional, as it's the most uncertain piece (Bedrock directory structure may require adjustments).

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | symfony/yaml parses our YAML files correctly | Assumed (high confidence) | Pending | Phase 5 | Load existing component YAML files via PHP | - |
| A2 | Vite build output works for PHP enqueueing | Assumed (medium confidence) | Pending | Phase 4 | Build and verify PHP can locate and enqueue assets | - |
| A3 | Bedrock gitignore nesting works cleanly | Assumed (medium confidence) | Pending | Phase 2 | Git status after install, verify tracked vs ignored files | - |
| A4 | PHPUnit WordPress test suite works in Docker | Assumed (medium confidence) | Pending | Phase 7 | Run scaffold, install test suite, execute sample test | - |
| A5 | Classic editor filter sufficient globally | Assumed (high confidence) | Pending | Phase 4 | Activate plugin, verify Gutenberg is disabled on all post types | - |
| A6 | WP-CLI works in php-cli container for Bedrock | Assumed (high confidence) | Pending | Phase 2 | Run wp core install via Makefile | - |
| A7 | Sage installs cleanly alongside plugin | Assumed (high confidence) | Pending | Phase 3 | composer create-project, activate theme | - |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Docker Environment | Adapt reference Docker setup with docker-compose including nginx, php-fpm, php-cli, and MySQL. Makefile for container management. Traefik labels for wp-component-editor.dev.tom-hopkins.com. PHP Dockerfile with extensions, Composer, WP-CLI. Nginx config with Bedrock document root. | pending | - | - |
| 2 | Bedrock Installation | Install Bedrock via composer create-project into site/. Configure .env for local MySQL and Traefik domain. Run wp core install to set up database tables. Create admin user with known credentials (admin/admin). Sort out gitignores for nested structure. Verify WordPress loads in browser. Document WordPress URLs and credentials in commands.json. | pending | 1 | - |
| 3 | Sage Theme | Install Sage via composer create-project in site/web/app/themes/sage/. Run composer install for Acorn dependencies. Configure gitignore. Activate theme via WP-CLI. Verify frontend loads. No customization beyond scaffolding. | pending | 2 | - |
| 4 | Plugin Skeleton | Create plugin at site/web/app/plugins/wp-component-editor/. Plugin header file, composer.json requiring symfony/yaml. Update Vite config to output build assets to plugin directory. PHP to enqueue built JS/CSS on post edit screens. Force classic editor globally. Render the .cf-section-editor DOM structure on post edit screen. Show empty-state message when no config available. | pending | 2 | - |
| 5 | Config Resolution | Build PHP config loader with symfony/yaml. Component YAML files in plugin configs/components/ directory. Post-type YAML files in configs/post-types/ referencing components by handle. main.yaml as universal fallback. Resolution order: post-type-specific file then main.yaml then empty state. Assemble full PageTypeConfig JSON and inject into script tag. Copy existing dev harness YAML files as initial components. | pending | 4 | - |
| 6 | Data Persistence | Register protected post meta field (_cf_sections). Read saved sections JSON from meta into hidden input value on page load. Hook save_post to persist hidden input value to meta. Verify complete round-trip: load, edit, save, reload, data intact. | pending | 5 | - |
| 7 | PHP Testing | Set up PHPUnit with WordPress test suite via wp scaffold plugin-tests. Configure test database in Docker MySQL. Adjust bootstrap for Bedrock directory structure if needed. Write tests for config resolution (fallback chain, missing files, malformed YAML), meta persistence (save/load round-trip), and classic editor filter. | pending | 6 | - |
| 8 | Final Validation | End-to-end browser test via agent-browser: log in to WordPress admin, navigate to new page, verify editor renders with config, interact with fields, save, reload, verify data persists. Run full JS test suite (npm run test) and PHP test suite. Build verification. | pending | 7 | - |

## Requirements

### Docker Environment

The Docker setup uses a four-container architecture: nginx (Alpine, web server on port 80), php-fpm (PHP 8.2, handles web requests via FastCGI), php-cli (PHP 8.2, runs Composer/WP-CLI/PHPUnit commands), and mysql (MySQL 8, database). The setup uses external Traefik for HTTPS reverse proxy at `wp-component-editor.dev.tom-hopkins.com`.

The PHP Dockerfile installs extensions needed for WordPress: pdo_mysql, mysqli, mbstring, gd (with freetype/jpeg/webp), zip, intl, opcache, exif, pcntl, bcmath. It includes Composer (latest) and WP-CLI. Containers run as user 1000:1000 to match host file permissions.

The nginx config sets document root to `/var/www/html/web` (Bedrock structure), proxies PHP to php-fpm:9000, includes security headers, and denies access to sensitive files.

The Makefile provides commands: `make up`, `make down`, `make restart`, `make php-shell`, `make composer`, `make wp`, `make npm` (for Sage theme development), and `make test` (for PHPUnit).

### Bedrock Installation

Bedrock is installed at `site/` via `composer create-project roots/bedrock site` run inside the php-cli container. The `.env` file is configured with the local MySQL credentials (`DB_HOST=mysql`, `DB_NAME=wordpress`, `DB_USER=root`, `DB_PASSWORD=mysql8`), the Traefik domain (`WP_HOME=https://wp-component-editor.dev.tom-hopkins.com`), and WordPress core URL (`WP_SITEURL=${WP_HOME}/wp`). Salts are generated via WP-CLI's `wp config shuffle-salts` or `wp dotenv salts generate` if available.

WordPress is initialized via `wp core install` with known admin credentials: username `admin`, password `admin`, email `admin@localhost`. These credentials are documented in `.claude/config/commands.json` for agent-browser access.

Gitignore configuration ensures Bedrock source files are tracked in this repo while generated content (`site/vendor/`, `site/web/wp/`, `site/.env`) is excluded. The project root `.gitignore` is updated as needed to work with Bedrock's nested `.gitignore`.

### Sage Theme

A fresh Sage theme is installed via `composer create-project roots/sage sage` inside `site/web/app/themes/`. Composer and npm dependencies are installed. The theme is activated via `wp theme activate sage`. The frontend loads with Sage's default templates. No customization is made — this is scaffolding for a future spec that will add component rendering via Blade templates.

Sage's gitignore is verified to work within the nested structure. Theme source files are tracked, build output and vendor directories are excluded.

### Plugin Skeleton

The plugin lives at `site/web/app/plugins/wp-component-editor/`. The main plugin file has a standard WordPress plugin header. A `composer.json` requires `symfony/yaml` for config parsing. The plugin is activated via WP-CLI.

The Vite build configuration is updated to output the React app's compiled JS and CSS to the plugin's `dist/` directory. The dev harness build remains unchanged — only the production build target changes.

On the post edit screen, the plugin:
- Forces the classic editor globally via `add_filter('use_block_editor_for_post', '__return_false')`
- Removes the default content editor meta box
- Adds a custom meta box that renders the `.cf-section-editor` DOM structure expected by `main.tsx`: a container div with `data-post-type` and `data-field-id` attributes, a `<script type="application/json" data-config>` tag (populated in Phase 5), a hidden input for section data, and the `.cf-section-editor__root` mount point
- Enqueues the built JS (deferred) and CSS on post edit screens
- When no config is available, renders a message: "No component editor configuration found for this post type. Please create a config YAML file for this post type in the plugin's configs directory."

### Config Resolution System

The plugin contains a config directory:

```
site/web/app/plugins/wp-component-editor/
├── configs/
│   ├── components/          # Individual component YAML files
│   │   ├── hero.yaml        # Single SectionConfig
│   │   ├── cta.yaml
│   │   └── ...
│   └── post-types/          # Post-type composition files
│       ├── main.yaml        # Universal fallback
│       └── page.yaml        # Optional per-post-type override
```

A component YAML file contains a single SectionConfig in the same format as the existing dev harness YAML files (label, handle, templatePath, category, icon, fields).

A post-type YAML file lists component handles:

```yaml
sections:
  - hero
  - cta
  - showcase
```

The PHP config loader resolves config for a given post type using this fallback chain:
1. Check for `configs/post-types/{post_type}.yaml` — if found, use it
2. Check for `configs/post-types/main.yaml` — if found, use it
3. Neither exists — show empty-state message

When a post-type file is found, the loader reads its `sections` list, loads each referenced component YAML from `configs/components/{handle}.yaml`, parses them with symfony/yaml, and assembles the `PageTypeConfig` object (`{ sections: [...] }`). This is JSON-encoded into the `<script data-config>` tag.

If a referenced component file is missing or has YAML parse errors, that component is skipped and an admin notice is logged. The editor still renders with whatever components loaded successfully.

### Data Persistence

Section data is stored as a single protected post meta field:

- Meta key: `_cf_sections`
- Meta value: JSON string (`Section[]` serialized by the React app)
- Registered via `register_post_meta` with `type: 'string'`, `single: true`, `show_in_rest: false`
- The underscore prefix makes it a protected field (hidden from WordPress custom fields UI)

On page load, the plugin reads `get_post_meta($post_id, '_cf_sections', true)` and injects it as the hidden input's `value` attribute. On save, the plugin hooks `save_post`, reads `$_POST['cf_sections']` (the hidden input name), sanitizes it, and calls `update_post_meta`. A nonce field is included for security.

### PHP Testing

PHPUnit is configured with the WordPress test suite. The test database (`wordpress_test`) runs in the same Docker MySQL container. Tests are executed via `make test` which runs PHPUnit inside the php-cli container.

Test coverage includes: config resolution (loading component files, post-type fallback chain, missing files, malformed YAML handling), meta persistence (register, save, load round-trip, empty state), classic editor filter (applied globally, verified for multiple post types), and plugin activation (no errors, hooks registered).

### Browser Testing Flow

Agent-browser tests follow this documented flow to access WordPress admin screens. The canonical URLs and credentials are stored in `.claude/config/commands.json`:

1. Navigate to `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-login.php`
2. Fill username field with `admin`, password field with `admin`
3. Submit the login form
4. Navigate to the target page, e.g. `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post-new.php?post_type=page`

This flow is used for all browser-based validation during Phase 8 and any future browser testing against the WordPress admin.

## Architecture Overview

### Build Pipeline

The project maintains two build modes. The dev harness (`npm run dev:harness`) continues to serve the standalone React app at `localhost:5177/dev.html` with Vite's dev server — this is unchanged. The production build (`npm run build`) is modified to output compiled assets to `site/web/app/plugins/wp-component-editor/dist/`. A watch mode (`npm run build:watch`) rebuilds on file changes for WordPress development without HMR.

### Plugin PHP Structure

```
site/web/app/plugins/wp-component-editor/
├── wp-component-editor.php    # Main plugin file, hooks, enqueue
├── composer.json               # Requires symfony/yaml
├── vendor/                     # Composer dependencies (gitignored)
├── dist/                       # Vite build output (gitignored)
│   ├── index.js
│   └── index.css
├── configs/                    # YAML config files (tracked)
│   ├── components/
│   │   ├── hero.yaml
│   │   ├── cta.yaml
│   │   └── ...
│   └── post-types/
│       └── main.yaml
├── includes/                   # PHP classes
│   ├── ConfigLoader.php        # YAML parsing and config resolution
│   ├── MetaBox.php             # Meta box rendering
│   └── PostMeta.php            # Meta registration and persistence
└── tests/                      # PHPUnit tests
    ├── bootstrap.php
    └── ...
```

### Directory Layout (Full Project)

```
wp-component-editor/
├── .claude/                    # Praxis system
├── docker/                     # Docker configuration
│   ├── docker-compose.yml
│   ├── nginx/
│   ├── php/
│   └── .env
├── site/                       # Bedrock WordPress (composer-installed)
│   ├── web/
│   │   ├── wp/                 # WordPress core (gitignored)
│   │   └── app/
│   │       ├── plugins/
│   │       │   └── wp-component-editor/   # Our plugin
│   │       └── themes/
│   │           └── sage/       # Sage theme (scaffolded)
│   ├── config/                 # Bedrock environment configs
│   ├── vendor/                 # PHP dependencies (gitignored)
│   ├── composer.json
│   ├── .env                    # Environment config (gitignored)
│   └── .gitignore              # Bedrock's gitignore
├── src/                        # React app source
├── dist/                       # Dev/standalone build output
├── Makefile                    # Docker and project management
├── vite.config.ts
├── package.json
└── .gitignore                  # Project root gitignore
```

## Data Models

### Post Meta

```
meta_key: _cf_sections
meta_value: '[{"id":"uuid","handle":"hero","order":0,"values":{"heading":"Hello","email":"test@example.com"},"lostValues":{}}]'
```

This is the same JSON structure the React app already produces via the hidden input in the dev harness. No transformation is needed — the PHP layer stores and retrieves the string as-is.

### Config Resolution

```
Input:  post_type = "page"
Lookup: configs/post-types/page.yaml → exists? → read sections list
        configs/post-types/main.yaml → fallback
        neither → empty state

Output: PageTypeConfig JSON = { "sections": [ {SectionConfig}, {SectionConfig}, ... ] }
```

## Testing Strategy

JavaScript tests run via `npm run test` — unchanged from previous specs. The React app itself is not modified, only the build output target. All 832 existing tests must continue passing.

PHP tests use PHPUnit with the WordPress test suite inside the Docker php-cli container. A separate `wordpress_test` database is created in the MySQL container. Tests cover: config loader (component file loading, post-type resolution, fallback chain, missing files, YAML parse errors), post meta (registration, save/load round-trip, nonce verification, empty state), classic editor (filter applied, Gutenberg disabled), and plugin lifecycle (activation, deactivation, no errors).

Browser testing via agent-browser validates the end-to-end WordPress integration. The documented login flow and admin URLs from `.claude/config/commands.json` are used. Tests verify: the editor renders on the post edit screen with the correct config, fields are interactive, saving persists data to post meta, reloading the page restores saved data, and the empty-state message shows when no config exists.

Build verification confirms `npm run build` outputs assets to the plugin directory and `npm run build:watch` rebuilds on changes.

Validation commands from `.claude/config/commands.json`: `npm run type-check`, `npm run lint`, `npm run test`, `npm run build`. PHP tests run via `make test`.

## Acceptance Criteria

Docker environment starts with `make up` and all containers are healthy (nginx, php-fpm, php-cli, mysql). WordPress is accessible at `https://wp-component-editor.dev.tom-hopkins.com` with the Sage theme active on the frontend. Admin login works with `admin` / `admin` credentials.

The plugin activates without errors. Classic editor is forced on all post types — Gutenberg does not load. The default content editor area is replaced by the component editor. When config YAML files exist for the current post type (or main.yaml fallback), the React editor renders with the correct sections available. When no config exists, the empty-state message is displayed.

Config resolution follows the chain: post-type-specific YAML → main.yaml → empty state. Component YAML files are loaded and assembled into a valid PageTypeConfig. Missing or malformed component files are skipped with admin notices rather than crashing.

Section data saves to the `_cf_sections` post meta field on post save and is restored on the next page load. The full round-trip works: create post → add sections → fill fields → save → reload → data intact.

`npm run build` outputs JS and CSS to the plugin's dist/ directory. `npm run build:watch` rebuilds on source changes. The dev harness (`npm run dev:harness`) continues working unchanged.

All 832 existing JavaScript tests pass. PHP tests pass in Docker. Browser tests confirm end-to-end flow in WordPress admin.

## Review Triggers

- After Phase 2 (Bedrock installed) — verify WordPress loads, gitignores are clean, WP-CLI commands work
- After Phase 4 (plugin skeleton) — verify assets enqueue, classic editor works, empty-state message shows, Vite build targets the plugin
- After Phase 5 (config resolution) — verify YAML loading, fallback chain, editor renders with real config
- After Phase 6 (data persistence) — verify save/load round-trip end-to-end
- When 3+ tasks deviate from plan
- User request
