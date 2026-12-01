# Implementation Plan: WordPress Integration

**Spec**: `.claude/specs/wordpress-integration/spec.md`
**Created**: 2026-02-25T10:45:00Z
**Total tasks**: 26
**Estimated total complexity**: ~24 hours

## Approach

This spec is fundamentally different from the five preceding specs, which were all React/TypeScript work within the existing Vite build pipeline. WordPress Integration introduces Docker infrastructure, PHP plugin development, Composer dependency management, and a build pipeline change — none of which have precedents in this codebase. The approach is to build from the ground up: infrastructure first (Docker), then platform (Bedrock + Sage), then the plugin layer (PHP), and finally validation (PHPUnit + browser testing).

We're adapting the reference Docker setup at `/data/projects/wordpress/docker/` rather than copying it wholesale because the reference uses external MySQL (via `mysql8-network`) while we need MySQL as part of our compose stack. The reference's nginx config, PHP Dockerfile, PHP ini files, and Makefile patterns are all directly reusable with container name changes.

For the Vite build, we're using Vite's `manifest: true` option which generates `.vite/manifest.json` containing hashed filenames. PHP reads this manifest to resolve asset paths for `wp_enqueue_script`/`wp_enqueue_style`. This is more robust than stable filenames because it provides cache busting. The dev harness build remains unchanged — the production build target changes via a separate `build.outDir` in `vite.config.ts`.

For config resolution, the PHP loader uses `symfony/yaml` to parse YAML files at request time. Caching can be added later if performance is a concern, but for development this is simpler and allows config file changes to take effect immediately.

### Alternatives Considered

Stable filenames (no hashes) for Vite build output — rejected because it sacrifices cache invalidation and is non-standard for Vite. Reading a manifest.json is a few lines of PHP.

PHP arrays instead of YAML for config files — rejected because the existing YAML configs from the dev harness need to work in PHP too, and YAML is more readable for content authors who will eventually create component configs. The `symfony/yaml` dependency is well-maintained and lightweight.

Gutenberg-based meta box instead of classic editor — rejected per spec requirement. The component editor replaces the entire content area, which is simpler with the classic editor's meta box system.

## Implementation Phases

### Phase 1: Docker Environment

**Goal**: Create a self-contained Docker environment with nginx, PHP, MySQL, and Traefik integration that can serve a Bedrock WordPress installation.
**Complexity**: 2hr
**Dependencies**: None

**Tasks**:

1. **wi-1-1**: Create Docker configuration files
   - Create `docker/docker-compose.yml` with four services: nginx (nginx:alpine), php-fpm (build from `docker/php/Dockerfile`), php-cli (same Dockerfile, `tail -f /dev/null` keepalive), and mysql (mysql:8.0 with `MYSQL_ROOT_PASSWORD`, `MYSQL_DATABASE` environment variables). Mount `../site` as `/var/www/html` for nginx and PHP containers (not `..` like the reference, since Bedrock lives in `site/` not project root). Use external `traefik` network and internal `default` network. Traefik labels on nginx service for `wp-component-editor.dev.tom-hopkins.com` — follow label pattern from reference at `/data/projects/wordpress/docker/docker-compose.yml:15-22`. Use `shared_composer_cache` external volume for PHP containers. Container names prefixed with `wce_` (e.g. `wce_nginx`, `wce_php_fpm`, `wce_php_cli`, `wce_mysql`).
   - Create `docker/.env` with `APP_URL=wp-component-editor.dev.tom-hopkins.com` — same pattern as reference `/data/projects/wordpress/docker/.env`.
   - Create `docker/nginx/default.conf` — copy from reference `/data/projects/wordpress/docker/nginx/default.conf` (document root `/var/www/html/web`, fastcgi to php-fpm:9000, security headers, upload PHP deny).
   - Create `docker/php/Dockerfile` — copy from reference `/data/projects/wordpress/docker/php/Dockerfile` (PHP 8.2-fpm, system deps, extensions: pdo_mysql/mysqli/mbstring/exif/pcntl/bcmath/gd/zip/intl/opcache, Composer, WP-CLI, user 1000:1000).
   - Create `docker/php/php-fpm.ini` — copy from reference `/data/projects/wordpress/docker/php/php-fpm.ini` (256M memory, 30s exec time, 50M upload, sessions, opcache).
   - Create `docker/php/php-cli.ini` — copy from reference `/data/projects/wordpress/docker/php/php-cli.ini` (1G memory, no exec time limit, opcache for CLI).
   - Create `docker/php/yz-custom-pool.conf` — copy from reference `/data/projects/wordpress/docker/php/yz-custom-pool.conf` (static pool, 20 children, 500 max requests).
   - Files: `docker/docker-compose.yml`, `docker/.env`, `docker/nginx/default.conf`, `docker/php/Dockerfile`, `docker/php/php-fpm.ini`, `docker/php/php-cli.ini`, `docker/php/yz-custom-pool.conf`
   - Validation: `cd docker && docker-compose config` (validates compose file syntax)

