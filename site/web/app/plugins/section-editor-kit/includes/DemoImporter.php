<?php

declare(strict_types=1);

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Optional demo-content importer for the "Fieldwork" showcase page, which composes
 * every starter-kit section (13 section handles).
 *
 * Seeds a real, screenshot-ready page: sideloads the bundled demo images into the
 * media library, creates the small set of relational entities (terms, a demo
 * author, three blog posts, a nav menu) the showcase's relational fields
 * (`post-object`, `taxonomy`, `user`, `menu`) reference, remaps the placeholder
 * tokens in the static `demo-content/fixtures/starterkit-showcase.json` fixture to
 * the freshly-created real IDs, and writes the result once to the showcase
 * page's `_sekeditor_data` post meta.
 *
 * Every entity this class creates (attachments, posts, terms, the nav menu, the
 * demo user, the showcase page itself) is tagged with the `_sekeditor_demo_content`
 * marker meta so `remove()` can find and delete exactly the seeded set.
 *
 * This class is deliberately free of `admin_post_*` / nonce / capability wiring
 * — it exposes a plain `import()` / `remove()` / `isImported()` surface that a
 * later admin-button task (skt-7-2) hooks onto. It is instantiated alongside the
 * plugin's other services in `section-editor-kit.php` and is theme-agnostic: it
 * targets whichever theme is active via the shared `$configLoader` instance,
 * the same one `SectionRenderService` uses.
 *
 * Canonical write shape (mirrors the final `_sekeditor_data` write in
 * `PostMeta::save()`; that method is `$_POST`-coupled, so it cannot be reused
 * programmatically): `update_post_meta($pageId, '_sekeditor_data',
 * wp_slash(wp_json_encode($record)))`, written exactly once after all token
 * remapping is complete, for every demo.
 *
 * Which demo runs is chosen by a `DemoDescriptor` (showcase by default, or the
 * first-run starter). Entities are scoped per demo by the marker meta's value,
 * so removing one demo never touches the other's entities.
 *
 * Architectural anchor: lesson
 * `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5).
 * `remapFields()` below recurses the *resolved* post-type config tree using the
 * same `sections` / `children` / `tabs` discriminators
 * `SectionRenderService::descendFields()` uses, so section instances at any
 * nesting depth (this fixture nests one inside block 12's `embeddedCta`) are
 * found without hardcoding `page_tabs.content_tab.content[]`. It also descends
 * one further discriminator, `repeater`, that the render walker does not:
 * `descendFields()` treats `repeater` as an opaque leaf because a repeater's
 * markup is emitted directly by the section template's own loop, but a
 * repeater row can itself carry a token-bearing compound sub-field (the
 * `related-articles` section's `articles` repeater has a `post-object` row
 * field), so the *token remap* — unlike the *render* walker — must open that
 * leaf up. This is an additive extension of the visited set for a different
 * consumer, not a deviation from the render walker's contract.
 */
class DemoImporter
{
    private const MARKER_META_KEY = '_sekeditor_demo_content';
    private const CURRENT_VERSION = 1;

    private const IMAGES_DIR = SEKEDITOR_PLUGIN_DIR . 'demo-content/images/';

    public function __construct(private ConfigLoader $configLoader)
    {
    }

    // =========================================================================
    // Public surface (skt-7-2 hooks onto this)
    // =========================================================================

    /**
     * True once a successful import of this demo has run and has not since
     * been removed.
     */
    public function isImported(?DemoDescriptor $descriptor = null): bool
    {
        $descriptor ??= DemoDescriptor::showcase();

        return (int) get_option($descriptor->versionOption, 0) >= self::CURRENT_VERSION;
    }

    /**
     * The recorded demo page id for this demo, or 0 when none is recorded.
     * This importer's option is the authoritative record of the demo page.
     */
    public function pageId(?DemoDescriptor $descriptor = null): int
    {
        $descriptor ??= DemoDescriptor::showcase();

        return (int) get_option($descriptor->pageIdOption, 0);
    }

    /**
     * Seed the demo page. Idempotent: if already imported, returns the
     * existing state without re-running entity creation. Each entity-creation
     * step is independently idempotent too (slug/meta lookup before create),
     * so a manual `_sekeditor_data` wipe followed by a re-import will not duplicate
     * terms/posts/menu/attachments/users that already exist.
     *
     * @return array{page_id:int, created:array<int,array<string,mixed>>, already_imported:bool}
     */
    public function import(?DemoDescriptor $descriptor = null): array
    {
        $descriptor ??= DemoDescriptor::showcase();

        if ($this->isImported($descriptor)) {
            return [
                'page_id' => $this->pageId($descriptor),
                'created' => [],
                'already_imported' => true,
            ];
        }

        require_once ABSPATH . 'wp-admin/includes/image.php';
        require_once ABSPATH . 'wp-admin/includes/file.php';
        require_once ABSPATH . 'wp-admin/includes/media.php';

        $pageId = $this->resolvePageId($descriptor);

        if ($descriptor->pageTemplate !== null) {
            // Set as meta, not via wp_insert_post(): core validates a passed
            // page_template against the active theme's template list and
            // rejects one the theme does not list yet.
            update_post_meta($pageId, '_wp_page_template', $descriptor->pageTemplate);
        }

        $steps = [];
        if (in_array('terms', $descriptor->entityGroups, true)) {
            $steps[] = $this->importTerms($descriptor);
        }
        if (in_array('users', $descriptor->entityGroups, true)) {
            $steps[] = $this->importUsers($descriptor);
        }
        $steps[] = $this->importAttachments($descriptor);
        if (in_array('posts', $descriptor->entityGroups, true)) {
            $steps[] = $this->importPosts($descriptor);
        }
        if (in_array('menu', $descriptor->entityGroups, true)) {
            $steps[] = $this->importMenu($descriptor);
        }

        $tokenIndex = [];
        $created = [];
        foreach ($steps as $step) {
            $tokenIndex = array_merge($tokenIndex, $step['tokenIndex']);
            $created = array_merge($created, $step['created']);
        }

        $fixture = $this->loadFixtureRecord($descriptor);

        // The descriptor's own config dir is not the active theme's, so the theme
        // URL is the wrong base for its svgPath values (and remapFields() only
        // reads field structure): `false` opts this loader out of resolution.
        $loader = $descriptor->configDir !== null
            ? new ConfigLoader($descriptor->configDir, $descriptor->configFile ?? '.sek.yml', false)
            : $this->configLoader;

        $config = $loader->getConfigForPostType('page');
        if ($config !== null && !empty($config['fields'])) {
            $this->remapFields($config['fields'], $fixture, $tokenIndex);
        }
        // If no config resolves (no main.yaml for the active theme — not the
        // case for either shipped theme), the write below still proceeds with
        // unresolved "@@..." token strings rather than throwing: a visibly
        // broken but debuggable render, not a fatal error mid-import after
        // entities have already been created.

        update_post_meta($pageId, '_sekeditor_data', wp_slash(wp_json_encode($fixture)));

        update_option($descriptor->versionOption, self::CURRENT_VERSION);
        update_option($descriptor->pageIdOption, $pageId);

        return [
            'page_id' => $pageId,
            'created' => $created,
            'already_imported' => false,
        ];
    }

    /**
     * Delete exactly the entities carrying this demo's marker value. For a
     * demo with `deletePageOnRemove` (the starter) every marked page is
     * deleted too, found by marker rather than by the recorded id, because
     * import() records the id only at the end and a mid-import failure leaves
     * a marked page with no recorded id. Otherwise (the showcase) the page is
     * NOT deleted: it may be a pre-existing page reused by import(), and an
     * empty page is a safer default than deleting something an operator may
     * have already linked to from a menu or set as the front page, so only
     * its seeded `_sekeditor_data` and marker are stripped.
     *
     * @return array{attachments:array<int,int>, posts:array<int,int>, terms:array<int,int>, menus:array<int,int>, users:array<int,int>, pages:array<int,int>}
     */
    public function remove(?DemoDescriptor $descriptor = null): array
    {
        $descriptor ??= DemoDescriptor::showcase();

        require_once ABSPATH . 'wp-admin/includes/user.php';

        $removed = [
            'attachments' => $this->deleteMarkedByPostType(['attachment'], $descriptor),
            'posts' => $this->deleteMarkedByPostType(['post'], $descriptor),
            'terms' => $this->deleteMarkedTerms($descriptor),
            'menus' => $this->deleteMarkedMenus($descriptor),
            'users' => $this->deleteMarkedUsers($descriptor),
            'pages' => [],
        ];

        if ($descriptor->deletePageOnRemove) {
            $removed['pages'] = $this->deleteMarkedByPostType(['page'], $descriptor);
        } else {
            $pageId = $this->pageId($descriptor);
            if ($pageId > 0 && get_post($pageId)) {
                delete_post_meta($pageId, '_sekeditor_data');
                // Also strip the demo-content marker so a "removed" showcase page no
                // longer carries the `_sekeditor_demo_content` tag (the page itself is kept,
                // per the note above, but it is no longer demo-content-marked).
                delete_post_meta($pageId, self::MARKER_META_KEY);
            }
        }

        delete_option($descriptor->versionOption);
        delete_option($descriptor->pageIdOption);

        return $removed;
    }

    // =========================================================================
    // Demo page resolution
    // =========================================================================

    /**
     * Resolve the demo page. A demo that adopts (the showcase) reuses a page
     * with its slug, otherwise creates one. A demo that does not adopt (the
     * starter) reuses only a page carrying its own marker value (a re-import
     * after a partial run), and otherwise always inserts a new page, letting
     * WordPress suffix the slug on a clash, so a user's page is never adopted.
     */
    private function resolvePageId(DemoDescriptor $descriptor): int
    {
        if ($descriptor->adoptExistingPage) {
            $existing = get_page_by_path($descriptor->pageSlug, OBJECT, 'page');
            if ($existing instanceof \WP_Post) {
                return (int) $existing->ID;
            }
        } else {
            $marked = $this->findMarkedPageIds($descriptor);
            if ($marked !== []) {
                return $marked[0];
            }
        }

        $pageId = wp_insert_post([
            'post_type' => 'page',
            'post_status' => 'publish',
            'post_title' => $descriptor->pageTitle,
            'post_name' => $descriptor->pageSlug,
        ], true);

        if (is_wp_error($pageId)) {
            throw new \RuntimeException(
                'DemoImporter: failed to create the ' . esc_html($descriptor->pageTitle) . ' demo page: ' . esc_html($pageId->get_error_message())
            );
        }

        update_post_meta($pageId, self::MARKER_META_KEY, $descriptor->markerValue);

        return (int) $pageId;
    }

    /**
     * @return int[]
     */
    private function findMarkedPageIds(DemoDescriptor $descriptor): array
    {
        $query = new \WP_Query([
            'post_type' => 'page',
            'post_status' => 'any',
            // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- admin-only demo importer, run once per admin click; the meta_key column is indexed and the key matches only rows the importer created
            'meta_key' => self::MARKER_META_KEY,
            // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value -- admin-only demo importer, run once per admin click; pairs with the indexed marker key to scope the lookup to one demo's rows
            'meta_value' => $descriptor->markerValue,
            'posts_per_page' => -1,
            'fields' => 'ids',
            'no_found_rows' => true,
        ]);

        return array_map('intval', $query->posts);
    }

    // =========================================================================
    // Entity creation (dependency order: terms -> user -> attachments -> posts -> menu)
    // =========================================================================

    /**
     * @return array{tokenIndex:array<string,int>, created:array<int,array<string,mixed>>}
     */
    private function importTerms(DemoDescriptor $descriptor): array
    {
        $terms = [
            ['token' => '@@term:architecture', 'name' => 'Architecture', 'slug' => 'architecture'],
            ['token' => '@@term:roots', 'name' => 'Roots', 'slug' => 'roots'],
            ['token' => '@@term:handover', 'name' => 'Handover', 'slug' => 'handover'],
        ];

        $tokenIndex = [];
        $created = [];

        foreach ($terms as $term) {
            $existing = term_exists($term['slug'], 'post_tag');
            if (is_array($existing) && !empty($existing['term_id'])) {
                $tokenIndex[$term['token']] = (int) $existing['term_id'];
                continue;
            }

            $result = wp_insert_term($term['name'], 'post_tag', ['slug' => $term['slug']]);
            if (is_wp_error($result)) {
                continue; // Per-entity error handling: skip this term, keep going.
            }

            $termId = (int) $result['term_id'];
            update_term_meta($termId, self::MARKER_META_KEY, $descriptor->markerValue);
            $tokenIndex[$term['token']] = $termId;
            $created[] = ['type' => 'term', 'id' => $termId, 'name' => $term['name']];
        }

        return ['tokenIndex' => $tokenIndex, 'created' => $created];
    }

    /**
     * @return array{tokenIndex:array<string,int>, created:array<int,array<string,mixed>>}
     */
    private function importUsers(DemoDescriptor $descriptor): array
    {
        $token = '@@user:sam-ellery';
        $email = 'sam@fieldwork.studio';

        $existingId = email_exists($email);
        if ($existingId) {
            return ['tokenIndex' => [$token => (int) $existingId], 'created' => []];
        }

        $userId = wp_insert_user([
            'user_login' => 'sam-ellery-demo',
            'user_email' => $email,
            'user_pass' => wp_generate_password(32, true, true),
            'display_name' => 'Sam Ellery',
            'first_name' => 'Sam',
            'last_name' => 'Ellery',
            'role' => 'author',
        ]);

        if (is_wp_error($userId)) {
            return ['tokenIndex' => [], 'created' => []];
        }

        update_user_meta($userId, self::MARKER_META_KEY, $descriptor->markerValue);

        return [
            'tokenIndex' => [$token => (int) $userId],
            'created' => [['type' => 'user', 'id' => (int) $userId, 'name' => 'Sam Ellery']],
        ];
    }

    /**
     * Sideloads the bundled demo images from this plugin's own
     * `demo-content/images/` directory. Images are already local files, so the
     * direct path is copy-to-temp + `media_handle_sideload()` — `download_url()`
     * is unnecessary (that helper is only for fetching a *remote* URL into a
     * local temp file first). Each image is handled independently so one
     * failure does not abort the rest of the (small) bundle.
     *
     * @return array{tokenIndex:array<string,int>, created:array<int,array<string,mixed>>}
     */
    private function importAttachments(DemoDescriptor $descriptor): array
    {
        $images = [
            ['token' => '@@att:hero', 'file' => 'hero.jpg', 'title' => 'Fieldwork hero backdrop', 'alt' => 'Fieldwork studio hero backdrop', 'source' => 'https://picsum.photos/id/1015/1600/900.jpg'],
            ['token' => '@@att:gallery-01', 'file' => 'gallery-01.jpg', 'title' => 'Ridgeline Coffee project shot', 'alt' => 'Ridgeline Coffee project shot', 'source' => 'https://picsum.photos/id/1016/800/600.jpg'],
            ['token' => '@@att:gallery-02', 'file' => 'gallery-02.jpg', 'title' => 'Atlas Bikes project shot', 'alt' => 'Atlas Bikes project shot', 'source' => 'https://picsum.photos/id/1018/800/600.jpg'],
            ['token' => '@@att:gallery-03', 'file' => 'gallery-03.jpg', 'title' => 'Bench Works project shot', 'alt' => 'Bench Works project shot', 'source' => 'https://picsum.photos/id/1059/800/600.jpg'],
            ['token' => '@@att:gallery-04', 'file' => 'gallery-04.jpg', 'title' => 'Marlow & Co project shot', 'alt' => 'Marlow & Co project shot', 'source' => 'https://picsum.photos/id/1025/800/600.jpg'],
            ['token' => '@@att:gallery-05', 'file' => 'gallery-05.jpg', 'title' => 'Hearth Studio project shot', 'alt' => 'Hearth Studio project shot', 'source' => 'https://picsum.photos/id/1035/800/600.jpg'],
            ['token' => '@@att:gallery-06', 'file' => 'gallery-06.jpg', 'title' => 'Northfield Timber project shot', 'alt' => 'Northfield Timber project shot', 'source' => 'https://picsum.photos/id/1043/800/600.jpg'],
            ['token' => '@@att:showreel-poster', 'file' => 'showreel-poster.jpg', 'title' => 'Fieldwork studio reel poster', 'alt' => 'Fieldwork studio reel poster', 'source' => 'https://picsum.photos/id/1050/800/450.jpg'],
            ['token' => '@@att:testimonial-priya', 'file' => 'testimonial-priya.jpg', 'title' => 'Priya Nandakumar portrait', 'alt' => 'Priya Nandakumar, Ridgeline Coffee', 'source' => 'https://picsum.photos/id/1027/400/400.jpg'],
            ['token' => '@@att:team-sam', 'file' => 'team-sam.jpg', 'title' => 'Sam Ellery headshot', 'alt' => 'Sam Ellery, Design lead', 'source' => 'https://picsum.photos/id/1005/400/400.jpg'],
            ['token' => '@@att:team-marco', 'file' => 'team-marco.jpg', 'title' => 'Marco Reyes headshot', 'alt' => 'Marco Reyes, Engineering', 'source' => 'https://picsum.photos/id/1012/400/400.jpg'],
            ['token' => '@@att:team-jen', 'file' => 'team-jen.jpg', 'title' => 'Jen Okafor headshot', 'alt' => 'Jen Okafor, Support', 'source' => 'https://picsum.photos/id/1074/400/400.jpg'],
        ];

        $tokenIndex = [];
        $created = [];

        foreach ($images as $image) {
            if (!in_array($image['token'], $descriptor->imageTokens, true)) {
                continue;
            }

            $existingId = $this->findAttachmentBySourceUrl($image['source'], $descriptor);
            if ($existingId !== null) {
                $tokenIndex[$image['token']] = $existingId;
                continue;
            }

            $sourcePath = self::IMAGES_DIR . $image['file'];
            if (!file_exists($sourcePath)) {
                continue; // Per-image error handling: skip a missing bundled file.
            }

            $tempFile = wp_tempnam($image['file']);
            if (!$tempFile || !copy($sourcePath, $tempFile)) {
                continue;
            }

            $fileArray = [
                'name' => $image['file'],
                'tmp_name' => $tempFile,
            ];

            $attachmentId = media_handle_sideload($fileArray, 0, $image['title']);

            if (is_wp_error($attachmentId)) {
                if (file_exists($tempFile)) {
                    wp_delete_file($tempFile);
                }
                continue;
            }

            update_post_meta($attachmentId, '_wp_attachment_image_alt', $image['alt']);
            update_post_meta($attachmentId, '_source_url', $image['source']);
            update_post_meta($attachmentId, self::MARKER_META_KEY, $descriptor->markerValue);

            $tokenIndex[$image['token']] = (int) $attachmentId;
            $created[] = ['type' => 'attachment', 'id' => (int) $attachmentId, 'file' => $image['file']];
        }

        return ['tokenIndex' => $tokenIndex, 'created' => $created];
    }

    /**
     * Only an attachment carrying this demo's marker value is reused, so a
     * demo never adopts (and later deletes) an image the other demo owns.
     */
    private function findAttachmentBySourceUrl(string $sourceUrl, DemoDescriptor $descriptor): ?int
    {
        $query = new \WP_Query([
            'post_type' => 'attachment',
            'post_status' => 'inherit',
            // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- admin-only demo importer, run once per admin click; both clauses hit the indexed meta_key column and the lookup is capped at one row (posts_per_page 1)
            'meta_query' => [
                ['key' => '_source_url', 'value' => $sourceUrl],
                ['key' => self::MARKER_META_KEY, 'value' => $descriptor->markerValue],
            ],
            'posts_per_page' => 1,
            'fields' => 'ids',
            'no_found_rows' => true,
        ]);

        return !empty($query->posts) ? (int) $query->posts[0] : null;
    }

    /**
     * @return array{tokenIndex:array<string,int>, created:array<int,array<string,mixed>>}
     */
    private function importPosts(DemoDescriptor $descriptor): array
    {
        $posts = [
            ['token' => '@@post:article-1', 'title' => 'Why we split concerns by section', 'slug' => 'why-we-split-concerns-by-section', 'content' => 'How the section vocabulary keeps content, config, and appearance from tangling together.'],
            ['token' => '@@post:article-2', 'title' => 'Config that lives in git', 'slug' => 'config-that-lives-in-git', 'content' => 'Section configuration as versioned YAML, reviewed the same way as code.'],
            ['token' => '@@post:article-3', 'title' => 'Nothing gets lost on handover', 'slug' => 'nothing-gets-lost-on-handover', 'content' => 'Why editors should be able to read their own site a year after we leave.'],
        ];

        $tokenIndex = [];
        $created = [];

        foreach ($posts as $post) {
            $existing = get_posts([
                'name' => $post['slug'],
                'post_type' => 'post',
                'post_status' => 'any',
                'numberposts' => 1,
                'no_found_rows' => true,
            ]);

            if (!empty($existing)) {
                $tokenIndex[$post['token']] = (int) $existing[0]->ID;
                continue;
            }

            $postId = wp_insert_post([
                'post_type' => 'post',
                'post_status' => 'publish',
                'post_title' => $post['title'],
                'post_name' => $post['slug'],
                'post_content' => $post['content'],
            ], true);

            if (is_wp_error($postId)) {
                continue;
            }

            update_post_meta($postId, self::MARKER_META_KEY, $descriptor->markerValue);
            $tokenIndex[$post['token']] = (int) $postId;
            $created[] = ['type' => 'post', 'id' => (int) $postId, 'title' => $post['title']];
        }

        return ['tokenIndex' => $tokenIndex, 'created' => $created];
    }

    /**
     * @return array{tokenIndex:array<string,int>, created:array<int,array<string,mixed>>}
     */
    private function importMenu(DemoDescriptor $descriptor): array
    {
        $token = '@@menu:more-reading';
        $slug = 'more-reading';

        $menu = wp_get_nav_menu_object($slug);
        if ($menu instanceof \WP_Term) {
            return ['tokenIndex' => [$token => (int) $menu->term_id], 'created' => []];
        }

        $menuId = wp_create_nav_menu('More reading');
        if (is_wp_error($menuId)) {
            return ['tokenIndex' => [], 'created' => []];
        }

        update_term_meta($menuId, self::MARKER_META_KEY, $descriptor->markerValue);

        return [
            'tokenIndex' => [$token => (int) $menuId],
            'created' => [['type' => 'menu', 'id' => (int) $menuId, 'name' => 'More reading']],
        ];
    }

    // =========================================================================
    // Removal
    // =========================================================================

    /**
     * @param string[] $postTypes
     * @return int[]
     */
    private function deleteMarkedByPostType(array $postTypes, DemoDescriptor $descriptor): array
    {
        $query = new \WP_Query([
            'post_type' => $postTypes,
            'post_status' => 'any',
            // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- admin-only demo importer, run once per admin click; the meta_key column is indexed and the key matches only rows the importer created
            'meta_key' => self::MARKER_META_KEY,
            // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value -- admin-only demo importer, run once per admin click; pairs with the indexed marker key to scope removal to one demo's rows
            'meta_value' => $descriptor->markerValue,
            'posts_per_page' => -1,
            'fields' => 'ids',
            'no_found_rows' => true,
        ]);

        $deleted = [];
        foreach ($query->posts as $id) {
            if (wp_delete_post((int) $id, true)) {
                $deleted[] = (int) $id;
            }
        }

        return $deleted;
    }

    /**
     * @return int[]
     */
    private function deleteMarkedTerms(DemoDescriptor $descriptor): array
    {
        $terms = get_terms([
            'taxonomy' => 'post_tag',
            'hide_empty' => false,
            // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- admin-only demo importer, run once per admin click; the meta_key column is indexed and the key matches only rows the importer created
            'meta_key' => self::MARKER_META_KEY,
            // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value -- admin-only demo importer, run once per admin click; pairs with the indexed marker key to scope removal to one demo's rows
            'meta_value' => $descriptor->markerValue,
        ]);

        $deleted = [];
        if (!is_wp_error($terms)) {
            foreach ($terms as $term) {
                if (wp_delete_term($term->term_id, 'post_tag')) {
                    $deleted[] = (int) $term->term_id;
                }
            }
        }

        return $deleted;
    }

    /**
     * @return int[]
     */
    private function deleteMarkedMenus(DemoDescriptor $descriptor): array
    {
        $menus = get_terms([
            'taxonomy' => 'nav_menu',
            'hide_empty' => false,
            // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- admin-only demo importer, run once per admin click; the meta_key column is indexed and the key matches only rows the importer created
            'meta_key' => self::MARKER_META_KEY,
            // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value -- admin-only demo importer, run once per admin click; pairs with the indexed marker key to scope removal to one demo's rows
            'meta_value' => $descriptor->markerValue,
        ]);

        $deleted = [];
        if (!is_wp_error($menus)) {
            foreach ($menus as $menu) {
                if (wp_delete_nav_menu((int) $menu->term_id)) {
                    $deleted[] = (int) $menu->term_id;
                }
            }
        }

        return $deleted;
    }

    /**
     * @return int[]
     */
    private function deleteMarkedUsers(DemoDescriptor $descriptor): array
    {
        $userIds = get_users([
            // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- admin-only demo importer, run once per admin click; the meta_key column is indexed and the key matches only rows the importer created
            'meta_key' => self::MARKER_META_KEY,
            // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value -- admin-only demo importer, run once per admin click; pairs with the indexed marker key to scope removal to one demo's rows
            'meta_value' => $descriptor->markerValue,
            'fields' => 'ID',
        ]);

        $deleted = [];
        foreach ($userIds as $userId) {
            if (wp_delete_user((int) $userId)) {
                $deleted[] = (int) $userId;
            }
        }

        return $deleted;
    }

    // =========================================================================
    // Token fixture loading
    // =========================================================================

    private function loadFixtureRecord(DemoDescriptor $descriptor): array
    {
        $path = $descriptor->fixturePath;

        if (!file_exists($path)) {
            throw new \RuntimeException('DemoImporter: fixture file missing at ' . esc_html($path));
        }

        $raw = file_get_contents($path);
        $decoded = $raw === false ? null : json_decode($raw, true);

        if (!is_array($decoded)) {
            throw new \RuntimeException('DemoImporter: fixture file is not valid JSON: ' . esc_html($path));
        }

        return $decoded;
    }

    // =========================================================================
    // Token remap — the recursive descent that MUST mirror
    // SectionRenderService::descendFields()'s discriminators.
    // =========================================================================

    /**
     * Recurse the resolved post-type config field list against the fixture
     * data at this level, driven by the field-type discriminator at every
     * level — never by a hardcoded path.
     *
     * Handles, exactly mirroring `SectionRenderService::descendFields()`:
     *   - type 'sections' | 'children' — iterate section instances, match each
     *     to its resolved section config by handle (orphan instances with no
     *     matching config are silently skipped, same as the render walker),
     *     and recurse into the instance's own `values` using that config's
     *     `fields`.
     *   - type 'tabs' — iterate configured tab handles, recurse into each
     *     tab's inner fields against the data nested under that tab handle.
     *
     * One additional discriminator beyond `descendFields()`'s set:
     *   - type 'repeater' — iterate each row against the field's declared row
     *     schema (`field['fields']`), substituting tokens in row sub-fields by
     *     their own declared type. `descendFields()` does not recurse into
     *     repeater (it is a rendering leaf — the block template's own loop
     *     emits its markup directly), but a repeater row can still carry a
     *     token-bearing compound sub-field (e.g. `related-articles.articles[].post`,
     *     a `post-object`), so the token remap opens this leaf that the render
     *     walker does not need to.
     *
     * All other field types are leaves: token substitution happens in
     * `expandLeafValue()`, which deep-walks whatever shape the leaf's value
     * takes (scalar, list, or list-of-objects) so a token nested inside an
     * array (e.g. `gallery`, `tags`) is still found.
     *
     * @param array $fields Resolved config fields at this level.
     * @param array &$data  Fixture data at this level (mutated in place).
     * @param array<string,int> $tokenIndex Token string -> real WordPress ID.
     */
    private function remapFields(array $fields, array &$data, array $tokenIndex): void
    {
        foreach ($fields as $field) {
            if (!is_array($field)) {
                continue;
            }

            $type = $field['type'] ?? null;
            $handle = $field['handle'] ?? null;

            if (!is_string($type) || !is_string($handle)) {
                continue;
            }

            if (!array_key_exists($handle, $data)) {
                continue;
            }

            if ($type === 'sections' || $type === 'children') {
                if (!is_array($data[$handle])) {
                    continue;
                }

                $sectionConfigs = is_array($field['sections'] ?? null) ? $field['sections'] : [];

                foreach ($data[$handle] as $i => $instanceEntry) {
                    if (!is_array($instanceEntry)) {
                        continue;
                    }

                    $instanceHandle = (string) ($instanceEntry['handle'] ?? '');

                    // Orphan instances (no matching config) are silently
                    // skipped -- mirrors descendFields()'s orphan-skip.
                    $sectionConfig = null;
                    foreach ($sectionConfigs as $sc) {
                        if (is_array($sc) && ($sc['handle'] ?? '') === $instanceHandle) {
                            $sectionConfig = $sc;
                            break;
                        }
                    }

                    if ($sectionConfig === null) {
                        continue;
                    }

                    if (isset($instanceEntry['values']) && is_array($instanceEntry['values'])) {
                        $nestedFields = is_array($sectionConfig['fields'] ?? null) ? $sectionConfig['fields'] : [];
                        $values = $instanceEntry['values'];
                        $this->remapFields($nestedFields, $values, $tokenIndex);
                        $data[$handle][$i]['values'] = $values;
                    }
                }
            } elseif ($type === 'tabs') {
                if (!is_array($data[$handle])) {
                    continue;
                }

                $tabFields = is_array($field['fields'] ?? null) ? $field['fields'] : [];

                foreach ($tabFields as $tabConfig) {
                    if (!is_array($tabConfig)) {
                        continue;
                    }

                    $tabHandle = $tabConfig['handle'] ?? null;
                    if (!is_string($tabHandle) || ($tabConfig['type'] ?? null) !== 'tab') {
                        continue;
                    }

                    if (!isset($data[$handle][$tabHandle]) || !is_array($data[$handle][$tabHandle])) {
                        continue;
                    }

                    $innerFields = is_array($tabConfig['fields'] ?? null) ? $tabConfig['fields'] : [];
                    $inner = $data[$handle][$tabHandle];
                    $this->remapFields($innerFields, $inner, $tokenIndex);
                    $data[$handle][$tabHandle] = $inner;
                }
            } elseif ($type === 'repeater') {
                if (!is_array($data[$handle])) {
                    continue;
                }

                $rowFields = is_array($field['fields'] ?? null) ? $field['fields'] : [];
                if (empty($rowFields)) {
                    continue;
                }

                foreach ($data[$handle] as $i => $row) {
                    if (!is_array($row)) {
                        continue;
                    }

                    foreach ($rowFields as $rowField) {
                        if (!is_array($rowField)) {
                            continue;
                        }

                        $rowType = $rowField['type'] ?? null;
                        $rowHandle = $rowField['handle'] ?? null;

                        if (!is_string($rowType) || !is_string($rowHandle)) {
                            continue;
                        }

                        if (!array_key_exists($rowHandle, $row)) {
                            continue;
                        }

                        $data[$handle][$i][$rowHandle] = $this->expandLeafValue(
                            $row[$rowHandle],
                            $rowType,
                            $tokenIndex
                        );
                    }
                }
            } else {
                $data[$handle] = $this->expandLeafValue($data[$handle], $type, $tokenIndex);
            }
        }
    }

    /**
     * Type-aware leaf expansion. Scalars pass through untouched (no token
     * scheme applies to plain text/link/etc. fields in this fixture); the
     * seven relational/media leaf types below (image, gallery, file,
     * post-object, taxonomy, user, menu) rebuild the field's full stored
     * shape (per the vocabulary doc's field-type shape legend) from the
     * resolved WordPress entity now that a real ID exists. An `image` leaf
     * and each `gallery` item store `{id, url, alt, thumbnail}`, the same
     * object the editor's image picker saves. A token this run did not
     * resolve passes through unchanged.
     *
     * @param mixed $value
     * @param array<string,int> $tokenIndex
     * @return mixed
     */
    private function expandLeafValue($value, string $type, array $tokenIndex)
    {
        switch ($type) {
            case 'image':
                return $this->resolveImageValue($value, $tokenIndex);

            case 'gallery':
                if (!is_array($value)) {
                    return $value;
                }
                return array_map(fn($item) => $this->resolveImageValue($item, $tokenIndex), $value);

            case 'file':
                return $this->resolveFileValue($value, $tokenIndex);

            case 'post-object':
                return $this->resolvePostObjectValue($value, $tokenIndex);

            case 'taxonomy':
                if (is_array($value)) {
                    return array_map(fn($t) => $this->resolveTaxonomyTerm($t, $tokenIndex), $value);
                }
                return $this->resolveTaxonomyTerm($value, $tokenIndex);

            case 'user':
                return $this->resolveUserValue($value, $tokenIndex);

            case 'menu':
                return $this->resolveMenuValue($value, $tokenIndex);

            default:
                return $value;
        }
    }

    /**
     * Resolve a token string to its real WordPress ID. Returns null (leaving
     * the caller to pass the original value through untouched) when the value
     * is not a string, is not a token this import run resolved, or carries a
     * different token-type prefix than expected -- a mismatched prefix is a
     * fixture-authoring bug and is left as a visibly-broken "@@..." string
     * rather than silently mis-resolved.
     */
    private function tokenIdFor($value, string $expectedPrefix, array $tokenIndex): ?int
    {
        if (!is_string($value) || !isset($tokenIndex[$value])) {
            return null;
        }

        if (!str_starts_with($value, '@@' . $expectedPrefix . ':')) {
            return null;
        }

        return (int) $tokenIndex[$value];
    }

    /**
     * An `image` leaf, or one `gallery` item: the attachment token becomes the
     * canonical stored image shape, `{id, url, alt, thumbnail}`. That is the
     * object `ImageField` / `GalleryField` save when an image is picked, so an
     * imported value loads in the editor exactly like a hand-picked one and a
     * template can read the URL without an attachment lookup. An unresolved
     * value passes through unchanged.
     *
     * @return array{id:int,url:string,alt:string,thumbnail:string}|mixed
     */
    private function resolveImageValue($value, array $tokenIndex)
    {
        $id = $this->tokenIdFor($value, 'att', $tokenIndex);
        if ($id === null) {
            return $value;
        }

        return [
            'id' => $id,
            'url' => wp_get_attachment_url($id) ?: '',
            'alt' => (string) get_post_meta($id, '_wp_attachment_image_alt', true),
            'thumbnail' => wp_get_attachment_image_url($id, 'thumbnail') ?: '',
        ];
    }

    /** @return array{id:int,url:string,filename:string,mime:string}|mixed */
    private function resolveFileValue($value, array $tokenIndex)
    {
        $id = $this->tokenIdFor($value, 'att', $tokenIndex);
        if ($id === null) {
            return $value;
        }

        $url = wp_get_attachment_url($id) ?: '';

        return [
            'id' => $id,
            'url' => $url,
            'filename' => get_the_title($id) ?: basename($url),
            'mime' => get_post_mime_type($id) ?: '',
        ];
    }

    /** @return array{id:int,title:string,type:string,url:string}|null|mixed */
    private function resolvePostObjectValue($value, array $tokenIndex)
    {
        $id = $this->tokenIdFor($value, 'post', $tokenIndex);
        if ($id === null) {
            return $value;
        }

        $post = get_post($id);
        if (!$post) {
            return null;
        }

        return [
            'id' => $id,
            'title' => get_the_title($post),
            'type' => $post->post_type,
            'url' => get_permalink($post) ?: '',
        ];
    }

    /** @return array{id:int,name:string,slug:string,taxonomy:string}|null|mixed */
    private function resolveTaxonomyTerm($value, array $tokenIndex)
    {
        $id = $this->tokenIdFor($value, 'term', $tokenIndex);
        if ($id === null) {
            return $value;
        }

        $term = get_term($id);
        if (!$term || is_wp_error($term)) {
            return null;
        }

        return [
            'id' => $id,
            'name' => $term->name,
            'slug' => $term->slug,
            'taxonomy' => $term->taxonomy,
        ];
    }

    /** @return array{id:int,name:string,avatar:string}|null|mixed */
    private function resolveUserValue($value, array $tokenIndex)
    {
        $id = $this->tokenIdFor($value, 'user', $tokenIndex);
        if ($id === null) {
            return $value;
        }

        $user = get_userdata($id);
        if (!$user) {
            return null;
        }

        return [
            'id' => $id,
            'name' => $user->display_name,
            'avatar' => get_avatar_url($id) ?: '',
        ];
    }

    /** @return array{id:int,name:string,slug:string,locations:array}|null|mixed */
    private function resolveMenuValue($value, array $tokenIndex)
    {
        $id = $this->tokenIdFor($value, 'menu', $tokenIndex);
        if ($id === null) {
            return $value;
        }

        $menu = wp_get_nav_menu_object($id);
        if (!$menu) {
            return null;
        }

        return [
            'id' => $id,
            'name' => $menu->name,
            'slug' => $menu->slug,
            'locations' => [], // Demo menu is not assigned to a theme location.
        ];
    }
}
