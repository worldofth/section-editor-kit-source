<?php
/*
Plugin Name:  SEK E2E Fixtures
Description:  Test-only mu-plugin that wires fixture isolation for the automated E2E suite. Inert in any environment where SEK_E2E_FIXTURES is not set to "1".
Version:      1.0.0
Author:       Tom Hopkins
*/

if (getenv('SEK_E2E_FIXTURES') !== '1') {
    return;
}

$sekeditor_env_path = getenv('SEK_E2E_FIXTURES_PATH');
define('SEKEDITOR_E2E_FIXTURES_DIR', $sekeditor_env_path !== false && $sekeditor_env_path !== '' ? $sekeditor_env_path : dirname(__FILE__) . '/../fixtures');

add_action('init', function () {
    // ── ftc-8-2: deterministic relational fixture instances ──────────────────
    //
    // Each registration is idempotent (check-then-insert). All registrations
    // are inside the SEK_E2E_FIXTURES=1 env-gate at line 9 — no production
    // data is created unless the gate is open.

    // Post fixture for `post-object` field.
    // post_status: 'publish' is required so the post is queryable via
    // /wp/v2/sek_e2e_test?search=<title>.
    $existing_fixture_posts = get_posts([
        'post_type'   => 'sek_e2e_test',
        'title'       => 'SEK E2E Fixture Post for post-object',
        'post_status' => 'publish',
        'numberposts' => 1,
    ]);
    if (empty($existing_fixture_posts)) {
        wp_insert_post([
            'post_type'   => 'sek_e2e_test',
            'post_title'  => 'SEK E2E Fixture Post for post-object',
            'post_status' => 'publish',
        ]);
    }

    // Taxonomy term fixture for `taxonomy` field.
    // Targets the built-in 'category' taxonomy for simplicity.
    if (!term_exists('SEK E2E Fixture Term', 'category')) {
        wp_insert_term('SEK E2E Fixture Term', 'category');
    }

    // User fixture for `user` field.
    if (!username_exists('sek_e2e_fixture_user')) {
        wp_insert_user([
            'user_login'   => 'sek_e2e_fixture_user',
            'user_email'   => 'sek_e2e_fixture_user@example.test',
            'user_pass'    => wp_generate_password(24),
            'display_name' => 'SEK E2E Fixture User',
            'role'         => 'subscriber',
        ]);
    }

    // Nav-menu fixture for `menu` field.
    $fixture_menu_name = 'SEK E2E Fixture Menu';
    $fixture_menu_obj  = wp_get_nav_menu_object($fixture_menu_name);
    if (!$fixture_menu_obj) {
        wp_create_nav_menu($fixture_menu_name);
    }

    // Shortcode fixture for `shortcode` field.
    // add_shortcode is idempotent — calling it again replaces the handler,
    // which is a safe no-op for our deterministic callback.
    add_shortcode('sek_e2e_fixture_shortcode', function () {
        return 'SEK E2E Shortcode Output';
    });

    // ── Post-type registrations (existing) ──────────────────────────────────
    register_post_type('sek_e2e_test', [
        'label'        => 'E2E Test Post',
        'public'       => false,
        // exclude_from_search: false is required so /wp/v2/search accepts
        // subtype=sek_e2e_test. WordPress implicitly sets exclude_from_search=true
        // for public=false post types, which causes the search endpoint to reject
        // or silently ignore the subtype — the dropdown fetch returns no results.
        // Mirrors the pattern already used by sek_descent_test and
        // sek_e2e_test_tabs. Required by ftc-9-1 (relational-dropdown-data-refresh
        // spec) so the SearchCombobox empty-search fetch can return sek_e2e_test posts.
        'exclude_from_search' => false,
        // show_ui is required for /wp/wp-admin/post.php?post=<id>&action=edit
        // to render the post-edit screen. Without it, WP-core's post.php gate
        // (`! in_array( $typenow, get_post_types( array( 'show_ui' => true ) ), true )`)
        // returns 403 "Sorry, you are not allowed to edit posts in this post type."
        // The post type stays out of front-end navigation (public=false) and out
        // of admin menus (show_in_menu defaults to false when not specified) —
        // show_ui only enables the per-post edit screen Playwright drives.
        // Required by automated-e2e-tests Phase 6 review-fix M1 (live-preview
        // spec must actively assert against the post-edit screen).
        'show_ui'      => true,
        'show_in_menu' => false,
        'show_in_rest' => true,
        'supports'     => ['title', 'editor', 'custom-fields'],
    ]);

    // ifm-7.5-e2e-1: post type for recursive descent migration regression spec.
    // Provides a tabs → tab → sections → migrations-descent-section topology
    // that exercises the MT-4 descent path (section nested under a tabs wrapper).
    // Config file: tests/e2e/fixtures/post-types/sek_descent_test.yaml
    //
    // exclude_from_search: false is required so that get_posts(['post_type' => 'any'])
    // in GlobalSectionsRepository::findAffectedPagesByHandle returns posts of this type.
    // WordPress sets exclude_from_search=true for public=false post types by default,
    // which causes 'any' queries to skip them entirely. This post type must appear in
    // 'any' queries so the mass-migration preview endpoint can find the seeded test post.
    register_post_type('sek_descent_test', [
        'label'                => 'SEK Descent Test',
        'public'               => false,
        'exclude_from_search'  => false,
        'show_ui'              => true,
        'show_in_menu'         => false,
        'show_in_rest'         => true,
        'supports'             => ['title', 'editor', 'custom-fields'],
    ]);

    // ifm-7.6-3: post type for content-type field inside a tab migration spec.
    // Provides a top-level tabs field (handle: tabs) with an seo tab containing
    // meta_desc → description migration rule. Tests the runner's flat-dotted-key
    // lostValues lookup (FR-5 path-traversal contract) end-to-end.
    // Config file: tests/e2e/fixtures/post-types/sek_e2e_test_tabs.yaml
    //
    // exclude_from_search: false — same rationale as sek_descent_test above.
    register_post_type('sek_e2e_test_tabs', [
        'label'                => 'SEK E2E Test (Tabs)',
        'public'               => false,
        'exclude_from_search'  => false,
        'show_ui'              => true,
        'show_in_menu'         => false,
        'show_in_rest'         => true,
        'supports'             => ['title', 'editor', 'custom-fields'],
    ]);
});