2. **wi-1-2**: Create Makefile for container management
   - Create `Makefile` at project root. Adapt pattern from reference `/data/projects/wordpress/Makefile`. Commands: `make up` (cd docker && docker-compose up -d), `make down`, `make restart`, `make docker-build` (build --no-cache), `make logs`, `make php-shell` (exec into wce_php_cli), `make nginx-shell`, `make composer` (exec php-cli composer in `/var/www/html/site`), `make wp` (exec php-cli wp --allow-root, working dir `/var/www/html/site`), `make npm` (for Sage theme: cd into `site/web/app/themes/sage`), `make test` (placeholder for PHPUnit, will be completed in Phase 7). Note: the reference Makefile's `wp` command uses `--allow-root` flag and the `composer` command uses `filter-out` pattern for argument forwarding — both patterns should be preserved. The working directory for `composer` and `wp` must be `/var/www/html/site` since Bedrock lives in `site/` not at the Docker volume root.
   - Files: `Makefile`
   - Validation: `make up && docker ps` (verify all 4 containers running)

3. **wi-1-3**: Verify Docker environment starts correctly
   - Start containers with `make up`. Verify all 4 containers are running and healthy with `docker ps`. Check nginx serves a response (will be 403 or "directory listing" since no WordPress yet, but the server responds). Check MySQL is accessible from php-cli: `make php-shell` then `php -r "new PDO('mysql:host=mysql;dbname=wordpress', 'root', 'mysql8');"`. Check Traefik routing by curling `https://wp-component-editor.dev.tom-hopkins.com` (should get nginx response, even if it's an error page).
   - Validation: `docker ps` shows 4 running containers; nginx responds on Traefik domain; MySQL connection from php-cli succeeds

**Gotchas**:
- The reference mounts `..` (parent of docker/) as `/var/www/html`. Our setup needs to mount `../site` instead since Bedrock lives in `site/`, not at project root. The docker-compose volume path `../site:/var/www/html` handles this.
- The reference uses external `mysql8-network` but we're adding MySQL to the compose stack, so php-fpm and php-cli connect via the `default` network instead.
- Container names must be unique across all Docker projects on the host. Using `wce_` prefix avoids conflicts with the reference project's `wordpress_` prefixed containers.

---

### Phase 2: Bedrock Installation

**Goal**: Install Bedrock WordPress, configure it for the local Docker environment, create an admin user with known credentials, and ensure gitignores work correctly.
**Complexity**: 2hr
**Dependencies**: Phase 1

**Tasks**:

4. **wi-2-1**: Install Bedrock and configure environment
   - Run `make composer create-project roots/bedrock .` inside the php-cli container (`.` because composer runs in `/var/www/html/site` which is the mounted `site/` directory). This creates the full Bedrock structure: `site/web/wp/`, `site/web/app/`, `site/config/`, `site/composer.json`, `site/.env.example`, `site/.gitignore`.
   - Create `site/.env` from `site/.env.example` (reference: `/data/projects/wordpress/.env.example`). Set `DB_NAME=wordpress`, `DB_USER=root`, `DB_PASSWORD=mysql8`, `DB_HOST=mysql`, `WP_ENV=development`, `WP_HOME=https://wp-component-editor.dev.tom-hopkins.com`, `WP_SITEURL=${WP_HOME}/wp`. Generate salts using `make wp dotenv salts generate` (if roots/wp-cli-dotenv-command is available) or manually populate from https://roots.io/salts.html.
   - Create `site/wp-cli.yml` with `path: web/wp` and `server: { docroot: web }` — same as reference `/data/projects/wordpress/wp-cli.yml`.
   - Files: `site/` (Bedrock structure), `site/.env`, `site/wp-cli.yml`
   - Validation: `make wp core version` (returns WordPress version, proving WP-CLI can find WordPress)

5. **wi-2-2**: Initialize WordPress database and admin user
   - Run `make wp core install -- --url=https://wp-component-editor.dev.tom-hopkins.com --title="WP Component Editor" --admin_user=admin --admin_password=admin --admin_email=admin@localhost --skip-email`. This creates the database tables and the admin account.
   - Verify WordPress loads at `https://wp-component-editor.dev.tom-hopkins.com` in a browser (or via curl/wget). The default theme (twentytwentyfive) should render.
   - Verify admin login at `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-login.php` with admin/admin.
   - Validation: `make wp option get siteurl` returns the correct URL; curl to the domain returns HTTP 200 with WordPress content

6. **wi-2-3**: Configure gitignores for nested structure
   - Bedrock's `site/.gitignore` (reference: `/data/projects/wordpress/.gitignore`) excludes `web/app/plugins/*` with `!web/app/plugins/.gitkeep`. We need to add an exception: `!web/app/plugins/wp-component-editor/` so our plugin is tracked. Also exclude `web/app/themes/twentytwentyfive/` (installed by Bedrock but not needed in git) and ensure `web/app/themes/sage/` is NOT excluded (we want to track Sage source).
   - Update the project root `.gitignore` to exclude `site/vendor/`, `site/web/wp/`, `site/.env` if Bedrock's nested gitignore doesn't already handle them from the root perspective. The Bedrock `.gitignore` uses relative paths so it only applies within `site/`. Verify with `git status` from the project root that the right files are tracked vs ignored.
   - Also add to Bedrock's `.gitignore`: the Sage vendor and node_modules exclusions are handled by Sage's own `.gitignore` at `site/web/app/themes/sage/.gitignore`.
   - Plugin-level gitignore: create `site/web/app/plugins/wp-component-editor/.gitignore` to exclude `vendor/` and `dist/` within the plugin directory.
   - Files: `site/.gitignore` (modified), project root `.gitignore` (possibly modified), `site/web/app/plugins/wp-component-editor/.gitignore` (new)
   - Validation: `git status` from project root shows correct tracked/untracked files — `site/composer.json` tracked, `site/vendor/` ignored, `site/web/wp/` ignored, `site/.env` ignored

---

### Phase 3: Sage Theme

**Goal**: Install a fresh Sage theme, activate it, and verify the frontend loads. No customization.
**Complexity**: 1hr
**Dependencies**: Phase 2

**Tasks**:

7. **wi-3-1**: Install Sage theme
   - Run `make composer create-project roots/sage sage` (the Makefile `composer` target should exec in the themes directory, or we use `make php-shell` and run the command manually: `cd /var/www/html/site/web/app/themes && composer create-project roots/sage sage`). This creates the full Sage structure with Acorn, Blade templates, and Bud/Vite build pipeline.
   - Run `composer install` inside the Sage directory to install Acorn and other PHP dependencies.
   - Run `npm install` inside the Sage directory to install Node dependencies (Vite, Tailwind, etc.).
   - Verify Sage's `.gitignore` is in place: should exclude `/node_modules`, `/vendor`, `/public/*`, `!public/.gitkeep`, `.env`, `npm-debug.log`.
   - Files: `site/web/app/themes/sage/` (new, Sage structure)
   - Validation: `ls site/web/app/themes/sage/composer.json` exists; `ls site/web/app/themes/sage/package.json` exists

8. **wi-3-2**: Activate Sage and verify frontend
   - Activate Sage via `make wp theme activate sage`.
   - Build Sage assets: `cd site/web/app/themes/sage && npm run build`.
   - Verify the frontend loads at `https://wp-component-editor.dev.tom-hopkins.com` with Sage's default template rendered.
   - Note: Sage requires Acorn to be booted. If the theme shows errors about Acorn, the `composer install` in the theme directory may need to be run. Sage's `functions.php` or `app/Providers/ThemeServiceProvider.php` handles Acorn bootstrapping.
   - Validation: curl to the domain returns 200 with Sage markup; `make wp theme status sage` shows "Active"

**Gotchas**:
- Sage requires both Composer (for Acorn) and npm (for Vite/Tailwind) dependencies. Missing either will cause white screen errors.
- The Sage theme's Vite build outputs to `public/build/` which is gitignored by Sage's own `.gitignore`. This is correct — build output should not be tracked.
- Sage may need an initial `wp acorn` command to clear caches or publish configs depending on the version. If the theme shows errors on first load, try `make wp acorn optimize:clear`.

---

### Phase 4: Plugin Skeleton

**Goal**: Create the WordPress plugin with asset enqueuing, classic editor forcing, meta box rendering, and the empty-state message. The editor mounts but shows the "no config" message.
**Complexity**: 4hr
**Dependencies**: Phase 2

**Tasks**:

9. **wi-4-1**: Create plugin directory structure and main file
   - Create `site/web/app/plugins/wp-component-editor/wp-component-editor.php` with WordPress plugin header (Plugin Name, Description, Version, Author, etc.).
   - Create `site/web/app/plugins/wp-component-editor/composer.json` requiring `symfony/yaml: ^7.0`. Run `composer install` inside the plugin directory.
   - Create the directory structure: `includes/`, `configs/components/`, `configs/post-types/`, `dist/` (gitignored).
   - The main plugin file hooks into WordPress: `add_action('plugins_loaded', ...)` to bootstrap the plugin, `add_filter('use_block_editor_for_post', '__return_false')` to force classic editor.
   - Activate via `make wp plugin activate wp-component-editor`.
   - Files: `site/web/app/plugins/wp-component-editor/wp-component-editor.php`, `site/web/app/plugins/wp-component-editor/composer.json`
   - Validation: `make wp plugin status wp-component-editor` shows "Active"; classic editor loads on post edit screen (no Gutenberg)

10. **wi-4-2**: Update Vite build to output to plugin directory
    - Modify `vite.config.ts` to add a `build` section: `build: { outDir: 'site/web/app/plugins/wp-component-editor/dist', manifest: true, rollupOptions: { input: 'src/main.tsx' } }`. The `manifest: true` generates `.vite/manifest.json` in the output directory. The entry point is explicitly `src/main.tsx` (the production WordPress entry, not the dev harness).
    - Add a `build:watch` script to `package.json`: `"build:watch": "vite build --watch"`. This rebuilds on file changes for WordPress development.
    - Ensure the dev harness (`npm run dev:harness`) still works unchanged — the `dev` command doesn't use the `build` config, it serves via Vite's dev server.
    - Run `npm run build` and verify output: `site/web/app/plugins/wp-component-editor/dist/` should contain JS, CSS, and `.vite/manifest.json`.
    - Reference: current vite.config.ts at `vite.config.ts:1-25` — adding `build` key alongside existing `plugins`, `resolve`, and `test` keys.
    - Files: `vite.config.ts` (modified), `package.json` (add `build:watch` script)
    - Validation: `npm run build` succeeds; `ls site/web/app/plugins/wp-component-editor/dist/.vite/manifest.json` exists; `npm run dev:harness` still works

11. **wi-4-3**: Implement PHP asset enqueuing with Vite manifest
    - Create `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php`. This class reads `.vite/manifest.json` from the plugin's `dist/` directory, resolves the hashed JS and CSS filenames for `src/main.tsx`, and provides methods for enqueueing them.
    - In the main plugin file, hook `admin_enqueue_scripts` with a callback that checks `get_current_screen()->base === 'post'` (the edit screen) and calls the AssetLoader to enqueue. The JS file must be enqueued with `['strategy' => 'defer']` (WordPress 6.3+ script strategy) or the `defer` attribute added via `wp_script_add_data` — matching the assumption in `src/main.tsx:78` ("Script uses defer attribute").
    - The CSS is enqueued via `wp_enqueue_style` with the manifest-resolved path.
    - Files: `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php`, `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (add enqueue hook)
    - Validation: `npm run build && make wp cron event run --due-now` (no errors); open post edit screen in browser, view source shows enqueued JS and CSS from plugin dist/

12. **wi-4-4**: Implement meta box with editor DOM structure
    - Create `site/web/app/plugins/wp-component-editor/includes/MetaBox.php`. This class registers a meta box via `add_meta_box` on all post types, with a high priority to appear above the content area. The `remove_post_type_support($post_type, 'editor')` call removes the default content editor for all registered post types.
    - The meta box render callback outputs the DOM structure expected by `src/main.tsx:9-16`: a `.cf-section-editor` container with `data-post-type` and `data-field-id` attributes, a `<script type="application/json" data-config>` tag (empty `{}` for now — Phase 5 populates this), a hidden input named `cf_sections` with the current saved value (empty `[]` for now — Phase 6 wires this up), and a `.cf-section-editor__root` div.
    - Also output a nonce field: `wp_nonce_field('cf_sections_save', 'cf_sections_nonce')` for save verification in Phase 6.
    - When no config is available (the script tag would contain `{}`), the meta box renders a plain message instead: "No component editor configuration found for this post type. Please create a config YAML file in the plugin's configs directory."
    - Hook the MetaBox class from the main plugin file via `add_action('add_meta_boxes', ...)`.
    - Files: `site/web/app/plugins/wp-component-editor/includes/MetaBox.php`, `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (add meta box hook)
    - Validation: Open post edit screen; view page source shows `.cf-section-editor` structure; the empty-state message is visible (since no config YAML exists yet); JS console shows `[SectionEditor] Container 0: Invalid config JSON` or similar because config is empty

**Gotchas**:
- Vite's `manifest: true` generates the manifest at `.vite/manifest.json` inside the `outDir`, not at `manifest.json`. The PHP code must look for it at the correct path.
- The manifest keys are relative to the project root (e.g. `src/main.tsx`), not the output directory. The PHP manifest reader needs to map from entry point to output file.
- `wp_enqueue_script` doesn't natively support `type="module"` in all WordPress versions. Since the Vite build outputs regular IIFE/UMD bundles (not ES modules) by default with `rollupOptions.input`, this shouldn't be an issue. But verify the build output format.
- When using `remove_post_type_support('editor')`, it must be done at the right hook priority. Using `add_meta_boxes` action is appropriate since it runs on the edit screen.

---

### Phase 5: Config Resolution

**Goal**: Build the PHP config loader that reads component YAML files and post-type reference files, resolves the fallback chain, and injects the assembled PageTypeConfig JSON into the meta box's script tag.
**Complexity**: 4hr
**Dependencies**: Phase 4

**Tasks**:

13. **wi-5-1**: Create ConfigLoader PHP class
    - Create `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php`. This class handles all YAML loading and config resolution. Constructor takes the plugin's base directory path. Methods: `loadForPostType(string $postType): ?array` (returns assembled PageTypeConfig array or null), `loadPostTypeConfig(string $postType): ?array` (loads and parses a post-type YAML file), `loadComponent(string $handle): ?array` (loads and parses a component YAML file), `assembleConfig(array $postTypeConfig): array` (reads the sections list, loads each component, builds the PageTypeConfig).
    - Resolution logic in `loadForPostType`: try `configs/post-types/{$postType}.yaml`, then `configs/post-types/main.yaml`. If neither exists, return null. If found, call `assembleConfig`.
    - Uses `Symfony\Component\Yaml\Yaml::parseFile()` for parsing. Wrap in try/catch for `ParseException` — on error, log an admin notice via `add_action('admin_notices', ...)` and skip the component.
    - Files: `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php`
    - Validation: Create a test YAML file manually in `configs/components/` and a `configs/post-types/main.yaml` referencing it; instantiate ConfigLoader in a PHP test script and verify it returns the correct structure

14. **wi-5-2**: Copy existing YAML configs and create post-type files
    - Copy the existing dev harness component YAML files from `src/dev/configs/` to `site/web/app/plugins/wp-component-editor/configs/components/`. Copy: `hero.yaml`, `cta.yaml`, `tabs.yaml`, `showcase.yaml`. Do NOT copy `tab.yaml` and `button.yaml` as those are standalone nested configs already inlined in their parents.
    - Create `site/web/app/plugins/wp-component-editor/configs/post-types/main.yaml` with sections referencing the copied components:
      ```yaml
      sections:
        - hero
        - tabs_container
        - cta
      ```
    - Note: the showcase component uses `category: examples` which is for the dev harness only. We could include it in main.yaml for testing, or create a separate `page.yaml` that includes it. For now, keep it simple: main.yaml has the core components, showcase is available but not listed in any post-type file.
    - Files: `site/web/app/plugins/wp-component-editor/configs/components/*.yaml`, `site/web/app/plugins/wp-component-editor/configs/post-types/main.yaml`
    - Validation: `ls site/web/app/plugins/wp-component-editor/configs/components/` shows 4 YAML files; `cat site/web/app/plugins/wp-component-editor/configs/post-types/main.yaml` shows sections list

15. **wi-5-3**: Wire ConfigLoader into MetaBox rendering
    - Update `MetaBox.php` to use `ConfigLoader`. In the render callback, get the current post type from the post object, call `ConfigLoader::loadForPostType($postType)`. If the result is non-null, `json_encode` it into the `<script data-config>` tag. If null, render the empty-state message.
    - Update the main plugin file to instantiate ConfigLoader with the correct base path (`plugin_dir_path(__FILE__)`) and pass it to MetaBox.
    - Files: `site/web/app/plugins/wp-component-editor/includes/MetaBox.php` (modified), `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (modified)
    - Validation: Open a new page in WordPress admin; the component editor should render with hero, tabs_container, and cta sections available in the "Add Component" dropdown; the empty-state message should not appear

16. **wi-5-4**: Browser verification of editor rendering in WordPress
    - Using agent-browser, follow the login flow documented in `.claude/config/commands.json`: navigate to login URL, fill admin/admin, submit, then navigate to `post-new.php?post_type=page`. Take a screenshot confirming the component editor renders correctly inside the WordPress admin. Verify the "Add Component" button works and shows the available sections from config. Add a hero section, fill in some fields, and take a screenshot of the populated editor.
    - This is a read-only verification task — no code changes.
    - Validation: Browser screenshots show the editor rendering in WordPress with correct components available; fields are editable

**Gotchas**:
- The existing YAML files use `handle` values like `tabs_container` (with underscore). The post-type YAML references components by handle, so the filename convention must match: `configs/components/tabs.yaml` contains `handle: tabs_container` but the file is named `tabs.yaml`. The config loader should use the section list entries as filenames, OR the post-type YAML should reference filenames. Decision: reference by filename (without .yaml extension) for simplicity. So `main.yaml` lists `- tabs` which loads `configs/components/tabs.yaml`. The handle inside the YAML is independent of the filename.
- `json_encode` with `JSON_HEX_TAG | JSON_HEX_AMP` flags when outputting inside a `<script>` tag to prevent XSS via closing `</script>` in field values.
- The component YAML files contain nested structures (children sections with their own fields). `symfony/yaml` handles this natively — the output is a nested PHP array that `json_encode` converts correctly.

---

### Phase 6: Data Persistence

**Goal**: Wire up post meta registration, saving, and loading so section data survives page reloads.
**Complexity**: 2hr
**Dependencies**: Phase 5

**Tasks**:

17. **wi-6-1**: Create PostMeta PHP class
    - Create `site/web/app/plugins/wp-component-editor/includes/PostMeta.php`. This class handles meta registration and save/load. Method `register()` calls `register_post_meta('', '_cf_sections', ['type' => 'string', 'single' => true, 'show_in_rest' => false, 'auth_callback' => function() { return current_user_can('edit_posts'); }])`. The first argument `''` registers for all post types.
    - Method `save(int $postId)`: checks nonce (`$_POST['cf_sections_nonce']`), checks autosave (`wp_is_post_autosave`), checks permissions (`current_user_can('edit_post', $postId)`), then reads `$_POST['cf_sections']` and calls `update_post_meta($postId, '_cf_sections', sanitize_text_field($value))`. Note: `sanitize_text_field` may strip valid JSON characters. Use `wp_unslash` and then `wp_kses_post` or just store raw with a JSON validity check instead.
    - Method `load(int $postId): string`: returns `get_post_meta($postId, '_cf_sections', true)` or `'[]'` if empty.
    - Hook `register()` on `init`, `save()` on `save_post`.
    - Files: `site/web/app/plugins/wp-component-editor/includes/PostMeta.php`, `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (add hooks)
    - Validation: Create a post, add sections via the editor, save; `make wp post meta get {post_id} _cf_sections` returns the JSON string

18. **wi-6-2**: Wire saved data into MetaBox hidden input
    - Update `MetaBox.php` render callback to call `PostMeta::load($post->ID)` and set the hidden input's `value` attribute to the result. This completes the round-trip: on page load, saved data populates the hidden input → React reads it → user edits → React writes changes to hidden input → WordPress form submit → `save_post` hook → data persists to meta.
    - The hidden input `name` attribute must be `cf_sections` (matching what PostMeta::save reads from `$_POST`).
    - Files: `site/web/app/plugins/wp-component-editor/includes/MetaBox.php` (modified)
    - Validation: Create a post, add a hero section, fill heading field with "Test", save post, reload page — the heading field should show "Test"

19. **wi-6-3**: Verify full data persistence round-trip
    - Using agent-browser, follow the login flow, navigate to create a new page. Add a hero section, fill in the heading and email fields. Save the post. Reload the page. Take screenshots before save and after reload to confirm data persists. Also test with multiple sections and nested children (tabs_container with tabs) to verify complex data structures survive the round-trip.
    - This is a read-only verification task — no code changes.
    - Validation: Browser screenshots confirm data persists across save/reload for both simple and nested section structures

**Gotchas**:
- `sanitize_text_field()` is too aggressive for JSON — it strips angle brackets, trims whitespace, and removes some special characters. Better approach: validate that the input is valid JSON with `json_decode`, then store the raw `wp_unslash`ed value. If JSON is invalid, don't save (prevents corrupted data).
- WordPress adds magic quotes to `$_POST` data. Must use `wp_unslash()` before processing.
- The hidden input value must be properly escaped with `esc_attr()` when output in the HTML to prevent XSS from stored data. Since the value is JSON, it may contain quotes — `esc_attr()` handles this.
- Autosave triggers `save_post` too. The save method must check `wp_is_post_autosave()` and `wp_is_post_revision()` to avoid overwriting data during autosave/revision saves, OR it must handle autosave correctly (the hidden input won't be in `$_POST` during heartbeat-based autosave).

---

### Phase 7: PHP Testing

**Goal**: Set up PHPUnit with the WordPress test suite and write tests for the plugin's config resolution, data persistence, and classic editor behavior.
**Complexity**: 4hr
**Dependencies**: Phase 6

**Tasks**:

20. **wi-7-1**: Set up PHPUnit with WordPress test suite
    - Run `make wp scaffold plugin-tests wp-component-editor` inside the php-cli container. This generates `tests/bootstrap.php`, `tests/test-sample.php`, `bin/install-wp-tests.sh`, `phpunit.xml.dist`, and `.phpcs.xml.dist` inside the plugin directory.
    - The `bin/install-wp-tests.sh` script needs to be run to download the WordPress test suite and create the test database. Run it inside the php-cli container: `bash bin/install-wp-tests.sh wordpress_test root mysql8 mysql latest`. This creates the `wordpress_test` database in our MySQL container and downloads the WP test lib to `/tmp/wordpress-tests-lib/`.
    - The Bedrock directory structure means `WP_TESTS_DIR` may need adjustment. If the scaffold's `bootstrap.php` can't find WordPress, update it to point to `/var/www/html/site/web/wp/` for `ABSPATH`.
    - Update `Makefile` to add a working `make test` command: `cd docker && docker-compose exec php-cli bash -c "cd /var/www/html/site/web/app/plugins/wp-component-editor && vendor/bin/phpunit"`. PHPUnit needs to be a dev dependency in the plugin's `composer.json` — add `"require-dev": { "phpunit/phpunit": "^10.0" }` and run `composer install`.
    - Files: `site/web/app/plugins/wp-component-editor/tests/bootstrap.php` (generated + modified), `site/web/app/plugins/wp-component-editor/bin/install-wp-tests.sh` (generated), `site/web/app/plugins/wp-component-editor/phpunit.xml.dist` (generated), `site/web/app/plugins/wp-component-editor/composer.json` (add phpunit dev dep), `Makefile` (update `make test`)
    - Validation: `make test` runs PHPUnit and the sample test passes

21. **wi-7-2**: Write ConfigLoader tests
    - Create `site/web/app/plugins/wp-component-editor/tests/test-config-loader.php`. Test cases: loading a valid component YAML returns correct array structure, loading a post-type YAML and assembling a PageTypeConfig with multiple components works, the fallback chain (post-type-specific → main.yaml → null) works correctly, missing component files are skipped gracefully (the rest of the config still loads), malformed YAML files are skipped with error handling (no fatal errors), and an empty post-types directory returns null.
    - Use temporary YAML files created in `setUp()` and cleaned up in `tearDown()` so tests don't depend on the actual config files.
    - Files: `site/web/app/plugins/wp-component-editor/tests/test-config-loader.php`
    - Validation: `make test` passes with ConfigLoader tests

22. **wi-7-3**: Write PostMeta and plugin integration tests
    - Create `site/web/app/plugins/wp-component-editor/tests/test-post-meta.php`. Test cases: meta field is registered (verify with `registered_meta_key_exists`), saving valid JSON to a post and loading it back returns the same data, saving invalid JSON is rejected (data not saved), saving with incorrect nonce is rejected, the classic editor filter is applied (`use_block_editor_for_post` returns false).
    - Create `site/web/app/plugins/wp-component-editor/tests/test-plugin-activation.php`. Test cases: plugin activates without errors, expected hooks are registered (verify with `has_filter`/`has_action`).
    - Files: `site/web/app/plugins/wp-component-editor/tests/test-post-meta.php`, `site/web/app/plugins/wp-component-editor/tests/test-plugin-activation.php`
    - Validation: `make test` passes with all tests green

**Gotchas**:
- The WordPress test suite expects `ABSPATH` to point to a WordPress installation. With Bedrock, this is `site/web/wp/` not the project root. The `bootstrap.php` may need `define('ABSPATH', '/var/www/html/site/web/wp/')` or similar.
- The `install-wp-tests.sh` script creates the test database and downloads the WP test library. It needs MySQL client tools (`mysql` CLI) which should be available in our PHP container. If not, install `default-mysql-client` in the Dockerfile.
- PHPUnit 10+ has breaking changes from 9.x. Use `^10.0` and ensure test class structure matches (no `@covers` annotation without config, etc.).
- The scaffold generates tests extending `WP_UnitTestCase`. Our plugin's `vendor/autoload.php` must be loaded in `bootstrap.php` before WordPress bootstraps, so `symfony/yaml` is available during tests.

---

### Phase 8: Final Validation

**Goal**: End-to-end browser testing confirming the complete flow works, plus running the full JS and PHP test suites.
**Complexity**: 2hr
**Dependencies**: Phase 7

**Tasks**:

23. **wi-8-1**: Run full JavaScript test suite
    - Run `npm run type-check`, `npm run lint`, `npm run test -- --run`, and `npm run build`. All must pass. The 832 existing tests should still pass since the React app source is unchanged — only `vite.config.ts` and `package.json` were modified.
    - Validation: All 4 validation commands pass with no errors

24. **wi-8-2**: Run full PHP test suite
    - Run `make test` to execute all PHPUnit tests inside Docker. Verify all tests pass.
    - Validation: `make test` reports all tests green

25. **wi-8-3**: End-to-end browser test of complete flow
    - Using agent-browser, execute the full workflow documented in `.claude/config/commands.json`:
      1. Navigate to login URL, fill admin/admin, submit
      2. Navigate to `post-new.php?post_type=page`
      3. Verify the component editor renders (not the default content editor)
      4. Click "Add Component" and verify hero, tabs_container, cta appear
      5. Add a hero section, fill heading with "Browser Test Hero", email with "test@example.com"
      6. Add a CTA section, fill text field
      7. Save the post (click Publish/Update)
      8. Reload the page
      9. Verify all data persists (heading shows "Browser Test Hero", email shows "test@example.com")
      10. Take screenshots at key checkpoints
    - Also test the empty state: navigate to a custom post type (if one exists) or temporarily remove main.yaml and verify the empty-state message appears.
    - Validation: Screenshots confirm the full round-trip; all data persists

26. **wi-8-4**: Human review of WordPress integration
    - Final human review gate. Verify: Docker starts cleanly, WordPress loads, editor renders correctly in admin, data persists, config resolution works, PHP tests pass, JS tests pass, dev harness still works. Review code quality of the PHP plugin files.
    - This is a `requires_human_review: true` task.
    - Validation: Human confirms all acceptance criteria are met

## NO_PRIOR_KNOWLEDGE_TEST Checklist

Verify this plan could be executed by an agent unfamiliar with this codebase:

- [x] All patterns have file:line references from actual codebase (not invented)
  - Docker reference: `/data/projects/wordpress/docker/docker-compose.yml`, `/data/projects/wordpress/Makefile`, `/data/projects/wordpress/docker/php/Dockerfile`
  - React entry point: `src/main.tsx:9-16` (expected DOM structure), `src/main.tsx:78` (defer assumption)
  - Vite config: `vite.config.ts:1-25` (current config to modify)
  - Dev harness: `src/dev/loadConfigs.ts:1-22` (YAML loading pattern)
  - Bedrock gitignore: `/data/projects/wordpress/.gitignore:1-29` (plugin exclusion pattern)

- [x] No placeholders or TODOs in implementation steps
  - Every task has concrete file paths, method names, and implementation details

- [x] Every task has executable validation command (not generic)
  - Docker: `docker ps`, `docker-compose config`
  - WordPress: `make wp core version`, `make wp plugin status`, `make wp option get`
  - Build: `npm run build`, `ls` for manifest.json
  - Tests: `make test`, `npm run test -- --run`
  - Browser: agent-browser with documented login flow from `.claude/config/commands.json`

- [x] Integration points mapped to specific files
  - `vite.config.ts` — add `build` key for plugin output
  - `package.json` — add `build:watch` script
  - `src/main.tsx:9-16` — DOM contract that PHP must match
  - `.claude/config/commands.json` — WordPress URLs and credentials

- [x] Gotchas documented with mitigation strategies
  - Docker volume mount path (site/ not project root)
  - Vite manifest path (.vite/manifest.json not manifest.json)
  - JSON sanitization (wp_unslash, not sanitize_text_field)
  - WordPress magic quotes on $_POST
  - Bedrock ABSPATH for test bootstrap
  - Gitignore plugin exception

- [x] External dependencies have versions specified
  - symfony/yaml: ^7.0
  - phpunit/phpunit: ^10.0
  - mysql: 8.0 (Docker image)
  - nginx: alpine (Docker image)
  - php: 8.2-fpm (Docker image)

- [x] Edge cases listed with test approaches
  - Missing component YAML → skipped, admin notice logged
  - Malformed YAML → ParseException caught, component skipped
  - No config for post type → empty-state message
  - Invalid JSON on save → rejected, data not saved
  - Autosave → checked and handled to avoid data corruption

## Codebase Patterns Identified

This spec introduces PHP development patterns that don't exist in the codebase yet. The key patterns from the reference project:

- **Docker composition**: Reference at `/data/projects/wordpress/docker/docker-compose.yml` — three PHP services sharing a volume mount, external Traefik network, composer cache volume.
- **Makefile patterns**: Reference at `/data/projects/wordpress/Makefile` — `filter-out` for argument forwarding, `docker-compose exec` for running commands in containers.
- **WordPress DOM contract**: `src/main.tsx:9-16` — the exact HTML structure PHP must output in the meta box.
- **YAML config format**: `src/dev/configs/hero.yaml` and similar — the SectionConfig YAML structure that the PHP loader must parse into the same format as `loadDevConfigs()` in `src/dev/loadConfigs.ts`.
- **Vite config**: `vite.config.ts` — `defineConfig` with plugins, resolve, and test keys. The `build` key will be added alongside.

## Diagram Impact

The existing diagrams describe the React application's internal architecture. None of them need updating for this spec since the React app itself is unchanged — only the build target and the PHP wrapper around it change. However, a new diagram may be warranted after implementation to document the WordPress integration flow (PHP config loading → DOM rendering → React mount → save_post → meta persistence). This would be a new diagram, not an update to existing ones.

Existing diagrams (no changes needed):
- `.claude/diagrams/architecture/overall-architecture.md` — still accurate; the "WordPress Post Edit Page" node at the top is now actually implemented rather than aspirational
- `.claude/diagrams/architecture/crud-operations.md` — unchanged, internal React flow
- `.claude/diagrams/architecture/reconciliation-flow.md` — unchanged
- `.claude/diagrams/architecture/validation-flow.md` — unchanged
- `.claude/diagrams/architecture/recursive-nesting.md` — unchanged (status already "outdated" for unrelated reasons)

## Deviation Budget

**Expected deviations**: 3-5 per 26 tasks (slightly higher rate than previous specs)

**Reasoning**: This spec introduces multiple new technology surfaces (Docker, PHP, WordPress APIs, Composer, Bedrock directory conventions) that the agent has no prior experience with in this codebase. The Docker and Bedrock setup phases are lower risk since we have a working reference. The plugin development phases (4-6) have moderate deviation risk since WordPress plugin conventions are well-documented but the Vite manifest integration and meta box rendering are somewhat novel combinations. The PHPUnit phase (7) has the highest deviation risk due to the Bedrock directory structure potentially requiring bootstrap adjustments.

## Dependencies & Integration Points

**External dependencies**:
- `symfony/yaml@^7.0`: PHP YAML parsing for config files. Well-maintained, no known conflicts with WordPress.
- `phpunit/phpunit@^10.0`: PHP testing framework. Dev dependency in plugin's composer.json.
- `mysql:8.0` (Docker image): Database server.
- `nginx:alpine` (Docker image): Web server.
- `php:8.2-fpm` (Docker image): PHP runtime.
- `roots/bedrock` (Composer): WordPress boilerplate. Latest stable.
- `roots/sage` (Composer): WordPress theme. Latest stable.

**Integration points**:
- `vite.config.ts` — modify build output to target plugin dist/
- `package.json` — add build:watch script
- `src/main.tsx:9-16` — DOM contract PHP must match exactly
- `.claude/config/commands.json` — WordPress URLs, credentials, login flow
- `.gitignore` (project root) — may need site-specific exclusions
- `site/.gitignore` — add plugin exception

## Risk Assessment

**High risk areas**:
- PHPUnit bootstrap with Bedrock directory structure — the test suite expects WordPress at a standard location. Mitigation: manually set ABSPATH in bootstrap.php if scaffold defaults don't work.
- Vite manifest parsing in PHP — novel integration. Mitigation: manifest format is well-documented JSON; a simple PHP function reads it.

**Medium risk areas**:
- Gitignore nesting — three levels of gitignore files. Mitigation: verify with `git status` after each installation step.
- JSON sanitization in save_post — WordPress's default sanitization is too aggressive for JSON. Mitigation: validate JSON and use wp_unslash instead of sanitize_text_field.

**Low risk areas**:
- Docker setup (reference exists and is proven)
- Classic editor forcing (single filter, well-documented)
- Config YAML parsing (symfony/yaml is battle-tested, our YAML is simple)

## Success Criteria

- [ ] `make up` starts all 4 Docker containers (nginx, php-fpm, php-cli, mysql)
- [ ] WordPress loads at `https://wp-component-editor.dev.tom-hopkins.com`
- [ ] Admin login works with admin/admin
- [ ] Sage theme renders on the frontend
- [ ] Plugin activates without errors
- [ ] Classic editor forced on all post types
- [ ] Editor renders with correct config from YAML files
- [ ] Empty-state message shows when no config exists
- [ ] Config resolution follows fallback chain correctly
- [ ] Data persists across save/reload
- [ ] `npm run build` outputs to plugin dist/
- [ ] `npm run build:watch` rebuilds on changes
- [ ] `npm run dev:harness` still works unchanged
- [ ] All 832 JavaScript tests pass
- [ ] PHP tests pass via `make test`
- [ ] Browser test confirms end-to-end flow