add_filter('sekeditor/theme_directory', function () {
    return SEKEDITOR_E2E_FIXTURES_DIR;
});

// ── ftc-9-1: REST search subtype allowlist for sek_e2e_test ─────────────────
//
// WordPress core's WP_REST_Post_Search_Handler::__construct() builds its valid
// subtypes list from get_post_types(['public' => true, 'show_in_rest' => true]).
// Since sek_e2e_test has public=false, it is never included in that list, and
// GET /wp/v2/search?subtype=sek_e2e_test returns HTTP 400 ("Invalid parameter(s):
// subtype") before any WP_Query runs — exclude_from_search=false has no effect
// on this path.
//
// WP 6.9.1 does not expose a rest_post_search_subtypes filter. The correct hook
// is wp_rest_search_handlers (since WP 5.0), which lets us replace the
// WP_REST_Post_Search_Handler with a subclass whose constructor appends
// sek_e2e_test to $this->subtypes after calling parent::__construct().
// This makes /wp/v2/search?subtype=sek_e2e_test a valid REST call and allows
// the SearchCombobox empty-search fetch to return results.
//
// This filter is registered at file-include time (outside add_action('init')) so
// it is in place before rest_api_init fires and create_initial_rest_routes
// assembles the search handlers.
//
// Scoped to SEK_E2E_FIXTURES=1 (the env-gate at line 9 causes return before this
// point when the env var is absent).

// Named subclass so PHP 5.6-compatible syntax (anonymous classes need PHP 7.0+,
// but for readability and forward-compatibility we use a named class here).
// phpcs:ignore Generic.Classes.DuplicateClassName
if (!class_exists('SEKEDITOR_E2E_Post_Search_Handler')) {
    class SEKEDITOR_E2E_Post_Search_Handler extends WP_REST_Post_Search_Handler {
        public function __construct() {
            parent::__construct();
            // Append sek_e2e_test to the subtypes list built by parent::__construct().
            // $subtypes is protected on WP_REST_Search_Handler, so the subclass can
            // access it directly. This makes /wp/v2/search?subtype=sek_e2e_test valid.
            $this->subtypes[] = 'sek_e2e_test';
        }
    }
}

add_filter('wp_rest_search_handlers', function ($handlers) {
    foreach ($handlers as $key => $handler) {
        if ($handler instanceof WP_REST_Post_Search_Handler) {
            $handlers[$key] = new SEKEDITOR_E2E_Post_Search_Handler();
            break;
        }
    }
    return $handlers;
}, 10, 1);

add_action('wp_loaded', function () {
    // Guard against environments where Acorn has not booted (e.g. WP-CLI run
    // with --skip-themes). app() is registered by Sage's ThemeServiceProvider;
    // when the theme is skipped, the helper is undefined and calling it would
    // raise `Error: Call to undefined function app()`. The mu-plugin's only
    // intended consumer is the FPM-served browser path during a Playwright
    // run, where Acorn boots normally; this guard makes the file safe to
    // exercise under WP-CLI manual probes too.
    if (!function_exists('app')) {
        return;
    }
    // Use the Factory-level addLocation() rather than mutating app('view.finder')
    // directly. Illuminate's ViewServiceProvider boots the 'view' Factory singleton
    // at theme load (before wp_loaded), passing it a FileViewFinder instance as a
    // constructor argument. The Factory stores that instance as $this->finder and
    // never re-queries the container for 'view.finder' again. Calling
    // $container->instance('view.finder', ...) rebinds the container but does not
    // reach the Factory's owned finder; view($templatePath) in PreviewController
    // resolves through the already-booted Factory and its original finder, missing
    // the fixture path entirely. Factory::addLocation() delegates to $this->finder
    // directly, so the path mutation is immediately visible when view() is called.
    app('view')->addLocation(SEKEDITOR_E2E_FIXTURES_DIR . '/views');
});
